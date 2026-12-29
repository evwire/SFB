import { spawn } from "node:child_process";
import { test } from "node:test";
import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";

const PORT = process.env.GATE_TEST_PORT || "3456";
const BASE = `http://127.0.0.1:${PORT}`;

async function waitForServer(child) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(BASE + "/", { redirect: "manual" });
      if (res.status) return;
    } catch {
      /* retry */
    }
    if (child.exitCode != null) throw new Error("preview server exited before it was ready");
    await sleep(250);
  }
  throw new Error("preview server did not start");
}

test("unauthenticated requests still receive the preview gate", async () => {
  const child = spawn(process.execPath, ["./node_modules/next/dist/bin/next", "start", "-p", PORT], {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, SFB_PREVIEW_PASSWORD: "local-preview-only" },
  });
  try {
    await waitForServer(child);
    const home = await fetch(BASE + "/", { redirect: "manual" });
    const html = await home.text();
    assert.equal(home.status, 200);
    assert.match(html, /name="password"/);
    assert.match(html, /action="\/api\/preview-auth"/);
    assert.doesNotMatch(html, /Meet the first owners/);

    const operators = await fetch(BASE + "/operators", { redirect: "manual" });
    const opHtml = await operators.text();
    assert.match(opHtml, /name="password"/);

    const bad = await fetch(BASE + "/api/preview-auth", {
      method: "POST",
      redirect: "manual",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "password=wrong",
    });
    assert.equal(bad.status, 303);
    assert.match(bad.headers.get("location") ?? "", /preview_err=1/);

    const ok = await fetch(BASE + "/api/preview-auth", {
      method: "POST",
      redirect: "manual",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "password=local-preview-only",
    });
    assert.equal(ok.status, 303);
    const cookie = ok.headers.get("set-cookie") ?? "";
    assert.match(cookie, /sfb_preview_ok=1/);

    const unlocked = await fetch(BASE + "/", { headers: { cookie: "sfb_preview_ok=1" } });
    const unlockedHtml = await unlocked.text();
    assert.match(unlockedHtml, /Meet the first owners/);
  } finally {
    child.kill("SIGTERM");
    child.stdout?.destroy();
    child.stderr?.destroy();
  }
});
