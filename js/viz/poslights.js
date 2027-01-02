// Relative bearing and the three nominal visibility sectors. AFH 11,
// Fig 11-4 and 14 CFR 91.113. A teaching model of level flight. Real
// installations have overlap, masking and additional kinds of lights.
import {frame,slider,chips} from "./base.js?v=c2f8d58401";
import {lightReading} from "./light-reading.js?v=c2f8d58401";
import {h,s} from "../core/util.js?v=c2f8d58401";
import {ink,gold,dim,box,dot,grid,line,group,label,many,path,plane,rad} from "./plot.js?v=c2f8d58401";
import {ridges,overhead,bearing,halo,edge,metal,shadow,steel} from "./drafting.js?v=c2f8d58401";
import {lamps,profileProject,trafficProfile} from "./traffic-profile.js?v=c2f8d58401";
import {bearing as headingText} from "./wind-math.js?v=c2f8d58401";

const colors={red:"#ff7779",green:"#72e4ab",white:ink};
const sector=(start,end,c,on)=>{
  const [x,y]=bearing(0,0,start,78),[a,b]=bearing(0,0,end,78);
  return path(`M0 0L${x} ${y}A78 78 0 0 1 ${a} ${b}Z`,c+"60",.8,c+(on?"25":"08"))+
    path(`M${x} ${y}A78 78 0 0 1 ${a} ${b}`,c+(on?"":"88"),on?2.6:1.2);
};
// The observer faces north. The traffic is straight ahead, with the
// observer to its south. Return lights in the observer's left-to-right order.
export function positionView(hdg){
  const b=(180-hdg+360)%360;
  const head=b===0,aft=b>=110&&b<=250;
  const lights=head?["green","red"]:aft?["white"]:b<110?["green"]:["red"];
  if(head)return {lights,title:"Toward you",
    why:"The other pilot’s right wing is on your left. Green on your left and red on your right can mean a head-on encounter. If approaching head-on or nearly so, both pilots alter course to the right."};
  if(aft)return {lights,title:"Tail in view",
    why:"In this model you’re behind the airplane. Are you closing? If you’re overtaking, the other airplane has priority. Alter course to the right and pass well clear. A lone white light in the real sky needs identification."};
  const red=lights[0]==="red";
  return {lights,title:red?"Left side in view":"Right side in view",
    why:`The ${red?"red light is on the left":"green light is on the right"} wing. From this viewpoint, the airplane is headed toward your ${red?"left":"right"}. Check relative position, bearing and closure before deciding who gives way.`};
}
function plan(hdg,lights){
  const l=lights.includes("red"),r=lights.includes("green"),w=lights.includes("white");
  const rings=group(sector(-110,0,colors.red,l)+sector(0,110,colors.green,r)+sector(110,250,ink,w)+
    line(0,-54,0,-78,metal,1.3)+path("M-4 -73L0 -80 4 -73",metal,1.5)+
    overhead(0,0,137)+Object.entries(lamps).map(([key,[x,z]])=>{
      const c=colors[key];
      const on=lights.includes(key);
      return (on?halo(x*3.05,-z*3.05,15,c):"")+dot(x*3.05,-z*3.05,on?4:2.7,on?c:c+"82",shadow,1.2);
    }).join(""),175,87,hdg);
  // A head-on airplane reverses left and right in the windshield. Name
  // the other pilot's wing at the visible lamp, even as the heading turns.
  const names={green:"Right wing",red:"Left wing",white:"Tail"};
  const pointers=lights.map(key=>{
    const [right,forward]=lamps[key],a=rad(hdg);
    const x=175+3.05*(right*Math.cos(a)+forward*Math.sin(a));
    const y=87+3.05*(right*Math.sin(a)-forward*Math.cos(a));
    const left=x<175,tx=left?94:255,c=colors[key];
    return line(x,y,tx,92,shadow,3)+line(x,y,tx,92,c,1.2)+dot(x,y,3.5,c)+
      label(left?89:260,97,names[key],c,left?"end":"start",13);
  }).join("");
  return box(0,0,360,204,"#0c1827","none",0)+grid(0,0,360,204,12,7)+
    many(2,i=>dot(175,87,52+i*24,"none",edge,.9))+
    rings+pointers+line(175,132,175,174,gold,1.35,"3 4")+plane(175,184,0,.84,gold)+
    label(197,190,"You",gold,"start",15)+
    label(14,24,"Traffic",dim,"start",14)+label(14,47,headingText(hdg),ink,"start",19)+
    path("M323 46V18M316 29L323 18 330 29",metal,1.6)+label(323,64,"N",metal,"middle",14)+
    label(14,152,"Ahead",dim,"start",14)+label(14,174,"360°",ink,"start",16);
}

