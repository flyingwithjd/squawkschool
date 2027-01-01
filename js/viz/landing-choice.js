// Two independent questions in AFH 18. These are classifications of completed
// landings, not advice on which surface to choose or when to ditch.
import {chips} from "./base.js?v=9342e66129";
import {weatherWindow} from "./weather-window.js?v=9342e66129";
import {box,dot,label,line,many,path,dim,ink,gold,red,blue,bg} from "./plot.js?v=9342e66129";
import {aircraft,controlTower,edge,halo,steel,ridges,hangar,pine} from "./drafting.js?v=9342e66129";
import {sea} from "./weather-art.js?v=9342e66129";

function runway(){
  // Foreshorten the threshold bars across the strip. Land on the
  // centerline in this view, just past the threshold.
  return ridges(140,22)+many(10,i=>pine(44+i*27,138,.37+(i*13%7)*.037))+
    box(0,137,360,36,"#192e3b",edge,0)+
    hangar(272,139,1.06)+hangar(239,139,.63)+controlTower(316,138,.395)+
    path("M0 156H26L44 140H0Z",steel,1,"#253b51")+
    path("M165 140H360V168H153Z",steel,1.1,"#2e425a")+
    line(164,142,360,142,dim,1)+line(155,165,360,165,dim,1.35)+
    many(6,i=>{const y=144+2.2*i+i*i*.265;return line(169-.4*(y-144),y,182-.36*(y-144),y,ink,1.25+i*.18);})+
    many(5,i=>line(198+i*37,152.5,216+i*37,152.5,ink,1.65))+
    many(6,i=>halo(170+i*33,140,5,ink)+halo(154+i*39,167,7,ink))+
    line(82,145,82,121,dim,1.4)+path("M82 121L105 125L102 129L82 127Z",steel,1.1,"#ab5238")+
    path("M89 123V127M96 124V128",ink,2);
}

function bay(){
  return sea(0,144,360)+box(0,154,360,16,"#193148","none",0)+
    many(19,i=>line((i*53)%337,156+i%4*3,(i*53)%337+19,156+i%4*3,steel,.78))+
    path("M23 134L52 135 73 131Q68 141 58 144H29Z",dim,1.25,"#17293d")+
    path("M30 134V130H36V122H50L55 130H59V134M34 122H51M39 124V128H51L49 124ZM42 122V112M37 116H47",dim,1.1,bg)+
    dot(42,112,1.5,ink)+path("M30 141H59L65 138",steel,1.4)+
    path("M28 146H62M32 149H54M34 153H41M45 153H52M38 158H49",edge,1.4);
}

function diagram(forced,surface){
  const airport=surface==="airport",water=surface==="water",y=airport?152.5:144;
  const c=forced?red:gold;
  const backdrop=airport?runway():water?bay():
    ridges(144,28)+many(17,i=>pine(i<8?5+i*8:301+(i-8)*7,144,.64+(i*13%5)*.12))+
    hangar(16,144,1.28)+
    path("M0 144H360V170H0Z","#426768",1,"#183136")+
    many(23,i=>line(132+i*4,145,i*17,170,"#365755",.83))+
    line(72,144,268,144,"#8aced4",1.6);
  return backdrop+
    line(13,39,347,39,edge)+label(14,25,"Engine",dim,"start")+
    label(346,25,forced?"Failed":"Running rough",c,"end",17)+
    // The dashed branch shows whether level flight was still an option.
    line(147,75,313,75,forced?edge:blue,1.7,"5 4")+
    (forced ? path("M231 68l15 14M231 82l15-14",red,2.8) : path("M304 70l9 5-9 5",blue,2))+
    label(237,60,forced?"Can’t continue":"Could continue",forced?red:blue)+
    path(`M145 80C191 88 210 ${y} 263 ${y}`,gold,1.9)+
    dot(263,y,4,gold,bg)+aircraft(89,78,119,-4)+
    box(72,111,127,23,bg)+label(135,127,forced?"Forced":"Precautionary",gold)+
    box(0,169,360,37,bg,"none",0)+label(14,193,"Landed on",dim,"start")+
    label(346,193,water?"Water · ditching":airport?"A runway":"A farm field",ink,"end",17);
}
export function mount(host,{draft={},initial}={}){
  const {F,draw}=weatherWindow(host,"landing-choice","After the flight",206,"AFH 18");
  let forced=draft.failure??initial?.failure??0,surface=draft.surface??initial?.surface??"field";
  chips(F.ctrl,[[0,"Running rough"],[1,"Power lost"]],forced,v=>{forced=v;render();},{label:"Single engine"});
  chips(F.ctrl,[["field","Field"],["water","Water"],["airport","Runway"]],surface,v=>{surface=v;render();},{label:"Landing surface"});
  function render(){
    Object.assign(draft,{failure:forced,surface});
    const water=surface==="water";
    const title=(forced?"Forced":"Precautionary")+(water?" landing on water":surface==="airport"?" landing on a runway":" landing");
    const why=(forced?"The only engine failed. An immediate landing was unavoidable.":"The engine ran unevenly but could still sustain flight. The pilot made a planned landing before the problem got worse.")+
      (water?" Since the airplane came down on water, this was also a ditching.":surface==="airport"?" Reaching pavement didn’t change the reason for landing.":" The same classification would apply at an airport.");
    draw(diagram(forced,surface),title+". "+why,title,why,"These examples classify past events. Surface alone can’t tell you whether flight could continue.");
  }
  render();
  return F;
}
