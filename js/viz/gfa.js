// A synthetic route, with one weather field sampled by the plan view,
// labels and terrain profile. No location or feed is operational.
import {chips,slider,row} from "./base.js?v=026efb1c50";
import {pxScene,T,L,C,P,R,INK} from "./kit.js?v=026efb1c50";
import {h} from "../core/util.js?v=026efb1c50";

const ink="#0b1522",soft="#c4d5e3",gold="#ffcd6c",blue="#92d5ed";
const categories=["VFR","MVFR","IFR","LIFR"];
const colors=["#7ce4b3","#87bcff","#ff9383","#eea6fb"];
const stations=[["A",.14],["Pass",.5],["B",.86]];
const tx=n=>n.toLocaleString("en-US");
const bell=x=>Math.exp(-x*x);
const hundreds=n=>Math.round(n/100)*100;
const day=hour=>(hour>=12?"Day 2 · ":"Day 1 · ")+String((12+hour)%24).padStart(2,"0")+"Z";

// Elevations along the route. The saddle is the low spot between two
// higher peaks. All numerical readouts use the same datum as this profile.
const ground=[[0,3700],[.045,3930],[.07,3650],[.14,4000],[.22,4120],[.255,4570],[.3,4350],[.34,4960],[.378,5100],[.435,5730],[.47,5630],[.5,6000],[.56,5320],[.59,5500],[.64,4550],[.684,4410],[.711,3910],[.77,3400],[.802,3620],[.86,3200],[.935,3170],[1,3390]];
// Repeatable, continuous elevation variation, generated only at mount.
function contour(x,y){
  const left=Math.floor(x),top=Math.floor(y),smooth=u=>u*u*(3-2*u);
  const fx=smooth(x-left), fy=smooth(y-top);
  const noise=(a,b)=>{
    let n=Math.imul(a,1201)^Math.imul(b,3079);
    n=Math.imul(n^(n>>>13),1597334677);
    return ((n^(n>>>16))>>>0)/2147483648-1;
  };
  const north=noise(left,top)*(1-fx)+noise(left+1,top)*fx;
  const south=noise(left,top+1)*(1-fx)+noise(left+1,top+1)*fx;
  return north*(1-fy)+south*fy;
}
function ridge(x,y){
  const axis=y-.5;
  const u=Math.min(1,Math.max(0,x+.037*Math.sin(axis*11)+.009*Math.sin(axis*38)));
  let j=1;
  while(j<ground.length-1 && ground[j][0]<u) j++;
  const [x0,y0]=ground[j-1], [x1,y1]=ground[j];
  const land=y0+(y1-y0)*(u-x0)/(x1-x0);
  const texture=axis===0?0:430*contour(x*8,y*5)+164*contour(x*17,y*10)+52*contour(x*40,y*23);
  const peaks=2100*bell((u-.51)/.14)*(bell((y-.21)/.19)+bell((y-.79)/.17));
  return land+(texture+peaks)*Math.min(1,Math.abs(axis)*6);
}
function weatherAt(x,y,h,msl){
  const d=Math.abs(x-.14-.06*h+.044*Math.sin(10*(y-.5)));
  const cloud=d<.37, deck=d<.16?"OVC":"BKN";
  const base=cloud?hundreds(5500+4200*(1-bell(d/.215))):null;
  const top=cloud?hundreds(base+Math.max(300,(11000+700*bell(d/.27)-base)*Math.min(1,(.37-d)/.09))):null;
  const below=cloud?base-msl:Infinity;
  const blocked=below<=0;
  const rain=d<.107;
  const vis=blocked? .5:rain?4:10;
  const cat=blocked || below<500 || vis<1 ? 3 : below<1000 || vis<3 ? 2 : below<=3000 || vis<=5 ? 1 : 0;
  const from=x<.14+.06*h?300:220, kt=Math.round(6+10*bell(d/.19));
  return {msl,cat,vis,blocked,base,top,below,cover:cloud?deck:"Clear",rain,from,kt};
}

export function crossing(hour){
  return stations.map(([name,x])=>({name,x,...weatherAt(x,.5,hour,ridge(x,.5))}));
}

