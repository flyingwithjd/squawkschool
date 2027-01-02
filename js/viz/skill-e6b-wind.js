// Wind side of a manual E6B, following the ASA E6-B instructions.
// The grommet sits on the groundspeed arc; the wind dot sits on the true airspeed arc.
import { ink, dim, muted, fine, gold, blue, green, bg, rad, line, path, box, dot, label, arrow, choice, range, trial } from "./plot.js?v=c2f8d58401";
import { windTriangle, bearing, circle } from "./wind-math.js?v=c2f8d58401";

const GX=180, GY=168, K=2.5, TOP=80, BOT=256, HALF=128;
const f=n=>n.toFixed(1);
const side=c=>Math.round(Math.abs(c))===0?"0°":Math.round(Math.abs(c))+"° "+(c>0?"right":"left");
const kt=n=>Math.round(n)+" kt";
const hdg=(tc,c)=>bearing(tc+Math.round(c));

// Compass ring above the grid, with `index` under the true index.
function ring(index){
  const R=900, cy=34+R, at=(d,r=R)=>[GX+r*Math.sin(rad(d)),cy-r*Math.cos(rad(d))];
  const arc=(r,c,w)=>{const a=at(-10,r),b=at(10,r);return path(`M${f(a[0])} ${f(a[1])}A${r} ${r} 0 0 1 ${f(b[0])} ${f(b[1])}`,c,w);};
  let g=arc(R-16,"#16283c",32).replace('stroke-linecap="round"','stroke-linecap="butt"')+arc(R,muted,1.5);
  for(let d=Math.ceil((index-20)/5)*5;d<=index+20;d+=5){
    const o=(d-index)/2, ten=d%10===0, a=at(o), b=at(o,R-(ten?6:3));
    g+=line(f(a[0]),f(a[1]),f(b[0]),f(b[1]),ten?ink:muted,ten?1.5:1);
    if(ten&&Math.abs(o)<=9){
      const p=at(o,R-24), v=circle(d)||360;
      g+=label(f(p[0]),f(p[1]),v===360?"N":v===90?"E":v===180?"S":v===270?"W":String(v/10),Math.abs(o)<1?gold:dim,"middle",13);
    }
  }
  g+=path(`M${GX} 33l-6 -10h12z`,gold,1,gold)+label(GX,16,"INDEX "+bearing(index),gold,"middle",14);
  return g;
}

function grid({gs,tas,dx,dy,showDot=true,read=false,mark=false}){
  const oy=GY+gs*K;
  const P=(r,a)=>[GX+r*K*Math.sin(rad(a)),oy-r*K*Math.cos(rad(a))];
  const arc=(r,c,w)=>{const s=Math.min(60,Math.asin(Math.min(1,260/(r*K)))*180/Math.PI),a=P(r,-s),b=P(r,s);
    return path(`M${f(a[0])} ${f(a[1])}A${f(r*K)} ${f(r*K)} 0 0 1 ${f(b[0])} ${f(b[1])}`,c,w);};
  let g=`<defs><clipPath id="e6bclip"><rect x="${GX-HALF}" y="${TOP}" width="${HALF*2}" height="${BOT-TOP}"/></clipPath></defs>`;
  g+=box(GX-HALF,TOP,HALF*2,BOT-TOP,"#101c2b",fine,2)+`<g clip-path="url(#e6bclip)">`;
  for(let a=-40;a<=40;a+=2){const p=P(20,a),q=P(260,a);g+=line(f(p[0]),f(p[1]),f(q[0]),f(q[1]),a%10?"#1f3248":"#3d5673",1);}
  for(let r=20;r<=260;r+=5) if(Math.abs(r-gs)<70) g+=arc(r,r%10?"#1f3248":"#3d5673",1);
  g+=line(GX,TOP,GX,BOT,dim,1.5);
  if(read){g+=arc(tas,blue,2);const a=Math.atan2(dx,gs+dy)*180/Math.PI,p=P(20,a),q=P(tas,a);g+=line(f(p[0]),f(p[1]),f(q[0]),f(q[1]),blue+"99",1.5);}
  g+=`</g>`;
  // Arc labels sit outside the grid, on the side away from the dot.
  const left=dx>=0;
  for(let r=20;r<=260;r+=10){
    const y=oy-Math.sqrt(Math.max(0,(r*K)**2-HALF**2));
    if(y>TOP+10&&y<BOT-4) g+=label(left?GX-HALF-5:GX+HALF+5,f(y+5),String(r),read&&r===tas?blue:dim,left?"end":"start",13);
  }
  let last=0;
  for(const a of [10,20,30]){
    const o=(oy-BOT)*Math.tan(rad(a));
    if(o>HALF-6||o-last<36) continue;
    last=o;
    g+=label(f(GX-o),BOT+17,"−"+a+"°",dim,"middle",13)+label(f(GX+o),BOT+17,"+"+a+"°",dim,"middle",13);
  }
  g+=label(GX,BOT+17,"0°",dim,"middle",13);
  const x=GX+dx*K, y=GY-dy*K;
  if(showDot){
    if(mark) g+=arrow(GX,GY-8,f(x),f(y+8),gold,2,8);
    else g+=line(GX,GY,f(x),f(y),gold,2,"4 4");
    g+=dot(f(x),f(y),6,gold,bg,2);
  }
  g+=dot(GX,GY,7,bg,read?green:ink,2.5)+dot(GX,GY,2,read?green:ink);
  return g;
}

