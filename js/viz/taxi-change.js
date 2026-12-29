// The aircraft stays on the ramp while the pilot marks the first clearance.
// The second call replaces it before the wheels turn. A wrong answer can
// never move the airplane onto either runway. AIM 2-3-3, 2-3-5 and 4-3-18.
import {frame, chips} from "./base.js?v=f818a7bc6f";
import {h, s} from "../core/util.js?v=f818a7bc6f";
import {lessonVoice} from "./lesson-voice.js?v=f818a7bc6f";
import {revealInPlace} from "./reveal-in-place.js?v=f818a7bc6f";
import {paintNumber} from "./number-paint.js?v=f818a7bc6f";
import {overhead, bracket, shadow, edge, steel} from "./drafting.js?v=f818a7bc6f";
import {box, dot, group, label, line, path, grid, many, ink, dim, blue, gold} from "./plot.js?v=f818a7bc6f";

const me="Skyhawk One Seven Two Sierra Papa";
export const station={role:"ground",speaker:"george"};
export const calls=[
  {
    line:me+", Runway Two Seven Right, taxi via Bravo, Mike, cross Runway Two Seven Left at Mike.",
    reply:"Runway Two Seven Right via Bravo, Mike, cross Runway Two Seven Left at Mike, "+me+".",
    stop:2
  },
  {
    line:me+", hold short of Runway Two Seven Left, traffic on final.",
    reply:"Hold short of Runway Two Seven Left, "+me+".",
    stop:1
  }
];
const mike=191, ramp=300;
const stops=[
  [1,258,"Before the solid lines for Runway 27L"],
  [2,107,"Across 27L, before the solid lines for Runway 27R"],
  [3,36,"On Runway 27R"]
];
const route="M45 300H160Q191 300 191 269V";
const pavement="#314456",paint="#ffda68";
function runway(y,west,east){
  return group(box(7,-19,260,38,"#243446",steel,0)+
    line(8,-16,266,-16,dim,1.4)+line(8,16,266,16,dim,1.4)+
    line(72,0,202,0,ink,1.85,"13 8")+
    many(6,i=>box(10,-12+i*4.4,12,2.4,ink,"none",0)+box(252,-12+i*4.4,12,2.4,ink,"none",0))+
    paintNumber(west,27,0,90,.285,ink)+paintNumber(east,247,0,-90,.285,ink),0,y);
}
// The solid pair faces the holding side. The far-side marking for the
// crossing runway is mirrored so a northbound pilot sees dashes first.
function marking(y,reverse=false){
  const stripes=many(4,i=>line(-20,6-i*4,20,6-i*4,paint,2.2,i<2?"":"6 5"));
  return group(box(-21,-9,42,18,shadow,"none",0)+stripes,mike,y,reverse?180:0);
}
const sign=(y,text)=>group(
  box(-122,-13,28,26,shadow,paint,1)+label(-108,6,"M",paint,"middle",17)+
  box(-92,-13,92,26,"#a52636","#e37a82",1)+label(-46,6,text,ink,"middle",17),158,y);
const field=box(0,0,360,330,"#10232e","none",0)+
  '<g opacity=".6">'+grid(0,0,360,330,16,15)+'</g>'+
  box(10,272,72,54,"#263e51",edge,3)+
  many(3,i=>box(12+i*23,311,21,14,pavement,steel,1)+line(22+i*23,311,22+i*23,325,steel))+
  path("M52 300H160Q191 300 191 269V36",pavement,42)+
  runway(36,"9L","27R")+runway(186,"9R","27L")+
  path(route+"54",paint,2.1)+
  marking(74)+marking(140,true)+marking(225)+
  sign(74,"9L–27R")+sign(225,"9R–27L")+
  box(115,260,28,26,shadow,paint,1)+label(129,279,"B",paint,"middle",18)+
  label(13,265,"Ramp",ink,"start",17)+
  path("M316 174V212M307 191L316 172L325 191L316 187Z",ink,1.5,ink)+label(316,164,"N",ink,"middle",17)+
  label(242,305,"Mike",ink,"middle",17)+path("M242 286V281L216 273",dim,1.2)+
  label(129,324,"Bravo",ink,"middle",17);
