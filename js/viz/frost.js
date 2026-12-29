// Same wing on the ramp, then an enlarged view of what the inspected
// surface could do to the flow in flight. No ice thickness or lift penalty
// is implied. AIM 7-6-15, AC 91-74B (Ground Deicing), C172S POH 4.
import {frame,chips} from "./base.js?v=dacae2cad9";
import {s} from "../core/util.js?v=dacae2cad9";
import {path,box,arrow,label,line,dot,many,gold,blue,red,ink,dim} from "./plot.js?v=dacae2cad9";
import {steel,metal,edge,shadow,ice,halo,ridges,hangar,mast,pine} from "./drafting.js?v=dacae2cad9";

const ramp=box(0,0,360,179,"#122338","none",0)+
  many(9,i=>box(0,6+i*4,360,54-i*4,"#7195a90c","none",0))+
  path("M0 42Q124 26 221 38L360 33V71H0Z","none",0,"#d7734855")+
  path("M0 48Q109 38 165 46T360 40V72H0Z","none",0,"#c48a5a")+
  path("M135 47Q207 40 254 47T360 43V71H132Z","none",0,"#ffc8765a")+
  halo(257,49,42,"#ffcb79")+dot(257,49,11,"#ffdf9d")+ridges(76,28)+
  many(32,i=>pine(7*i-1,77,.18+.05*(i*17%5)))+
  hangar(39,77,1.03)+hangar(74,77,.81)+mast(117,77,.86)+hangar(289,77,1.28)+
  box(0,77,360,105,"#0d1927","none",0)+
  line(0,78,360,78,steel,.7)+line(0,80,360,80,"#273d53",1)+
  many(10,i=>line(18+41*i,81,125*i-263,177,"#223952",.75))+
  many(5,i=>line(0,83+4*i*i,360,83+4*i*i,"#223952",.75))+
  path("M360 87H218Q170 87 150 113L114 170",gold,1.4)+
  many(13,i=>halo(i*29,78,3,"#aad9ff"));

// View from the root of the high wing. Project the ribs through the same
// quadrilateral as the seams, rivets and shadow. The far tip tapers away.
const top=x=>85+.021*x, bottom=x=>181-.206*x;
const rib=(x,i)=>{
  const a=top(x),b=bottom(x),end=x+13*(b-a)/97;
  return line(x,a,end,b,i%2?edge:steel,.67)+
    many(7,j=>dot(x+(end-x)*(j+1)/8+2,a+(b-a)*(j+1)/8,.55,i%2?steel:metal));
};
const skin=path("M-5 85L317 91Q334 92 336 98L339 108Q337 112 327 114L-5 182Z",metal,1.2,"#294158")+
  path("M-5 85L316 91Q332 92 336 98L339 108L142 144L180 89Z","none",0,"#927c5c")+
  path("M-5 85L315 91Q331 92 336 98L-5 104Z","none",0,"#97b9ce38")+
  path("M-5 85L315 91Q331 92 336 98M0 101L331 97",metal,1.2)+
  [19,59,97,132,164,195,223,247,269,290,309,324].map(rib).join("")+
  path("M0 130L337 102M0 152L336 106M2 177L330 112M119 138L130 153",steel,.85)+
  path("M129 137L307 110L310 117L133 152Z",gold,1.2,"#8d6735")+
  many(13,i=>{
    const x=143+13*i;
    return line(x,137-(x-128)*.152,x+3,151-(x-128)*.197,"#dbab65",.75);
  })+
  path("M179 89L102 160L-2 182V86Z","none",0,"#0c203d6b")+
  '<g transform="translate(28 125) rotate(-5) scale(.89 .52)">'+
    dot(0,0,13,shadow,steel)+dot(0,0,10,"#8a4542",metal)+path("M-6 0H6",metal,3)+'</g>';

// Cluster the crystals on the cold strip and let the metal show through.
const frost=path("M0 87L166 90L154 95L157 98L128 102L117 106L78 103L15 111L0 106Z","none",0,"#a5d6fc33")+
  many(115,i=>{
    const x=2+Math.round((i*59+Math.sin(9.45*i)*13+151)%151);
    const t=(1+Math.sin(i*2.3+.04*x))*.5;
    const y=(89+x*.034+(17+Math.cos(x/12)*2)*t*(1-x/226)).toFixed(1);
    const color=i%5?metal:ice;
    return i%3?dot(x,y,i%4?.72:1.27,color):
      path(`M${x} ${y}l2 -1.5m-1.5 -.3l1.7 2.1`,color,i%4?.8:1.4);
  });

