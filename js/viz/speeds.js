// C172S NAV III, 172SPHAUS-03 §§2, 4 and 5. Separate the handbook's
// discrete weight/VA pairs from the illustrative lift/weight experiment.
// The final-approach check compares conditions. It never predicts distance.
import {frame,row,chips,slider} from "./base.js?v=9607af86fd";
import {wingSection} from "./wing-section.js?v=9607af86fd";
import {s} from "../core/util.js?v=9607af86fd";
import {ink,dim,blue,gold,green,red,bg,muted,grid,group,line,path,label,box,many,arrow,dot,num} from "./plot.js?v=9607af86fd";
import {edge,steel,metal,halo,tailView,ridges,pine,hangar,aircraft} from "./drafting.js?v=9607af86fd";

const loads=[[2550,105],[2200,98],[1900,90]];
const finals=[
  ["full","Full flaps",60,70,"Normal · full flaps"],
  ["up","Flaps up",65,75,"Normal · flaps up"],
  ["short","Short field",61,61,"Short · full flaps"]
];
const lb=v=>num(v)+" lb";
const back=box(0,0,360,268,"#0c1827","none",0);
const mark=(x,y,c)=>dot(x,y,5,bg,c,1.6)+dot(x,y,1.8,c);
const loadBase=back+grid(0,0,360,170,18,8)+
  tailView(180,95,0,.93)+
  box(0,171,360,97,"#101f30","none",0)+line(0,171,360,171,edge,1)+
  label(16,195,"Load factor",dim,"start",15)+label(344,195,"Published VA",dim,"end",15)+
  line(180,188,180,249,edge)+
  many(13,i=>line(22+i*26,164,22+i*26,168,steel));

function loadView(weight,lift,va){
  const n=lift/weight;
  // Distributed upward arrows and the opposing weight vector use a common
  // scale per quantity. The vector sketch is a force snapshot in a pull-up.
  const wing=sgn=>many(5,i=>{
    const x=180+sgn*(38+i*21),y=78-i*.58,h=(lift/6500)*(33+16*Math.cos(i*.36));
    return arrow(x,y,x,y-h,blue,2.1,6);
  });
  const base=112, wt=base+weight/62;
  return loadBase+wing(-1)+wing(1)+label(180,18,"Lift  "+lb(lift),blue,"middle",15)+
    arrow(180,base,180,wt,gold,2.8,7)+label(196,151,lb(weight),gold,"start",15)+
    label(15,233,n.toFixed(2)+" g",ink,"start",26)+label(344,233,va+" KIAS",gold,"end",24)+
    box(17,247,145,6,bg)+box(17,247,145*n/3.8,6,blue)+
    box(199,247,145,6,bg)+box(199,247,145*va/105,6,gold);
}

const scene=back+grid(0,0,360,141,18,7)+ridges(140,39)+
  many(26,i=>pine(4+14*i,139+(i%4),.4+.26*Math.cos(i*5),edge))+
  hangar(268,134,1.18)+hangar(309,134,.78)+
  path("M0 135L107 132L202 138H360V161H0Z",edge,1,"#1c3443")+
  path("M135 142H360V159H128Z",steel,.85,"#2f4157")+
  line(136,143,360,143,dim)+line(131,157,360,157,steel)+
  many(6,i=>path(`M139 ${144.5+i*2}h12`,ink,1.24))+
  many(7,i=>line(160+i*30,150,171+i*30,150,dim,1.7))+
  many(6,i=>halo(150+i*39,142,6,i?metal:green))+
  path("M0 29L55 50M199 104L311 146",blue,1.5)+
  line(134,89,134,143,dim,1.4,"4 3")+line(127,89,140,89,dim,1.4)+
  box(140,102,53,23,bg,"none",4)+label(145,119,"50 ft",ink,"start",15)+
  aircraft(117,73,119,2).repeat(2)+
  path("M128 65L153 46H210",steel,1.1)+dot(128,65,2.2,gold)+
  box(209,36,134,58,"#101f30",edge,6)+
  line(0,161,360,161,edge)+
  box(0,162,360,106,"#101f30","none",0)+label(17,186,"POH",dim,"start",15);
const at=speed=>28+(speed-50)*304/35;

