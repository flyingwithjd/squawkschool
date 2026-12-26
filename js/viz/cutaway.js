// Matching fuselage bays. PHAK 3, AMT Airframe 1.
// t runs toward the tail, a goes clockwise from the crown. Project both
// faces of the same part so that the labels and the skin stay registered.
import {frame, chips} from "./base.js?v=9607af86fd";
import {s, h} from "../core/util.js?v=9607af86fd";
import {ink, gold, red, blue, rad, line, path, poly, dot, many, label, tick} from "./plot.js?v=9607af86fd";

const round=n=>Math.round(n*10)/10;
function at(t,a,inset=0) {
  const r=79-21*t-inset, x=r*Math.sin(rad(a));
  return [round(81+198*t+.64*x),round(143-44*t-.94*r*Math.cos(rad(a))+.17*x)];
}
const arc=(t,a,b,i=0,n=Math.ceil(Math.abs(b-a)/5))=>
  Array.from({length:n+1},(_,k)=>at(t,a+(b-a)*k/n,i));
const panel=(p,q,a,b)=>poly([...arc(p,a,b),...arc(q,b,a)])+"Z";
const join=(u,v,c,w)=>line(...u,...v,c,w);
const seam=(t,a,b,c,w=1)=>path(poly(arc(t,a,b)),c,w);
const dark="#0b1726", rim="#d9edff";
function gradient(id,colors,x2="16%",y2="98%") {
  return `<linearGradient id="${id}" x1="0%" x2="${x2}" y1="0%" y2="${y2}">`+
    colors.map(([p,c])=>`<stop offset="${p}%" stop-color="${c}"/>`).join("")+"</linearGradient>";
}
const outer=panel(0,1,-16,164), cut=panel(.125,.845,18,126);
const definitions=`<defs>
  ${gradient("bay-skin",[[0,"#547393"],[22,"#a1bdd5"],[25,"#c6daeb"],[37,"#7395b6"],[65,"#385678"],[85,"#172a42"],[98,"#40617e"]])}
  ${gradient("bay-tube",[[0,"#1b3652"],[38,"#091521"],[68,"#273e58"],[100,"#0b1627"]])}
  ${gradient("bay-rim",[[0,"#a0c1da"],[24,"#4a6886"],[50,"#314b66"],[72,"#a7bcd1"],[100,"#385876"]])}
  ${gradient("bay-gold",[[0,"#ffe69a"],[58,"#ffc155"],[100,"#a95a1f"]])}
  ${gradient("bay-cloth",[[0,"#7f9cbc"],[48,"#4f7090"],[100,"#172636"]])}
  <clipPath id="bay-window"><path d="${cut}"/></clipPath>
  <clipPath id="bay-full"><path d="${poly(arc(0,0,360))}Z"/></clipPath>
</defs>`;
function fastener(t,a) {
  const [x,y]=at(t,a);
  return dot(x,y,1.1,"#182739")+dot(x,y-.4,.7,rim);
}
function exterior(type) {
  const fabric=type==="truss";
  let skin=path(outer,rim,.85,fabric?"url(#bay-cloth)":"url(#bay-skin)")+
    path(panel(0,1,105,111),dark,.45,"url(#bay-gold)")+
    join(at(0,116),at(1,116),ink,1.1);
  if(fabric) return skin+many(5,i=>join(at(0,21+i*32),at(1,21+i*32),"#adc7de",.5));
  for(const t of [.03,.34,.68,.97]) {
    skin+=seam(t,-15,160,"#1a344c",.66)+seam(t+.006,-15,160,"#adc5db",.55);
    skin+=many(16,i=>fastener(t-.015,5+i*9));
  }
  skin+=join(at(0,51),at(1,51),dark,.8)+join(at(0,52),at(1,52),rim,.56);
  if(type==="semi") for(const a of [20,54,79,134]) skin+=many(24,i=>fastener(.02+i/24,a));
  return skin;
}
function rimFrame(t,front=false) {
  const width=front?12:8, half=front?0:2;
  const d=poly(arc(t,0,360))+"Z"+poly(arc(t,360,0,width))+"Z";
  const inner=seam(t+.018,0,360,"#080f19",1.2);
  return inner+seam(t+.009,0,360,"#121f2f",width*.85)+
    path(d,"#89afcc",.8,"url(#bay-rim)")+
    seam(t,2,175,rim,1.1)+seam(t,173,345,"#9db7d1",.7)+
    many(front?18:12,i=>{
      const [x,y]=at(t,10+i*(front?20:30),width/2);
      return `<ellipse cx="${x}" cy="${y}" rx="${front?2.6:1.6}" ry="${4-half}" fill="${dark}" stroke="${rim}" stroke-width=".6"/>`;
    });
}
// Three faces of a longitudinal member.
function member(a,heavy=false,p=0,q=1,far=false) {
  const w=heavy?4.8:2.1, x=at(p,a,4), y=at(q,a,4);
  return join(x,y,dark,w+1.85)+join(x,y,far?"#967041":"#a26232",w)+
    join([x[0],x[1]-.75],[y[0],y[1]-.75],far?"#c59962":gold,w*.67)+
    (far?"":join([x[0],x[1]-w*.5],[y[0],y[1]-w*.5],"#ffeabc",.56));
}
function roundBay(type) {
  const semi=type==="semi";
  const far=path(cut,"none",0,"url(#bay-tube)")+path(panel(0,1,164,344),"none",0,"url(#bay-tube)")+
    [1,.68,.34].map(t=>seam(t,167,348,"#14283f",7)+seam(t,167,348,"#5d7d9c",1.2)).join("")+
    (semi?many(6,i=>member(188+i*27,i===2,0,1,true)):"");
  const inside=far+rimFrame(.68)+rimFrame(.34)+
    (semi?[25,50,73,96,119].map(a=>member(a,a===50||a===119)).join(""):"");
  const face=`<g clip-path="url(#bay-full)">${far}${rimFrame(.34)}</g>`+rimFrame(0,true);
  return {inside,face};
}
const corners=[218,320,33,132];
const bayCorners=t=>corners.map(a=>at(t,a,4));
const middle=(u,v)=>u.map((x,i)=>(x+v[i])/2);
function truss() {
  function bar(a,b,far=false) {
    return join(a,b,dark,5.3)+join(a,b,far?"#956436":"#a7682a",4.3)+
      join(a,b,far?"#be8d54":gold,2.8)+
      join([a[0],a[1]-.76],[b[0],b[1]-.76],far?"#daaa71":"#fff1ba",.8);
  }
  const section=bayCorners;
  const bays=[0,.34,.68,1].map(section);
  let inside=path(panel(0,1,164,344),"none",0,"url(#bay-tube)");
  for(const k of [0,1])inside+=bar(bays[0][k],bays[3][k],true);
  for(let i=3;i>=0;i--) {
    const [a,b,c,d]=bays[i];
    inside+=bar(a,b,true)+bar(b,c,true)+bar(a,d,true);
    if(i) inside+=bar(i%2?a:b,bays[i-1][i%2?1:0],true);
  }
  for(let i=0;i<4;i++) {
    const [,,c,d]=bays[i];
    inside+=bar(c,d);
    if(i) inside+=bar(i%2?c:d,bays[i-1][i%2?3:2]);
  }
  for(const k of [2,3])inside+=bar(bays[0][k],bays[3][k]);
  const joints=bays.flatMap(b=>b.slice(2)).map(p=>dot(...p,3.1,"#c28039",gold,1)+dot(...p,1.5,ink)).join("");
  return {inside:inside+joints,face:seam(0,0,360,"#7d9bbc",1.5)};
}
function damage(type) {
  if(type==="truss")return path("M162 105l24 9 12 -2 14 8 17 14 -24 -9 -11 4 -16 -8Z",rim,.85,dark)+
    path("M167 110l12 11 15 8 11 -4 22 9 -21 -3 -11 8 -16 -12Z","#385675",.5,rim);
  if(type==="semi") {
    const [x,y]=at(.665,77);
    return `<g transform="translate(${x} ${y}) rotate(-13)">`+
      path("M-1 -3Q4 -6 15 -3L35 -3 16 0 44 2 11 3 6 4 -3 3Z","none",0,"#1b2736")+
      dot(0,0,3.9,dark)+dot(0,-.6,2.9,"#597086",rim,.85)+"</g>";
  }
  return path("M142 90L166 96 198 118 233 111 209 123 170 129Z","none",0,"#415d77")+
    path("M151 96L197 118 171 123Z","none",0,"#253b54")+
    path("M143 92L171 123 209 123 226 141 175 137Z","none",0,"#9ab6cd")+
    path("M143 92L171 123 209 123 228 141","#dff0ff",1);
}
function tag(text,u,tx,ty,c=ink) {
  const right=tx>180, y=ty<100?ty+9:ty-17, x=right?tx-48:tx+42;
  const d=poly([u,[x,y],[tx,y]]);
  return path(d,dark,2.8)+path(d,c,1.12)+tick(...u,3.05,c)+label(tx,ty,text,c,right?"end":"start",14);
}
function exhibit(type,mode) {
  const opened=mode==="inside", dent=mode==="damage", fabric=type==="truss";
  const {inside,face}=fabric?truss():roundBay(type);
  const skin=exterior(type);
  const openSkin=skin+`<g clip-path="url(#bay-window)">${inside}</g>`+path(cut,rim,1.25);
  let art=definitions+`<ellipse cx="183" cy="202" rx="127" ry="13" fill="#060d18" opacity=".56" transform="rotate(-12 183 202)"/>`;
  if(fabric) art+=inside;
  art+=(opened?openSkin:skin)+face;
  if(dent) art+=damage(type);
  const title=fabric?"Fabric":type==="semi"?"Skin":"Stressed skin";
  if(opened) {
    if(fabric) art+=tag("Longeron",at(.5,33,4),15,23,gold)+tag("Diagonal",middle(bayCorners(.34)[2],bayCorners(.68)[3]),345,243,gold);
    else art+=tag("Former",at(0,350,6),15,23,blue)+
      (type==="semi"?tag("Stringer",at(.6,73,4),345,23,gold)+tag("Longeron",at(.45,119,4),345,243,gold):
        tag("Shell",at(.88,104),345,243,gold));
  } else {
    art+=tag(title,at(.22,22),15,23,ink);
    if(dent)art+=tag(type==="semi"?"Dark trail":fabric?"Tear":"Crease",type==="semi"?at(.743,77):[197,120],345,243,red);
    else if(!fabric) art+=tag("Joint",at(.68,125),345,243,blue);
  }
  return art;
}

