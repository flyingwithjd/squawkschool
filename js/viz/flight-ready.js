// A new plan can remove one risk while leaving three reasons to wait.
// Treat the changes as independent what-ifs, never an airworthiness score.
import {chips} from "./base.js?v=c2f8d58401";
import {h} from "../core/util.js?v=c2f8d58401";
import {weatherWindow} from "./weather-window.js?v=c2f8d58401";
import {onRamp,edge,metal,steel,shadow,ridges,pine,hangar,mast,halo,bearing} from "./drafting.js?v=c2f8d58401";
import {path,box,group,many,dot,label,line,ink,dim,gold,blue,green} from "./plot.js?v=c2f8d58401";

const choices=[
  ["rest","Rest overnight","Pilot","Tired","Rested"],
  ["fuel","Refuel","Aircraft","Low fuel","Fueled"],
  ["weather","Fog clears","Environment","Fog","Clear"],
  ["ride","Arrange a ride","Pressure","Waiting","Has ride"],
];

function apron(clear){
  const mist=(y,dx,opacity)=>`<g opacity="${opacity}">${group(
    path("M-48 12Q37 -15 67 0Q107 -12 140 -2Q157 -22 180 -8Q213 -28 251 -5Q285 -17 304 -3Q331 -9 412 -16V48H-48Z","none",0,"#94afca"),dx,y)
  }</g>`;
  return box(0,0,360,126,clear?"#123452":"#28445e","none",0)+
    (clear?halo(281,32,45)+dot(281,32,9,"#fbe6a3"):mist(27,-29,.24))+
    ridges(65,42)+many(56,i=>pine(i*6.63,67,.27+(i*17%13)*.034))+
    (clear?"":mist(37,32,.62))+box(0,66,360,58,"#162739","none",0)+
    mast(18,67,.98)+hangar(52,70,1.34)+hangar(95,70,.93)+hangar(264,70,.81)+hangar(297,72,1.4)+
    many(6,i=>line(16+i*59,68,-122+i*122,123,edge,.6))+
    many(4,i=>line(0,67+3*i*i,360,67+3*i*i,edge,.6))+
    path("M0 88H133Q143 88 154 91L246 121",gold,1.35)+
    (clear?"":mist(57,-11,.55)+mist(74,18,.22))+
    onRamp(182,111,199,false,true)+
    box(9,7,116,25,shadow,edge)+label(67,24,clear?"Clear skies":"Morning fog",ink,"middle",15);
}

const moon=ok=>path("M6 -21A16 16 0 1 0 17 6A18 18 0 0 1 6 -21Z",blue,1,ok?steel:"#182c43")+
  many(3,i=>dot(16+6*i,-8-i*6,1.2,i===1?gold:metal))+
  many(8,i=>box(-27+i*7,14,5,6,ok?green:i<3?gold:"#20354d",edge,1));

function dial(ok){
  const pos=angle=>bearing(0,1,angle,18);
  return dot(0,1,25,"#17283b",edge)+dot(0,1,21,shadow,steel)+
    many(9,i=>line(...pos(-88+22*i),...bearing(0,1,-88+22*i,i%2?15:13),i<2?gold:metal,1.1))+
    label(-13,15,"E",dim,"middle",12)+label(13,15,"F",dim,"middle",12)+
    line(0,1,...pos(ok?44:-72),ok?green:gold,2.4)+dot(0,1,3.1,ink,shadow);
}

const cloud=ok=>ok?dot(0,0,10,"#f6db95",gold)+many(12,i=>
  line(...bearing(0,0,30*i,15),...bearing(0,0,30*i,22),gold,1.65)):
  path("M-17 1C-30 -2 -21 -15 -13 -12C-10 -24 6 -23 9 -13C18 -16 18 -7 21 -7C27 -6 25 2 17 1Z",metal,1.2,"#4a657e")+
  many(4,i=>line(-23+5*(i%2),6+i*5,16+5*(i%2),6+i*5,dim,1.6));

const phone=ok=>box(-17,-23,30,47,"#18283b",metal,5)+box(-14,-17,24,34,shadow,edge,2)+
  line(-6,-20,2,-20,metal)+dot(-2,20,1.3,metal)+
  path("M-8 -11H22V7H3L-4 12V7H-8Z",ok?green:gold,1.3,ok?"#174139":"#4b3723")+
  (ok?path("M0 -2L5 3 15 -7",green,2):many(3,i=>dot(6*i,-1,1.4,gold)));

export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"flight-ready","Rework the trip",219,"PHAK 2");
  const grid=h("div",{class:"task-grid"}),status=h("span",{class:"label","aria-live":"polite"});
  F.ctrl.append(status,grid);
  const items=choices.map(([id,name,area])=>{
    const item=chips(grid,[[id,name]],initial?.[id]===true?id:null,render,{label:name,toggle:true});
    item.el.firstElementChild.append(h("small",{},area));
    return item;
  });
  function render(){
    const done=items.map(x=>!!x.value);
    const [rest,fuel,clear,ride]=done;
    const names=choices.map((d,i)=>d[done[i]?4:3]);
    const picture=apron(clear)+box(0,119,360,101,shadow,"none",0)+line(0,119,360,119,edge)+
      many(4,i=>{
        const x=45+i*90, color=done[i]?green:gold;
        return (i?line(x-45,127,x-45,211,edge,.9):"")+
          (done[i]?box(x-42,123,84,92,"#112b2d","#2b5751",5)+
            group(dot(0,0,9,shadow,green)+path("M-4 0L-1 3 5 -4",green,2),x+30,135):"")+
          group([moon,dial,cloud,phone][i](done[i]),x,157)+
          label(x,206,names[i],color,"middle",15);
      });
    const pending=choices.filter((_,i)=>!done[i]).map(x=>x[2]);
    status.textContent=pending.length===4?"PAVE · Change one thing":
      pending.length===0?"PAVE · Recheck the flight":
      pending.length===1?"1 concern remains":pending.length+" concerns remain";
    const title=pending.length?"Wait on the ground":"Assess the new flight";
    const reason=pending.length===4?"A friend is waiting. You’re tired, short of fuel for the trip and the route is fogged in. What would refueling alone change?":
      pending.length?"Still to address — "+pending.join(", ")+". "+
        (!ride?"Arrange another ride so the decision can wait.":!rest?"Get real rest. A quiet cockpit can make fatigue harder to notice.":
          !fuel?"Check the usable fuel against the trip, alternatives and reserve.":"Wait for suitable weather along the entire route."):
        "Your friend has a ride, you’re rested, the tanks have been serviced and the fog has lifted. What else might have changed while you waited?";
    const tip=!clear&&!fuel?"Fog may force a diversion. Low fuel can put a better airport out of reach.":
      !clear?"More fuel can give you options. It can’t make a fogged-in route suitable for VFR.":
      !fuel?"Even in clear weather, you need fuel to get there with a safe reserve.":
      !rest||!ride?"Check the pilot and the pressure even with a ready airplane and good weather.":
      "Repeat PAVE. Get current weather and NOTAMs, check your fitness, verify fuel, loading and performance, and compare the trip with your limits.";
    draw(picture,names.join(", ")+". "+title+".",title,reason,tip);
  }
  render();
  return F;
}