function surface(rough) {
  const section=path("M14 264Q111 220 346 247V279H14Z",metal,1.5,"#233b54")+
    path("M14 270Q111 226 346 253M65 253L68 279M278 244L281 279",steel,.9)+
    many(12,i=>dot(31+i*27,263,1,steel));
  const grains=rough?many(25,i=>{
    const t=i/34+.075, x=14+194*t+138*t*t,y=264-88*t+71*t*t;
    const h=4+i*23%7;
    return path(`M${x} ${y}l1 -${h} 4 3 2 -4 1 6 5 ${h-5}Z`,ice,1,blue);
  }):"";
  const flow=many(3,i=>{
    const y=239-11*i;
    const d=rough?`M28 ${y} Q73 ${y-19} 115 ${y-20} T327 ${y-22}`:
      `M28 ${y} Q142 ${y-33} 327 ${y-8}`;
    return path(d,i?steel:blue,i?1:1.7)+
      arrow(326,rough?y-22:y-8,338,rough?y-22:y-7,i?steel:blue,1.5,5);
  });
  const eddies=rough?path("M124 224c13-6 26 4 13 5s-8-6 2-6M171 222c14-9 29 2 16 6s-12-5 0-6M211 225c19-13 35 4 19 6-16 1-8-12 3-8M269 228c16-18 40-5 26 4-13 9-18-7-6-8M306 230q11-8 29-3",red,1.5):"";
  return box(12,179,336,102,"#0d1a28",edge,5)+section+grains+flow+eddies+
    box(20,249,320,28,"#122033","none",3)+
    label(28,268,rough?"Frost crystals":"Smooth metal",ink,"start",14)+
    label(333,268,rough?"Flow separates":"Flow follows skin",rough?red:blue,"end",14);
}

const stages={
  sun:["Sunlit tip","One clear spot","This tip is warm and dry. The airfield reports +2 °C. Check the part of the wing still in the shade before deciding about takeoff."],
  shade:["Shaded root","Frost near the root","The skin cooled below freezing under a clear sky. Even a thin rough patch can make airflow separate earlier in flight. Maximum lift falls and drag rises. Remove all frost before takeoff."],
  clean:["Recheck","Look again after removal","The skin here is smooth again. Follow the preflight checklist. When feasible, feel the critical surfaces for frost that’s hard to see. Check again if you wait in the cold."]
};
export function mount(host,{initial,draft={}}={}) {
  const f=frame(host,{cls:"wx-view frost capin"});
  f.stage.style.aspectRatio="360 / 292";
  const art=s("svg",{class:"full",viewBox:"0 0 360 292",role:"img"},f.stage);
  const options=Object.keys(stages).map(id=>[id,stages[id][0]]);
  const selected=draft.area??initial?.area;
  const focus=chips(f.ctrl,options,Object.hasOwn(stages,selected)?selected:"sun",draw,{label:"Inspect the wing"});
  function draw(){
    const id=focus.value, rough=id==="shade", tip=id==="sun";
    const [location,title,why]=stages[id];
    const x=tip?261:82, y=tip?99:98;
    const c=rough?gold:blue;
    art.innerHTML=ramp+skin+(id==="clean"?"":frost)+
      dot(x,y,16,"#0a141c23",shadow,4)+dot(x,y,16,"none",c,2)+
      path(`M${x} ${y+17}V154L${tip?307:53} 179`,c,1.5)+
      label(14,22,"Air +2 °C",ink,"start",15)+label(346,22,tip?"Skin +4 °C":id==="clean"?"Skin rechecked":"Skin −2 °C",c,"end",15)+
      box(101,151,158,23,shadow,"none",4)+label(180,167,"Airflow in flight",dim,"middle",14)+surface(rough);
    const spot=tip?"The sunlit tip is 4 °C.":rough?"The shaded surface is −2 °C. Frost is visible in the close-up.":"After removal the inspected patch is clean.";
    art.setAttribute("aria-label",`Air temperature 2 °C. ${spot} At the same angle of attack, ${rough?"the flow can separate earlier on the frosted surface":"the flow follows the smooth skin"}.`);
    f.caption(location,title);
    f.explain(`<p>${why}</p><span class="src">Enlarged · AIM 7-6-15</span>`);
  }
  f.on(()=>{draft.area=focus.value;});
  draw();
  return f;
}
