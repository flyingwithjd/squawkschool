// Side-on projection of the same trainer used in GL1, rendered once via
// tools/render-skyhawk.mjs. One SVG and two native sliders, no GL context.
import { frame, slider } from "./base.js?v=e1feb68ba6";
import { s, h } from "../core/util.js?v=e1feb68ba6";

const image = new URL("../../assets/skyhawk-side.png",import.meta.url).href;
const start = 40, rest = 1985;
const format = v=>v.toLocaleString("en-US");
export function balanceChange(arm, weight) {
  const moment=arm*weight, delta=(arm-start)*weight, total=rest+weight;
  return {moment,delta,total,shift:delta/total};
}

export function mount(host) {
  const F=frame(host,{cls:"bag-arm",heading:true,corners:{tl:"Move one bag",tr:"Example load"}});
  const diagram=s("svg",{class:"full",role:"img"},F.stage);
  const arm=slider(F.ctrl,{label:"Arm",min:start,max:100,step:5,value:start,fmt:v=>v+" in",oninput:update});
  const weight=slider(F.ctrl,{label:"Bag",min:5,max:45,step:5,value:15,fmt:v=>v+" lb",oninput:update});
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
  const zero=label(soft,"end"), size=label(amber,"start"), load=label(amber,"start");
  const armLine=path("",amber,1.8), scale=path("",soft,1.4);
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
    const {moment,delta,total,shift:travel}=balanceChange(a,w);
    set(leader,{d:`M${x} 11V${ruler}`});
    set(armLine,{d:`M${x0} ${ruler}H${x}m-6 -4l6 4 -6 4`});
    set(size,{x:x+9,y:ruler+5});
    set(load,{x:x+6,y:21});
    set(bag,{transform:`translate(${x} ${planeY})scale(${zoom})`});
    set(ref,{visibility:(a-start)*step>29*zoom?"visible":"hidden"});
    size.textContent=a+" in";
    load.textContent=w+" lb";
    diagram.setAttribute("aria-label",`A ${w} pound bag is ${a} inches behind the firewall datum. The nose is on the left.`);
    arm.input.setAttribute("aria-valuetext",a+" inches aft of the datum");
    weight.input.setAttribute("aria-valuetext",w+" pounds");
    result.textContent=`${w} lb × ${a} in = ${format(moment)} lb-in`;
    effect.textContent=delta ? `Moving the same bag ${a-start} inches aft adds ${format(delta)} lb-in of moment. Total weight stays the same.` :
      "Try an arm of 100 inches. What will change if the same bag moves farther back?";
    shift.textContent=delta ? `With ${format(total)} lb total, the center of gravity shifts ${travel.toFixed(2)} in aft (${format(delta)} ÷ ${format(total)}).` :
      `The airplane and other contents weigh 1,985 lb. With this bag the total is ${format(total)} lb.`;
  }
  const observer=new ResizeObserver(resize);
  observer.observe(F.stage);
  F.on(()=>observer.disconnect());
  // Measure the final plot once frame has placed the controls beside it.
  queueMicrotask(resize);
  return F;
}
