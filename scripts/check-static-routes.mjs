import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), "src");
const bad = [];

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p);
    else if (/\.(ts|tsx|js|mjs)$/.test(name)) {
      const text = fs.readFileSync(p, "utf8");
      if (/\brevalidate\b/.test(text) || /force-dynamic/.test(text)) bad.push(path.relative(process.cwd(), p));
    }
  }
}

walk(root);
if (bad.length) {
  console.error("Periodic revalidation or force-dynamic is not allowed:");
  for (const f of bad) console.error("  " + f);
  process.exit(1);
}
console.log("check-static-routes: no revalidate or force-dynamic in src");
