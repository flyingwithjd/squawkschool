// PHAK 10. A fictional trainer on the ground. Only the two passengers
// change stations. All other loads (including the pilot) stay in place.
import {chips} from "./base.js?v=d1044e3f4b";
import {weatherWindow} from "./weather-window.js?v=d1044e3f4b";
import {box,label,path,dot,line,group,many,arrow,dim,gold,ink,blue,bg} from "./plot.js?v=d1044e3f4b";
import {metal,edge,steel,shadow} from "./drafting.js?v=d1044e3f4b";

const front=37,rear=73;
const fixedWeight=1680, fixedMoment=fixedWeight*42;
const pairs={same:[160,160],a:[180,140],b:[140,180]};
export function swapResult(pair) {
  const [a,b]=pairs[pair];
  const weight=fixedWeight+a+b;
  const before=fixedMoment+a*front+b*rear,after=fixedMoment+b*front+a*rear;
  return {a,b,weight,initial:before/weight,final:after/weight,moment:after-before,shift:(after-before)/weight};
}

const seat=(x,y)=>group(
  box(-32,-22,54,44,"#142a42",steel,6)+
  box(-26,-17,38,34,"#203751",edge,6)+
  many(6,i=>line(i*5-20,-15,i*5-20,15,edge,.7))+
  path("M22 -21l4 6v30l-4 6h-6l2 -12V-9l-2 -12Z",steel,1.1,"#213d5a")+
  box(20,-10,9,20,"#20374d",steel,3),x,y);

// Looking down with the nose to the left. The pilot is on the left side.
function occupant(x,y,color,fill,flying=false){
  const legs=path("M-47 -11L-16 -14H5V14H-16L-47 11V5L-20 0L-47 -5Z",color,.9,fill)+
    path("M-50 -12h7v9h-6q-4 0-1-9M-50 12h7V3h-6q-4 0-1 9",color,1,shadow);
  const arms=flying?"M-1 -16L-17 -19L-37 -12M-1 16L-17 19L-37 12":"M-1 -16L-18 -18L-25 -3M-1 16L-18 18L-25 3";
  return group(legs+path(arms,color,7)+path(arms,fill,5)+
    many(2,i=>dot(flying?-37:-25,(2*i-1)*(flying?12:3),2.8,color))+
    path("M-9 -16Q4 -24 12 -15V15Q3 23 -9 16Z",color,1.2,fill)+
    path("M8 -15L-15 13M-15 -12V13",color,1.8)+
    dot(1,0,10,shadow,color,1.6)+
    path("M-1 -10Q9 -7 9 0T-1 10",color,2.2)+
    box(-4,-12,9,4,fill,color,1.3)+box(-4,8,9,4,fill,color,1.3)+
    path("M-3 10Q-14 11 -13 3",color,1.3)+dot(-13,2,1.8,color),x,y);
}

function cabin(){
  return path("M7 79Q18 40 67 33H238Q296 33 352 60V142Q296 169 238 169H67Q18 162 7 123Z",steel,1.5,"#172c42")+
    path("M18 81Q27 52 72 45H241Q290 45 340 65V137Q290 157 241 157H72Q27 150 18 121Z",edge,1.4,"#0d1c2e")+
    many(2,i=>group(
      path("M53 38H152M164 38H256L295 44",steel,1.1)+
      path("M73 38H141M181 38H244",metal,2.5)+
      many(4,j=>dot(153+4*j,38,1,dim))+
      path("M55 84H270M55 49H270",edge,.9),0,68*i))+
    path("M45 51Q8 101 45 151V51Z",metal,1.2,"#183b55")+
    line(20,101,278,101,edge,1)+box(39,58,12,86,"#162b41",metal,3)+
    many(8,i=>dot(45,66+10*i,2.9,shadow,steel))+
    many(2,i=>group(path("M0 0H16M22 -13H16V13H22",dim,2.4)+dot(16,0,3.8,bg,dim),51,69+i*64))+
    box(67,95,108,12,"#122439",edge,4)+
    many(3,i=>line(74+i*6,98,74+i*6,104,dim,1.6))+
    path("M277 50V152M286 53V149M291 57L328 131M291 145L328 71",edge,1)+
    box(297,84,28,34,"#14263a",steel,4)+
    path("M301 84V118M321 84V118M307 84V80H315V84",steel,1.7)+
    seat(108,69)+seat(108,133)+seat(234,69)+seat(234,133)+
    occupant(108,133,metal,"#37506a",true)+
    label(170,139,"Pilot",dim,"middle",14);
}

