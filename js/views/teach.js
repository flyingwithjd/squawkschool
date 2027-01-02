import { lessonTag } from "../core/names.js?v=c2f8d58401";
import { replacePath } from "../core/route.js?v=c2f8d58401";
// Open the course drawing in isolation. Teaching never creates a visit
// to the lesson, submits a check or marks a saved checklist complete.
import { loadLesson } from "./lesson-content.js?v=c2f8d58401";
import { lessonVisual, pageCases, caseIllustration } from "./lesson-visual.js?v=c2f8d58401";
import { icon, copyPageLink, followInspection } from "./study-tools.js?v=c2f8d58401";
import { citationLinks, pohLocator } from "../core/publications.js?v=c2f8d58401";
import { h } from "../core/util.js?v=c2f8d58401";
import { LESSONS } from "../../data/catalog.js?v=c2f8d58401";

export async function prepareTeaching(id,sid,tab,focus) {
  const lesson=Object.hasOwn(LESSONS,id)?await loadLesson(id,focus):null;
  const page=lesson?.sections.find(s=>s.id===sid);
  const index=Number(tab||1)-1;
  const cases=page && pageCases(lesson,page,{pane:index,focus});
  if (focus && !cases?.[index]?.focus && !/^[A-G]$/.test(focus)) focus=undefined;
  if (!cases?.[index]) return host=>host.append(h("section",{class:"page"},h("h1",{},"Topic unavailable"),
    h("a",{href:"/course",class:"btn"},"Search the course")));
  return host=>{
    const key=id+"/"+sid;
    const root=h("article",{class:"page reader teaching","data-title":page.title+" · Teaching view"});
    const copy=h("button",{type:"button",class:"btn","aria-label":"Copy link",title:"Copy link"});
    copy.innerHTML=icon("link")+"<span>Copy link</span>";
    const links=h("div",{class:"teach-links"},h("a",{href:"/lesson/"+key},"Open lesson"),copy);
    const top=h("header",{},h("span",{class:"label"},lessonTag(id)+" · Teaching view"),links);
    const view=h("div",{class:page.viz?.opts?.ramp?"page-visual ramp-host":"page-visual"});
    const title=h("h1",{"aria-live":"polite"});
    const questions=cases.map(item=>h("span",{},item.question));
    title.append(...questions);
    root.append(top,h("p",{class:"teach-title"},page.title),title);
    host.append(root);
    if (page.viz) {
      root.append(view);
      const panels=[].concat(page.viz).map((spec,i)=>{
        // Open on the example in the question. Keep these settings out of
        // lesson drafts, shuffled practice and the learner’s saved progress.
        const {cue}=cases[i];
        if(spec.type==="mnemo"&&cue)return {...spec,opts:{...spec.opts,cue}};
        return caseIllustration(spec,cases[i]);
      });
      lessonVisual(view,panels,key,{pane:index,focus,letter:cases[index].letter},true);
    }
    const point=(title,answer)=>h("details",{class:"teach-reveal"},h("summary",{},title),h("p",{},answer));
    const prompts=h("section",{class:"teach-prompts","aria-label":"Discussion"});
    const sources=h("div",{class:"teach-sources"});
    root.append(prompts,sources);
    function sync(changed) {
      const pane=Number(view.dataset.pane||1);
      const reason=cases[pane-1];
      questions.forEach((q,i)=>q.style.visibility=i+1===pane?"visible":"hidden");
      links.querySelector(".manual-link")?.remove();
      if (changed) focus=reason.focus;
      const part=focus?"/"+focus:"";
      const share=key+(pane>1||focus?"/"+pane+part:"");
      const finding=focus||reason.initialFinding;
      links.querySelector("a").href="/lesson/"+key+(cases.length>1||finding?"/view/"+pane+(finding?"/"+finding:""):"");
      copy.onclick=()=>copyPageLink(share,links,"teach");
      // A view change is still part of this teaching visit. Copying the
      // address bar and returning with Back must land on the same diagram.
      if (changed && root.isConnected && location.pathname.startsWith("/teach/"+key)) {
        try { replacePath("/teach/"+share); } catch {}
      }
      const first=point("Show reasoning",reason.why);
      const second=h("div",{class:"teach-second",hidden:true},h("span",{class:"label"},"Change one thing"),
        h("h2",{},reason.change),point("Check reasoning",reason.answer));
      root.classList.remove("revealed");
      first.ontoggle=()=>{
        if(!first.isConnected)return;
        const control=first.firstChild;
        const y=control.getBoundingClientRect().top;
        control.textContent=first.open?"Hide reasoning":"Show reasoning";
        root.classList.toggle("revealed",first.open);
        second.hidden=!first.open;
        if(!first.open)second.querySelector("details").open=false;
        // Some drawings have a live explanation directly below the controls.
        // Keep the disclosure in reach when this explanation changes height.
        if(y>0 && y<innerHeight)window.scrollBy({top:control.getBoundingClientRect().top-y,behavior:"instant"});
      };
      prompts.replaceChildren(first,second);
      sources.replaceChildren(h("span",{class:"label"},"Sources"));
      for(const ref of citationLinks(reason.source)) {
        sources.append(ref.url?h("a",{href:ref.url,target:"_blank",rel:"noopener",title:ref.title},ref.chapter+" ↗"):
          h("span",{},ref.book==="POH"?pohLocator(ref.secs):ref.chapter));
      }
      if(sources.childElementCount===1)sources.append(h("span",{},reason.source));
    }
    sync();
    view.addEventListener("lesson-pane",sync);
    followInspection(view,cases,questions,sync);
  };
}
