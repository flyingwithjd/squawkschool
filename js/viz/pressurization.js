// PHAK 7, Fig 7-41. Illustrative controller, 8,000 ft target and
// 6.1 psid limit. A slow loss is compressed in time for comparison.
// Regulate pressure, then derive altitude. Keep leak state independent of
// aircraft altitude so adjusting the slider never traps a cabin in a vacuum.
import { frame, chips, slider, row, loop } from "./base.js?v=c2f8d58401";
import { reduced, s } from "../core/util.js?v=c2f8d58401";
import { ink,dim,gold,blue,red,bg,fine,box,dot,path,line,arrow,label,many,grid } from "./plot.js?v=c2f8d58401";
import { steel,metal,edge,bracket,halo } from "./drafting.js?v=c2f8d58401";

const PS = [[0, 14.7], [2000, 13.7], [4000, 12.7], [6000, 11.8], [8000, 10.9], [10000, 10.1], [12000, 9.4], [14000, 8.6], [16000, 8.0], [18000, 7.3], [20000, 6.8], [22000, 6.2], [24000, 5.7], [26000, 5.2], [28000, 4.8], [30000, 4.4]];
export function psi(a) { for (let i = 1; i < PS.length; i++) if (a <= PS[i][0]) { const [a0, p0] = PS[i - 1], [a1, p1] = PS[i]; return p0 + ((a - a0) / (a1 - a0)) * (p1 - p0); } return 4.4; }
export function altOf(p) { for (let i = 1; i < PS.length; i++) if (p >= PS[i][1]) { const [a0, p0] = PS[i - 1], [a1, p1] = PS[i]; return a0 + ((p0 - p) / (p0 - p1)) * (a1 - a0); } return 30000; }
const MAXD = 6.1, SEL = 8000, TOP = 30000;
export function cabin(a) { const amb = psi(a); const p = Math.max(amb, Math.min(psi(SEL), amb + MAXD)); return { p, alt: altOf(p), d: p - amb }; }

export function profile(a, loss = 0) {
  const ambient = psi(a);
  const d = cabin(a).d * (1 - Math.max(0, Math.min(1,loss)));
  return { ambient, inside:ambient+d, d, alt:altOf(ambient+d) };
}
const ft=a=>(Math.round(a/100)*100).toLocaleString("en-US")+" ft";
const labelEnd=(x,y,t,c)=>label(x,y,t,c,"end",15);
const leader=(d,x,y,c)=>path(d,c,1.3)+dot(x,y,2.3,c);
const track=(d,c)=>path(d,bg,5)+path(d,c+"66",3)+
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 11" class="press-flow"/>`;