function diagram(s,swapped){
  const frontA=!swapped, cg=swapped?s.final:s.initial;
  function person(x,a){
    const c=a?gold:blue;
    return occupant(x,69,c,a?"#684623":"#214867")+
      line(x,25,x,52,c,1.3,"3 2")+
      label(x,19,(a?"A · "+s.a:"B · "+s.b)+" lb",c,"middle",16);
  }
  // CG motion is less than one inch. A separate enlarged scale keeps it
  // measurable without faking the travel on the drawing of the cabin.
  const x=v=>24+(v-43)*156;
  const mark=x(cg),start=x(s.initial);
  return cabin()+person(108,frontA)+person(234,!frontA)+
    label(108,188,"Front · 37 in",dim,"middle",14)+label(234,188,"Rear · 73 in",dim,"middle",14)+
    box(6,197,348,84,"#0e1c2c",edge,6)+
    label(18,217,"CG · enlarged",dim,"start",14)+
    label(341,217,cg.toFixed(2)+" in",gold,"end",17)+
    line(x(43),246,x(45),246,steel,1.2)+
    many(21,i=>line(x(43+i/10),246,x(43+i/10),i%5?251:256,dim,1.1))+
    many(5,i=>label(x(43+i/2),272,43+i/2,dim,"middle",14))+
    (swapped&&s.shift?dot(start,235,4,shadow,dim,1.6)+arrow(start+Math.sign(s.shift)*7,235,mark-Math.sign(s.shift)*11,235,gold,1.6):"")+
    group(path("M-7 -15H7L0 -2Z",gold,1,gold),mark,246);
}

export function mount(host,{draft={},initial}={}){
  const {F,draw}=weatherWindow(host,"seat-swap","Practice cabin",288,"2,000 lb");
  const pair=chips(F.ctrl,[["same","Equal"],["a","A heavier"],["b","B heavier"]],draft.pair||initial?.pair||"same",()=>{
    position.set("before");
    render();
  },{label:"Passenger weights"});
  const position=chips(F.ctrl,[["before","Before"],["after","Swap seats"]],draft.position||"before",render,{label:"Compare the two seating plans"});
  function render(){
    const s=swapResult(pair.value);
    const swapped=position.value==="after", dir=s.shift>0?"aft":"forward";
    draft.pair=pair.value;
    draft.position=position.value;
    const alt=`Front seat, ${swapped?"B, "+s.b:"A, "+s.a} lb at 37 inches. Rear seat, ${swapped?"A, "+s.a:"B, "+s.b} lb at 73 inches. Balance point ${(swapped?s.final:s.initial).toFixed(2)} inches aft of the datum.`;
    const fixed="The pilot, fuel and everything else stay fixed at a combined 1,680 lb and an arm of 42 in.";
    if(!swapped){
      draw(diagram(s,false),alt,"Which way will the CG move?","Two passengers plan to swap seats before departure. Predict the shift, then select Swap seats.",fixed);
    }else if(!s.shift){
      draw(diagram(s,true),alt,"Same balance point","Both seats still carry 160 lb. The two changes in moment cancel. Try A heavier and swap again.",fixed);
    }else{
      draw(diagram(s,true),alt,"CG moves "+Math.abs(s.shift).toFixed(2)+" in "+dir,
        "The net effect is 40 lb moving 36 in "+dir+". That "+(s.shift>0?"adds":"removes")+" 1,440 lb-in of moment. Divide by 2,000 lb to find the shift.",
        "The open circle marks the original CG. Check the new loading against the airplane’s limits.");
    }
  }
  render();
  return F;
}
