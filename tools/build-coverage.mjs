// node tools/build-coverage.mjs [--report]
import { writeFileSync } from "node:fs";
import { buildCoverage } from "../data/coverage-src.js";
const cv = await buildCoverage();
writeFileSync(new URL("../data/coverage.json", import.meta.url), JSON.stringify(cv) + "\n");
if (process.argv.includes("--report")) {
  for (const l of cv.lessons) console.log(l.code, l.title, l.items.length, "goals");
}
console.log("Learning goals", cv.totals);
