// US civil airplane taxiing for departure. The wingtip strikes a hangar.
import {chips,slider} from "./base.js?v=c2f8d58401";
import {weatherWindow} from "./weather-window.js?v=c2f8d58401";
import {path,box,dot,grid,label,line,many,dim,ink,gold,red,blue,num} from "./plot.js?v=c2f8d58401";
import {edge,metal,steel,halo,overhead,shadow} from "./drafting.js?v=c2f8d58401";

export function decision(spar,cost) {
  const above=cost>25000;
  const rule=above?"The hangar damage alone exceeds $25,000.":cost===25000?
    "Exactly $25,000 doesn’t exceed the threshold.":"The hangar estimate is below the threshold.";
  return {
    notify:spar||above, report:spar?"Within 10 days":"On request",
    title:spar?"An accident":"Wingtip damage only",
    detail:rule+" "+(spar?
      "The weakened spar needs replacement. That alone makes this an accident. Call now and file within 10 days, even without a request.":
      "Damage limited to the wingtip is excluded from substantial damage. "+(above?
        "Notify immediately. File an incident report if an authorized NTSB representative requests it.":
        "On these facts no immediate NTSB call is required. Have the airplane evaluated before further flight."))
  };
}

export function mount(host,{draft={}}={}){
  const {F,draw}=weatherWindow(host,"hangar-hit","Taxi for departure",246,"49 CFR 830");
  let cost=draft.cost??25000,spar=draft.spar??false;
  chips(F.ctrl,[[0,"Wingtip only"],[1,"Buckled spar"]],+spar,v=>{spar=!!v;render();},{label:"Damage to the airplane"});
  slider(F.ctrl,{label:"Hangar repair",min:22000,max:28000,step:500,value:cost,fmt:n=>"$"+num(n),oninput:v=>{cost=v;render();}});
  function render(){
    Object.assign(draft,{cost,spar});
    const d=decision(spar,cost), color=cost>25000?red:gold, x=180+(cost-25000)*.05;
    const stages=grid(0,0,360,131,12,4)+
      path("M14 116H123L149 96V0",edge,1.4)+path("M91 132Q105 118 98 86",gold,1.8)+
      path("M156 131V79H160V68H158V0H226V131Z",metal,1.2,"#20354c")+
      many(17,i=>line(162,5+7.5*i,222,5+7.5*i,edge))+
      path("M190 0V131 M194 0V131",metal,1.4)+line(224,0,224,131,steel,1)+
      overhead(97,85,153,-10)+halo(158,54,23,gold)+dot(158,54,7,shadow,gold,1.8)+
      (spar?path("M118 59L127 57L132 52L137 57L151 53",red,3)+
        path("M132 50L113 25H15",red,1.4):path("M153 48L128 25H15",gold,1.4))+
      label(15,19,spar?"Buckled spar":"Wingtip only",spar?red:gold,"start")+
      path("M163 49L183 27H240",gold,1.45)+label(244,32,"Hangar",gold,"start")+
      path("M164 58L215 73H338",gold,1.2)+label(338,64,"Repair",dim,"end",14)+
      label(338,94,"$"+num(cost),color,"end",18)+label(338,118,"No injuries",dim,"end",14);
    const scale=line(30,151,330,151,edge,2)+line(180,151,330,151,red,2)+
      many(13,i=>line(30+i*25,146,30+i*25,156,i===6?ink:steel,1.4))+
      dot(x,151,7,shadow,color,2)+dot(x,151,3,color)+
      label(30,176,"$22k",dim)+label(180,176,"$25,000",ink)+label(330,176,"$28k",dim);
    const result=(x,k,v,c)=>box(x,187,164,54,shadow,edge,6)+label(x+82,207,k,dim,"middle",14)+label(x+82,230,v,c,"middle",16);
    draw(stages+scale+result(12,"Notify now?",d.notify?"Yes":"No",d.notify?gold:ink)+result(184,"Written report",d.report,spar?gold:blue),
      (spar?"Buckled spar":"Wingtip damage only")+", no injuries. Hangar repairs $"+num(cost)+". Immediate notification "+(d.notify?"required.":"not required.")+" Written report "+d.report.toLowerCase()+".",
      d.title,d.detail,"Repairable hangar. No injuries or other triggers. §§830.2, 830.5 and 830.15.");
  }
  render();
  return F;
}
