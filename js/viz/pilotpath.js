// The FAA knowledge test can come before or after first solo. The two
// tracks have to meet at the practical test. Single-engine airplane example.
import {frame} from "./base.js?v=352907c997";
import {h,s} from "../core/util.js?v=352907c997";
import {ink,gold,blue,dim,line,box,path,dot,label,arrow,group,many} from "./plot.js?v=352907c997";
import {metal,steel,edge,shadow,aircraft,hangar,mast} from "./drafting.js?v=352907c997";

const steps=[
  ["stu","Student certificate","Before solo","A dual flight lesson can come first. For an airplane student certificate, be at least 16 and meet the English requirement. Apply early with your instructor. Check medical eligibility separately.","14 CFR 61.83, 61.23"],
  ["solo","First solo","Local test and endorsement","Your instructor tests you on the rules, local procedures and airplane. Review every miss. Demonstrate safe handling and meet the training and endorsement requirements, including the 90-day make-and-model endorsement.","14 CFR 61.87, 61.89"],
  ["know","FAA knowledge test","With an endorsement","This test covers private pilot knowledge. Your instructor can endorse you when you’re ready, even before solo. Bring the results to your instructor and work through each missed topic.","14 CFR 61.35, 61.39, 61.103"],
  ["ppl","Practical test","Private pilot · Age 17+","Check the knowledge test, required training and experience, endorsements and other eligibility. The examiner evaluates knowledge, risk management and flight skills against the ACS.","14 CFR 61.103, 61.109 · FAA-S-ACS-6C"]
];
function drawing(sel) {
  const c=k=>sel===k?gold:metal;
  const node=(k,x,y,art,title)=>`<g data-step="${k}">`+
    dot(x,y,30,sel===k?"#463626":"#152638",c(k),1.4)+group(art,x,y)+title+"</g>";
  const card=box(-19,-13,38,26,shadow,c("stu"),4)+
    dot(-10,-2,3,steel)+path("M-15 7Q-10 -3 -5 7Z",steel,1,steel)+
    line(0,-6,14,-6,c("stu"),1.6)+line(0,-1,10,-1,c("stu"))+line(0,4,7,4,c("stu"));
  const book=path("M0 13Q-10 6 -20 9V-13Q-10 -16 0 -10Q10 -16 20 -13V9Q10 6 0 13Z",c("know"),1.45,shadow)+
    line(0,-10,0,12,c("know"))+many(3,i=>path("M-16 "+(-8+i*5)+"q6 -1 12 2M4 "+(-6+i*5)+"q6 -3 12 -2",steel,1));
  const landing=path("M-10 -17H10L19 17H-19Z",c("ppl"),1.5,shadow)+
    many(3,i=>line(0,-13+i*9,0,-9+i*9,ink,1.45))+line(-12,12,12,12,ink,2);
  return label(14,24,"Flight training",blue,"start",14)+
    line(146,19,346,19,edge,.82)+
    arrow(91,78,135,78,dim,1.5)+
    path("M200 78H226L259 120H270",dim,1.4)+arrow(260,120,270,120,dim,1.5,6)+
    path("M107 194H220L259 155H270",dim,1.4)+arrow(259,155,270,155,dim,1.5,6)+
    node("stu",58,78,card,label(58,129,"Student",c("stu")))+
    node("solo",167,78,aircraft(0,0,49,9),label(167,129,"First solo",c("solo")))+
    node("know",75,194,book,label(75,246,"FAA test",c("know")))+
    node("ppl",295,141,landing,label(295,79,"Practical",c("ppl"))+label(295,100,"test",c("ppl")))+
    label(169,209,"Before or",ink,"middle",14)+label(169,229,"after solo",ink,"middle",14)+
    hangar(251,242,1.1)+mast(313,242,.9)+line(233,242,346,242,edge,1.5)+
    label(14,156,"Ground study",blue,"start",14)+line(143,151,229,151,edge,.82);
}
export function mount(host,{draft={}}={}) {
  const F=frame(host,{cls:"pilotpath",heading:true,corners:{tl:"Training path",tr:"Airplane"}});
  F.stage.style.aspectRatio="360 / 258";
  const svg=s("svg",{viewBox:"0 0 360 258",class:"full",role:"img"},F.stage);
  const list=h("ul",{class:"pp-list","aria-label":"Training milestones"});
  F.ctrl.append(list);
  const name=h("strong"),details=h("p"),src=h("span",{class:"src"});
  F.explainEl.style.display="block";
  F.explainEl.setAttribute("aria-live","polite");
  F.explainEl.append(name,details,src);
  const buttons=steps.map(([key,title])=>{
    const b=h("button",{type:"button",class:"chip",onclick:()=>choose(key)},title);
    list.append(h("li",{},b));
    return b;
  });
  function choose(key) {
    const i=steps.findIndex(a=>a[0]===key), [,title,head,body,source]=steps[i];
    buttons.forEach((button,n)=>{
      button.classList.toggle("on",i===n);
      button.setAttribute("aria-pressed",String(i===n));
    });
    F.root.dataset.reading=draft.sel=key;
    svg.innerHTML=drawing(key);
    svg.setAttribute("aria-label","The student certificate precedes solo. The FAA test can come before or after solo. Both paths meet at the practical test. Selected milestone is "+title+".");
    name.textContent=head;
    details.textContent=body;
    src.textContent=source;
  }
  // The four buttons provide the keyboard equivalent of the drawing.
  svg.onclick=event=>{
    const step=event.target.closest("[data-step]");
    if(step)choose(step.dataset.step);
  };
  choose(draft.sel||"stu");
  return F;
}
