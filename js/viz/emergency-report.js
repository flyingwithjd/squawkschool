// Separate two later report requests from the immediate ATC notification.
// Only the duties under these sections are compared. Other rules can apply.
import {chips} from "./base.js?v=ca0d48736e";
import {weatherWindow} from "./weather-window.js?v=ca0d48736e";
import {aircraft,overhead,halo,hangar,edge,steel,metal,shadow} from "./drafting.js?v=ca0d48736e";
import {path,line,box,group,label,dot,many,grid,ink,dim,blue,gold} from "./plot.js?v=ca0d48736e";

function priorityScene(){
  return label(14,23,"Priority to land",ink,"start",16)+label(346,23,"No rule deviation",blue,"end",15)+
    grid(0,36,360,114,10,3)+
    path("M35 150H196L219 138H371V153H-10Z",steel,1,"#142436")+
    box(174,136,197,7,"#44576e",edge,0)+many(15,i=>halo(179+i*13,135,7,metal))+
    line(6,115,175,132,gold,1.6,"6 5")+
    aircraft(106,87,183,2)+hangar(240,134,1.04)+
    group(path("M-7 0 -5 -30H5L7 0Z M-13 -30 -17 -44H17L13 -30Z",metal,1.3,"#174475")+
      path("M-19 -45L-6 -50H6L19 -45Z M-16 -29H16M0 -50V-57M-6 -43L-4 -31M6 -43L4 -31",steel,1.5)+
      halo(0,-57,10)+many(3,i=>path("M"+(-24-i*7)+" "+(-58-i*3)+"q-10 "+(11+3*i)+" 0 "+(22+6*i),gold,1.25)),306,134);
}
function deviation(){
  return label(14,23,"Rule deviation",ink,"start",16)+label(346,23,"Immediate action",blue,"end",15)+
    grid(0,36,360,114,10,3)+
    many(4,i=>path(`M${139+i*26} 160q20 -34 58 -38t70 -35q30 -50 117 -37`,edge,1))+
    line(3,111,361,111,steel,1.8,"5 5")+label(345,134,"Original route",dim,"end",15)+
    path("M4 111H97Q144 111 175 85L235 39",gold,2.2)+
    path("M222 40L235 39 231 52",gold,2.2)+overhead(152,93,118,60);
}
function requestSlip(priority,requested){
  const sent=priority?"ATC":"FAA";
  return box(8,158,344,49,shadow,edge,7)+
    path("M21 172H52V193H21Z M21 172L36.5 184 52 172 M21 193L32 182M52 193L41 182",requested?gold:steel,1.35)+
    label(64,188,requested?sent+" requests a report":"No "+sent+" request",requested?gold:dim,"start",16);
}

export function reportCase(priority,requested){
  if(priority)return {
    summary:"ATC gives emergency priority without a rule deviation.",
    title:requested?"48 hours from the emergency":"No automatic 48-hour report",
    detail:requested?"ATC asked for a report. Send the details to the manager of the facility that gave you priority. The AIM counts the 48 hours from the emergency.":
      "ATC gave you priority and you followed the rules. Section 91.123(d) makes the detailed report conditional on an ATC request.",
    source:"14 CFR 91.123(d) · AIM 4-4-10"
  };
  return {
    summary:"An in-flight emergency requires immediate action and deviation from a Part 91 rule.",
    title:requested?"Write to the FAA as requested":"No automatic written report",
    detail:requested?"Report the deviation in writing to the FAA. Section 91.3(c) specifies no fixed 48-hour deadline. Follow the request.":
      "You used emergency authority only as far as necessary. A written deviation report under §91.3(c) is required if the FAA requests one.",
    source:"14 CFR 91.3(b)–(c)"
  };
}

export function mount(host,{draft={}}={}){
  const {F,draw}=weatherWindow(host,"pic-report","After an emergency",215,"Part 91");
  let priority=draft.priority??true,requested=draft.requested??true;
  chips(F.ctrl,[[1,"ATC priority"],[0,"Rule deviation"]],+priority,v=>{priority=!!v;render();},{label:"What happened?"});
  chips(F.ctrl,[[0,"No request"],[1,"Report requested"]],+requested,v=>{requested=!!v;render();},{label:"Report request"});
  function render(){
    Object.assign(draft,{priority,requested});
    const {summary,title,detail,source}=reportCase(priority,requested);
    draw((priority?priorityScene():deviation())+requestSlip(priority,requested),
      summary+(requested?" Report requested.":" No request."),title,detail,
      "Tell ATC as soon as possible about a deviation from a clearance or instruction. Get an amended clearance if needed. "+source+" · §91.123(c)");
  }
  render();
  return F;
}
