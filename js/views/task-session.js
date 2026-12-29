import { h } from "../core/util.js?v=f818a7bc6f";
import { navigate } from "../core/route.js?v=f818a7bc6f";
import { taskStudy } from "../core/task-study.js?v=f818a7bc6f";
import { REFLECTION } from "../../data/acs-reflection.js?v=f818a7bc6f";
import { page } from "./layout.js?v=f818a7bc6f";
import { prepareQuiz } from "./practice.js?v=f818a7bc6f";
import { sessionList } from "./study-session.js?v=f818a7bc6f";

export async function prepareTask(code,mode) {
  const task=taskStudy(code);
  if(!task) return host=>page(host).append(h("h1",{},"Choose an ACS task"),h("a",{href:"/acs"},"View tasks →"));
  const {pages,next,queue,done,href,title}=task;
  if(mode==="questions" && queue.length) {
    const {session}=await prepareQuiz(queue);
    return host=>{
      task.startQuiz();
      return session(page(host),{queue,mode:"learn",title:"Related practice",label:code,
        onExit:()=>navigate(href)});
    };
  }
  return host=>{
    const root=page(host);
    root.classList.add("study-session","task-session");
    const back=h("a",{class:"session-return",href:"/acs/"+code},"← ACS · "+code);
    const hero=h("header",{class:"session-hero"},h("h1",{},title));
    root.append(back,hero);
    // A short task stays short. Use the student's remaining pages and
    // approximate time for the check plus an ungraded explanation.
    const remaining=pages.filter(p=>!p.done).length;
    const estimate=4*remaining + (next ? 5 : queue.length) + 3;
    const summary=done ? "Reading and practice complete" :
      "About "+estimate+" min · "+(pages.length-remaining)+" of "+pages.length+" pages finished this session";
    hero.append(h("span",{class:"label"},summary));
    const prompt=h("section",{class:"session-explain"},
      h("span",{class:"label"},done?"Explain your decision":"Keep this question in mind"),
      h("p",{},REFLECTION[code]));
    root.append(prompt);
    if(!done) {
      const start=h("a",{class:"btn pri arrow",href:next?.href || href+"/questions"},
        next ? task.active?"Continue session":"Start session" : "Practice "+queue.length+(queue.length===1?" question":" questions"));
      if(next) start.addEventListener("click",task.persist);
      prompt.append(start);
    } else {
      prompt.append(h("p",{},"Explain it in your own words, then discuss what would change your answer with your instructor."));
    }
    root.append(sessionList(pages.map(p=>({
      label:p.code,title:p.title,done:p.done,href:p.href,
      detail:p.blind?"Open blind spot":p.done?"Reviewed":p.read?"Revisit":"New reading",
      minutes:4
    })),true));
    root.append(h("p",{class:"task-disclaimer"}, "The check uses up to five available questions from these pages. This session tracks study activity. Your instructor assesses flight skills."));
    root.append(h("nav",{"aria-label":"More ways to study"},h("a",{href:"/acs"},"All ACS tasks"),h("a",{href:"/session"},"Today’s session")));
  };
}
