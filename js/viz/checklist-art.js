// Lightweight line drawings. All motion follows input, with no render loop.
// Text equivalents of instrument readings and discrepancies are in the card.
import { esc } from "../core/util.js?v=e1feb68ba6";
const planePath=new URL("../../assets/skyhawk-plan.png",import.meta.url).href;
const rampPath=new URL("../../assets/skyhawk-ramp.webp",import.meta.url).href;
const sidePath=new URL("../../assets/skyhawk-side.png",import.meta.url).href;
const gold="#ffd066", metal="#b6cce6", faint="#6985a4", dim="#405971", dark="#0e1928", blue="#74bafa", warn="#ff966c", ok="#89d9be";
const path=(d,c=metal,w=1.5,fill="none",attr="")=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" ${attr}/>`;
const circle=(x,y,r,c=metal,fill=dark,w=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`;
const box=(x,y,w,h,c=metal,fill=dark,r=4,l=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${c}" fill="${fill}" rx="${r}" stroke-width="${l}"/>`;
const txt=(x,y,text,c=metal,size=12)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle">${esc(text)}</text>`;
const group=(transform,children)=>`<g transform="${transform}">${children}</g>`;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const poly=(d,c=gold)=>path(d,c,1.7,c+"20");
const dot=(x,y,c=gold)=>circle(x,y,2.5,c,c,1);
const dash=(d,c=faint)=>path(d,c,1.2,"none",'stroke-dasharray="4 5"');
const body=(x=24,y=42,w=232,h=78)=>`<image href="${sidePath}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const positions=[[134,139,179,115],[217,223,180,211],[285,137,283,100],[245,42,222,82],[180,9,180,44],[120,43,137,82],[48,43,82,74],[72,137,74,99]];
const hotspot=[
  "M166 70H194L192 116Q180 130 168 116Z",
  "M136 200L180 192 224 200V220L180 224 136 220Z",
  "M198 102H266L320 96V103L266 111H198Z",
  "M196 70L322 74V100L251 111H196Z",
  "M166 70V44Q166 22 180 22T194 44V70Z",
  "M164 70L38 74V100L109 111H164Z",
  "M164 70L38 74V79L164 76Z",
  "M162 102H94L40 96V103L94 111H162Z"
];
export function plan(groups,state){
  const line=state.item(), n=line.station, [x,y,px,py]=positions[n], [a,b]=line.at||[px,py];
  const route="M134 139Q112 151 119 175L125 219Q128 239 162 239L197 236Q235 232 239 193L240 165Q240 144 267 141L285 137Q341 132 341 97V76Q341 46 302 44L245 42Q217 41 208 24Q198 9 180 9Q159 9 149 27Q142 43 120 43H48Q19 43 19 72V106Q19 134 72 137";
  return `<div class="cl-plan" role="group" aria-label="Preflight route. Choose a station.">
    <svg viewBox="0 -15 360 276" class="cl-plan-svg" aria-hidden="true">
      <image href="${planePath}" width="360" height="252"/>
      ${dash(route,"#6081a0")}
      ${path("M115 165l3 7 4-8m213-75 6-7 6 7M89 38l-7 5 7 5",faint,2)}
      ${line.part==="survey" ? dash(route,gold) :
        (line.at?"":poly(hotspot[n])) + path(`M${x} ${y}L${a} ${b}`,gold,1.3) +
        circle(a,b,10,gold,"#ffbc4430")+dot(a,b)}
    </svg>
    ${positions.map(([x,y],i)=>{
      const {title,items}=groups[i];
      const done=items.every(l=>state.done.has(l.id)),held=items.some(l=>state.held.has(l.id));
      return `<button type="button" style="left:${x/3.6}%;top:${(y+15)/2.76}%" data-station="${i}" data-id="s${i+1}" aria-label="${i+1}. ${esc(title)}${held?", flagged":done?", checked":""}" aria-pressed="${i===n}" class="cl-stop${done?" is-done":held?" is-held":""}"><span>${i+1}</span></button>`;
    }).join("")}</div>`;
}

function survey(sampled,fault){
  const ramp=path("M11 112H269M30 122H239M59 138H202M43 109L18 146M199 109L232 146",dim,.7)+
    [[78,121],[91,110],[141,119]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="11" ry="2.4" fill="#070e16"/>`).join("");
  const checkWings=path("M10 31V21H56M224 21H270V31M10 103V132H26M254 132H270V103",gold,1.6);
  const wet=path("M47 122q8-3 15 0q21 2 6 6q-19 4-24 0q-5-4 3-6Z",warn,1.7,"#9e482d65")+
    path("M57 103q-6 10 0 10q6 0 0-10Z",warn,1.6,warn)+circle(57,116,23,warn,"none",1.4);
  return ramp+`<image href="${rampPath}" width="280" height="160"/>`+
    (fault?wet:!sampled?checkWings:path("M46 126H164",gold,1.8)+path("M46 122V130M164 122V130",gold,1.8));
}
function pitot(covered,blocked,heat){
  const tint=heat?gold:metal;
  return path("M37 13L236 8Q251 14 253 26L202 39H75Z",faint,1.4,"#1a2a3a")+
    path("M64 16L226 12M92 27L211 21M169 33L193 28M60 14L69 33M110 11L117 37M215 12L218 35",dim)+
    path("M180 41v41q0 23-24 24H54L46 100V86L54 81H142Q153 81 153 68V41Z",tint,1.8,heat?"#523615":dark)+
    path("M54 81v25m8-25v25M154 48h25m-25 8h25M46 91h89q33 0 33-29V42",faint)+
    box(144,33,45,11,metal,dark,3)+circle(150,38,1.5,faint)+circle(183,38,1.5,faint)+
    path("M46 88v11",gold,4)+circle(121,105,3.3,gold,blocked?warn:dark,1.4)+
    (covered?path("M33 77H128L138 82V106L129 111H33Q25 94 33 77Z",gold,1.7,"#493716")+path("M52 112v11l22 28 18-11-26-28",gold,1.5,"#45301b")+
       txt(83,99,"COVER",gold,13)+path("M31 62H80M32 62l7-6m-7 6 7 6",gold,2)
     :path("M44 97L23 119V129M122 112L158 132H184",gold)+txt(45,145,"INLET",gold)+txt(210,136,"DRAIN",blocked?warn:gold))+
    (heat?path("M82 72q-8-8 0-16t0-11m18 27q-8-8 0-16t0-11m18 27q-8-8 0-16t0-11",gold,2):"");
}
function cup(full,fault,sediment){
  const fluid=full?path("M92 60H188L181 133Q140 143 99 133Z",blue,1.3,"#316a9d")+
    path("M92 60Q140 68 188 60M100 126L96 67",blue)+
    (fault?(sediment?repeat(18,i=>dot(108+(31*i)%66,127-(7*i)%15,"#182431")):
      path("M98 115Q142 121 182 115L181 133Q140 143 99 133Z","#d7ebff",1.3,"#b8d2e0")+
      circle(158,110,4,"#eef8ff","#b8d2e0",1)+circle(112,107,3,"#dfeeff","#b8d2e0",1)):""):"";
  return path("M43 13H237M57 20H223M87 12L98 20M187 13L198 20",faint)+
   box(123,13,34,12,metal,dark,4)+box(131,24,18,7,metal,dark,1)+path("M140 34V72",faint,2)+
   path("M90 42L97 135Q140 147 183 135L190 42",metal,1.8,"#d8eaff0c")+fluid+
   box(85,39,110,7,metal,dark,2)+repeat(6,i=>path(`M${176+i} ${119-12*i}h${i%2?6:11}`,"#bed4ea",1.2))+
   path("M102 50L108 121",metal,1.2)+(!full?path("M207 80V45l-6 7m6-7 6 7",gold,2):"");
}
// This is a row of sample cups. It deliberately makes no claim about the
// exact location or spacing of the drains on a particular airframe.
export function samples(line,fault,zoom){
  const belly=line.id==="drains", n=belly?3:5;
  const finding=belly?1:line.id==="rsump"?3:0;
  const hasIssue=i=>fault && i===finding;
  const describe=i=>hasIssue(i)?(belly?"dark particles":"a colorless layer below the fuel"):"one clear blue layer";
  if(zoom>=0 && zoom<n){
    return `<div class="cl-part cl-tray"><button type="button" data-cup="all" aria-label="Sample ${zoom+1}, ${describe(zoom)}. Show all samples">
      <svg aria-hidden="true" viewBox="0 0 280 160">${group("translate(-48 0)",cup(true,hasIssue(zoom),belly))}
      ${txt(211,71,"CUP "+(zoom+1),metal,13)}${txt(211,99,"‹ All "+n,gold,14)}</svg></button></div>`;
  }
  return `<div class="cl-part cl-tray" role="group" aria-label="Fuel samples. Choose a cup to enlarge.">
    ${repeat(n,i=>`<button type="button" data-cup="${i}" aria-label="Enlarge sample ${i+1}, ${describe(i)}">
      <svg viewBox="0 0 56 96" aria-hidden="true">
      ${path("M6 7L10 89Q28 94 46 89L50 7",metal,1.5,"#c2e6ff0d")}
      ${path("M8 33Q28 36 48 33L45 88Q28 92 11 88Z",blue,1,"#2c6da1")}
      ${hasIssue(i)?belly?repeat(11,k=>circle(14+19*k%28,86-(5*k)%13,1.65,"#111b27","#111b27")):
        path("M11 72Q28 75 45 72L45 88Q28 92 11 88Z","#deedfa",1.2,"#b8d2e0")+circle(33,67,2,"#deedfa","#b8d2e0"):""}
      ${box(4,4,48,5,metal,dark,1,1.4)}${path("M12 14L15 68",metal,1)}
      ${repeat(5,j=>path(`M${43-j*.6} ${24+j*10}h${j%2?3:5}`,metal,1))}
      </svg><span>${i+1}</span></button>`)}
    </div>`;
}
function tire(nose,bad,looking){
  const target=looking?gold:metal;
  return (nose?path("M123 2H158V49L184 74M138 3V52L112 74M124 25H158M124 32H158M122 19H159",metal,2)+path("M160 37L191 67 189 107H160",faint,6):
    path("M41 9L60 4 132 81 115 98Z",metal,1.8,"#16263a") + path("M51 8L126 86M69 41L44 46 35 98H118",faint))+
    path("M119 39H157C215 40 216 144 157 145H119",metal,1.7,dark)+
    repeat(3,i=>path(`M${133+12*i} 39c56 0 57 105 0 106`,faint,1.3))+
    `<ellipse cx="120" cy="92" rx="42" ry="53" stroke="${target}" stroke-width="1.8" fill="${dark}"/><ellipse cx="120" cy="92" rx="32" ry="41" fill="none" stroke="${faint}"/><ellipse cx="120" cy="92" rx="23" ry="29" stroke="${metal}" fill="#1a2b3d" stroke-width="1.5"/>`+
    circle(120,92,9)+repeat(6,i=>circle(120+16*Math.cos(i*Math.PI/3),92+20*Math.sin(i*Math.PI/3),2,faint))+
    (bad?(nose?path("M169 47q-10 12 0 16q10-4 0-16",warn,2,warn+"50"):poly("M159 67l20 5 10 11-21 8-7-7Z",warn)+repeat(4,i=>path(`M${162+i*5} ${71+i}l5 12`,warn,2))):"")+
    path("M52 146H236",dim);
}
function surface(which,position,bad){
  const ail=which==="aileron", tab=which==="tab";
  return path("M26 45L173 21 255 53 68 94Z",metal,1.6,"#162538")+
    repeat(7,i=>path(`M${44+i*19} ${42-i*3.2}L${85+i*24} ${90-i*5.25}`,dim))+
    path("M45 63L205 33M58 81L234 45",faint)+
    group(`translate(0 ${position?ail?-12:9:0})`,poly("M70 99L255 59V83L85 127Z",gold)+
      repeat(6,i=>path(`M${91+i*28} ${95-i*6}l${13-i*2} ${27-i*.5}`,"#c7974c"))+
      (tab?poly("M147 103L221 85V98L151 117Z",blue):""))+
    repeat(3,i=>box(96+i*66,87-i*14,8,13,i===1&&bad?warn:metal,dark,1))+
    (bad?path("M165 67l-5 12 11-2-9 12",warn,2.5)+circle(166,78,17,warn,"none"): "");
}
function dipstick(shown,bad){
  const y=bad?97:70;
  return box(40,34,105,90,dim,dark,15)+poly("M40 35L92 14 191 24 145 35Z",faint)+
    `<ellipse cx="91" cy="82" rx="32" ry="28" stroke="${metal}" fill="#080f19"/><ellipse cx="91" cy="82" rx="23" ry="20" stroke="${faint}"/>`+
    (!shown?box(65,71,52,22,gold,"#584327")+path("M75 73V90M90 73V90M105 73V90",gold)+path("M176 110V47l-6 8m6-8 6 8",gold,2):
      box(175,10,47,13,gold,dark,5)+box(192,23,13,114,metal,dark,4)+
      box(193,y,11,136-y,gold,"#c48739",3,0)+repeat(7,i=>path(`M${i%2?192:188} ${43+13.5*i}h17`,metal,1))+
      [8,6,4,2].map(n=>txt(220,47+13.5*(8-n),String(n),metal)).join("")+
      txt(169,88,"5",gold,12)+path("M178 83.5H191",gold)+
      path(`M144 ${y}h42l-5-4m5 4-5 4`,gold)+txt(115,149,"QUARTS",faint));
}
function dossier(show,bad){
  const doc=(x,y,heading,tail,color)=>box(x,y,139,84,color,dark)+txt(x+69,y+20,heading,color,11)+
    path(`M${x+14} ${y+30}h110m-110 26h110m-110 9h70m-70 9h82`,faint,1)+txt(x+69,y+48,tail,metal,14);
  return show?doc(13,13,"AIRFRAME","N172SQ",metal)+doc(127,63,"REGISTRATION",bad?"N127SQ":"N172SQ",gold):
    doc(22,8,"OPERATING LIMITS","172S",metal)+doc(111,65,"REGISTRATION","N172SQ",gold);
}
function meter(title,reading,angle=0,c=gold){
  return circle(140,76,65,faint)+circle(140,76,60,metal)+
    repeat(27,i=>group(`rotate(${-130+i*10} 140 76)`,path(i%2?"M140 21v4":"M140 21v8",i%2?faint:metal)))+
    path("M99 42A53 53 0 0 1 183 45",ok,3)+
    group(`rotate(${angle} 140 76)`,path("M138 87L140 27 142 87Z",c,1.4,c))+circle(140,76,5,c)+
    txt(140,103,reading,c,13)+txt(140,120,title,metal,10);
}
function toggleView(name,on,master=false,bat=on){
  const rocker=(x,tag,c,on)=>txt(x+24,42,"ON",on?gold:metal)+box(x-1,49,50,61,metal,dark,4)+
    path(`M${x+4} ${on?55:65}h40v38h-40Z`,c,1.5,on?c+"39":"#1a2d40")+
    path(`M${x+4} ${on?93:65}v${on?12:-10}h40v${on?-12:10}`,faint,1,"#24364b")+
    path(`M${x+16} ${on?64:94}h16`,on?gold:metal,2.5)+txt(x+24,125,"OFF",on?metal:gold)+txt(x+24,144,tag,metal,11);
  return master?rocker(88,"ALT",warn,on)+rocker(144,"BAT",warn,bat):rocker(116,name.slice(0,22).toUpperCase(),gold,on);
}
function keySwitch(pos,compact=false){
  const label=(x,y,s,c)=>txt(x,y,s,c,compact?16:12);
  const angle={Off:-95,Right:-45,Left:0,Both:45,Start:95}[pos]??-95;
  return circle(140,85,52,faint)+circle(140,85,42)+circle(140,85,34,faint)+
   label(58,98,"OFF",angle===-95?gold:metal)+label(90,43,"R",angle===-45?gold:metal)+
   label(140,20,"L",angle===0?gold:metal)+label(191,43,"BOTH",angle===45?gold:metal)+
   label(224,98,"START",angle===95?gold:metal)+
   group(`rotate(${angle} 140 85)`,box(130,55,20,61,gold,"#253347")+path("M140 60V44l-4 6m4-6 4 6",gold,2));
}
function selector(pos){
  return circle(140,88,51,faint)+circle(140,88,42,metal)+txt(140,23,"BOTH",pos==="Both"?gold:metal)+txt(60,92,"LEFT",pos==="Left"?gold:metal)+txt(221,92,"RIGHT",pos==="Right"?gold:metal)+
    group(`rotate(${pos==="Left"?-90:pos==="Right"?90:0} 140 88)`,poly("M140 44L150 75V115H130V75Z")+circle(140,88,6,gold)+path("M140 53V64",gold,2));
}
function yoke(pin,move){
  return group(`rotate(${move===true?12:(move||0)} 140 96)`,
    path("M116 92L76 85 64 73 71 23 47 17 36 83 55 104 115 119 140 132 165 119 225 104 244 83 233 17 209 23 216 73 204 85 164 92Z",metal,2,"#142439")+
    path("M51 23L43 83 59 97 117 112M229 23L237 83 221 97 163 112M43 83H36M237 83H244M55 104L59 97M225 104L221 97",faint)+
    path("M113 82H167L164 121 140 132 116 121Z",metal,1.8,dark)+path("M128 103H153",faint)+
    (pin?poly("M136 55H144V98H136Z")+poly("M142 40L194 34V56L142 63Z")+txt(168,51,"LOCK",gold,11):""));
}
// Looking forward from the tail. On a reversed installation the wheel
// still turns the requested way. Only the actual surface motion changes.
function travel(moved,bad){
  const direction=moved?(bad?-1:1):0;
  const wing=(right)=>{
    const delta=(right?-1:1)*direction*11;
    return group(right?"translate(280 0) scale(-1 1)":"",
      path("M141 42L15 36Q7 37 9 44L141 50",metal,1.6,"#1c2b3e")+
      path("M63 39L130 77M70 38V46M69 46L120 49",faint,1.5)+
      poly(`M14 42L68 45V${49+delta}L14 ${46+delta}Z`)+
      path("M92 70H141L141 76L95 74Z",metal,1,dark)+
      (delta?path(`M41 43v${2*delta}m-5 ${-Math.sign(delta)*6}l5 ${Math.sign(delta)*6} 5 ${-Math.sign(delta)*6}`,gold,2.5):""));
  };
  return wing(false)+wing(true)+
    path("M124 50Q140 45 156 50L150 77Q140 84 130 77ZM136 73L137 21H143L144 73Z",metal,1.6,dark)+
    path("M133 76L119 82M147 76L161 82",metal)+
    group("translate(63 75) scale(.55)",yoke(false,moved?14:0))+
    txt(42,94,"LEFT",metal,11)+txt(238,94,"RIGHT",metal,11);
}
function pitchInput(pull){
  const dy=pull?33:-33, y=pull?61:99;
  return group(`translate(0 ${pull?9:-9})`,yoke(false,0))+
    path(`M140 ${y}v${dy}m-7 ${-Math.sign(dy)*8}l7 ${Math.sign(dy)*8} 7 ${-Math.sign(dy)*8}`,gold,3.5);
}
function switchBank(labels,seen){
  return labels.map(([name,off],i)=>{
    const on=seen<off, y=17+i*26;
    return box(42,y,196,23,dim)+circle(59,y+11.5,4,on?gold:faint,on?gold:dark)+
      txt(132,y+15.5,name,metal)+txt(211,y+15.5,on?"ON":"OFF",on?gold:metal);
  }).join("");
}
function electricReadings(id,fault,sampled){
  const standby=id==="bus",low=id==="check"||fault;
  const rows=id==="electric"?[
    ["M BUS","28.0 V"],["BUS E","27.9 V"],["M BATT","+ 2 A"]
  ]:standby?[
    ["BUS E",fault?"21.0 V":"24.5 V"],["M BUS","0.0 V"],["S BATT","DISCHG"]
  ]:[
    ["M BATT",low?"DISCHG":"CHARGE"],["S BATT",low?"CHECK":"CHARGE"],["LOW VOLTS",low?"ON":"OUT"]
  ];
  return box(21,10,238,140,metal,dark,8)+txt(140,33,standby?"STBY BATT":"ELECTRICAL",metal,14)+
    rows.map(([name,value],i)=>{
      const y=59+i*34;
      return path(`M34 ${y-17}h212`,dim)+txt(83,y+5,name,metal)+
        txt(193,y+5,sampled?value:"—",!sampled?faint:low&&(i===0||!standby&&i===2)?warn:gold,15);
    }).join("");
}
function front(prop,bad){
  return path("M28 82Q40 44 91 36Q137 26 189 36Q240 44 252 82L224 120Q169 143 56 120Z",metal,1.8,"#142439")+
    path("M38 83Q70 65 133 75T242 83M72 126Q144 110 209 127",faint)+
    [0,1].map(i=>group(i?"translate(280 0) scale(-1 1)":"",path("M57 72Q52 54 97 51L115 71L88 84L63 82Z",prop?faint:gold,1.5,"#060d17"))).join("")+
    group("rotate(-24 140 86)",path("M133 80Q115 50 134 5L145 5L146 78ZM147 86Q166 116 148 163L137 163L134 86Z",prop?gold:metal,1.7,dark)+
      (bad&&prop?path("M128 28l7 5-8 3",warn,3):""))+circle(140,86,20,prop?gold:metal)+circle(140,86,12,faint)+
    (bad&&!prop?poly("M66 63l24-6 11 16-19 9-11-6Z",warn):"");
}
function pedals(pressed,rightOnly=false){
  return [0,1].map(i=>{
    const engaged=pressed && (i===1 || !rightOnly);
    const x=57+i*91,y=engaged?11:23;
    const accent=rightOnly&&!i?faint:gold;
    return box(x,y,75,101,metal,"#142335",10)+box(x+4,y+4,67,36,accent,engaged?"#524326":dark,6)+
      repeat(6,j=>path(`M${x+12+j*10} ${y+10}v23`,accent,1.1))+
      path(`M${x+6} ${y+70}h63m-51 6v15m12-15v15m12-15v15m12-15v15`,faint)+
      txt(x+37,148,i?"RIGHT":"LEFT",metal,12);
  }).join("");
}

