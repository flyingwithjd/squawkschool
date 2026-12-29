// Autopilot in 3D: the 172 flies in a chase view while the servos (blue) move the ailerons and elevator; a generic mode panel (AP, HDG, NAV, ALT, VS) with an annunciation strip, a small attitude and heading picture,
// single- vs two-axis, and a runaway-trim drill. Modeled loosely on the G1000 GFC 700 (two-axis) and KAP 140 (single-axis);
// your airplane's autopilot supplement is the authority.
// Facts: PHAK 6 (Autopilot): single-axis controls roll (ailerons); two- and three-axis add pitch (elevator) and yaw;
// common modes heading and altitude hold; every autopilot has a disconnect and can be overpowered. C172S NAV III POH
// (GFC 700): AP or PTRM annunciator: control wheel GRASP FIRMLY; A/P TRIM DISC PRESS and HOLD throughout recovery; elevator
// trim ADJUST MANUALLY; AUTO PILOT circuit breaker OPEN; A/P TRIM DISC RELEASE; don't re-engage until fixed. Preflight:
// verify the autopilot can be overpowered and that A/P TRIM DISC disengages it. KAP 140 supplement: avionics master or the
// airplane master also remove autopilot power. Default modes on engage (roll and pitch hold) follow the GFC 700; the
// sped-up time, turn rate and climb rate shown here are illustrative.
// The servos lit here are the generic idea (roll servo -> ailerons, pitch servo -> elevator, trim servo -> trim tab).
import {verticalModes,climbStep} from "./afcs.js?v=0df2eb1fd4";
import { frame, chips, row } from "./base.js?v=0df2eb1fd4";
import { h } from "../core/util.js?v=0df2eb1fd4";
import { planeStage } from "./planestage.js?v=0df2eb1fd4";
import { tags3d, surfaceLabel } from "./tags3d.js?v=0df2eb1fd4";
const tw = (v, t, s) => (Math.abs(t - v) <= s ? t : v + Math.sign(t - v) * s);
const STEPS = [["grasp", "1 · Grasp wheel"], ["disc", "2 · Hold A/P DISC"], ["trim", "3 · Trim by hand"], ["cb", "4 · Pull AP breaker"], ["rel", "5 · Release DISC"]];
const SAY = {
  grasp: ["Wheel in hand", "Control the pitch. Press and hold A/P TRIM DISC throughout recovery."],
  disc: ["Disconnect held", "Holding the disconnect stops the trim motor. Now retrim by hand to take the pressure off the yoke."],
  trim: ["Retrimmed", "The nose is back where you want it. Pull the autopilot circuit breaker so the trim can't run again."],
  cb: ["Breaker out", "The autopilot and its electric trim have no power now. You can let go of the disconnect button."],
  rel: ["Recovered", "Keep hand-flying. Leave the system off until the malfunction is corrected. Reset demo starts a separate flight."],
};
export function mount(host, {initial} = {}) {
  const mode=initial?.mode;
  let axes=mode==="single"?1:2,ap=false,lat="ROL",vert="PIT",hdg=90,bank=0,alt=5500,sel=6500,pitch=0,run=false,step=0,cb=true,msg=null,flash=0,focus="AP";
  const F = frame(host, { cls: "ap3d capin", heading: true, corners: { tl: "Autopilot", tr: "GFC 700 drill" } });
  // Leave space for the bank and pitch changes below the mode indicator.
  const S = planeStage(F.stage, { orbit: false, view: { tg: [-1.9, 4, 0], az: 206, el: 15, d: 65, fov: 20, fitAll: true }, maxFps: 30 });
  const ann=h("div",{class:"ap-ann"});
  const AC=["System","Roll","Pitch","Armed","Trim"].map(title=>{
    const c=h("span");ann.append(h("div",{},h("small",{},title),c));return c;
  });
  F.stage.append(ann);
  const band = () => S.setTopBand(ann.offsetTop + ann.offsetHeight + 6);
  const observe=new ResizeObserver(band);observe.observe(ann);F.on(()=>observe.disconnect());band();
  const TG=tags3d(F.stage);
  const tR=TG.add("Roll · ailerons"),tP=TG.add("Pitch · elevator"),tT=TG.add("Trim running");
  const roll=surfaceLabel(S,"aileronsL",[-3,6.97,-13.4]);
  const pitchControl=surfaceLabel(S,"elevatorSurf",[-17.45,4.62,3.6]);
  const trimControl=surfaceLabel(S,"trimTab",[-17.58,4.62,1.6]);
  const outline=[[.5,7.2,-18],[.5,7.2,18],[-17,9,0],[6,0,0],[-1,0,-4.1],[-1,0,4.1],[-17,4.6,5.7]];
  S.setOverlay(()=>{
    const surface=roll(),tail=pitchControl(),tab=trimControl();
    const ys=outline.map(p=>S.project(p).y).concat(surface.y,tail.y,tab.y);
    const below=Math.max(...ys)+29;
    TG.place([
      {t:tR,q:surface,center:{x:surface.x-19,y:Math.min(...ys)-29}},
      {t:tP,q:tail,center:{x:tail.x+19,y:below}},
      {t:tT,q:tab,center:{x:tab.x+19,y:below}}
    ],ann.offsetTop+ann.offsetHeight+8);
  });
  function tile(text){
    const v=h("b"),el=h("div",{class:"pr-t"},h("span",{},text),v);
    return {el,set(value){ if(v.textContent!==value)v.textContent=value; }};
  }
  const tH=tile("Heading"),tA=tile("Altitude"),tTr=tile("Trim");
  const tiles=h("div",{class:"pr-p",role:"group","aria-label":"Live flight readings"},tH.el,tA.el,tTr.el);
  const compare=chips(row(F.ctrl,"Type"),[["2","Two-axis"],["1","Single-axis"]],String(axes),k=>{
    if(Number(k)===axes)return;
    axes=Number(k); vert=axes===2?"PIT":"—"; focus="AP";msg=null;upd();
  },{label:"Type"});
  const r1 = row(F.ctrl, "Mode"); const g1 = h("div", { class: "chips", role: "group", "aria-label": "Mode" }); r1.append(g1);
  const B = {}; ["AP", "HDG", "NAV", "ALT", "VS"].forEach((k) => { B[k] = h("button", { class: "chip", type: "button" }, k); g1.append(B[k]); B[k].addEventListener("click", () => press(k)); });
  const r2 = row(F.ctrl, "Drill"); const g2 = h("div", { class: "chips", role: "group", "aria-label": "Runaway trim drill" }); r2.append(g2);
  const rb = h("button", { class: "chip", type: "button" }, "Runaway trim"); g2.append(rb);
  const SB = STEPS.map(([k, t], i) => { const b = h("button", { class: "chip", type: "button" }, t); g2.append(b); b.addEventListener("click", () => doStep(i)); return b; });
  // Reset is always in the DRILL row (greyed while power is normal) so nothing in the row moves when it becomes available.
  const rs = h("button", { class: "chip", type: "button", "aria-label": "Reset demo: put the autopilot breaker back in (on the ground)" }, "Reset demo"); g2.insertBefore(rs, SB[0]);
  rb.addEventListener("click",beginRunaway);
  function beginRunaway(){
    if(run||!cb||axes!==2)return;
    ap=true;run=true;step=0;
    msg=["Runaway trim","The nose drops and the trim wheel runs on its own. Take control immediately. Follow this 172S GFC 700 procedure."];
    upd();
  }
  rs.addEventListener("click",()=>{if(cb||run)return;
    focus="AP";sel=6500;
    cb = true; ap = false; step = 0; flash = 0; pitch = 0; bank = 0; hdg = 90; alt = 5500; lat = "ROL"; vert = axes === 2 ? "PIT" : "—";
    msg = ["Demo reset", "Assume the fault was fixed on the ground. You’re on a new flight. Engage AP and select VS to watch the climb."]; upd(); });
  function press(k) {
    if(run)return;
    msg=null;
    if(!cb)msg=["No power","The autopilot breaker is out. Leave it out until the malfunction is corrected."];
    else if(k==="AP"){
      ap=!ap;focus=k;
      if(ap){lat="ROL";vert=axes===2?"PIT":"—";}
      else flash=2;
    } else if(!ap)msg=["Autopilot off","Select AP to try the modes in this exercise. On a real panel the flight director can give guidance while you hand-fly."];
    else if(k==="HDG"||k==="NAV"){
      lat=lat===k?"ROL":k;focus=lat==="ROL"?"AP":k;
    }else if(axes===1)msg=["Single-axis","This system controls roll only. You control pitch, altitude and airspeed."];
    else{
      vert=vert===k?"PIT":k;
      if(vert==="VS"&&sel-alt<126){
        if(sel<8500)sel+=500;
        else{vert="ALT";msg=["Climb example complete","You’ve reached the last target. Try heading mode or the trim drill."];}
      }
      focus=vert;
    }
    upd();
  }
  function doStep(i) { if (!run) return; if (i !== step) { msg = ["Out of order", `Next, ${STEPS[step][1].toLowerCase()}. Fly the airplane throughout recovery.`]; upd(); return; }
    const k = STEPS[i][0]; step++; msg = SAY[k]; if (k === "disc") { ap = false; flash = 2; } if (k === "cb") cb = false; if (k === "rel") run = false; upd(); }
  F.ctrl.append(tiles);
  let last = performance.now(), capK = "", trimA = 0;
  S.animate(() => { const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; const k = dt * 4;
    if(flash>0)flash=Math.max(0,flash-dt);
    const tgt=ap&&!run?lat==="HDG"?120:lat==="NAV"?60:null:null;
    const diff=tgt==null?0:tgt-hdg;
    // Start rolling out before reaching the selected heading.
    const desiredBank=Math.sign(diff)*Math.min(18,Math.abs(diff)*3);
    const oldBank=bank;
    bank=tw(bank,desiredBank,30*dt);
    if(tgt!=null)hdg=tw(hdg,tgt,Math.abs(bank)*k/6);
    let demand=0;
    if(run&&step===0){
      // Pause at the first cue rather than integrating a dive indefinitely
      // while a student reads or looks away.
      demand=-10;alt=Math.max(5200,alt-Math.max(0,10+pitch)*6*dt);
    }else if(ap&&!run&&axes===2){
      const next=climbStep(vert,alt,sel,dt*12);
      demand=next.rate/125;
      alt=next.alt;
      if(next.mode!==vert){vert=next.mode;focus=vert;upd();}
    }
    pitch=tw(pitch,demand,8*dt);
    const trimRun=run&&step<2;
    trimA=tw(trimA,trimRun?14:step===2?trimA:0,16*dt);
    S.setAttitude({ yaw: hdg - 90, pitch, bank });
    S.pose({ail:Math.max(-14,Math.min(14,(bank-oldBank)*.45/Math.max(dt,.001))),elev:run&&step===0?10:run&&step<3?-8:-pitch*1.5,trim:trimA});
    const hl = []; if (ap && !run) { hl.push("ailerons"); if (axes === 2) hl.push("elevator"); } if (trimRun) hl.push("trimtab", "elevator");
    const key = hl.join(); if (key !== S._apHl) { S._apHl = key; S.highlight(hl); }
    tR.on = ap && !run; tP.on = ap && !run && axes === 2; tT.on = trimRun;
    const [active,armed]=verticalModes(ap,axes,vert);
    const cells=[[ap?"AP":flash>0?"DISC":"OFF",ap?"g":"y"],[ap?lat:"","g"],[active,"g"],[armed,"w"],[trimRun?"PTRM":cb?"":"OFF",trimRun?"r":"y"]];
    cells.forEach(([t,c],i)=>{
      const value=t||"–";
      if(AC[i].textContent!==value)AC[i].textContent=value;
      if(AC[i].className!==c)AC[i].className=c;
    });
    const feet=x=>Math.round(x).toLocaleString("en-US")+" ft";
    tH.set(String(Math.round((hdg+360)%360)).padStart(3,"0")+"°");
    tA.set(feet(Math.round(alt/10)*10));
    tTr.set(trimRun?"Running":!cb?"Isolated":run&&step===2?"Held":"Normal");
    tTr.el.classList.toggle("bad",trimRun);
    const cap=msg||(!cb?["Power isolated","Reset the demo before starting another flight."]
      :!ap&&axes===1?["Single-axis · AP off","Select AP, then HDG to turn. You control pitch and altitude."]
      :!ap?["Autopilot off","Select AP, then VS. Watch the active pitch mode and the armed mode as you climb."]
      :focus==="HDG"?["Heading mode","HDG follows the 120° heading bug. Watch the heading change. Read the pitch mode separately."]
      :focus==="NAV"?["Navigation mode","Here the course is already captured. With no wind, the target heading is 060°. In flight, check the source, course and tracking."]
      :axes===1?["Roll only","This wing leveler has no pitch servo. You still manage pitch, power and airspeed."]
      :vert==="VS"?["Vertical speed · +500 fpm","VS commands the climb. ALTS in white is waiting to capture "+feet(sel)+". Watch your airspeed."]
      :vert==="ALTS"?["Capturing "+feet(sel),"ALTS is now active. Pitch reduces and the climb tapers. ALT in white is next."]
      :vert==="ALT"?["Altitude hold","ALT holds "+feet(Math.round(alt/10)*10)+" with pitch. Manage power and keep checking airspeed."]
      :["Roll and pitch hold","PIT holds a pitch reference. White ALTS can be armed without a climb. Select VS to start the example."]);
    if(cap.join()!==capK){capK=cap.join();F.caption(...cap);}
    return flash>0||Math.abs(diff)>.25||Math.abs(bank)>.1||pitch!==demand||
      (ap&&!run&&["VS","ALTS"].includes(vert))||trimRun&&trimA<14||(!trimRun&&step!==2&&trimA>0);
  },{idle:true});
  function upd() { B.AP.classList.toggle("on", ap); ["HDG", "NAV"].forEach((m) => B[m].classList.toggle("on", ap && lat === m)); ["ALT", "VS"].forEach((m) => B[m].classList.toggle("on", ap && vert === m));
    SB.forEach((b, i) => {
      const visible = run && i <= Math.min(step, STEPS.length - 1);
      b.hidden = !visible; b.disabled = !(run && i === step && step < STEPS.length);
      b.classList.toggle("on", run && i < step); b.classList.toggle("pri", run && i === step && step < STEPS.length);
    });
    F.corner("tr",axes===1?"Roll only":"GFC 700 drill");
    rb.disabled=run||!cb||axes!==2;
    compare.enable(run?[]:["1","2"]);
    for(const button of Object.values(B)){
      button.disabled=run;
      button.setAttribute("aria-pressed",String(button.classList.contains("on")));
    }
    const canReset=!cb&&!run;
    rs.disabled=!canReset;rs.classList.toggle("pri",canReset);S.kick();
  }
  F.explain(`<p>Green shows active modes. White shows what’s armed. This simplified panel speeds up the climb and presets the rate and target for you. The first target is 6,500 ft. A new climb after capture raises the target by 500 ft. Amber surfaces show which controls the servos drive. Switch to Two-axis for the 172S trim drill. <span class="src">PHAK 6 · POH 2, 3 · Garmin Nav III CRG §6</span></p>`);
  if(mode==="runaway")beginRunaway();
  else if(mode==="single"||mode==="VS"){
    press("AP");
    if(mode==="VS")press("VS");
  }else upd();
  return { destroy() { S.destroy(); F.destroy(); } };
}
