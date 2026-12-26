import { replacePath, routePath } from "../core/route.js?v=9607af86fd";
// A reading index, never an estimate of practical test proficiency.
import { taskStudy } from "../core/task-study.js?v=9607af86fd";
import { h } from "../core/util.js?v=9607af86fd";
import { ACS_AREAS, ACS_TASKS } from "../../data/acs.js?v=9607af86fd";
import { lookup, pageName } from "../core/acs-index.js?v=9607af86fd";
const documentURL = "https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf";
const codeText = code => h("span", { class:"code" }, code);
const toPage = key => h("a", {href:"/lesson/"+key}, pageName(key));

function reading(pages) {
  const first = pages.slice(0,3);
  const links = h("div", {class:"acs-where"}, first.map(toPage));
  if (pages.length > first.length) {
    links.append(h("details", {}, h("summary", {}, "More related pages"), pages.slice(first.length).map(toPage)));
  }
  return links;
}
function element(row) {
  const {code,topic,parts,pages} = row;
  const name = code.split(".").pop();
  const category = name[0]==="R" ? "Risk" : "Knowledge";
  const title = parts?.length ? topic.split(":")[0] : topic;
  const block = h("li", {}, h("span", {class:"acs-type"}, category, " ", name), h("strong", {}, title));
  if (!parts?.length) block.append(reading(pages));
  else {
    for (const part of parts) block.append(h("div", {class:"acs-part"},
      h("span", {},codeText(part.code.split(".").pop()), " ", part.topic),
      reading(part.pages)));
  }
  return block;
}

function taskRow(code, items, expand) {
  const row = h("details", {class:"acs-task",open:expand});
  row.append(h("summary", {},codeText(code.slice(3)), h("span", {class:"acs-name"}, ACS_TASKS[code])));
  const reveal = () => {
    if (row.open && row.children.length === 1) {
      const task=taskStudy(code);
      if(task) row.append(h("div",{class:"task-invite"},
        h("span",{},task.read+" of "+task.pages.length+" session pages read"+(task.due?" · "+task.due+" due for review":"")),
        h("a",{class:"btn arrow",href:task.href},task.done?"See recap":task.active?"Resume session":"Study this task")));
      row.append(h("ul", {class:"acs-els"}, items.map(element)));
    }
  };
  row.addEventListener("toggle",reveal);
  reveal();
  return row;
}
function hit(item) {
  const { code,parent,task,topic,pages } = item;
  if (task===code) return taskRow(code,lookup().byTask.get(task),true);
  const main = lookup().byTask.get(task).find(s => s.code===parent);
  const heading = h("h2", {}, main?.parts.length ? topic.split(":")[0] : topic);
  const wrap = h("section",{class:"acs-hit"},h("span", {class:"label"},h("span", {class:"acs-code"},code)," · "+ACS_TASKS[task]),heading);
  if (code===parent && main?.parts.length) {
    for (const part of main.parts) wrap.append(h("div", {class:"acs-part"},
      h("span", {},codeText(part.code.split(".").pop()), " ", part.topic), reading(part.pages)));
  } else wrap.append(reading(pages));
  wrap.append(h("a", {class:"acs-more", href:"/acs/"+task},"All topics for "+task+" →"));
  return wrap;
}

export function acs(host, initial = "") {
  const p = h("div", {class:"page acs-lookup"});
  host.append(p);
  window.scrollTo(0,0);
  const field = h("input", {type:"search", "aria-label":"Find an ACS topic or code",
    placeholder:"e.g. wind shear or PA.I.C.K2", autocomplete:"off", autocapitalize:"off", spellcheck:"false", maxlength:512});
  const status = h("span", {role:"status"});
  const clear = h("button", {type:"button",class:"btn ghost",hidden:true},"Clear search");
  const results = h("div", {class:"acs-results"});
  p.append(h("section", {class:"hero"}, h("span", {class:"label"},"Private pilot · Single-engine land"),
    h("h1",{},"Find a lesson by ACS code"),
    h("p",{},"Find a topic or enter a code from your FAA knowledge test report. Open a task for a focused study session.")),
    h("div", {class:"field find-groups"}, field,h("div",{class:"acs-status"},status,clear)),
    results,
    h("p",{class:"dim mt2"},"This guide covers knowledge and risk management. Review missed topics and flight skills with your instructor. ",
      h("a",{href:documentURL, target:"_blank", rel:"noopener"},"FAA-S-ACS-6C ↗")));
  function update() {
    const value = field.value.trim();
    const {hits, unknown, byTask} = lookup(value);
    results.replaceChildren();
    clear.hidden = !value;
    if (hits) {
      status.textContent = hits.length===1 ? "1 code found" : hits.length+" codes found";
      if (unknown.length) {
        results.append(h("p", {class:"acs-error"}, "No match in this guide for "+unknown.join(", ")+". Check the code or search by topic."));
      }
      results.append(...hits.map(hit));
    } else {
      status.textContent = !value ? "" : byTask.size===1 ? "1 task found" : byTask.size ? byTask.size+" tasks found" : "No matches. Try a shorter search.";
      for (const [a, name] of Object.entries(ACS_AREAS)) {
        const codes = [...byTask.keys()].filter(key => key.split(".")[1] === a);
        if (!codes.length) continue;
        results.append(h("section",{class:"acs-area"}, h("h2", {class:"label"}, "Area "+a+" · "+name),
          codes.map(code => taskRow(code,byTask.get(code),byTask.size===1))));
      }
    }
    // Restore verified codes on Back from a lesson. Never save free text or a report.
    const codes = hits && !unknown.length ? hits.map(x => x.code) : [];
    const path = codes.length > 1 ? "/acs?q="+encodeURIComponent(codes.join(",")) :
      codes.length === 1 ? "/acs/"+codes[0] : "/acs";
    if (routePath() + location.search !== path) replacePath(path);
  }
  field.oninput = update;
  clear.onclick = () => { field.value=""; update(); field.focus(); };
  field.value = initial.replace(/,\s*/g,", ");
  update();
}
