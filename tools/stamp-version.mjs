// Cache-busting stamp. Run before every deploy:  node tools/stamp-version.mjs
// Use --landing or --radio for a release limited to that section.
// GitHub Pages serves everything with max-age=600, so a phone can mix a new page with old cached modules.
// This writes one build version (a hash of the site's code, ignoring existing stamps, so it only changes when code does)
// onto every relative module import, dynamic import, the CSS link, the app entry and the import map in index.html.
// Idempotent: re-running with no code changes leaves every file untouched.
import {createRequire} from "node:module";
import fs from "fs"; import path from "path"; import crypto from "crypto";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const skipRadio = process.argv.includes("--skip-radio");
const section = ["landing", "radio"].find(name => process.argv.includes("--" + name));
if (skipRadio && section === "radio") throw Error("Choose --radio or --skip-radio");
if (!section) {
  const {writeCatalog} = await import("./build-catalog.mjs");
  writeCatalog();
  const {writeFleet} = await import("./build-fleet.mjs");
  writeFleet();
}
if (!skipRadio && (!section || section === "radio") && fs.existsSync(path.join(ROOT,"radio"))) {
  const {writeDirectory} = await import("./build-radio-directory.mjs");
  writeDirectory();
}
const startup = await import("./page-start.mjs");
if (!section) {
  const file = path.join(ROOT, "data/start.js"), source = startup.startupIndex();
  if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== source) fs.writeFileSync(file, source);
}
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".js") ? [path.join(d, e.name)] : []));
// The stand-alone trainer shares radio recordings, traffic and grading.
const liveDir = path.join(ROOT, "radio-live");
const liveEntries = ["index.html", "models/index.html"].map(f => path.join(liveDir, f)).filter(f => fs.existsSync(f));
const files = [
  ...walk(path.join(ROOT, "js")),
  ...walk(path.join(ROOT, "data")),
  ...walk(path.join(ROOT, "landing")),
  ...(fs.existsSync(liveDir) ? walk(liveDir) : []),
  ...(fs.existsSync(path.join(ROOT, "radio")) ? walk(path.join(ROOT, "radio")) : []),
].sort();
const CSS = path.join(ROOT, "css/app.css"), HTML = path.join(ROOT, "index.html");
const RCSS = path.join(ROOT, "radio/css/radio.css"), RHTML = path.join(ROOT, "radio/classic.html");
const LCSS = path.join(ROOT, "landing/style.css"), LHTML = path.join(ROOT, "landing/index.html");
const extra = [
  ...liveEntries, path.join(liveDir,"live.css"), path.join(liveDir,"home.css"), path.join(liveDir,"com.css"), path.join(liveDir,"models/views.css"),
  ...["flight-deck.css","pilot.css","practice.css"].map(name=>path.join(liveDir,name)),
  RCSS, path.join(ROOT, "radio/css/school.css"), path.join(ROOT, "radio/css/frequency.css"), RHTML, LCSS, LHTML, path.join(ROOT, "assets/brand/squawk-mark.svg"),
  ...["activities", "ground", "learn", "study-path", "flight-lab", "checklists"].map(name => path.join(ROOT, `css/${name}.css`)),
].filter(f => fs.existsSync(f));
// The generated links are part of the stamped build, including the home page.
const home = fs.readFileSync(HTML,"utf8");
const initial = section ? home : startup.withInitialModules(home,"/");
const strip = (t) => t.replace(/\?v=[0-9a-f]+/g, "").replace(/<meta name="build" content="[^"]*">\n?/, "");
const hash = crypto.createHash("sha1"); for (const f of [...files, CSS, HTML, ...extra]) { hash.update(path.relative(ROOT, f)); hash.update(strip(f === HTML ? initial : fs.readFileSync(f, "utf8"))); }
const fleet = path.join(ROOT, "assets/fleet");
if (fs.existsSync(fleet)) for (const file of fs.readdirSync(fleet).filter(f=>f.endsWith(".bin")).sort()) {
  hash.update(file);
  hash.update(fs.readFileSync(path.join(fleet,file)));
}
const courses = path.join(ROOT, "landing/courses");
for (const image of fs.readdirSync(courses).filter(f => f.endsWith(".webp")).sort()) {
  hash.update(image);
  hash.update(fs.readFileSync(path.join(courses, image)));
}
const V = hash.digest("hex").slice(0, 10), Q = "?v=" + V;
const sectionDir = section && path.join(ROOT, section) + path.sep;
let changed = 0;
const put = (f, t) => {
  const radioFile = f.startsWith(path.join(ROOT, "radio") + path.sep) || f.startsWith(liveDir + path.sep);
  if (sectionDir && !f.startsWith(sectionDir) && !(section === "radio" && radioFile)) return;
  if (skipRadio && radioFile) return;
  if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== t) { fs.writeFileSync(f, t); changed++; }
};
for (const f of files) { let t = strip(fs.readFileSync(f, "utf8"));
  // static:  from "./x.js"  |  import "./x.js"     dynamic:  import(`./${a}.js`)  |  import("./x.js")
  t = t.replace(/((?:\bfrom|\bimport)\s*\(?\s*)(["'`])(\.{1,2}\/[^"'`]*?\.js)\2/g, (m, pre, q, spec) => `${pre}${q}${spec}${Q}${q}`);
  // The same brand asset is used as an SVG, a canvas image and a cockpit texture.
  t = t.replace(/(\/assets\/brand\/squawk-mark\.svg)(?=["'])/g, "$1"+Q);
  put(f, t); }
let html = strip(initial);
html = html.replace(/(href="\/css\/(?:app|ground|learn|study-path|flight-lab)\.css|src="\/js\/app\.js)"/g, '$1'+Q+'"')
  .replace(/("three":\s*"[^"]+?\.js)"/, `$1${Q}"`).replace(/<meta name="build" content="[^"]*">\n?/, "")
  .replace(/(<meta name="theme-color"[^>]*>\n)/, `$1<meta name="build" content="${V}">\n`);
const stampMenu = t => t.replace(/((?:src|href)="(?:(?:\.\.)?\/)?(?:js\/(?:activities|gate)\.js|css\/activities\.css))"/g, `$1${Q}"`);
const school = stampMenu(html);
put(HTML, school);
put(path.join(ROOT,"build.txt"),V+"\n");
if (!section) {
  // GitHub Pages serves a directory index on a direct visit or reload.
  // Generate these only in the release copy, never during local preview.
  const {coursePaths} = await import("./course-paths.mjs");
  const mark = "<!-- Generated by tools/stamp-version.mjs from /index.html -->";
  const entry = school.replace("<head>", mark+"\n<head>");
  for (const route of await coursePaths()) {
    if (route === "/") continue;
    if (!/^\/[\w-][\w.-]*(?:\/[\w-][\w.-]*)*$/.test(route)) throw Error("Invalid school path " + route);
    const file = path.join(ROOT, route, "index.html");
    if (fs.existsSync(file) && !fs.readFileSync(file, "utf8").includes(mark))
      throw Error("Refusing to replace existing " + file);
    fs.mkdirSync(path.dirname(file), {recursive:true});
    put(file, startup.withInitialModules(entry, route));
  }
}
if (!skipRadio && fs.existsSync(RHTML)) {
  let rhtml = strip(fs.readFileSync(RHTML, "utf8"));
  rhtml = rhtml
    .replace(/href="\.\.\/css\/app\.css"/, `href="../css/app.css${Q}"`)
    .replace(/href="\.\/css\/(radio|school|frequency)\.css"/g, `href="./css/$1.css${Q}"`)
    .replace(/src="\.\/js\/app\.js"/, `src="./js/app.js${Q}"`)
    .replace(/("three":\s*"[^"]+?\.js)"/, `$1${Q}"`)
    .replace(/<meta name="build" content="[^"]*">\n?/, "")
    .replace(/(<meta name="theme-color"[^>]*>\n)/, `$1<meta name="build" content="${V}">\n`);
  put(RHTML, stampMenu(rhtml));
}
for (const entry of liveEntries) {
  const stamped = strip(fs.readFileSync(entry, "utf8"))
    .replace(/((?:src|href)="[^"]+?\.(?:css|js))"/g, `$1${Q}"`)
    .replace(/(<meta name="theme-color"[^>]*>\n)/, `$1<meta name="build" content="${V}">\n`);
  put(entry, stamped);
  // Keep the established address for the new trainer. Old lesson and
  // Flight Lab links still require the original missions and return path.
  if (!skipRadio && entry === path.join(liveDir,"index.html")) {
    const {missions} = await import("../radio-live/plans.js");
    const route = `<!-- Generated from /radio-live/index.html by tools/stamp-version.mjs -->
<script>
(() => {
  const q = new URLSearchParams(location.search);
  const live = ${JSON.stringify(missions.map(m=>m.id))};
  if (["training","legacy","classic","lab","lesson"].some(k=>q.has(k)) ||
      (q.has("flight") && !q.has("field") && !live.includes(q.get("flight")))) {
    location.replace("./classic.html" + location.search + location.hash);
  }
})();
</script>`;
    put(path.join(ROOT,"radio/index.html"), stamped
      .replace(/(href|src)="\.\//g, '$1="../radio-live/')
      .replace('<meta charset="utf-8">', '$&\n'+route));
  }
}
const landing = strip(fs.readFileSync(LHTML, "utf8"))
  .replace(/((?:src|href)="[^"]+?\.(?:css|js))"/g, `$1${Q}"`)
  .replace(/(<meta name="theme-color"[^>]*>\n)/, `$1<meta name="build" content="${V}">\n`);
put(LHTML, landing);
// GitHub Pages needs a real index at each shareable course URL. Keep the
// document in sync with the picker and leave inline SVG references local.
if (!section || section === "landing") {
  const {airports} = createRequire(import.meta.url)("../landing/flight.js");
  const nested = landing.replace(/((?:src|href)=")(?![#/]|\w+:)/g, "$1../")
    .replace("<head>", "<!-- Generated from landing/index.html by tools/stamp-version.mjs -->\n<head>");
  const routes = new Set();
  for (const {name,label,slug,legacySlug} of Object.values(airports)) {
    for (const route of legacySlug ? [slug,legacySlug] : [slug]) {
      if (!route || routes.has(route)) throw Error("Missing or duplicate landing route for " + name);
      routes.add(route);
      const dir = path.join(ROOT, "landing", route);
      fs.mkdirSync(dir, {recursive:true});
      put(path.join(dir, "index.html"), nested.replace(/<title>.*<\/title>/,
        `<title>${name} · ${label} · Landing Challenge</title>`));
    }
  }
}
put(LCSS, strip(fs.readFileSync(LCSS, "utf8")).replace(/url\((courses\/[^)]+?\.webp)\)/g, `url($1${Q})`));
console.log(`build ${V}: ${changed} file(s) updated`);