const TC=90, TAS=110;
const steps=["Wind","Dot","Course","Read"];

function scene({step,from,wind}){
  const r=windTriangle(TC,from,wind,TAS);
  const head=label(8,16,"TC "+bearing(TC),ink,"start",13)+label(352,16,"TAS "+TAS,blue,"end",13);
  const inputs=`True course ${bearing(TC)}, true airspeed ${TAS} knots, wind from ${bearing(from)} at ${wind} knots.`;
  const rel=r.angle;
  if(step===0) return {art:grid({gs:100,dx:0,dy:0,showDot:false})+ring(from)+head,
    desc:`${inputs} The compass ring shows ${bearing(from)} under the true index. The grommet is on the 100 knot arc.`,
    title:`Set the wind direction, ${bearing(from)}`,
    why:"Turn the clear disk until the direction the wind blows from sits under the true index. Park the grommet on a round number such as 100 to make counting easy."};
  if(step===1) return {art:grid({gs:100,dx:0,dy:wind,mark:true})+ring(from)+head,
    desc:`${inputs} A dot is marked ${wind} knots straight above the grommet, on the ${100+wind} knot arc.`,
    title:`Mark the dot ${wind} kt above the grommet`,
    why:`With the grommet on 100, count straight up the centerline to ${100+wind} and mark a dot on the disk.`};
  const pos=Math.abs(rel)<1?"straight above the grommet":Math.abs(rel)>179?"straight below the grommet":
    `${Math.abs(rel)}° ${rel>0?"right":"left"} of the centerline`;
  const kind=r.head>0.5?"above the grommet, so it has a headwind component":r.head<-0.5?"below the grommet, so it has a tailwind component":"level with the grommet, a direct crosswind";
  if(step===2) return {art:grid({gs:100,dx:r.cross,dy:r.head})+ring(TC)+head,
    desc:`${inputs} The ring now shows ${bearing(TC)} under the true index and the dot has swung ${pos}.`,
    title:`Turn the disk to course ${bearing(TC)}`,
    why:`The dot turns with the disk and is now ${kind}.`};
  const c=Math.round(r.correction);
  return {art:grid({gs:r.gs,tas:TAS,dx:r.cross,dy:r.head,read:true})+ring(TC)+head,
    desc:`${inputs} The dot is on the ${TAS} knot arc, ${side(r.correction)} of center. The grommet reads ${kt(r.gs)}.`,
    title:`Heading ${hdg(TC,r.correction)}, groundspeed ${kt(r.gs)}`,
    why:`Slide the grid until the dot rests on the ${TAS} arc. Read groundspeed under the grommet. `+
      (c?`The dot is ${side(r.correction)}, so ${c>0?"add":"subtract"} ${Math.abs(c)}° ${c>0?"to":"from"} ${bearing(TC)}.`:"The dot is on the centerline, so no correction is needed.")};
}

// [course, wind from, wind kt, tas, ask]
const cases=[[240,300,24,120,"h"],[30,340,25,100,"g"],[200,150,28,125,"h"],[170,290,25,115,"g"],
  [320,200,30,130,"h"],[130,80,20,100,"g"],[75,130,25,120,"h"],[140,330,20,110,"g"],[10,310,20,100,"h"]];

function check(n){
  const [tc,from,wind,tas,ask]=cases[n%cases.length];
  const r=windTriangle(tc,from,wind,tas), c=Math.round(r.correction), g=Math.round(r.gs);
  const art=grid({gs:r.gs,tas,dx:r.cross,dy:r.head,read:true})+ring(tc)+label(8,16,"TC "+bearing(tc),ink,"start",13)+label(352,16,"TAS "+tas,blue,"end",13);
  const desc=`E6B wind side. True course ${bearing(tc)} is under the index. The wind dot is on the ${tas} knot arc, ${c>0?"right":"left"} of the centerline and ${r.head>0.5?"above":r.head<-0.5?"below":"level with"} the grommet.`;
  const setup=`Course ${bearing(tc)}, wind from ${bearing(from)} at ${wind} kt, true airspeed ${tas} kt.`;
  if(ask==="h") return trial(art,desc,`${setup} What true heading do you fly?`,hdg(tc,c),
    `The dot is ${side(c)}, so ${c>0?"add":"subtract"} ${Math.abs(c)}°.`,
    [hdg(tc,-c),`That corrects the wrong way. ${c>0?"Add a right":"Subtract a left"} correction.`],
    [bearing(tc),"Flying the course itself would let the wind drift you off it."]);
  const other=Math.round(2*tas-r.gs);
  return trial(art,desc,`${setup} What groundspeed do you read?`,kt(g),
    `Groundspeed is under the grommet. The dot sits on the ${tas} kt airspeed arc.`,
    [kt(tas),`${tas} kt is the airspeed, read at the dot.`],
    [kt(other),`That treats a ${r.head>0?"headwind as a tailwind":"tailwind as a headwind"}.`]);
}

export default {
  name:"E6B wind side",
  source:"PHAK 16 · Simplified grid. TC is true course and TAS is true airspeed.",
  height:280,
  controls:[
    choice("step","Step",steps),
    range("from","Wind from",10,360,10,140,bearing),
    range("wind","Wind speed",10,30,2,20,v=>v+" kt"),
  ],
  scene, check,
};