// Decode the actual sign facing the pilot on Mike. The west and east
// thresholds carry different names even though they share one runway.
const signKey=box(6,4,276,123,shadow,edge,6)+
  group(sign(0,"9R–27L"),-8,62,0,1.55)+
  path("M70 28V39M166 28V39M134 84L94 96H40M36 96L43 92M36 96L43 100M189 84L226 96H254M258 96L251 92M258 96L251 100",steel,1.3)+
  label(70,23,"Taxiway",dim,"middle",15)+label(166,23,"One runway",ink,"middle",16)+
  label(77,116,"9R threshold",dim,"middle",15)+label(210,116,"27L threshold",dim,"middle",15);
function drawField(stop,correct,finished){
  const track=route+(stop===1?258:107);
  const linework=correct?'<path d="'+track+'" stroke="'+blue+'" stroke-width="4" fill="none"'+
    (finished?'':' stroke-dasharray="8 5"')+'/>':"";
  const markers=stops.map(([id,y])=>{
    const selected=id===stop;
    if(correct&&!selected)return "";
    const lead=id===3?"M191 36L218 8H262L290 36H318":"M191 "+y+"H318";
    const color=selected?gold:blue;
    return path(lead,shadow,4)+path(lead,color,1.8)+
      (finished?"":dot(mike,y,selected?9:6,shadow,color,2)+dot(mike,y,2.5,color));
  }).join("");
  const aircraft=finished
    ?bracket(mike-27,236,54,44,7,gold)+overhead(mike,258,62)
    :overhead(45,ramp,57,90);
  return field+linework+markers+aircraft;
}
function stopHint(id,amended){
  if(id===3)return "Point 3 is on 27R. A runway assignment alone gives you no permission to enter. Choose a point before the solid lines.";
  if(amended)return "To reach point 2 you’d cross 27L. Ground just withdrew that permission. Which marking comes first on Mike?";
  return "Point 1 is short of 27L. Ground has authorized that crossing. If it’s safe to cross, how far does the clearance take you?";
}

