#!/usr/bin/env bash
# Weekly SfB Tesla Customer Owned watch (see data/WATCH.md and scripts/box-pull/README.md).
#
#   bash scripts/box-pull/run-weekly.sh            # pull + diff into data/snapshots/<date>/, data/ untouched
#   bash scripts/box-pull/run-weekly.sh --promote  # also copy the snapshot over committed data/ (no git commit)
#
# Exit: 0 OK, 1 error, 3 BLOCKED (refused; nothing promoted), 4 SKIPPED (an attempt already ran in
# this window), 5 PARTIAL (too many timeouts/failures; nothing promoted).
# Final line of stdout is the path of weekly-summary.json (OK) or pull-summary.json (BLOCKED/PARTIAL).
#
# Env:
#   PLAYWRIGHT_BROWSERS_PATH  durable browser folder (default /workspace/sfb-pw-browsers; survives box replacement)
#   SFB_STATE_DIR             window-guard state (default /workspace/sfb-boxpull/state)
#   SFB_MIN_HOURS             minimum hours between Tesla attempts, blocked or not (default 20)
#   SFB_FORCE=1               ignore the window guard (only when a person asks for a run now)
#   SFB_EXTRA_IDS             file or comma list of extra findus ids (default STATE/extra-ids.txt if present)
#   SFB_DETAILS               changed (default) | all
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$REPO"
PROMOTE=0; [[ "${1:-}" == "--promote" ]] && PROMOTE=1
DATE="$(TZ=Europe/Tallinn date +%F)"
SNAP="data/snapshots/$DATE"
START=$(date +%s)

export PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-/workspace/sfb-pw-browsers}"
STATE="${SFB_STATE_DIR:-/workspace/sfb-boxpull/state}"
MIN_HOURS="${SFB_MIN_HOURS:-20}"
mkdir -p "$STATE" "$PLAYWRIGHT_BROWSERS_PATH"

# Window guard: one attempt per window, counted whether it succeeded or was refused.
LAST_FILE="$STATE/last-attempt-epoch"
if [[ "${SFB_FORCE:-0}" != "1" && -f "$LAST_FILE" ]]; then
  LAST=$(cat "$LAST_FILE" 2>/dev/null || echo 0)
  AGE_H=$(( ( $(date +%s) - LAST ) / 3600 ))
  if (( AGE_H < MIN_HOURS )); then
    echo "SKIPPED: last Tesla attempt was ${AGE_H} h ago (minimum ${MIN_HOURS} h). Set SFB_FORCE=1 only if a person asked for a run now."
    exit 4
  fi
fi

if [[ "${SFB_SKIP_GIT_PULL:-0}" != "1" ]]; then
  git pull --ff-only origin main
fi
[[ -d node_modules ]] || npm ci --no-audit --no-fund   # diff script deps
# Pinned, newer Playwright for the pull (old Chromium is denied by Akamai)
[[ -d scripts/box-pull/node_modules/playwright ]] || npm --prefix scripts/box-pull ci --no-audit --no-fund
export SFB_PLAYWRIGHT="${SFB_PLAYWRIGHT:-$REPO/scripts/box-pull/node_modules/playwright/index.mjs}"
node -e "import(process.env.SFB_PLAYWRIGHT).then(p=>p.chromium.executablePath()).then(e=>require('fs').existsSync(e)||process.exit(1))" \
  || (cd scripts/box-pull && npx playwright install chromium)

mkdir -p "$SNAP"
ENGINE="${SFB_ENGINE:-chromium}"
RUN=(node scripts/box-pull/pull-open.mjs --out "$SNAP" --engine "$ENGINE" --details "${SFB_DETAILS:-changed}")
EXTRA="${SFB_EXTRA_IDS:-}"
[[ -z "$EXTRA" && -s "$STATE/extra-ids.txt" ]] && EXTRA="$STATE/extra-ids.txt"
[[ -n "$EXTRA" ]] && RUN+=(--extra-ids "$EXTRA")
if [[ "$(uname)" == "Linux" && -z "${DISPLAY:-}" ]]; then RUN=(xvfb-run -a "${RUN[@]}"); fi

date +%s > "$LAST_FILE"   # record the attempt before it starts, so a crash still counts
set +e
"${RUN[@]}"
RC=$?
set -e
echo "{\"date\":\"$DATE\",\"exit\":$RC,\"at\":\"$(date -Iseconds)\"}" >> "$STATE/attempts.jsonl"
if [[ $RC -eq 3 ]]; then
  echo "BLOCKED: Tesla/Akamai refused the pull. Nothing diffed or promoted. See $SNAP/pull-summary.json"
  echo "$REPO/$SNAP/pull-summary.json"
  exit 3
elif [[ $RC -eq 5 ]]; then
  echo "PARTIAL: too many fetch failures. Nothing diffed or promoted. See $SNAP/pull-summary.json"
  echo "$REPO/$SNAP/pull-summary.json"
  exit 5
elif [[ $RC -ne 0 ]]; then
  echo "ERROR: pull failed (exit $RC). See $SNAP/pull.log"; exit 1
fi

node scripts/diff-sfb-sites.mjs --baseline data --fresh "$SNAP" --out "$SNAP/CHANGELOG.md" --changes-out "$SNAP/latest-changes.json"
node scripts/diff-sfb-sites.mjs --baseline data --fresh "$SNAP" --json > "$SNAP/diff.json"
node scripts/box-pull/summarize.mjs "$SNAP" "$(( $(date +%s) - START ))"

if [[ $PROMOTE -eq 1 ]]; then
  bash scripts/box-pull/promote.sh "$SNAP"
fi
echo "$REPO/$SNAP/weekly-summary.json"