function finalView([id,,lo,hi,title],speed){
  const delta=speed-Math.min(hi,Math.max(lo,speed));
  const c=delta===0?green:gold;
  const a=at(lo),b=at(hi),x=at(speed);
  const target=lo===hi?lo:lo+"–"+hi;
  const check=delta?Math.abs(delta)+" kt "+(delta>0?"high":"low"):id==="short"?"At chart speed":"In range";
  const angle=id==="up"?0:30;
  return {delta,check,target,angle,art:scene+label(17,24,title,ink,"start",15)+
    group(wingSection(angle),213,42)+label(330,83,angle+"°",gold,"end",15)+
    label(343,24,check,c,"end",15)+
    label(343,186,target+" KIAS",green,"end",16)+
    line(28,226,332,226,steel,1.5)+
    (lo!==hi?box(a,221,b-a,10,"#326059",green,3):mark(a,226,green))+
    many(36,i=>line(at(i+50),232,at(i+50),i%5?235:240,metal,i%5?.9:1.4))+
    many(8,i=>label(at(50+5*i),256,50+i*5,dim,"middle",14))+
    label(x,210,speed,c,"middle",17)+path(`M${x-6} 214h12l-6 7Z`,c,1,c)};
}

export function mount(host,{mode="load",draft={}}={}){
  const load=mode==="load";
  const f=frame(host,{cls:"capin speed-check",heading:true,corners:{
    tl:load?"Pull-up · normal category":"Final · calm air",tr:load?"POH 2":"2,550 lb"
  }});
  const art=s("svg",{viewBox:"0 0 360 268",role:"img"},f.stage);
  const choices=load?loads.map(([w])=>[String(w),lb(w)]):finals.map(([id,label])=>[id,label]);
  const selected=choices.find(([id])=>id===draft.option)?.[0]||choices[0][0];
  const select=chips(row(f.ctrl),choices,selected,draw,{label:load?"Airplane weight":"Procedure and flaps"});
  const variable=slider(row(f.ctrl),{...(load?{
    label:"Lift",min:3000,max:6500,step:100,value:draft.amount??5100,fmt:lb
  }:{
    label:"Speed",min:50,max:85,value:draft.amount??69,fmt:v=>v+" KIAS"
  }),oninput:draw});
  function draw(){
    const v=variable.value;
    if(load){
      const [wt,va]=loads.find(([w])=>String(w)===select.value);
      art.innerHTML=loadView(wt,v,va);
      f.caption("Lift divided by weight",lb(v)+" ÷ "+lb(wt)+" = "+(v/wt).toFixed(2)+" g");
      art.setAttribute("aria-label",`At ${lb(wt)} with ${lb(v)} of lift, load factor is ${(v/wt).toFixed(2)} g and handbook VA is ${va} KIAS.`);
      f.explain("Keep lift fixed and switch weights. The lighter airplane sees more g from the same pull-up lift. Move only the lift slider and watch which number stays put. The handbook sets VA by weight.");
    }else{
      const selected=finals.find(([id])=>id===select.value);
      const {delta,art:picture,target,check,angle}=finalView(selected,v);
      const short=select.value==="short";
      art.innerHTML=picture;
      art.setAttribute("aria-label",`${selected[4]} (${angle}°) at ${v} KIAS. Handbook ${target} KIAS. ${check}.`);
      f.caption(short?"Short-field chart · 50 ft":"Published normal range",v+" KIAS · "+check);
      f.explain(delta>0?"Extra speed can add float and eat into braking room. "+(short?"The chart assumes 61 KIAS at 50 ft. A different speed changes that assumption.":"If the approach is unstable, go around."):
        delta<0?"Below the reference speed you have less margin against an increase in angle of attack. A runway that looks short is no reason to fly below the published target.":
        short?"The speed matches. Also check wind, weight, runway conditions, technique and safety margin before counting on any distance.":
        select.value==="up"?"This speed fits the flaps-up range. Changing flap position changes lift, drag and the reference speed. Check which flap setting the distance chart assumes.":
        "This speed fits the normal range. Keep it fixed and select <strong>Short field</strong> to compare it with the speed used for the landing chart.");
    }
  }
  f.on(()=>Object.assign(draft,{option:select.value,amount:variable.value}));
  draw();
  return f;
}
