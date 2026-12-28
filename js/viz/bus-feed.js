// 172SPHBUS-04 pp. 3-19–20, 3-38, 7-47, 7-52 and Fig. 7-7 sheet 2.
// Selected supply paths after loss of charging. Avionics BUS 1 is off
// throughout, so the alternate feeds to the PFD and NAV 1 are omitted.
// A live circuit says nothing about the load's switch position or run time.
import {frame, chips} from "./base.js?v=0e62e41bda";
import {s} from "../core/util.js?v=0e62e41bda";
import {box, dot, group, label, line, path, arrow, many, dim, gold, ink, blue, green, muted} from "./plot.js?v=0e62e41bda";
import {edge, steel, shadow} from "./drafting.js?v=0e62e41bda";

const views=[
  ["before","BUS 2 on","One battery, three buses",
    "The alternator is offline. Avionics BUS 1 is already off. Which COM radio shares a bus with the audio panel? Which bus feeds the flap motor?"],
  ["after","BUS 2 off","COM 1 still has power",
    "The audio panel lost power along with COM 2. If COM 2 MIC and NAV 2 were still selected when BUS 2 went off, you couldn’t tune the radios. That’s why tuning and selection come first."],
  ["standby","Standby only","No power for the flaps",
    "The main battery has run down. The armed, charged standby battery took over the essential bus automatically. It can power COM 1, but it can’t feed the flap motor on electrical bus 1."]
];

function battery(x,side,live){
  const main=side===1,align=main?"start":"end",c=!live?dim:main?gold:blue;
  return group(
    box(-12,-15,7,5,c,shadow,1)+box(5,-15,7,5,c,shadow,1)+
    box(-17,-11,34,24,!live?shadow:main?"#422f19":"#183450",c,3)+
    path("M-12 1h7M5 1h7M8.5 -2.5v7",c,1.9)+
    label(side*26,-1,main?"Main battery":"Standby battery",ink,align,16)+
    label(side*26,18,live?"Supplying":main?"Depleted":"Ready",c,align,16),x,24);
}

// Small equipment portraits alongside the names. Only the audio panel
// changes appearance. Loss of power does not move the flaps.
const display=box(0,0,73,44,"#253447",steel,4)+box(9,4,55,35,shadow,shadow,1)+
  box(10,5,53,18,"#356da0","none",0)+box(10,23,53,15,"#795438","none",0)+
  line(10,23,63,23,ink,1)+path("M30 17H43M33 12H40",ink,1)+
  path("M21 20H30L32 23M52 20H43L41 23",shadow,3.5)+
  path("M21 20H30L32 23M52 20H43L41 23",gold,1.8)+dot(36.5,20,1,gold)+
  [5,68].map(x=>dot(x,8,2.3,shadow,dim)+dot(x,35,3,shadow,dim)+
    many(4,i=>line(x-1.7,15+i*4,x+1.7,15+i*4,steel,1.2))).join("")+
  [11,55].map(x=>box(x,6,7,31,"#102338","none",0)+
    many(6,i=>line(x+1,9+i*5,x+5,9+i*5,dim,.8))).join("")+
  dot(36.5,33,5.5,"#142638",dim)+line(36.5,28,36.5,38,green,1.5);

function audioPanel(live){
  return box(18,0,37,44,"#253447",live?steel:muted,3)+
    many(10,i=>{
      const x=22+(i%2)*16,y=4+Math.floor(i/2)*6;
      return box(x,y,13,4,shadow,muted,1)+line(x+4,y+2,x+9,y+2,live&&i===0?green:muted,1.4);
    })+dot(28,38,3.4,shadow,steel)+dot(45,38,3.4,shadow,steel)+
    (live?path("M9 16Q3 22 9 28M5 12Q-5 22 5 32M64 16Q70 22 64 28M68 12Q78 22 68 32",blue,1.7):"");
}

const flap=path("M1 19C9 4 36 8 54 13L51 19Q33 18 13 23Q-1 26 1 19Z",dim,1.3,"#20344a")+
  path("M4 19Q19 13 50 16M17 12L18 21M28 10L28 19M39 11L39 18",steel,.9)+
  path("M55 15L73 30L53 21Z",ink,1.4,edge)+dot(54,18,2.2,shadow,dim,1.2);

const buses=[
  ["Essential bus","Primary display","COM 1 · NAV 1"],
  ["Avionics bus 2","Audio panel","COM 2 · NAV 2"],
  ["Electrical bus 1","Flap motor"]
];

function branch([name,device,radios],i,live,standby){
  const y=71+i*83,c=!live?dim:standby?blue:gold;
  const fromMain=live&&!standby;
  const portrait=i===0?display:i===1?audioPanel(live):flap;
  return group(
    (fromMain?arrow(25,0,43,0,gold,2.2,6):line(25,0,42,0,steel,1.6,"4 4"))+
    dot(25,0,3.6,fromMain?gold:shadow,fromMain?gold:steel,1.4)+
    (i===0?(standby?arrow(335,0,317,0,blue,2.2,6):line(335,0,318,0,steel,1.6,"4 4")):"")+
    box(47,-15,266,29,!live?"#152333":standby?"#17334b":"#31291e",live?c+"80":edge,4)+
    label(56,5,name,ink,"start",17)+label(304,5,live?"Powered":"No power",c,"end",16)+
    group(portrait,58,20)+
    label(149,radios?37:47,device,live?ink:dim,"start",17)+
    (radios?label(149,58,radios,live?ink:dim,"start",17):""),0,y);
}

export function mount(host,{initial}={}){
  const f=frame(host,{cls:"wx-view bus-feed capin",heading:true,corners:{tl:"172S NAV III",tr:"Low volts · Clear air"}});
  f.stage.style.aspectRatio="360 / 306";
  const chart=s("svg",{class:"full",role:"img",viewBox:"0 0 360 306"},f.stage);
  const options=views.map(([key,title])=>[key,title]);
  const start=views.some(([key])=>key===initial?.supply)?initial.supply:"before";
  chips(f.ctrl,options,start,draw,{label:"Compare power supplies in clear air"});
  f.explainEl.setAttribute("aria-live","polite");
  f.explainEl.setAttribute("aria-atomic","true");
  function draw(key){
    const [,,title,note]=views.find(v=>v[0]===key);
    const standby=key==="standby", powered=[true,key==="before",!standby];
    const lead=(x,y,c)=>line(x,37,x,y,c||steel,c?2.2:1.6,c?"":"4 4");
    chart.innerHTML=lead(25,237,!standby&&gold)+lead(335,71,standby&&blue)+
      battery(25,1,!standby)+battery(335,-1,standby)+
      buses.map((bus,i)=>branch(bus,i,powered[i],standby)).join("");
    const supply=standby?"Main battery depleted. Standby battery supplying power.":"Main battery supplying power. Standby battery ready.";
    chart.setAttribute("aria-label","172S NAV III in clear air. Alternator offline. Avionics bus 1 off. "+supply+" "+
      buses.map(([bus,device,radios],i)=>bus+(powered[i]?" powers the ":" has no power for the ")+device.toLowerCase()+
        (radios?", "+radios.replace(" · "," and "):"")+".").join(" "));
    f.caption("Selected circuits",title);
    f.explain("<p>"+note+"</p><p class='assumptions'>In clouds, this checklist keeps avionics BUS 2 on.</p>");
  }
  draw(start);
  return f;
}