const readings={
  truss:["A braced tube frame","Follow a diagonal from corner to corner. It keeps a four-sided bay from folding sideways.","The fabric gives this frame a smooth outer surface. The tubes underneath take the main bending loads.","A fabric tear can spread and change the airflow. It can also hide damage to the frame. Have both checked."],
  mono:["A load-bearing shell","The rings hold the shape. Look between them. The shell itself has to carry nearly all the bending load.","The curve lets a thin shell resist compression. Push on the end of an intact drink can to picture why.","This crease changes the curvature. The skin can start to buckle here under compression. Seek a qualified inspection."],
  semi:["Skin and frame work together","A longeron runs the length of the body. Lighter stringers back up the skin between the rings.","The rows of rivets attach the skin to the frame. Force passes through the joints.","A dark trail can be a sign of movement at the rivet. Have the joint checked. Wiping the mark away tells you little."]
};
const prompts={
  truss:["Trace a triangle in the frame. Which tube stops its corners sliding sideways?","Imagine peeling back the fabric. Which pieces still connect the tail to the cabin?","Trace the edges of the tear. What could happen to loose fabric in the slipstream?"],
  mono:["Look between two rings. What joins them along the length of the airplane?","Picture compressing the tube end to end. What helps a thin sheet hold its shape?","Find the change in curvature. Where might a buckle start under compression?"],
  semi:["Compare the two gold strips. How does the longeron differ from the stringer?","Follow the rows of fasteners. What might lie underneath each row?","Find the dark streak at a joint. What could leave a mark behind a single rivet?"]
};
const modes=[["inside","Inside"],["cover","Covered"],["damage","Damage"]];
const types=[["truss","Truss"],["mono","Monocoque"],["semi","Semimonocoque"]];
export function mount(host,{draft={}}={}) {
  const F=frame(host,{cls:"cutaway",heading:true,corners:{tl:"Fuselage",tr:"PHAK 3"}});
  F.stage.style.aspectRatio="360 / 258";
  const svg=s("svg",{viewBox:"0 0 360 258",class:"full",role:"img"},F.stage);
  let {type="semi",mode="inside"}=draft;
  chips(F.ctrl,types,type,v=>{type=v;draw();},{label:"Construction"});
  chips(F.ctrl,modes,mode,v=>{mode=v;draw();},{label:"View"});
  const title=h("h3"), info=h("p"), prompt=h("p",{class:"bay-prompt"});
  F.ctrl.append(prompt);
  F.explainEl.append(title,info);
  F.explainEl.style.display="block";
  F.explainEl.setAttribute("aria-live","polite");
  function draw() {
    const notes=readings[type];
    svg.innerHTML=exhibit(type,mode);
    const message=notes[1+modes.findIndex(x=>x[0]===mode)];
    prompt.textContent=prompts[type][modes.findIndex(x=>x[0]===mode)];
    title.textContent=notes[0];
    info.textContent=message;
    svg.setAttribute("aria-label",types.find(x=>x[0]===type)[1]+" fuselage. "+message);
  }
  F.on(()=>Object.assign(draft,{type,mode}));
  draw();
  return F;
}
