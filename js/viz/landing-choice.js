// Two independent questions in AFH 18. These are classifications of completed
// landings, not advice on which surface to choose or when to ditch.
import {chips} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {box,dot,label,line,many,path,dim,ink,gold,red,blue,bg} from "./plot.js?v=c7741bf882";
import {aircraft,edge,steel,ridges,hangar,pine} from "./drafting.js?v=c7741bf882";
import {sea} from "./weather-art.js?v=c7741bf882";

function diagram(forced,water){
  const c=forced?red:gold;
  const backdrop=water ?
    sea(0,144,360)+box(0,154,360,16,"#193148","none",0)+
    many(19,i=>line((i*53)%337,156+i%4*3,(i*53)%337+19,156+i%4*3,steel,.78))+
    path("M22 135H70L57 144H29Z M33 135V124H49L57 135M40 124V114M37 117H44",dim,1.2,bg):
    ridges(144,28)+many(17,i=>pine(i<8?5+i*8:301+(i-8)*7,144,.64+(i*13%5)*.12))+
    hangar(16,144,1.28)+
    path("M0 144H360V170H0Z","#426768",1,"#183136")+
    many(23,i=>line(132+i*4,145,i*17,170,"#365755",.83))+
    line(72,144,268,144,"#8aced4",1.6);
  return backdrop+
    line(13,39,347,39,edge)+label(14,25,"Engine",dim,"start")+
    label(346,25,forced?"Failed":"Running rough",c,"end",17)+
    // The dashed line represents the remaining approach, the upper branch
    // indicates whether level flight was still an option at decision time.
    line(147,75,313,75,forced?edge:blue,1.7,"5 4")+
    (forced ? path("M231 68l15 14M231 82l15-14",red,2.8) : path("M304 70l9 5-9 5",blue,2))+
    label(237,60,forced?"Can’t continue":"Could continue",forced?red:blue)+
    path("M145 80Q189 94 219 122T263 144",gold,1.9)+
    dot(263,144,4,gold,bg)+aircraft(89,78,119,-4)+
    box(0,169,360,37,bg,"none",0)+label(14,193,"Landed on",dim,"start")+
    label(346,193,water?"Water":"A farm field",ink,"end",17);
}
export function mount(host,{draft={}}={}){
  const {F,draw}=weatherWindow(host,"landing-choice","After the flight",206,"AFH 18");
  let forced=draft.failure??0, water=draft.water??0;
  chips(F.ctrl,[[0,"Running rough"],[1,"Power lost"]],forced,v=>{forced=v;render();},{label:"Single engine"});
  chips(F.ctrl,[[0,"Field"],[1,"Water"]],water,v=>{water=v;render();},{label:"Landing surface"});
  function render(){
    draft.failure=forced;
    draft.water=water;
    const title=(forced?"Forced":"Precautionary")+(water?" landing on water":" landing");
    const why=(forced?"The only engine failed. An immediate landing was unavoidable.":"The engine ran unevenly but could still sustain flight. The pilot made a planned landing before the problem got worse.")+
      (water?" Since the airplane came down on water, this was also a ditching.":" The same classification would apply at an airport.");
    draw(diagram(forced,water),title+". "+why,title,why,"These examples classify past events. Surface alone can’t tell you whether flight could continue.");
  }
  render();
  return F;
}
