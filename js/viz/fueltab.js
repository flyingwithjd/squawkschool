// One wing, C172S 172SPHAUS-03 §7 fuel indicating system and reduced
// tank capacity. The liquid height is schematic. A dipstick or the
// aircraft's own calibrated references are needed at the actual wing.
import { frame, row, chips, slider } from "./base.js?v=d1044e3f4b";
import { s } from "../core/util.js?v=d1044e3f4b";
import { ink, dim, gold, blue, bg, red, line, path, box, dot, group, label, many, grid } from "./plot.js?v=d1044e3f4b";
import { steel, metal, edge, bracket } from "./drafting.js?v=d1044e3f4b";
import { CAP, UNUSE, usableFuel } from "./fuel-state.js?v=d1044e3f4b";

const TAB=17.5+UNUSE, MAX=24, STOP=MAX+UNUSE;
const options=[["zero","Red zero",UNUSE],["tab","At tab",TAB],["limit","Float limit",STOP],["full","Full",CAP]];
const level=q=>164-q*4;
const tab=level(TAB);
const shell=grid(7,10,346,171,16,8)+bracket(7,10,346,171,7,edge)+
  path("M14 88Q15 67 39 58L73 51H143L310 52L339 65L346 151L332 168L43 169Q10 161 14 88Z",steel,1.7,"#203650")+
  path("M24 89Q26 71 45 64L76 52H80V36H127V52H302Q321 54 327 76L333 148Q333 164 319 164H47Q19 164 24 89Z",metal,1.25,bg)+
  path("M18 87Q22 68 44 61M159 48L303 49Q330 51 338 70M334 73L341 145M47 172H328",edge)+
  many(7,i=>dot(174+20*i,51,1.6,edge,metal,.65))+
  many(16,i=>dot(46+18*i,168,1.2,bg,steel,.8));
const neck=
  path("M79 52V39H70V32H91V48H116V32H137V39H128V52",steel,1.2,"#344f6b")+
  box(67,30,27,5,metal,edge,1)+box(113,30,27,5,metal,edge,1)+
  box(79,40,49,12,bg,"none",0)+
  line(80,37,80,55,metal,2)+line(127,37,127,55,metal,2)+
  path("M84 35V88H98V82H91V35",gold,1.6,"#604b2b")+
  line(82,tab,138,tab,gold,1.6,"3 3")+
  path("M26 26H46L78 77",gold,1.2)+label(27,21,"Tab",gold,"start",14)+
  label(241,25,"Filler neck",dim,"middle",14)+path("M196 22H170L134 34",steel,1)+
  many(3,i=>path(`M${297+i*7} 59v100`,edge,1.1))+
  path("M328 95H306V125H330L334 128",steel,1.5,"#25384c")+
  box(292,99,21,24,edge,metal,3)+dot(301,110,7,bg,steel,1.4);
const panel=box(13,193,334,84,"#101e30",edge,9)+
  label(26,214,"Gauge · US gal",ink,"start",14)+
  line(30,239,330,239,steel,1.8)+line(30,239,30,249,red,3.5)+
  many(24,i=>line(30+(i+1)*12.5,239,30+(i+1)*12.5,(i+1)%6?244:250,metal,1.25))+
  many(5,i=>label(30+i*75,266,i*6,i?dim:red,"middle",14));

function cutaway(q,indicated,clip){
  const y=level(q),py=Math.max(level(STOP),Math.min(level(UNUSE),y));
  // Pivot at the sender. Once the float reaches the stop the amount
  // of fuel can change without any further movement of the arm.
  const px=301-Math.sqrt(118**2-(110-py)**2);
  const tank=q?path(`M24 ${y}H335V169H24Z`,"none",0,"#215383")+
    many(6,i=>line(24,y+(164-y)*(i+1)/7,334,y+(164-y)*(i+1)/7,"#4b8bb933",1))+

    line(24,y,334,y,blue,2.1):"";
  const travel=path("M199 62Q168 110 199 158",steel,1.3);
  const arm=line(px,py,301,110,bg,4)+line(px,py,301,110,metal,2)+
    dot(301,110,4,metal,bg)+
    group(box(-21,-7,42,14,"#d49232",gold,6)+line(-14,-3,13,-3,"#fff2cb",2)+
      path("M-13 -6V6M13 -6V6","#846036"),px,py);
  const x=30+indicated*12.5;
  return shell+`<g clip-path="url(#${clip})">${tank}${travel}</g>`+neck+arm+
    label(262,py<107?145:79,q>=STOP?"At stop":"Float",gold,"middle",14)+
    path(`M238 ${py<107?140:74}L${px+22} ${py}`,gold,1)+
    panel+label(332,214,indicated===MAX?"≈ 24 gal":indicated.toFixed(1)+" gal",indicated?gold:red,"end",15)+
    group(path("M-7 -11H7L0 0Z",gold,1.3,gold),x,237);
}

let sequence=0;
export function mount(host,{initial}={}){
  const amountAtStart=options.find(([key])=>key===initial?.level)?.[2]??TAB;
  const f=frame(host,{cls:"capin fuel-tab",heading:true,corners:{tl:"One wing · 172S",tr:"POH 7"}});
  const art=s("svg",{viewBox:"0 0 360 290",role:"img"},f.stage);
  // A unique clip lets two lesson panels coexist during a transition.
  const clip="fuel-float-"+ ++sequence;
  art.innerHTML=`<defs><clipPath id="${clip}"><path d="M25 89Q27 71 45 64L76 52H301Q320 52 326 76L332 148Q332 163 319 163H47Q19 163 25 89Z"/></clipPath></defs>`;
  const drawing=s("g",{},art);
  const presets=chips(row(f.ctrl),options.map(([key,title])=>[key,title]),"tab",v=>{
    const q=options.find(o=>o[0]===v)?.[2];
    if(q!=null){amount.set(q,false);draw(q);}
  },{label:"Fuel level"});
  const amount=slider(row(f.ctrl),{label:"In tank",min:0,max:CAP,step:.5,value:amountAtStart,fmt:q=>q.toFixed(1)+" gal",oninput:draw});
  function draw(q){
    presets.set(options.find(o=>o[2]===q)?.[0]??null);
    const usable=usableFuel(q),indicated=Math.min(MAX,usable);
    drawing.innerHTML=cutaway(q,indicated,clip);
    art.setAttribute("aria-label",`${q} gallons in one wing. ${usable} usable. Gauge shows about ${indicated} gallons. ${q>=STOP?"Float at the stop.":q===TAB?"At the bottom of the filler tab.":""}`);
    f.caption("Usable · one tank",`${usable.toFixed(1)} gal${q>=STOP?" · float at stop":q===TAB?" · at tab":""}`);
    f.explain(q<=UNUSE?"The gauge can read zero with fuel still in the tank. None of it counts toward your plan.":
      q===TAB?"At the bottom edge of the tab, this tank holds 17.5 usable gallons. Filling both wings to their tabs gives 35 usable gallons.":
      q>=STOP?"Compare <strong>Float limit</strong> and <strong>Full</strong>. The gauge stops moving at about 24 gallons. A full tank holds 26.5 usable. Check both wings visually before flight.":
      "Compare the fuel surface with the bottom edge of the tab. The shape and travel are schematic. Use the calibrated references for the airplane you fly.");
  }
  draw(amountAtStart);
  return {destroy:()=>f.destroy()};
}
