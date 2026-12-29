import fs from "node:fs";
import path from "node:path";

const roots = [".next/server/app", ".next/server/pages"].filter((d) => fs.existsSync(d));
const keys = ["evidenceGrade", "sourceNote", '"verification"', "evidence_grade", '"_meta"', "jaan@", "mailto:", "EV Universe"];
const hits = [];

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p);
    else if (/\.(html|rsc|json|txt|body)$/.test(name) || name.endsWith(".meta")) {
      const text = fs.readFileSync(p, "utf8");
      for (const key of keys) {
        if (text.includes(key)) hits.push(`${p}: ${key}`);
      }
    }
  }
}

if (!roots.length) {
  console.error("check-public-output: no build output found");
  process.exit(1);
}
for (const r of roots) walk(r);

if (fs.existsSync(".next/server/app/changes.json.body") || fs.existsSync(".next/server/app/changes.json")) {
  hits.push("changes.json is still generated");
}

if (hits.length) {
  console.error("Internal or private strings found in generated output:");
  for (const h of hits.slice(0, 40)) console.error("  " + h);
  process.exit(1);
}
console.log("check-public-output: generated HTML/RSC/JSON contain only public fields");