// Precompute relief and contour lines once. Drawing a different layer
// only needs a small raster pass. The leg and text remain crisp vectors.
const trackY=.43;
function relief(canvas){
  const W=canvas.width=400,H=canvas.height=176;
  const ctx=canvas.getContext("2d");
  if(!ctx) return ()=>{};
  const rowY=i=>Math.floor(i/W)/H-trackY+.5;
  const z=new Float32Array(W*H), shade=new Float32Array(W*H);
  for(let i=0;i<z.length;i++) z[i]=ridge((i%W)/W,rowY(i));
  for(let i=0;i<z.length;i++){
    const west=i%W===0?z[i]:z[i-1], north=i<W?z[i]:z[i-W];
    const contours=Math.floor(north/400)!==Math.floor(z[i]/400)||Math.floor(west/400)!==Math.floor(z[i]/400);
    const slope=1.2*(z[i]-west)+.62*(z[i]-north);
    shade[i]=(z[i]-3000)*.007+Math.min(18,Math.max(-14,slope*.33))+(contours?10:0);
  }
  const frame=ctx.createImageData(W,H);
  const palettes=[[23,69,70],[42,75,126],[105,53,57],[95,44,112]];
  let last;
  return (mode,hour)=>{
    if(last===mode+hour) return;
    last=mode+hour;
    for(let i=0;i<z.length;i++){
      const w=weatherAt((i%W)/W,rowY(i),hour,z[i]);
      let color=palettes[w.cat];
      if(mode==="cld") color=w.blocked?[98,58,120]:w.base===null?[15,36,49]:w.cover==="BKN"?[32,64,87]:[77,103,133];
      if(mode==="sfc") color=w.rain?[24,87,80]:[20,39,58];
      const a=i*4;
      frame.data[a]=color[0]+shade[i];
      frame.data[a+1]=color[1]+shade[i];
      frame.data[a+2]=color[2]+shade[i];
      frame.data[a+3]=255;
    }
    ctx.putImageData(frame,0,0);
  };
}
export function mount(host,{initial}={}){
  let layer=["cld","sfc"].includes(initial?.layer)?initial.layer:"cat";
  let hr=Number.isInteger(initial?.hour)&&initial.hour>=0&&initial.hour<=18?initial.hour:6;
  const S=pxScene(host,{cls:"gfa",heading:true,corners:{tl:"Practice route",tr:day(hr)}},draw);
  const {F}=S;
  const raster=h("canvas",{"aria-hidden":"true",class:"gfa-land"});
  F.stage.prepend(raster);
  const render=relief(raster);
  chips(row(F.ctrl),[["cat","Ceiling & vis"],["cld","Clouds"],["sfc","Surface"]],layer,x=>{layer=x;S.redraw();},{label:"Forecast layer"});
  slider(row(F.ctrl),{label:"Forecast",min:0,max:18,step:1,value:hr,fmt:h=>day(h).slice(-3)+(h?" · +"+h+" h":" · Now"),
    oninput:h=>{hr=h;F.corner("tr",day(hr));S.redraw();}});

  function draw(g,W,H){
    const points=crossing(hr),[a,pass,b]=points;
    const mapH=Math.round(H*.49),mid=mapH*trackY;
    const small=W<416;
    const text=(x,y,t,fill=INK,size=12,weight=550)=>T(g,x,y,t,{anchor:"middle",fill,size,weight,base:"middle"});
    const pill=(x,y,t,fill=INK,size=12,weight=600)=>{
      const w=t.length*(size*.61+.62)+14;
      const center=Math.max(w/2+3,Math.min(W-w/2-3,x));
      R(g,center-w/2,y-10.5,w,21,{rx:5,fill:ink,op:.96});
      text(center,y,t,fill,size,weight);
    };
    raster.style.height=mapH+"px";
    render(layer,hr);
    // Rivers and tributaries in both valleys give a fixed reference as the weather moves.
    for(const [side,w] of [[.15,.15],[.78,-.165]]){
      const m=mapH/2;
      P(g,`M${W*side} 0 q${w*W*.63} ${m*.35} ${w*W*.46} ${m*.77} t${-w*W*.3} ${m*.63} l${w*W*.14} ${m*.19} ${-w*W*.47} ${m*.41}`,{stroke:"#71c9ef",w:1.5,op:.57});
      P(g,`M${W*(side+w*.34)} ${m*1.24} l${W*w*.56} ${m*.21} ${-W*w*.08} ${m*.1} ${W*w*.16} ${m*.15}`,{stroke:"#71c9ef",w:.85,op:.6});
    }
    L(g,a.x*W,mid,b.x*W,mid,{stroke:ink,w:4});
    L(g,a.x*W,mid,b.x*W,mid,{stroke:gold,w:2,dash:"7 5"});
    for(const pt of points){
      const x=pt.x*W, field=pt!==pass;
      C(g,x,mid,field?9:7,{fill:ink,stroke:field?INK:gold,sw:2});
      if(field) L(g,x-4,mid+4,x+4,mid-4,{stroke:INK,w:2.4});
      else C(g,x,mid,2.3,{fill:gold});
      pill(x,mid-30,pt.name,field?INK:gold,13);
      if(layer==="cat"){
        pill(x,mid+28,categories[pt.cat],colors[pt.cat],13);
        const ceiling=pt.blocked?"Fog":pt.base==null?"None":tx(pt.below)+" ft";
        pill(x,mid+51,ceiling,INK,small?11:12);
        pill(x,mid+74,(pt.vis===.5?"½":pt.vis)+" SM",INK,small?11:12);
      } else if(layer==="cld"){
        pill(x,mid+28,pt.blocked?"In cloud":pt.cover,pt.blocked?colors[3]:INK);
        if(pt.base!=null) {
          if(!pt.blocked) pill(x,mid+51,tx(pt.base)+" ft",blue,small?11:12);
          pill(x,mid+74,"Top "+tx(pt.top),soft,11);
        }
      } else {
        const rad=(pt.from-90)*Math.PI/180;
        const dx=Math.cos(rad),dy=Math.sin(rad);
        const wx=x+dx*26,wy=mid+dy*26;
        L(g,wx,wy,x+10*dx,mid+10*dy,{w:2,stroke:INK});
        pill(x,mid+39,pt.from+"° "+pt.kt+"kt",INK,small?11:12);
        pill(x,mid+65,pt.rain?"Rain":"Dry",pt.rain?"#85e5b4":soft);
      }
    }
    const title=layer==="cat"?"Ceiling · ft AGL":layer==="cld"?"Clouds · ft MSL":"Surface wind · from °T";
    pill(W/2,15,title,INK,small?11:12);
    // Vertical section. The lower envelope is the estimated deck on
    // either side of the ridge. Terrain masks any part below ground.
    R(g,0,mapH,W,H-mapH,{fill:"#0e1c2b"});
    L(g,0,mapH,W,mapH,{stroke:"#4f667d"});
    const skyTop=mapH+26;
    const altitude=z=>H-17-(z-2000)*(H-17-skyTop)/10300;
    const linePath=arr=>arr.map(p=>p.join(" ")).join("L");
    const bottoms=[],tops=[];
    const profile=[];
    for(let i=0;i<=120;i++){
      const x=i/120,msl=ridge(x,.5),w=weatherAt(x,.5,hr,msl),px=x*W;
      profile.push([px,altitude(msl)]);
      if(w.base===null)continue;
      bottoms.push([px,altitude(w.base)]);
      tops.push([px,altitude(w.top)+2*Math.sin(i*.63)+1.5*Math.sin(i*.94)]);
      if(w.rain&&i%2===0)L(g,px,altitude(w.base),px-4,H,{stroke:"#82c7f2",w:.9,op:.59});
    }
    if(bottoms.length>1){
      P(g,"M"+linePath(bottoms)+"L"+linePath(tops.reverse())+"Z",{fill:"#6889aa",w:1,stroke:"#a9c8df",op:.68});
      P(g,"M"+linePath(bottoms),{stroke:blue,w:2.1});
    }
    for(const pt of points){
      const x=pt.x*W;
      L(g,x,skyTop+5,x,altitude(pt.msl),{stroke:INK,dash:"3 4",op:.7,w:1});
      if(pt.base!=null && !pt.blocked) C(g,x,altitude(pt.base),3,{fill:blue,stroke:ink,sw:1.2});
    }
    P(g,"M"+linePath(profile)+`L${W} ${H}H0Z`,{stroke:"#6e9e99",w:1.4,fill:"#1b383d"});
    for(let i=1;i<=3;i++) P(g,"M"+linePath(profile.map(([x,y])=>[x,y+i*9])),{stroke:"#426368",w:.8,op:.74});
    text(W/2,mapH+15,"Terrain · ft MSL",soft,11);
    for(const pt of points){
      const x=pt.x*W,y=altitude(pt.msl);
      C(g,x,y,3,{fill:pt.blocked?colors[3]:gold,stroke:ink,sw:1.2});
      pill(x,H-14,pt.name+" "+tx(pt.msl),pt===pass?gold:INK,small?11:12);
    }
    const edge=pass.base===null?"No deck at the pass":pass.blocked?"Pass in cloud":tx(pass.below)+" ft above the pass";
    if(pass.base!==null){
      pill(W/2,skyTop+18,"Base "+tx(pass.base)+" MSL",INK,11);
      // Connect the two actual heights at the saddle. Use a callout
      // beside the interval so even a narrow gap stays measurable.
      const x=W/2, y=altitude(pass.msl), top=altitude(pass.base);
      const mark=pass.blocked?y:(y+top)/2;
      const color=pass.blocked?colors[3]:gold;
      if(pass.blocked) {
        C(g,W/2,altitude(pass.msl),8,{stroke:gold,sw:1.4});
        C(g,W/2,altitude(pass.msl),11,{stroke:gold,sw:1.1,op:.36});
      }else{
        L(g,x,top,x,y,{stroke:gold,w:2});
        L(g,x-5,top,x+5,top,{stroke:blue,w:2});
        L(g,x-5,y,x+5,y,{stroke:gold,w:2});
      }
      const tagX=x+Math.min(W*.19,76);
      L(g,x+(pass.blocked?11:0),mark,tagX,mark,{stroke:color,w:1.4});
      pill(tagX,mark,pass.blocked?"In cloud":tx(pass.below)+" ft",color,small?11:12);
    }
    const summary=points.map(pt=>{
      const loc=pt===pass?"Pass":"Airport "+pt.name;
      const status=pt.blocked?"in cloud":pt.base===null?"clear":pt.cover+" base "+tx(pt.base)+" ft MSL";
      return loc+" at "+tx(pt.msl)+" ft MSL, "+categories[pt.cat]+", "+pt.vis+" SM, "+status+", wind from "+pt.from+"° at "+pt.kt+" kt";
    });
    S.el.setAttribute("aria-label",day(hr)+". "+summary.join(". "));
    F.caption("Pass · "+tx(pass.msl)+" ft MSL",edge);
    let explanation="This is one forecast time. Check the whole route and what could change if you arrive an hour later.";
    if(pass.blocked){
      explanation="Both airports show VFR, but the cloud deck meets the ridge. Stay out of the pass. Look for a different route or wait and recheck.";
    } else if(pass.below<=1000){
      explanation="Only "+tx(pass.below)+" ft separates the saddle from the deck. That space has to cover terrain, cloud clearance and room to maneuver. Plan another way.";
    } else if(b.cat>0){
      explanation="As the deck moves away from the pass, B drops to "+categories[b.cat]+". Check the arrival time as carefully as the crossing.";
    } else if(a.cat>0){
      explanation="Airport A shows "+categories[a.cat]+". Compare the field elevation with the cloud base. Move forward to 18Z and look at the saddle.";
    }
    const note=layer==="cat"?"Check ceiling and visibility separately. The category reflects the worse one.":
      layer==="cld"?"Clouds are referenced to mean sea level. Compare the nearby base with the height of the pass.":
      "The staff points toward the source of the wind. Surface wind and rain alone can’t tell you whether the pass is clear.";
    F.explain(`${explanation} ${note} <span class="src">AWC GFA Help · AWH 27, 28</span>`);
  }
  return {destroy:()=>S.F.destroy()};
}