// Generic pressurized business jet, aft engine and a cutaway of the
// pressure vessel. The Skyhawk artwork elsewhere is an unpressurized type.
function hull(leaking) {
  const seal=leaking?red:blue;
  return grid(8,7,344,151,12,5).replaceAll(fine,fine+"66")+bracket(8,7,344,151,8,edge)+
    path("M238 75Q272 71 291 19L307 19L300 76L247 87Z",metal,1.3,"#223950")+
    path("M274 57L294 22H304L299 62M296 25L290 61",steel,1)+
    path("M277 20L331 18L338 21L305 24H277Z",metal,1,"#3a546c")+
    path("M275 59L282 50L302 42L301 49Z",gold,1,gold+"4d")+
    path("M14 95Q16 87 45 81L66 68Q76 62 94 62L209 62Q240 63 272 69L317 78Q327 81 314 85L240 100L210 105H70Q16 105 14 95Z",metal,1.5,"#253a51")+
    path("M17 97Q63 102 155 98L259 89L314 82Q283 93 240 100L210 105H70Q28 105 17 97Z",edge,.6,"#132436")+
    path("M24 97L61 96L52 94L151 91L89 95L103 97L65 98Z",gold,.6,"#bd8840")+
    path("M42 83Q45 88 42 99M75 63Q66 79 71 103M91 63V104M221 65Q229 76 225 100",steel,.8)+
    path("M49 81L66 70L72 69L67 81ZM71 81L76 69H88L89 81Z",metal,1.2,bg)+
    path("M74 74L81 70M53 80L67 72",blue,1.2)+
    path("M57 83L73 68Q79 65 93 65L211 65Q229 85 209 101L79 101Q62 101 57 83Z",seal,1.4,seal+"14")+
    many(6,i=>box(101+18*i,70,10,12,bg,metal,3)+path(`M${103+18*i} 76V73h5`,steel,.9))+
    path("M120 100L180 99L215 114L200 114L161 110L122 105Z",metal,1.1,"#344b63")+
    path("M126 102L185 104L203 112M170 102L180 109",steel,.9)+
    path("M211 61L207 52Q199 48 193 56L193 65H220Z",edge,1,"#203648")+
    path("M192 49Q206 42 237 46L249 50V57L229 61H192Q188 55 192 49Z",metal,1.1,"#20384d")+
    path("M194 50V60M223 46V61M229 47V60M238 47V58M193 51H218",steel,1)+
    path("M196 56H220",gold,1)+dot(225,93,6,bg,gold,1.1)+
    label(18,29,"Air supply",blue,"start",14)+leader("M108 25H122L139 43",139,43,blue)+
    track("M208 54L188 43H130Q81 43 81 84L92 89H200",blue)+arrow(174,43,157,43,blue,1.7)+
    arrow(191,89,201,89,blue,1.7)+labelEnd(341,144,"Outflow valve",gold)+leader("M217 139H209L225 100",225,100,gold)+
    (leaking?path("M153 79L147 86L153 92L146 102",red,1.7)+
      track("M148 99L143 111L112 128",red)+arrow(129,119,111,129,red,2)+halo(148,99,10,red)+
      label(18,143,"Leak",red,"start",14)+leader("M61 138H90L112 128",112,128,red)+line(225,88,225,98,gold,2.5):
      label(18,143,"Sealed cabin",blue,"start",14)+leader("M128 138H140L108 100",108,100,blue)+
      track("M226 93Q256 92 275 114H302",gold)+arrow(291,114,306,114,gold,2)+line(221,95,230,91,gold,2.4));
}
function gauge(a,state,leaking) {
  const {ambient,inside,d,alt}=state;
  const strip=(y,name,v,p,c)=>label(14,y,name,dim,"start",15)+
    labelEnd(221,y,ft(v),c)+labelEnd(346,y,p.toFixed(1)+" psi",ink)+
    box(14,y+9,332,7,fine)+box(14,y+9,332*p/14.7,7,c);
  return strip(183,"Airplane",a,ambient,metal)+strip(227,"Cabin",alt,inside,leaking?red:blue)+
    box(10,258,340,38,"#0a121d",edge,6)+label(21,282,"Difference",dim,"start",15)+
    box(129,272,98,10,fine)+box(129,272,98*d/MAXD,10,gold)+
    line(226,267,226,287,ink,1.5)+labelEnd(339,282,d.toFixed(1)+" psid",gold);
}
const times = {slow:8400,rapid:3000,expl:400};
export function mount(host,{initial}={}){
  const f=frame(host,{cls:"capin press-section sys-section",heading:true,corners:{tl:"Cabin pressure",tr:"PHAK 7"}});
  const svg=s("svg",{viewBox:"0 0 360 306",role:"img"},f.stage);
  const cut=s("g",{},svg),display=s("g",{},svg);
  const height=initial?.altitude;
  let a=Number.isInteger(height)&&height>=0&&height<=TOP&&height%500===0?height:20000;
  let mode=a>SEL&&Object.hasOwn(times,initial?.mode)?initial.mode:"ok";
  let loss=0,elapsed=0,last="",dashes=[];
  const set=slider(row(f.ctrl),{label:"Aircraft altitude",min:0,max:TOP,step:500,value:a,fmt:ft,
    oninput:v=>{a=v;if(a<=SEL)mode="ok";refresh();}});
  const choices=chips(row(f.ctrl),[["ok","Normal"],["slow","Slow leak"],["rapid","Rapid"],["expl","Explosive"]],mode,
    key=>{mode=key;refresh();},{label:"Compare pressure losses"});
  const clock=loop(f,(_,dt)=>{
    elapsed+=dt;
    if(mode!=="ok"&&loss<1){
      loss=reduced()?1:Math.min(1,loss+dt/times[mode]);
      redraw();
    }
    if(reduced())return false;
    for(const ribbon of dashes)ribbon.setAttribute("stroke-dashoffset",-(elapsed%620)*16/620);
    return true;
  },{ambient:10000,canRest:()=>mode==="ok"||loss>=1});
  function refresh(){
    choices.set(mode);
    choices.enable(a>SEL?["ok","slow","rapid","expl"]:["ok"]);
    set.input.setAttribute("aria-valuetext",ft(a));
    loss=mode==="ok"?0:reduced()?1:0;
    cut.innerHTML=hull(mode!=="ok");
    dashes=Array.from(cut.querySelectorAll(".press-flow"));
    redraw();
    clock.start();
  }
  function redraw(){
    const p=profile(a,loss),bad=mode!=="ok",done=loss===1;
    const alt=ft(p.alt),diff=p.d.toFixed(1);
    const id=[a,mode,alt,diff,p.inside.toFixed(1),done].join("/");
    if(id===last)return;
    last=id;
    display.innerHTML=gauge(a,p,bad);
    svg.setAttribute("aria-label",`Aircraft ${ft(a)}, cabin ${alt}, differential ${diff} psid. ${bad?"Pressure loss through a leak.":"Air enters the cabin and leaves through the outflow valve."}`);
    f.root.dataset.state=bad?(done?"equal":"loss"):"normal";
    if(!bad){
      if(a<=SEL)f.caption("Pressures equal","At or below 8,000 ft this example needs no extra pressure. Climb to create a difference.");
      else if(p.d>=MAXD-.001)f.caption("At the 6.1 psid limit","Any further climb raises the cabin altitude. The structure limits how much pressure we can retain.");
      else f.caption("Holding an 8,000 ft cabin","The outflow valve meters escaping air. Climb higher to see the differential grow.");
    }else{
      f.caption(done?"Pressures equalized":"Cabin altitude rising",({
        slow:"The cabin can lose pressure quietly. Watch the cabin climb while the airplane stays level.",
        rapid:"The pressure drops quickly. Useful consciousness can be far shorter than in a normal climb.",
        expl:"The pressure falls faster than the lungs can vent. Lung injury is possible."
      })[mode]);
    }
  }
  f.explain('<strong>Cabin pressure minus outside pressure.</strong> The bars share one scale. The example jet holds 8,000 ft up to the 6.1 psid limit. Loss times are illustrative, with the slow leak sped up. Select any loss again to replay it. At high altitude use oxygen immediately and follow your emergency procedure. <span class="src">PHAK 7 · AC 61-107B</span>');
  f.root.dataset.live=reduced()?"0":"1";
  refresh();
  return {destroy:()=>f.destroy()};
}