export function mount(host,{draft={}}={}){
  const f=frame(host,{cls:"wx-view taxi-change capin",heading:true,corners:{tl:"Ground · 1/2"}});
  const state=draft.taxi??={call:0};
  const header=f.root.querySelector(".viz-heading");
  const speech=h("p",{class:"tc-call",tabindex:"-1"});
  const ask=h("p",{class:"tc-prompt"});
  const audio=lessonVoice(()=>calls[state.call].line,"Hear Ground",()=>station);
  header.append(audio.el,speech,ask);
  const map=h("div",{class:"tc-field",role:"group","aria-label":"Choose a stopping point on Mike"});
  f.stage.append(map);
  const chart=s("svg",{class:"full",role:"img",viewBox:"0 0 360 330"},map);
  const pins=stops.map(([id,y,name])=>{
    const button=h("button",{type:"button",class:"tc-pin","aria-label":id+". "+name},id);
    button.style.top=(100*y/330)+"%";
    button.onclick=()=>{
      audio.stop();
      state.stop=id;
      update();
      if(id===calls[state.call].stop)revealInPlace(f.ctrl,{focus:prompt,preview:true});
      else revealInPlace(note,{focus:button,keep:f.stage});
    };
    map.append(button);
    return button;
  });
  const note=h("p",{class:"tc-note",role:"status","aria-atomic":"true"});
  const prompt=h("p",{class:"tc-prompt",tabindex:"-1"});
  const model=h("p",{class:"tc-model"});
  const check=h("button",{type:"button",class:"btn"});
  f.ctrl.append(note);
  const key=s("svg",{viewBox:"0 0 288 132",width:"100%",role:"img","font-family":"var(--sans)",
    "aria-label":"M identifies Taxiway Mike. The two numbers on the red sign identify one runway. The 9R threshold lies to your left, the 27L threshold to your right."},f.ctrl);
  key.innerHTML=signKey;
  f.ctrl.append(prompt);
  const runways=["27L","27R"];
  function part(key,title,options){
    const row=h("div",{class:"tc-row"},h("span",{},title));
    f.ctrl.append(row);
    const pick=chips(row,options,state[key],v=>{
      state[key]=v;
      state.checked=false;
      update();
    },{label:title});
    return {row,pick,key};
  }
  const assigned=part("departure","Assigned",runways);
  const cross=part("cross","Cross at Mike",runways);
  const hold=part("hold","Your reply",[...runways,"Roger"]);
  f.ctrl.append(model,check);
  function update(){
    const amended=state.call===1,call=calls[state.call];
    const marked=state.stop===call.stop;
    const ready=amended?!!state.hold:!!state.departure&&!!state.cross;
    const match=amended?state.hold==="27L":state.departure==="27R"&&state.cross==="27L";
    const done=marked&&state.checked&&match;
    const finished=amended&&done;
    f.corner("tl",amended?"Ground · 2/2":"Ground · 1/2");
    speech.textContent="“"+call.line+"”";
    ask.textContent=marked?(finished?"Point 1 · Holding short of 27L":amended?"Point 1 · Stop before 27L":"Point 2 · Stop before 27R")
      :amended?"Still on the ramp. Where must you stop now?":"From the ramp, how far may you taxi? Pick a number.";
    chart.innerHTML=drawField(state.stop,marked,finished);
    // The exact point on the taxiway accepts taps too. The labelled
    // native buttons remain the single keyboard and screen reader path.
    if(!marked)for(const [id,y] of stops){
      const hit=s("rect",{x:mike-29,y:y-29,width:58,height:58,fill:"transparent",cursor:"pointer"},chart);
      hit.onclick=()=>pins[id-1].click();
    }
    key.style.display=marked?"none":"block";
    chart.setAttribute("aria-label","North up. Bravo runs east from the ramp to Mike. Turn left on Mike and head north. First comes Runway 9R–27L, then 9L–27R. "+
      (finished?"The Skyhawk is stopped with its nose behind the solid lines for 27L.":"The Skyhawk is still on the ramp.")+
      (marked&&!finished?" The dashed blue route ends at point "+state.stop+".":""));
    for(const [i,b] of pins.entries()){
      b.setAttribute("aria-pressed",String(state.stop===i+1));
      b.disabled=marked;
    }
    let message="";
    if(!marked)message=state.stop?stopHint(state.stop,amended)
      :"Follow Bravo east and turn left on Mike. Check the red signs against the runway numbers in the call.";
    else if(done)message=finished
      ?"Keep the whole airplane behind the solid lines. Even after the traffic lands, wait for a new crossing clearance. Check the runway and both approaches before you cross."
      :"Ground authorized one crossing at Mike. You’d stop before the next solid lines, clear of 27R. You’re still on the ramp when Ground calls again.";
    else if(state.checked)message=amended
      ?state.hold==="Roger"?"“Roger” leaves the runway out. Read back the hold-short instruction, runway and call sign.":"27R is still your departure runway. Which runway did Ground just tell you to hold short of?"
      :state.departure!=="27R"?"Listen for the runway just before “taxi via.” That’s your departure runway.":"Listen for the runway just after “cross.” Only that crossing is authorized.";
    if(note.textContent!==message)note.textContent=message;
    prompt.hidden=!marked;
    prompt.textContent=done?"Compare your readback":amended?"Read back the hold aloud. Which runway did you name?":"Say your readback aloud. Which runways did you use?";
    for(const {row,pick,key} of [assigned,cross,hold]){
      row.hidden=!marked||done||amended!==(key==="hold");
      pick.set(state[key]);
    }
    model.textContent=done?"“"+call.reply+"”":"";
    check.hidden=!marked;
    check.disabled=!ready;
    check.textContent=done?(finished?"Start over":"Next call"):"Check readback";
    check.onclick=()=>{
      audio.stop();
      if(done){
        Object.assign(state,{call:finished?0:1,stop:null,departure:null,cross:null,hold:null,checked:false});
        update();
        revealInPlace(header,{focus:speech});
      }else{
        state.checked=true;
        update();
        revealInPlace(f.ctrl,{focus:match?prompt:check});
      }
    };
  }
  const pane=host.closest(".lesson-pane"),visual=host.closest(".page-visual");
  const changed=()=>{if(pane?.hidden)audio.stop();};
  visual?.addEventListener("lesson-pane",changed);
  f.on(()=>{visual?.removeEventListener("lesson-pane",changed);audio.destroy();});
  update();
  return f;
}
