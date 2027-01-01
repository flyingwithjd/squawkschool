// One line of sight in two views. AWH §§15.2.5 and 22.8.1. Deliberately
// keep the radar picture identical for both worlds behind a strong return.
import { chips } from "./base.js?v=9342e66129";
import { h } from "../core/util.js?v=9342e66129";
import { box, ink, gold, line, path, many, group, label, dot, blue, bg } from "./plot.js?v=9342e66129";
import { edge, metal, steel, shadow, ridges } from "./drafting.js?v=9342e66129";
import { cumulus } from "./weather-art.js?v=9342e66129";
import { weatherWindow } from "./weather-window.js?v=9342e66129";

const nearX=141,farX=271;
function aircraft(){
  // A weather-radar-equipped airplane seen from the side. The beam
  // originates at the nose, with room to see both directions of travel.
  const hull="M4 71L13 71L9 54H15L25 70L47 69Q54 69 59 74Q68 75 70 79C66 84 33 84 12 76H4Z";
  return path(hull,metal,1.15,"#38516b")+
    path("M5 73H44L56 75H60L59 78H17Z","none",0,ink)+
    path("M49 70H52Q57 72 58 74L50 73ZM44 70H47V74H44Z",shadow,.85,bg)+
    many(3,i=>box(29+i*5,71,3,3.5,bg,"none",.8))+
    path("M40 78L22 89H30L51 78Z",metal,.95,"#273951")+
    path("M60 81Q62 77 60 74Q68 75 70 79Q68 81 60 81Z",metal,1.05,shadow)+
    path("M10 67L17 67 16 65 9 65Z",gold,.65,gold)+dot(12,53,1.5,gold);
}
function storm(back){
  // Wind spreads the anvil downwind. Keep separate silhouettes so the
  // two cells can be traced back to the same position on the scope.
  const plume=back?
    "M-30 -6Q-27 -20 -22 -24C-28 -32 -20 -38 -13 -36Q-8 -42 3 -39C18 -36 22 -38 34 -38L65 -39Q68 -35 56 -33Q54 -28 37 -27L28 -23Q16 -18 22 -7Z":
    "M-31 -3Q-29 -19 -22 -24Q-29 -36 -19 -38Q-13 -47 2 -42C13 -41 15 -38 27 -39Q42 -43 69 -40Q67 -35 55 -34C52 -27 39 -29 32 -25Q17 -17 24 -7Z";
  const volume=back?
    "M-43 0Q-47 -11 -36 -11Q-34 -17 -27 -17C-28 -26 -12 -30 -4 -24Q7 -22 9 -17Q16 -19 24 -14Q34 -15 36 -8Q41 -8 42 0Z":
    "M-44 0Q-48 -7 -40 -12Q-37 -19 -29 -16Q-32 -24 -19 -26C-14 -34 2 -32 4 -23C13 -26 20 -21 21 -15Q31 -18 34 -9Q45 -11 43 0Z";
  return path(plume,metal,1,"#557693")+
    path("M-20 -34Q-12 -31 -6 -34M10 -31Q24 -35 45 -34M31 -31L50 -34",metal,1)+
    path(volume,metal,1.15,"#2d4965")+
    path("M-43 -3Q-37 -11 -27 -9Q-17 -21 -7 -13C-1 -19 9 -17 14 -10Q25 -14 31 -6Q38 -7 42 -2L37 1H-36Z",steel,.8,"#1b304a")+
    path("M-28 -16Q-20 -19 -16 -15M-9 -13Q-6 -12 -6 -9M21 -13Q17 -10 18 -7M-34 -4H-12M3 -4L24 -3",steel,.9);
}
function rain(x,strong,back) {
  const n=strong?69:13;
  const phase=back?8:0;
  const drops=many(n,i=>{
    const px=x-28+(i*17+phase)%58,py=46+(i*29+phase)%60;
    return line(px,py,px-2.2,py+4+(i%3),i%3?steel:blue,.85+(i%2)*.35);
  });
  const column=path(`M${x-31} 43H${x+32}l-5 70h-67Z`,"none",0,strong?"#223b59bb":"#1c334947");
  return column+drops+(strong?group(storm(back),x,51,0,back?.91:1):cumulus(x,50,.84));
}
function profile(strong,distant) {
  const end=strong?nearX:distant?farX:352;
  const travel=path(`M70 79L${end} ${79-(end-70)*.045}V${79+(end-70)*.045}Z`,"none",0,"#ffce6047")+
    line(70,78,end,75,gold,1.45)+path("M91 74l6 3 -6 4Z",gold,.7,gold);
  const signal=x=>line(x,85,70,81,ink,1.35,"4 3")+
    group(path("M5 -3L-1 0 5 3Z",ink,.85,ink),x-24,84);
  const absorbed=strong?many(7,i=>{
    const angle=i*.74-.83;
    return line(nearX+10*Math.cos(angle),79+10*Math.sin(angle),nearX+18*Math.cos(angle),79+19*Math.sin(angle),gold,1.32,"4 2");
  }):"";
  return box(0,0,360,120,"#112238")+ridges(119,23)+
    (distant?rain(farX,true,true):"")+rain(nearX,strong,false)+aircraft()+travel+
    signal(nearX)+(distant&&!strong?signal(farX):"")+absorbed+
    label(12,20,"Outside",ink,"start",14)+
    label(nearX,135,"Near · echo",blue,"middle",14.5)+
    label(farX,135,!strong&&distant?"Far · echo":"Far · no echo",!strong&&distant?blue:gold,"middle",14.5);
}
function echo(x,heavy,angle){
  return group(path("M-30 -5L-27 -16 -16 -15 -12 -26 -2 -22 9 -28 23 -22 20 -14 32 -10 27 2 32 9 25 20 14 18 9 26 0 21 -14 24 -17 17 -29 14 -25 4Z","#428972",1.25,"#20574c")+
    path("M-20 -4L-16 -13 -6 -16 3 -14 11 -19 20 -8 18 4 24 8 11 12 2 18 -4 12 -16 13 -21 6Z","none",0,"#48ae78")+
    (heavy?path("M-12 -11L-2 -8 7 -13 16 -4 13 7 3 12 -9 8 -16 3Z","none",0,"#f3bd56")+
      path("M-12 1L-6 -7 1 -4 8 -7 9 3 3 7 -3 3 -7 4Z","none",0,"#e2584f"):""),
    x,192,angle,heavy?1:.72);
}
function scope(strong,farVisible) {
  const bgSweep=path("M43 192L170 146H347Q353 192 347 239H170Z",edge,.85,"#0a1d24");
  const arcs=many(5,i=>{
    const x=101+61*i;
    return path(`M${x-3} ${192-Math.min(46,(x-43)*.335)}Q${x+3} 192 ${x-3} ${192+Math.min(46,(x-43)*.335)}`,"#2b505d",1.05);
  });
  return '<g data-scope="">'+bgSweep+arcs+line(44,192,350,192,edge,1.1,"3 4")+
    path("M27 183L44 192 27 201 31 192Z",gold,1.55,bg)+label(12,165,"Radar",ink,"start",14)+
    echo(nearX,strong,-9)+(farVisible?echo(farX,true,25):"")+"</g>";
}