// Control positions, indications and challenge readouts share the same
// values as the buttons. Drawings are illustrative, never performance data.
function seat(locked){
  return path("M28 136H252M48 128H219M58 114H206M58 114V127M205 114V127",faint)+
    repeat(13,i=>circle(67+i*11,121,1.5,faint))+
    box(81,81,116,29,metal,"#172739",9)+
    path("M92 81V31Q92 17 116 17H173Q188 19 188 34V85L173 96H110Z",metal,1.7,"#182a3f")+
    path("M103 80V31Q103 25 114 25H165Q177 26 177 34V80M91 49H189M96 68H182M78 103L62 116M200 98L207 116",faint)+
    box(117,5,45,18,metal,dark,6)+
    path(locked?"M185 22L117 86M88 84L181 90":"M189 22L202 56M80 81L102 87M177 90L193 85",gold,4)+
    box(locked?111:100,82,15,10,gold,dark,2)+
    (locked?path("M101 126v8m78-8v8",gold,3):"");
}
function knobs(mix,position){
  const red="#f08071", color=mix?red:gold;
  const offset=({"Idle":45,"¼ in":35,"½ in":24,"Partial":20,"Cruise":16,"Full":0,
    "Rich":0,"Cutoff":48,"Lean":24,"Increase":15,"Reduce":30})[position]??23;
  return path("M25 33H255M25 46H255",dim)+[false,true].map((m,i)=>{
    const x=i?200:80, active=m===mix, c=active?color:faint, y=active?offset:24;
    return group(`translate(${x} 0)`,txt(0,20,m?"MIXTURE":"THROTTLE",active?metal:faint,12)+
      box(-25,27,50,20,c,dark,4)+box(-12,33,24,27+y,c,dark,1)+
      path(`M-6 34v${26+y}m12 0v-${26+y}`,faint)+
      group(`translate(0 ${59+y})`,box(-29,-9,58,26,c,m?"#682e30":"#172435",7)+
        circle(0,5,23,c,m?"#833735":"#091420",1.8)+
        (m?repeat(10,i=>group(`rotate(${36*i} 0 5)`,path("M0 -17V-12",red,2)))+circle(0,5,10,red,dark):
          circle(0,5,15,faint)+txt(0,10,"T",metal,14))));
  }).join("")+(position?txt(mix?200:80,151,position.toUpperCase(),color,13):"");
}
function flapLever(position){
  const vals=["Up","10°","20°","30°"], n=Math.max(0,vals.indexOf(position));
  const y=30+34*n;
  const a=n*10;
  return box(22,9,96,142,faint,dark,8)+
    path("M51 27V133M61 27V133M96 58h12M96 91h12",faint)+
    vals.map((v,i)=>txt(89,34+i*34,v.toUpperCase(),i===n?gold:metal,12)).join("")+
    box(33,y-4,30,8,gold,dark,2)+box(18,y-9,26,18,gold,"#705127",4)+
    path("M139 78Q123 52 159 51L206 55V75Z",metal,1.6,"#172a40")+
    path("M142 69L205 65M181 54V75M169 52V75",faint)+
    group(`rotate(${a} 206 65)`,poly("M208 56L266 63V66L208 74Z")+
      path("M227 60V70M238 62V68",gold,1))+circle(208,65,3,gold)+
    dash("M209 65L271 65")+txt(202,129,n?vals[n]:"UP",gold,16);
}
function mags(stage,bad){
  const r=bad?1660:1700,l=bad?1740:1680;
  const read=[1800,r,1800,l,1800][stage];
  const indicator=group("translate(-11 25) scale(.61)",keySwitch(["Both","Right","Both","Left","Both"][stage],true));
  const record=(y,label,number,active)=>box(150,y-17,109,26,active?gold:dim,dark)+
    txt(170,y,label,active?gold:metal,11)+txt(227,y,number??"—",number?metal:faint,14);
  return indicator+txt(75,131,"MAGNETOS",metal,11)+txt(205,23,"RPM",metal,11)+
    record(49,"BOTH",1800,stage%2===0)+record(81,"R",stage>=1?r:null,stage===1)+
    record(113,"L",stage>=3?l:null,stage===3)+txt(205,143,"NOW "+read,gold,13);
}
function tape(label,value,unit){
  const a=Number(String(value).replaceAll(",",""));
  const inc=unit==="RPM"?100:5;
  const rows=repeat(9,i=>{
    const y=12+17*i, v=a+(4-i)*inc;
    return path(`M123 ${y}h${i%2===0?19:10}`,i%2?faint:metal,1.4)+
      (i!==4&&i%2===0&&v>0?txt(96,y+4,v,metal,11):"");
  });
  return box(57,4,89,152,faint,dark,4)+rows+
    path("M131 80L148 61H221V99H148Z",gold,1.7,"#262418")+
    txt(182,87,value,gold,21)+txt(184,48,label,metal,12)+txt(185,120,unit,metal,12);
}
function taxiway(id,examined,bad){
  const exit=id==="clear";
  const y=exit&&(!examined||bad)?45:95;
  return path("M87 0V160M193 0V160",dim,2)+path("M140 0V160",gold,1.6)+
    path("M11 55H269M11 79H269",faint)+
    [60,65,70,75].map((n,i)=>path(`M14 ${n}H266`,gold,2.3,"none",i<2?'stroke-dasharray="8 6"':"")).join("")+
    box(213,32,49,20,metal,"#792b27",0)+txt(237,46,"09-27","#fff",12)+
    group(`translate(140 ${y+26}) rotate(${exit?180:0})`,path("M0 -25Q-4 -24 -4 -19V-11L-33 -9V-3L-4 -2L-2 16L-12 18V21H-2L0 26L2 21H12V18L2 16L4 -2L33 -3V-9L4 -11V-19Q4 -25 0 -25Z",metal,1.4,"#283f59"))+
    (exit?path("M204 86V145l-4-7m4 7 4-7",gold,2):path("M73 135V92l-4 7m4-7 4 7",gold,2));
}
function runway(id,seen,checked){
  const landed=checked||id==="nose", flat=id==="nose"&&checked;
  const pitch=flat?0:landed||seen?6:2;
  const y=landed?42:seen?29:15;
  return path("M0 123H280M0 154H280",faint)+dash("M0 144H280",metal)+
    group(`rotate(${pitch} 104 ${y+80})`,body(10,y,260,87)+circle(104,y+74,9,gold,"none",1.4)+
      (id==="nose"?circle(57,y+75,9,gold,"none",1.4):""))+
    (!landed?path("M49 28H17l7-4m-7 4 7 4",gold,1.8):"");
}