function observer(hdg,lights,outline,practice=false){
  const project=profileProject(hdg);
  const pts=lights.map(key=>[...project(lamps[key]),key]);
  const y=practice?146:269;
  return group((outline?trafficProfile(hdg):"")+
    pts.map(([x,y,key])=>halo(x,y,22,colors[key])+dot(x,y,3.2,colors[key])).join(""),180,y)+
    pts.map(([x,v,key])=>
      line(180+x,y+(outline?24:v+11),180+x,y+31,colors[key],1.1)+
      label(180+x,y+49,key.toUpperCase(),colors[key],"middle",14)).join("");
}

function windshield(hdg,lights,outline){
  return box(0,204,360,124,shadow,"none",0)+line(0,204,360,204,edge)+
    label(14,226,"Through the windshield",metal,"start",14)+
    many(18,i=>dot((i*61+9)%360,236+((i*41)%54),i%2?.8:.55,steel))+
    observer(hdg,lights,outline);
}

// One windshield, no top-down view or traffic heading until the reveal.
let serial=0;
function sighting(id){
  return `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#070d19"/><stop offset=".6" stop-color="#0e1f33"/><stop offset="1" stop-color="#33516e"/></linearGradient></defs>`+
    box(0,0,360,273,"url(#"+id+")","none",0)+
    many(57,i=>dot((i*41+9)%360,50+((i*53+i*i*19)%157),i%5?.58:.95,i%3?steel:metal))+
    ridges(268,51)+box(0,268,360,60,"#0d1927","none",0)+
    many(34,i=>dot((i*31+21)%360,269+(i*17)%16,.55+i%3*.17,i%3?"#a88657":steel))+
    path("M0 315Q78 279 180 283Q285 279 360 315V328H0Z",edge,1.6,shadow)+
    path("M10 316Q95 280 180 291Q268 280 350 316",steel,.8)+
    many(15,i=>line(75+15*i,325,75+15*i,i%5===2?313:319,steel,1.2))+
    box(149,288,62,30,shadow,steel,4)+label(180,309,"360°",gold,"middle",17)+
    label(180,36,"Traffic straight ahead",ink,"middle",16);
}
export function mount(host,{initial,draft={},teaching,embedded}={}){
  const F=frame(host,{cls:"wx-view aspect-lights capin",heading:true,corners:{tl:"Position lights",tr:"Wings level"}});
  F.stage.style.aspectRatio="360 / 328";
  const svg=s("svg",{class:"full",viewBox:"0 0 360 328",role:"img"},F.stage);
  const sky=sighting("traffic-sky-"+(++serial));
  const heading=slider(F.ctrl,{label:"Traffic heading",min:0,max:345,step:15,value:draft.heading??initial?.heading??270,fmt:headingText,oninput:draw});
  const mode=chips(F.ctrl,[["frame","With outline"],["lamps","Lights only"]],draft.outline??"frame",draw,{label:"Windshield view"});
  const cases=[0,90,180,270];
  const caseFor=hdg=>cases.find(v=>positionView(v).title===positionView(hdg).title);
  // The lesson asks about this heading before the student has seen the
  // answer. Hide it on the first visit only. Teaching views, previews and
  // application presets open on the full picture.
  const opening=initial?.heading!=null&&!teaching&&!embedded&&!("round" in draft)
    ?{value:heading.value,remaining:cases.filter(v=>v!==caseFor(heading.value)),shown:false}:null;
  const read=lightReading("Show traffic",()=>({cases,current:caseFor(heading.value)}),draw,draft.round||opening);
  F.ctrl.prepend(h("div",{class:"sighting-options"},mode.el,read.el));
  F.root.querySelector(".caption").setAttribute("role","status");
  function draw(){
    const round=read.round;
    const h=round?.value??heading.value,{lights,title,why}=positionView(h),t=lights.join(" · ");
    Object.assign(draft,{round,heading:heading.value,outline:mode.value});
    heading.el.hidden=mode.el.hidden=!!round;
    if(round&&!round.shown){
      svg.innerHTML=sky+observer(h,lights,false,true);
      svg.setAttribute("aria-label","Traffic straight ahead. Your heading is north. Lights from left to right: "+t+".");
      F.caption("Position lights","Which way could the traffic be facing?");
      F.explain("You’re looking north. Use the steady lights to picture the wings and tail, then choose Show traffic to check your view from above.");
      return;
    }
    svg.innerHTML=plan(h,lights)+windshield(h,lights,!!round||mode.value==="frame");
    svg.setAttribute("aria-label","Traffic ahead at heading "+headingText(h)+". From your viewpoint, "+t+". "+title+".");
    F.caption(round?"One possible view · "+t:t,title);
    F.explain(`<p>${why}</p><p class="assumptions">The arcs show the main directions of steady position lights. Real beams can overlap. Other lights and bank angle can change the picture. <span class="src">AFH 11 · 14 CFR 91.113</span></p>`);
  }
  draw();
  return {destroy(){F.destroy();}};
}
