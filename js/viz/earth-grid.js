// Orthographic graticule above a common-scale ruler. The arc on the globe
// spans 30 degrees. Use the magnified rulers to compare *minutes* of arc.
import {frame,slider} from "./base.js?v=9607af86fd";
import {s} from "../core/util.js?v=9607af86fd";
import {line,dot,group,many,rad,path,poly,label,box,ink,dim,blue,gold,grid} from "./plot.js?v=9607af86fd";
import {shadow,edge,steel,halo} from "./drafting.js?v=9607af86fd";
const land=[
  [[-168,66],[-164,68],[-156,71],[-141,70],[-130,69],[-120,69],[-111,67],[-100,68],[-95,72],[-85,69],[-94,64],[-94,59],[-82,55],[-80,52],[-78,57],[-76,63],[-70,61],[-66,58],[-61,55],[-56,52],[-60,50],[-67,49],[-60,46],[-65,44],[-69,45],[-71,42],[-74,40],[-76,35],[-81,31],[-80,26],[-82,25],[-84,30],[-90,29],[-91,30],[-97,27],[-97,22],[-95,19],[-91,18],[-90,21],[-87,21],[-88,17],[-83,15],[-83,11],[-80,9],[-77,9],[-79,7],[-84,10],[-92,15],[-96,16],[-104,19],[-106,23],[-112,29],[-114,31],[-110,23],[-114,27],[-117,32],[-121,36],[-124,42],[-124,48],[-128,51],[-130,55],[-137,58],[-143,60],[-150,61],[-163,55],[-159,59],[-166,62]],
  [[-79,8],[-76,11],[-70,12],[-65,10],[-61,11],[-58,7],[-51,4],[-50,0],[-45,-2],[-35,-6],[-36,-11],[-39,-16],[-41,-22],[-47,-25],[-52,-32],[-58,-35],[-62,-40],[-64,-44],[-67,-48],[-65,-54],[-69,-55],[-75,-46],[-72,-38],[-71,-30],[-70,-19],[-76,-14],[-81,-5],[-80,1],[-77,5]],
  [[-73,78],[-53,82],[-32,83],[-15,80],[-21,75],[-24,70],[-39,65],[-45,60],[-50,62],[-55,71],[-64,76]],
  [[-88,73],[-74,73],[-62,67],[-69,63],[-82,68]], [[-93,81],[-73,82],[-77,75],[-90,75]],
  [[-85,22],[-80,23],[-75,20],[-77,20],[-82,22]], [[-74,19],[-69,19],[-70,18]],
  [[-85,46.2],[-81,44],[-82,42],[-84,43]], [[-88,45],[-86,45],[-87,42]],
];
const polar=rad(22),R=103;
function project(lon,lat){
  const a=rad(lon+90),b=rad(lat),p=Math.cos(b),v=p*Math.cos(a);
  return [p*Math.sin(a)*R,(v*Math.sin(polar)-Math.sin(b)*Math.cos(polar))*R,v*Math.cos(polar)+Math.sin(b)*Math.sin(polar)];
}
const outline=pts=>pts.map(([x,y,z],i)=>z<0?"":(i&&pts[i-1][2]>=0?"L":"M")+x.toFixed(2)+" "+y.toFixed(2)).join("");
function meridian(lon){return outline(Array.from({length:61},(_,j)=>project(lon,j*3-90)));}
function parallel(lat,start=-270,end=90){
  const n=Math.ceil((end-start)/3);
  return outline(Array.from({length:n+1},(_,j)=>project(start+(end-start)*j/n,lat)));
}
function earth(){
  return dot(0,0,R+7,"#19395538")+dot(0,0,R+3,"#203d597a")+dot(0,0,R,"#12283d",steel,1.3)+
    many(8,j=>dot(-3-j*2,-2-j*2,R-6-j*5,"#3479950e"))+
    land.map((arr,i)=>path(poly(arr.map(a=>project(...a).slice(0,2).map(n=>n.toFixed(2))))+"Z",i>7?"#244861":"#629483",.8,i>7?"#1c3c56":"#295654")).join("")+
    many(24,i=>path(meridian(15*i),"#93bbd56b",.72))+
    many(11,i=>path(parallel(15*(i-5)),i===5?"#adc9d2a6":"#93bbd56b",i===5?1.2:.72))+
    [-105,-75].map(l=>path(meridian(l),gold+"b3",1.45)).join("")+
    dot(0,-R*Math.cos(polar),2,ink);
}
function rulers(minutes,lon){
  const scale=6.5;
  const row=(y,title,d,c)=>label(12,y+5,title,c,"start",14)+
    line(91,y,91+30*scale,y,edge,1)+many(31,i=>line(91+scale*i,y-3,91+scale*i,y+(i%5?3:7),steel,.8))+
    line(91,y,91+d*scale,y,c,3.4)+dot(91,y,2.8,ink)+dot(91+d*scale,y,4,shadow,c,2.4)+
    label(348,y+5,d.toFixed(1),c,"end",16);
  return box(5,228,350,92,shadow,"none",7)+
    label(13,249,minutes+"′",ink,"start",16)+
    many(4,i=>label(91+65*i,249,i*10,dim,"middle",13))+
    label(348,249,"NM",dim,"end",13)+
    row(270,"N–S",minutes,blue)+row(301,"E–W",lon,gold);
}
export function mount(host){
  const F=frame(host,{cls:"wx-view earth-grid capin",heading:true,corners:{tl:"Arc minutes",tr:"Spherical model"}});
  F.stage.style.aspectRatio="360/328";
  const svg=s("svg",{viewBox:"0 0 360 328",class:"full",role:"img"},F.stage);
  svg.innerHTML=grid(5,4,350,219,14,9)+group(earth(),116,114);
  const dynamic=s("g",{},svg);
  const latitude=slider(F.ctrl,{label:"Latitude",min:0,max:75,step:5,value:60,fmt:n=>n?n+"° N":"0°",oninput:draw});
  const size=slider(F.ctrl,{label:"Span",min:5,max:30,step:1,value:18,fmt:n=>n+"′",oninput:draw});
  function draw(){
    const lat=latitude.value,m=size.value,rate=Math.cos(rad(lat)),east=m*rate;
    const p=project(-75,lat),q=project(-105,lat);
    const ends=[p,q].map(([x,y])=>halo(x,y,10)+dot(x,y,3.5,shadow,gold,1.8)).join("");
    dynamic.innerHTML=group(path(parallel(lat),blue,1.9)+path(parallel(lat,-105,-75),gold,3.6)+ends,116,114)+
      label(286,30,"LATITUDE",blue,"middle",14)+label(286,68,lat+"°"+(lat?" N":""),ink,"middle",27)+
      line(230,85,346,85,edge)+label(286,110,"1′ north",blue)+label(286,135,"≈ 1 NM",ink,"middle",17)+
      label(286,171,"1′ east",gold)+label(286,196,"≈ "+rate.toFixed(2)+" NM",ink,"middle",16)+
      rulers(m,east);
    const title=m+"′ north ≈ "+m+" NM. "+m+"′ east ≈ "+east.toFixed(1)+" NM.";
    svg.setAttribute("aria-label","Two gold meridians converge at the pole. At "+lat+"° latitude, "+title);
    F.caption(lat?lat+"° north":"Equator",title);
    F.explain("<p>"+(lat===0?"At the equator, one minute of either coordinate spans about one nautical mile. Raise the latitude and watch the gold dots.":"Follow the blue parallel between the gold meridians. They converge at the pole, so the same change in longitude covers less ground farther north.")+"</p><p class='assumptions'>The gold meridians are 30° apart. The rulers compare short spans in minutes (′). For distance on a sectional, use the latitude ticks along a meridian.</p>");
  }
  draw();
  return F;
}
