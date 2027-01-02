#!/usr/bin/env node
// One command for the checks in tests/.
//   node tools/test.mjs                 Node-only course checks (no browser, no install)
//   node tools/test.mjs search          Only checks whose name contains "search"
//   node tools/test.mjs --browser       Browser checks (starts tools/preview.py unless BASE is set)
//   node tools/test.mjs --all           Both
//   --with=radio,landing                Include the separate activities
//   --jobs=4 --timeout=300 --list --bail
// Browser checks need playwright-core on NODE_PATH. Set CHROME_PATH if needed.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "tests");
const args = process.argv.slice(2);
const flag = name => args.includes("--" + name);
const opt = (name, fallback) => args.find(a => a.startsWith(`--${name}=`))?.split("=")[1] ?? fallback;
const filters = args.filter(a => !a.startsWith("--"));
const known = /^--(browser|all|list|bail|with=|jobs=|timeout=)/;
const unknown = args.find(a => a.startsWith("--") && !known.test(a));
if (unknown) { console.error("Unknown option " + unknown + "\n" + fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 9).join("\n")); process.exit(2); }

const source = new Map(fs.readdirSync(DIR).filter(f => f.endsWith(".mjs")).sort().map(f => [f, fs.readFileSync(path.join(DIR, f), "utf8")]));
const deps = f => [...source.get(f).matchAll(/(?:from|import)\s*\(?\s*["']\.\/([\w.-]+\.mjs)["']/g)].map(m => m[1]).filter(d => source.has(d));
const imported = new Set([...source.keys()].flatMap(deps));
const memo = new Map();
function usesBrowser(f) {
  if (!memo.has(f)) {
    memo.set(f, false);
    memo.set(f, /playwright/.test(source.get(f)) || deps(f).some(usesBrowser));
  }
  return memo.get(f);
}
// Checks that can run their Node half alone.
const optionalBrowser = f => /if\s*\(\s*process\.env\.BROWSER\s*\)/.test(source.get(f));
const extra = { "acronyms.mjs": ["--static"] };
const skip = new Set(["routes.mjs", "landing-records.mjs"]);
const include = new Set(opt("with", "").split(",").filter(Boolean));
const mode = flag("all") ? "all" : flag("browser") ? "browser" : "node";

const suite = [];
for (const f of source.keys()) {
  if (skip.has(f) || imported.has(f) || /-(driver|fixture|corpus)\.mjs$/.test(f)) continue;
  const area = /^(radio|landing)/.exec(f)?.[1];
  if (area && !include.has(area) && !filters.some(q => q.startsWith(area))) continue;
  if (filters.length && !filters.some(q => f.includes(q))) continue;
  const browser = usesBrowser(f), mixed = browser && optionalBrowser(f);
  if (mode === "node" && browser && !mixed) continue;
  if (mode === "browser" && !browser) continue;
  suite.push({ f, browser: browser && mode !== "node" });
}
if (!filters.length && mode !== "browser") suite.push({ f: "../tools/build-three.mjs", args: ["--check"] }, { f: "../tools/build-pageindex.mjs", args: ["--check"] });
if (flag("list")) { for (const t of suite) console.log(t.f); process.exit(0); }
if (!suite.length) { console.error("No checks match."); process.exit(2); }

const env = { ...process.env };
if (!env.CHROME_PATH) env.CHROME_PATH = ["/usr/bin/google-chrome", "/usr/local/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p)) || "";
if (!env.CHROME_PATH) delete env.CHROME_PATH;
let server;
if (suite.some(t => t.browser) && !env.BASE) {
  const port = 8800 + Math.floor(Math.random() * 100);
  server = spawn("python3", ["tools/preview.py", String(port)], { cwd: ROOT, stdio: ["ignore", "pipe", "inherit"] });
  await new Promise((resolve, reject) => { server.stdout.once("data", resolve); server.once("exit", c => reject(Error("Preview server exited " + c))); });
  env.BASE = `http://127.0.0.1:${port}`;
}
const stop = () => server?.kill();
process.on("exit", stop);
process.on("SIGINT", () => process.exit(130));

const limit = +opt("timeout", mode === "node" ? 180 : 900) * 1000;
function run(t) {
  return new Promise(resolve => {
    const started = Date.now();
    const child = spawn(process.execPath, [path.join("tests", t.f), ...(t.args || extra[t.f] || [])], {
      cwd: ROOT, env: t.browser ? { BROWSER: "1", ...env } : env, stdio: ["ignore", "pipe", "pipe"], detached: process.platform !== "win32"
    });
    let out = "", late = false;
    const take = d => { out = (out + d).slice(-6000); };
    child.stdout.on("data", take); child.stderr.on("data", take);
    const timer = setTimeout(() => { late = true; try { process.kill(-child.pid, "SIGKILL"); } catch { child.kill("SIGKILL"); } }, limit);
    child.on("close", code => { clearTimeout(timer); resolve({ ...t, ok: code === 0 && !late, late, out, s: (Date.now() - started) / 1000 }); });
  });
}

const queue = [...suite], failed = [];
let done = 0;
const jobs = Math.max(1, +opt("jobs", Math.max(1, Math.min(mode === "node" ? 6 : 3, os.availableParallelism() - 1))));
console.log(`Running ${suite.length} checks, ${jobs} at a time.`);
await Promise.all(Array.from({ length: jobs }, async () => {
  for (let t; (t = queue.shift());) {
    const r = await run(t);
    done++;
    console.log(`${r.ok ? "ok  " : "FAIL"} [${done}/${suite.length}] ${t.f} (${r.s.toFixed(1)}s)${r.late ? " timed out" : ""}`);
    if (!r.ok) {
      failed.push(r);
      console.log(r.out.trim().split("\n").slice(-25).map(l => "     " + l).join("\n"));
      if (flag("bail")) queue.length = 0;
    }
  }
}));
console.log(`\n${done - failed.length} passed, ${failed.length} failed.`);
for (const r of failed) console.log("  " + r.f);
process.exit(failed.length ? 1 : 0);
