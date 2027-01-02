// Side-on projection of the same trainer used in GL1, rendered once via
// tools/render-skyhawk.mjs. One SVG and two native sliders, no GL context.
import { frame, slider } from "./base.js?v=c2f8d58401";
import { s, h } from "../core/util.js?v=c2f8d58401";

const image = new URL("../../assets/skyhawk-side.webp",import.meta.url).href;
const start = 40, rest = 1985, restArm = 42.3;
const format = v=>v.toLocaleString("en-US");
export function balanceChange(arm, weight) {
  const moment=arm*weight, delta=(arm-start)*weight, total=rest+weight;
  return {moment,delta,total,shift:delta/total,
    before:(rest*restArm+start*weight)/total, cg:(rest*restArm+moment)/total};
}

export function mount(host,{initial}={}) {
  const F=frame(host,{cls:"bag-arm",heading:true,corners:{tl:"Bag & arm",tr:"Moment"}});
  const diagram=s("svg",{class:"full",role:"img"},F.stage);
  // A 0.45 inch shift would move less than a screen pixel at aircraft scale.
  // Give the actual balance point its own magnified scale with a before marker.
  const bar=h("div",{class:"viz-key balance-detail","aria-hidden":"true"});
  F.stage.after(bar);
  const note=h("span",{},"CG · enlarged"), value=h("strong");
  const gauge=s("svg",{viewBox:"0 0 280 36",width:"100%"},bar);
  const barX=v=>18+(v-42)*122;
  s("path",{d:"M18 8H262",stroke:"#64809d","stroke-width":1.3},gauge);
  for(let i=0;i<=20;i++){
    const v=42+i/10, x=barX(v);
    s("path",{d:`M${x} 4V${i%5===0?16:12}`,stroke:"#89a6c6"},gauge);
    if(i%5===0)s("text",{x,y:31,"text-anchor":"middle",fill:"#bfd2e5","font-size":12},gauge).textContent=v.toFixed(1);
  }
  const distance=s("line",{y1:8,y2:8,stroke:"#ffca6a","stroke-width":2.5},gauge);
  const old=s("circle",{cy:8,r:4,stroke:"#9fbbd6","stroke-width":1.7,fill:"#0d1824"},gauge);
  const mark=s("path",{d:"M0 1L7 8L0 15L-7 8Z",fill:"#ffca6a",stroke:"#0a1521","stroke-width":1.5},gauge);
  bar.prepend(note,value);
  const arm=slider(F.ctrl,{label:"Arm",min:start,max:100,step:5,value:initial?.arm??start,fmt:v=>v+" in",oninput:update});
  const weight=slider(F.ctrl,{label:"Bag",min:5,max:45,step:5,value:initial?.weight??15,fmt:v=>v+" lb",oninput:update});
  const result=h("h3"), effect=h("p"), shift=h("p",{class:"cg-change"});
  const compare=h("div",{"aria-live":"polite","aria-atomic":"true"},result,effect,shift);
  F.explainEl.append(compare);
  F.explainEl.style.display="block";

  const amber="#ffbf56", soft="#accaeb", pale="#dbe8fb";
  const path=(d,stroke,width=1,dash="")=>s("path",{d,stroke,"stroke-width":width,
    "stroke-dasharray":dash,fill:"none","stroke-linecap":"round"},diagram);
  const label=(fill,anchor)=>s("text",{fill,"font-family":"var(--mono)",
    "font-weight":500,"font-size":14,"text-anchor":anchor},diagram);
  const craft=s("image",{href:image},diagram);
  const datum=path("",soft,1.4,"4 4"), leader=path("",amber,1.5,"3 4");
  const gravity=path("",amber,2.8), head=s("path",{fill:amber},diagram);
  const zero=label(soft,"end"), size=label(amber,"start"), load=label(amber,"start");
  const armLine=path("",amber,1.8), scale=path("",soft,1.4);
  // Project the balance station onto the same ruler as the luggage.
  // The offset leader keeps the label clear as the bag crosses the CG.
  const balance=path("",pale,1.3),pin=s("path",{fill:amber,stroke:"#0a1521","stroke-width":1.3},diagram);
  const cgLabel=label(amber,"start");
  cgLabel.textContent="CG";
  const ref=s("g",{stroke:soft,"stroke-width":1.5,"stroke-dasharray":"3 3",fill:"none"},diagram);
  s("rect",{x:-13,y:-9,width:26,height:18,rx:3},ref);
  const bag=s("g",{stroke:amber,"stroke-width":1.6,"stroke-linejoin":"round",fill:"#513512"},diagram);
  s("path",{d:"M-5 -8v-5h10v5"},bag);
  s("rect",{x:-13,y:-9,width:26,height:18,rx:3},bag);
  s("path",{d:"M-7 -9V9 M7 -9V9"},bag);
  s("circle",{cx:0,cy:0,r:2,stroke:"none",fill:pale},bag);
  zero.textContent="DATUM";
  let x0, top, planeY, step, ruler, zoom;
  const set=(el,attrs)=>{for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);};

  function resize(){
    const W=Math.max(244,F.stage.clientWidth), H=F.stage.clientHeight||245;
    // A 30 ft frame, the firewall 6 ft from its left edge. Same scale on X and Y.
    step=Math.min((W-6)/360,(H-80)/120);
    const left=(W-360*step)/2;
    top=(H-120*step)/2-4;
    x0=left+72*step;
    planeY=top+72*step;
    ruler=H-28;
    zoom=Math.min(1.26,Math.max(.78,step*.78));
    set(diagram,{viewBox:`0 0 ${W} ${H}`});
    set(craft,{x:left,y:top,width:360*step,height:120*step});
    set(datum,{d:`M${x0} 11V${ruler}`});
    set(zero,{x:x0-5,y:21});
    set(scale,{d:`M${x0} ${ruler-7}v14`});
    set(ref,{transform:`translate(${x0+start*step} ${planeY})scale(${zoom})`});
    update();
  }
  function update(){
    const a=arm.value, w=weight.value;
    const x=x0+a*step;
    const {moment,delta,total,shift:travel,before,cg}=balanceChange(a,w);
    // Keep a 0.075-inch shift visible, even on the smallest bag moves.
    value.textContent=delta?`${before.toFixed(3)} → ${cg.toFixed(3)} in`:cg.toFixed(3)+" in";
    set(mark,{transform:`translate(${barX(cg)} 0)`});
    set(old,{cx:barX(before)});set(distance,{x1:barX(before),x2:barX(cg)});
    const cx=x0+cg*step, cy=ruler-25;
    const pointerX=x0+100*step+18;
    // Weight acts down. The arm is the horizontal distance to its line of action.
    const point=planeY-16*zoom, stem=point-9-(point-35)*w/45;
    set(leader,{d:`M${x} 11V${stem}M${x} ${planeY}V${cy-5}M${x} ${cy+6}V${ruler}`});
    set(gravity,{d:`M${x} ${stem}V${point-6}`});
    set(head,{d:`M${x} ${point}l-5 -10h10Z`});
    set(balance,{d:`M${cx} ${cy}H${pointerX}`});
    set(pin,{d:`M${cx} ${cy-7}l7 7 -7 7 -7 -7Z`});
    set(cgLabel,{x:pointerX+6,y:cy+5});
    set(armLine,{d:`M${x0} ${ruler}H${x}m-6 -4l6 4 -6 4`});
    set(size,{x:x+9,y:ruler+5});
    set(load,{x:x+6,y:21});
    set(bag,{transform:`translate(${x} ${planeY})scale(${zoom})`});
    set(ref,{visibility:(a-start)*step>29*zoom?"visible":"hidden"});
    size.textContent="Arm "+a+" in";
    load.textContent=w+" lb";
    F.corner("tr","Moment · "+format(moment)+" lb-in");
    diagram.setAttribute("aria-label",`A ${w} pound bag is ${a} inches behind the firewall datum. Its moment is ${format(moment)} pound-inches. The nose is on the left. The center of gravity is ${cg.toFixed(3)} inches aft of the datum.`);
    arm.input.setAttribute("aria-valuetext",a+" inches aft of the datum");
    weight.input.setAttribute("aria-valuetext",w+" pounds");
    result.textContent=`${w} lb × ${a} in = ${format(moment)} lb-in`;
    effect.textContent=delta ? `Moving this ${w} lb bag ${a-start} inches aft adds ${format(delta)} lb-in of moment without adding any weight.` :
      "Weight × arm gives the bag’s moment. Move the bag aft. Watch the diamond on the enlarged scale to see how far the airplane’s balance point moves.";
    shift.textContent=delta ? `With ${format(total)} lb total, the center of gravity shifts ${Number(travel.toFixed(3))} in aft (${format(delta)} ÷ ${format(total)}).` :
      `The rest of the airplane weighs 1,985 lb at 42.30 in. With this bag the total is ${format(total)} lb.`;
  }
  const observer=new ResizeObserver(resize);
  observer.observe(F.stage);
  F.on(()=>observer.disconnect());
  // Measure the final plot once frame has placed the controls beside it.
  queueMicrotask(resize);
  return F;
}