export function mount(host,{draft={}}={}) {
  const {F,svg,draw}=weatherWindow(host,"radar-shadow","Airborne radar",246,"AWH 15.2.5");
  svg.setAttribute("aria-live","polite");
  const row=(name,options,current)=>{
    const line=h("div",{class:"radar-choice"},h("span",{},name));
    F.ctrl.append(line);
    return chips(line,options,current,render,{label:name});
  };
  const near=row("Near",[["light","Light rain"],["heavy","Heavy rain"]],draft.near||"heavy");
  const far=row("Far",[["empty","No rain"],["storm","Storm"]],draft.far||"storm");
  function render(){
    Object.assign(draft,{near:near.value,far:far.value});
    const strong=near.value==="heavy",distant=far.value==="storm";
    const connections=[nearX,farX].map(x=>line(x,102,x,121,steel,1,"2 3")+line(x,140,x,158,steel,1,"2 3")).join("");
    const alt=(strong?"Heavy":"Light")+" rain nearby. "+(distant?"A storm is behind it.":"No rain farther out.")+
      (strong?" The signal weakens in the near cell. Only the near echo appears.":distant?" Both echoes appear.":" Only the light rain returns an echo.");
    draw(profile(strong,distant)+connections+scope(strong,!strong&&distant),alt,
      strong?(distant?"Two storms, one echo":"Different weather, same picture"):(distant?"Now the second storm shows up":"One small return"),
      strong?"Switch the far storm on and off. The near rain absorbs and scatters so much energy that too little returns from farther out. A radar shadow can look just like open sky.":
        "More energy makes it through the light rain. Add or remove the far storm and watch the second echo. The gold line goes out and the white dashes show energy coming back.",
      "The airplane points right in both views. This is one example of severe signal loss. Give thunderstorms a wide berth.");
  }
  render();
  return F;
}