function battery(seen,checked){
  const active=checked?2:seen?1:0;
  return box(80,12,120,136,faint)+txt(140,33,"STBY BATT")+
    ["OFF","TEST","ARM"].map((t,i)=>{
      const y=54+i*36;
      return circle(115,y,8,active===i?gold:faint,active===i?"#564225":dark)+txt(154,y+4,t,active===i?gold:metal);
    }).join("")+(seen&&!checked?circle(181,90,3,ok,ok):"");
}
function airControls(active){
  return [0,1].map(i=>group(`translate(${87+i*106} 80)`,
    circle(0,-17,33,faint)+circle(0,-17,28,metal)+
    repeat(5,n=>path(`M${-Math.sqrt(648-(n-2)**2*81)} ${-35+n*9}h${2*Math.sqrt(648-(n-2)**2*81)}`,active?gold:faint))+
    (active?path("M-10 -36V4l-5-7m5 7 5-7M9 -36V4l-5-7m5 7 5-7",gold,2):"")+
    txt(0,49,i?"CABIN AIR":"CABIN HT",metal,12))).join("");
}
function water(){
  return repeat(6,i=>path(`M10 ${88+i*12}q13-10 26 0t26 0t26 0t26 0t26 0t26 0t26 0t26 0t26 0t26 0`,i%2?dim:faint,1.5))+
    body(48,17,180,60)+path("M208 116H67l9-6m-9 6 9 6",gold,2);
}
function detail(line,view){
  const {id,part,task}=line,{seen,checked,sampled,fault,answer,panel,flow,variant}=view;
  const value=answer || (checked?task?.target:null);
  const on=value ? value==="On" : task?.kind==="set" ? task.target==="Off" :
    id==="off" ? !seen : id==="elt" ? checked : line.response==="On" ? checked :
    line.response==="Off" ? !checked : seen>0 && !checked;
  switch(part){
    case "air":return airControls(id==="ventilate"?seen>1:["heat","defrost"].includes(id)?line.response!=="Off"&&sampled:!sampled);
    case "static":return box(65,21,150,115,faint)+txt(140,41,"ALT STATIC AIR",metal)+
      circle(140,80,27,faint)+circle(value==="On"?124:140,80,20,gold,"#273447")+
      txt(140,123,value==="On"?"PULLED · ON":"PUSHED · OFF",gold,12);
    case "water":return water();
    case "alt":return toggleView("ALT",!value,true,value!=="Both off");
    case "survey":return survey(sampled,fault);
    case "plane":return body(7,34,266,89);
    case "seat":return seat(sampled);
    case "breakers":return box(16,27,248,107,faint,dark,6)+repeat(10,i=>{
      const open=i===1&&fault,x=49+i%5*45,y=54+Math.floor(i/5)*41;
      return circle(x,y,14,open?gold:metal)+circle(x,y,11,open?metal:faint,open?"#f0ebe0":dark)+
        circle(x,y+(open?5:0),10,open?warn:faint,dark)+txt(x,y+(open?8:4),[5,5,5,10,5][i%5],metal,10)+
        (i===1?txt(x,81,"ALT",open?warn:faint,10):"");
    });
    case "oil":return meter("OIL PRESS",fault?"0 PSI":"PSI",fault?-125:-4,fault?warn:gold);
    case "power":return panel==="g"&&["charge","check","electric"].includes(id)?
      electricReadings(id,fault,sampled||id==="electric"):meter("AMPS","−   0   +",fault?-68:22,fault?warn:gold);
    case "meter":return meter("VACUUM","SUCTION",5);
    case "radio":return id==="call"?box(20,34,240,94,metal)+txt(140,57,"SIMULATED CALL",metal,12)+txt(140,90,"121.500",gold,25)+txt(140,113,"XPDR    7700",blue,14):box(9,35,262,90,metal,dark,7)+box(37,55,205,50,faint,"#07101b")+
      [26,254].map(x=>circle(x,80,12,metal)+circle(x,80,8,faint)+path(`M${x} 72v5`,gold,2)).join("")+
      txt(91,72,"ACTIVE",metal,11)+txt(190,72,"STBY",metal,11)+
      txt(89,94,"121.900",ok,16)+txt(191,94,"118.100",blue,16)+path("M130 77h19l-5-4m5 10h-19l5 4",gold,1.6);
    case "mag":return mags(seen,fault);
    case "throttle":{
      const start=id==="throttle"||id==="max"?"Idle":id==="power"?"Cruise":null;
      return knobs(false,value||(id==="idle"&&seen===1?"Idle":start));
    }
    case "mixture":{
      if(value)return knobs(true,value);
      if(id==="prime")return knobs(true,seen===1?"Rich":"Cutoff");
      if(id==="cut"||id==="shutdown")return knobs(true,seen||checked?"Cutoff":"Rich");
      if(id==="skip"||id==="rich"||id==="mix"&&flow==="efrestart")return knobs(true,"Cutoff");
      if(id==="lean")return knobs(true,checked?"Lean":"Rich");
      if(flow==="descent")return knobs(true,null);
      return knobs(true,id==="mixture"?"Lean":"Rich");
    }
    case "speed":return tape("AIRSPEED",value||task?.target||"70","KIAS");
    case "rpm":{
      if(flow==="lowvolts" && panel==="r")return meter("RPM",seen?"HIGHER":"IDLE",seen?-15:-74);
      const start=flow==="lowvolts"?"600":flow==="startfire"||id==="rpm"?"1,000":id==="power"?"2,550":"1,800";
      return tape("ENGINE",value||start,"RPM");
    }
    case "flaplever":{
      const stop=id==="first"?"30°":id==="second"?"20°":
        id==="configuration"&&variant==="extended"?"10°":
        id==="up"?(flow==="ice"?"Up":flow==="efroll"?"10°":"30°"):
        id==="retract"?(checked?"Up":"10°"):id==="flaps"&&task?.kind==="do"?["Up","10°","20°","30°"][seen]:"Up";
      return flapLever(value||stop);
    }
    case "altimeter":return group("translate(-52 0)",
      circle(140,79,69,faint)+circle(140,79,64,metal)+repeat(50,i=>
        group(`rotate(${7.2*i} 140 79)`,path(i%5?"M140 17v3":"M140 17v7",i%5?faint:metal)))+
      repeat(10,i=>txt(140+48*Math.sin(.2*Math.PI*i),83-48*Math.cos(.2*Math.PI*i),i,metal,11))+
      txt(140,66,"ALT",metal,10)+path("M122 99L140 79 112 36M108 41l4-5 7 3",metal,2)+
      circle(140,79,4,metal)+circle(86,129,12,metal)+circle(86,129,7,faint))+
      box(106,74,21,10,gold,dark,1,1)+path("M128 74L177 61M128 84L177 97",gold,1)+
      box(176,61,86,36,gold,dark)+txt(219,84,value||"29.92",gold,18)+txt(219,45,"BARO",metal,13);
    case "taxi":return taxiway(id,sampled,fault);
    case "landing":return runway(id,seen,checked);
    case "pitot":return pitot(id==="pitot"&&!sampled,fault,id==="heat"&&seen>0&&!checked);
    case "papers":return dossier(sampled,fault);
    case "balance":return path("M44 14V130H241M53 35H230M53 61H230M53 87H230M53 113H230M90 21V130M135 21V130M180 21V130M225 21V130",dim)+
      poly("M77 118V74L136 29H193V118Z",metal)+txt(140,149,"CENTER OF GRAVITY →",metal,11)+
      group("translate(30 72) rotate(-90)",txt(0,0,"WEIGHT →",metal,11))+
      (sampled?path(`M158 48L${fault?217:144} 95`,gold,2.5)+dot(158,48)+dot(fault?217:144,95)+txt(129,56,"T/O",metal)+txt(fault?214:116,107,"LDG",gold):"");
    case "selector":return selector(value||"Both");
    case "master":return toggleView("Master",id==="master"&&task?.kind==="do"?checked:on,true,
      (id==="on"&&panel==="g"&&!value)||on);
    case "switch":{
      if(id==="lights"&&["lowvolts","highcharge"].includes(flow))
        return switchBank([["BEACON",1],["LANDING",2],["TAXI",2],["NAV",3],["STROBE",3]],seen);
      if(id==="front"||id==="rear")return toggleView(id==="front"?"Avionics bus 1":"Avionics bus 2",on);
      if(id==="radiofan")return toggleView("Avionics master",on);
      if(id==="source")return box(63,25,154,109,faint)+txt(140,48,"CDI SOURCE",metal)+
        box(81,62,118,48,gold)+txt(140,92,"NAV / GPS",gold,16);
      if((id==="av"||id==="avoff")&&panel==="g"||["light","lights","buses"].includes(id)){
        const labels=id==="light"||id==="lights"?["LAND","TAXI"]:["BUS 1","BUS 2"];
        const goal=line.response==="On"||id==="buses";
        return labels.map((tag,i)=>group(`translate(${i?43:-43} 0)`,toggleView(tag,seen>i||checked?goal:!goal))).join("");
      }
      if(["arm","standby"].includes(id)&&task?.kind==="do")return battery(seen,checked);
      return toggleView(line.name,on);
    }
    case "key":return keySwitch(value||(id==="continue"?"Start":id==="crank"&&checked||id==="ign"&&!checked?"Both":"Off"));
    case "brake":return box(58,58,164,38,metal)+box(66,63,48,28,faint)+txt(172,82,"PARK BRAKE",metal)+
      group(`translate(${(value==="Set"||id==="release"&&!checked)?-12:21} 0)`,poly("M29 72H99V83H29Z")+box(20,47,18,61,gold,dark))+
      txt(140,134,value||(checked?"RELEASED":"VERIFY"),gold,13);
    case "pedals":return id==="control"?pedals(sampled,true)+path("M209 9V45L204 39M209 45L214 39",gold,2.5):pedals(sampled);
    case "lock":return id==="gust"?
      path("M45 135L110 19L165 15L178 126Z",metal,1.8,"#192638")+
      path("M145 21L151 129M88 62L168 58M68 97L173 94",faint)+
      (!checked?box(116,66,71,14,gold,"#523e27")+path("M154 80V106L226 99V79Z",gold,1.6,dark)+txt(187,96,"LOCK",gold,11):""):
      yoke(line.response==="Install"?checked:!checked,false);
    case "yoke":
      if(id==="controls")return travel(sampled,fault);
      if(id==="disconnect")return yoke(false,0)+box(48,13,20,7,warn,warn,2)+circle(57,19,16,gold,"none");
      if(id==="wind"&&seen>1)return pitchInput(false);
      if(id==="rotate"||id==="elevator"||id==="override"&&seen===1)return pitchInput(true);
      return yoke(false,id==="wind"?(value==="Left"||seen||checked?-12:value==="Right"?12:0):sampled);
    case "trim":return box(83,12,55,136,faint)+repeat(14,i=>path(`M88 ${18+9.5*i}h44`,metal,2))+
      path("M153 17V143M145 80H166M149 30H160M149 130H160",metal)+txt(199,84,id==="trim"?"TAKEOFF":"TRIM",metal)+
      group(`translate(0 ${value==="Nose up"?50:value==="Nose down"?-50:checked?0:-30})`,poly("M138 80l11-5v10Z"));
    case "gauges":return [0,1].map(i=>group(`translate(${i*128-64} 0)`,
      circle(140,75,55,faint)+circle(140,75,50)+path("M101 80A39 39 0 0 1 179 80",faint,2)+
      repeat(9,j=>group(`rotate(${-90+j*22.5} 140 80)`,path("M140 40V46",!j?warn:metal,2)))+
      path(fault&&!i?"M140 80L108 75":"M140 80L159 53",gold,2.8)+dot(140,80)+txt(105,94,"E",metal)+txt(175,94,"F",metal)+
      txt(140,111,fault&&!i?"LOW":"FUEL",fault&&!i?warn:metal,11)+txt(140,146,i?"RIGHT":"LEFT",metal))).join("");
    case "alerts":{
      if(panel==="g"){
        const labels=id==="alerts"?["OIL PRESSURE","LOW VACUUM"]:
          id==="lowvolts"?["OIL PRESSURE","LOW VACUUM","LOW VOLTS"]:
          id==="result"&&!checked||fault?["LOW VOLTS"]:[];
        return box(53,12,174,136,metal,"#080f19",8)+txt(140,37,"PFD · ALERTS",metal,13)+
          path("M67 46H213",dim)+
          (labels.length?labels.map((name,i)=>box(66,56+i*28,148,23,warn,"#542d27",2)+
            txt(140,72+i*28,name,warn,13)).join(""):txt(140,99,"CLEAR",ok,15));
      }
      return ["OIL PRESS","LOW VAC","LOW VOLTS","FUEL L","FUEL R","DOOR"].map((name,i)=>{
      const x=20+81*(i%3),y=42+38*Math.floor(i/3),lit=(id==="lamps"&&seen===1)||(id==="lights"&&fault&&i===2)||
        (id==="result"&&!checked&&i===2)||(id==="lamps"&&i<3);
      return box(x,y,76,34,lit?gold:faint,lit?"#4b341d":dark,3)+txt(x+38,y+21,name,lit?gold:faint,11);
      }).join("");
    }
    case "display":return id==="bus"?electricReadings(id,fault,sampled):box(47,15,186,129,faint)+box(61,24,158,111,metal,"#2b597f")+
      path("M62 81H218V134H62Z",metal,1,"#6c4c31")+repeat(5,i=>path(`M128 ${55+i*13}h24`,metal))+
      box(68,42,27,76,metal)+box(186,42,27,76,metal)+path("M100 80H125L133 88M180 80H155L147 88",gold,2.7)+dot(140,81);
    case "shutoff":return box(60,23,160,112,faint)+txt(140,44,"FUEL SHUTOFF",metal)+circle(140,88,35,metal)+
      circle(value==="Out · off"?120:140,89,25,warn,"#6f352a")+txt(value==="Out · off"?120:140,93,"PULL",metal)+
      txt(140,151,value==="Out · off"?"OUT · OFF":"IN · ON",value?gold:metal,13);
    case "bottle":return meter("CHARGE","PSI",fault?-99:4);
    case "lights":return path("M19 53Q86 28 247 54L265 102 50 124Q20 125 19 53Z",metal)+
      path("M37 55Q133 45 255 81M37 83Q130 72 263 89",faint)+box(74,48,126,67,metal,dark,16)+
      circle(110,81,26,gold)+circle(164,81,26,gold)+repeat(5,i=>path(`M${96+i*7} 62v37m54-37v37`,faint));
    case "tie":return path("M16 19L264 19M34 26L246 26M119 27V38Q121 61 140 61T161 38V26M130 27V41Q131 50 140 50T150 41V27",metal,2)+
      path("M44 143H242M155 143a14 14 0 0 1 28 0",faint,2)+
      (checked?dash("M140 72L168 129"):path("M142 60C156 35 119 37 136 68L169 143M149 78l-14 6m17-1-13 6m16-1-14 6m19 14-16-46",gold,3));
    case "tail":return path("M29 116L85 65H190L251 116L146 129Z",metal,1.6,"#152437")+
      path("M46 103L140 104 231 103M68 115L99 70M209 114L180 69M124 99L116 67",faint)+
      poly("M43 105H235L252 117 142 129 29 117Z")+
      path("M135 96L146 20 163 18 163 112 117 115Z",metal,1.4,dark)+
      poly(`M156 23L${seen?179:166} 29V112H155Z`,fault?warn:gold);
    case "aileron": case "flap": case "tab":return surface(part,id==="flaps"?checked:sampled,fault);
    case "tire": case "strut":
      if(id==="good")return ["Left","Right"].map((s,i)=>group(`translate(${i?70:-70} 0)`,
        box(118,19,44,70,dim)+path("M140 27V63",metal,5)+
        path(i?"M126 57Q140 53 154 57L157 109Q140 116 123 109Z":"M126 67Q140 62 154 67L156 98Q184 115 140 113Q96 115 124 98Z",metal,1.8,dark)+
        path("M132 69V104M140 68V104M148 69V104",faint)+
        path("M83 114H197",faint)+txt(140,138,s.toUpperCase(),value===s?gold:metal,14))).join("");
      return tire(part==="strut",fault,sampled);
    case "sample":return cup(sampled,fault,id==="drains");
    case "dipstick":return dipstick(sampled,fault);
    case "nose": case "prop":return front(part==="prop",fault);
    case "filter":return box(55,29,170,103,metal,dark,14)+box(65,39,150,83,gold,dark,9)+
      repeat(15,i=>path(`M${77+i*9} 46v68`,faint,2))+path("M65 80H215",metal);
    case "port": case "cap":return path("M23 20L258 32M23 128L258 140M59 10V145M225 12V149",dim)+
      circle(140,80,51,metal)+repeat(8,i=>circle(140+43*Math.cos(i*Math.PI/4),80+43*Math.sin(i*Math.PI/4),2,faint))+
      (part==="port"?circle(140,80,12,gold)+circle(140,80,4,metal,"#050d16")+(fault?box(70,64,140,32,warn,"#cc9f726b"):""):
       circle(140,80,34,gold)+group(`rotate(${checked?0:35} 140 80)`,box(111,73,58,14,gold,dark)));
    case "vent":return path("M18 39H263M25 31H247M207 40L109 145H92L186 40Z",faint)+
      poly("M99 40V85L78 95V109L111 94V40Z")+path("M78 95L83 96V108",metal);
    case "stall":return path("M22 55Q53 24 259 42V107Q55 121 22 94Z",metal,1.7,dark)+path("M22 64H260M22 87H260M81 36V110M212 40V108",faint)+
      box(120,59,54,33,metal,dark)+box(126,65,42,20,gold,"#060c15",2)+(sampled&&!fault?path("M184 62q12 12 0 25m7-33q20 20 0 41m7-48q29 28 0 55",gold,2):"");
    case "door":return path("M24 89L75 33H198L256 85V133H20Z",faint)+box(105,52,90,73,metal)+
      box(110,57,80,63,gold,dark)+circle(122,92,6,gold)+path(checked?"M122 89v6":"M119 92h6",gold,2);
    case "antenna":return path("M22 124Q150 74 258 123M22 135Q150 87 258 134",metal)+
      poly("M123 99L152 29 162 28 155 98Z")+box(110,97,60,11,metal)+circle(116,102,2,faint)+circle(162,102,2,faint);
    case "tank":return box(52,24,176,111,metal,dark,13)+
      path(`M58 ${fault?86:62}H222V127H58Z`,blue,1,"#295681")+
      repeat(6,i=>path(`M66 ${38+15*i}h17`,metal))+
      dash("M51 71H255",gold)+txt(249,64,"16",gold)+txt(147,113,fault?"12 GAL":"18 GAL",metal,14);
    default:return body();
  }
}
export function illustration(line,view){
  return `<svg class="cl-part" aria-hidden="true" viewBox="0 0 280 160"><g stroke-linejoin="round" stroke-linecap="round">${detail(line,view)}</g></svg>`;
}
