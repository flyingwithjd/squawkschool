// Subcomponents overlay for the 172 (GL1 "subs"), called from plane3d mode "systems". Airframe and flight controls light
// model parts. Electrical and brakes add x-ray pieces the model doesn't have (drawn on top in blue, with leader labels),
// placed per the C172S POH Sec 7:
//  - main battery on the left forward side of the firewall, inside the cowling; belt-driven 60 A alternator and the starter
//    on the front of the engine; MASTER switch (ALT/BAT) on the pilot's switch panel and the circuit breaker panel along
//    the lower left of the instrument panel; navigation lights on the wing tips and top of the rudder, landing/taxi lights
//    in the left wing leading edge, flashing beacon on top of the fin, a strobe on each wing tip, and a heated
//    pitot tube (short L) on the lower surface of the left wing just outboard of the strut.
//  - a single-disc, hydraulically actuated brake on the inboard side of each MAIN wheel (none on the nose wheel), each
//    connected by a hydraulic line to a master cylinder on the pilot's rudder pedal; braking is by toe pressure on the
//    tops of the pedals.
// Coordinates are the model's (x forward, y up, z right; firewall x 3.62 = FS 0, mains x -1.22, track 4.1 ft each side).
// Exact routing of wires and lines is schematic; locations of the parts follow the POH.
import { chips } from "./base.js?v=d1044e3f4b";
import { tags3d } from "./tags3d.js?v=d1044e3f4b";
import { glowSprite, lightPulse } from "./lightglow.js?v=d1044e3f4b";
import { buildPitot } from "./pitot3d.js?v=d1044e3f4b";
import { rich } from "../core/rich.js?v=d1044e3f4b";
import { h, reduced } from "../core/util.js?v=d1044e3f4b";
import { leftMain, XM, WZ } from "./main-wheel.js?v=d1044e3f4b";
const ACC = 0xffad42;

export function systems(S, F, { draft = {}, initial, cowl, top, animatePose, setPoseNow }) {
  const THREE = S.THREE, G = S.cueGroup, groups = { power: new THREE.Group(), lights: new THREE.Group(), brk: new THREE.Group(), brkLine: new THREE.Group(), pedals: new THREE.Group() };
  Object.values(groups).forEach((g) => { g.visible = false; G.add(g); });
  const fill = new THREE.MeshBasicMaterial({ color: 0x663000, transparent: true, opacity: 0.85, depthTest: false, depthWrite: false });
  const edge = new THREE.LineBasicMaterial({ color: ACC, transparent: true, depthTest: false });
  const solid = (geo, at, grp, rot) => { const m = new THREE.Mesh(geo, fill); const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), edge); [m, e].forEach((o) => { o.position.set(...at); if (rot) o.rotation.set(...rot); o.renderOrder = 8; grp.add(o); }); };
  const lines = []; const wire = (pts, grp, w = 2.2, color = ACC) => { const l = S.cueLine(pts.length, { color, width: w, opacity: 0.95 }); l.set(pts); l.obj.material.depthTest = false; l.obj.renderOrder = 9; G.remove(l.obj); grp.add(l.obj); lines.push(l); };
  // ---- electrical ----
  const E = groups.power, L = groups.lights, BAT = [3.95, 4.2, -0.95], ALT = [6.7, 4.35, -0.65], STR = [6.5, 3.55, 0.45], BUS = [2.15, 4.55, -1.05], AV = [2.15, 5.35, 0];
  const LDG = [1.62, 6.72, -7.6], TIPL = [0.1, 7.12, -18.0], TIPR = [0.1, 7.12, 18.0], BCN = [-17.75, 9.05, 0], TAIL = [-18.95, 8.55, 0], STBL = [-0.75, 7.30, -18.65], STBR = [-0.75, 7.30, 18.65];
  solid(new THREE.BoxGeometry(0.75, 0.6, 0.45), BAT, E); solid(new THREE.CylinderGeometry(0.28, 0.28, 0.32, 16), ALT, E, [Math.PI / 2, 0, 0]); solid(new THREE.CylinderGeometry(0.2, 0.2, 0.6, 14), STR, E, [0, 0, Math.PI / 2]);
  solid(new THREE.BoxGeometry(0.12, 0.42, 1.2), BUS, E); solid(new THREE.BoxGeometry(0.12, 0.5, 0.9), AV, E);
  [LDG, TIPL, TIPR, BCN, TAIL, STBL, STBR].forEach((p) => solid(new THREE.SphereGeometry(0.2, 12, 8), p, L));
  const FW = (z, y = 4.6) => [3.55, y, z];   // through the firewall
  wire([BAT, FW(-0.95, 4.3), BUS], E); wire([ALT, [5.2, 4.6, -0.8], FW(-0.8), BUS], E); wire([BAT, [4.15,3.68,-.66], [5.6, 3.5, 0.4], STR], E);
  wire([BUS, AV], E); wire([BUS, [1.4, 6.3, -1.1], [1.55, 6.7, -3.5], LDG], L, 1.8); wire([LDG, [0.6, 6.95, -12], TIPL], L, 1.6); wire([[1.4, 6.3, 1.0], [0.6, 6.8, 6], [0.4, 7.0, 12], TIPR], L, 1.6);
  wire([BUS, [1.4, 6.3, -1.1], [1.4, 6.3, 1.0]], L, 1.6); wire([BUS, [0.5, 3.6, -0.6], [-12, 4.6, 0], [-17.2, 6.0, 0], BCN], L, 1.6); wire([[-17.2, 6.0, 0], TAIL], L, 1.6); wire([[0.4, 7.05, -14], STBL], L, 1.5); wire([[0.4, 7.0, 12], STBR], L, 1.5);
  const pitot = buildPitot(THREE, { parent: L, fill, edge, depthTest: false, renderOrder: 8 });
  const PIT = pitot.tip;
  wire([[1.55, 6.7, -3.5], [1.4, 6.5, -7.2], pitot.plate], L, 1.6);
  const glows = {
    land: glowSprite(S, { color: 0xfff4d4, size: 3.2 }),
    navL: glowSprite(S, { color: 0xff2a2a, size: 1.7, tight: true }), navR: glowSprite(S, { color: 0x22c55e, size: 1.7, tight: true }), navT: glowSprite(S, { color: 0xf2f1ec, size: 1.5, tight: true }),
    beacon: glowSprite(S, { color: 0xff2a2a, size: 3.8 }),
    strobesL: glowSprite(S, { color: 0xffffff, size: 3.6 }), strobesR: glowSprite(S, { color: 0xffffff, size: 3.6 })
  };
  Object.values(glows).forEach((g) => { G.remove(g.obj); L.add(g.obj); });
  const B = groups.brk;
  const { WC, CAL, PADW, DISCW, LINE0, toW, hideModelWheel } = leftMain(S,B);
  // The two master cylinders are independent. No shared junction.
  const leftMaster=[3.2,3.35,-.85], rightMaster=[3.2,3.35,-.4];
  const leftLine=[LINE0.at(-1),[XM+.2,3.05,-1.05],[1.6,3.2,-.85],leftMaster];
  const rightLine=[[XM,.83,-WZ],[XM-.2,2.2,2.4],[XM+.2,3.05,.7],[1.6,3.2,-.4],rightMaster];
  wire(leftLine,groups.brkLine,2.4);
  wire(LINE0,groups.brkLine,2.4);
  wire(rightLine,groups.brkLine,2.4,0x86ccff);
  const BLP = LINE0[2];
  // ---- pedals: two pilot pedals with master cylinders (toe brakes) ----
  const P=groups.pedals;
  for(const [x,y,z] of [leftMaster,rightMaster]){
    solid(new THREE.BoxGeometry(.08,.5,.3),[3.1,3.8,z],P,[0,0,.35]);
    // Raised toe plates, tread, hinge pins and the cylinder pushrods.
    solid(new THREE.BoxGeometry(.1,.19,.32),[3.04,3.96,z],P,[0,0,.35]);
    for(let j=0;j<4;j++){
      const x1=3.004-j*.014,y1=3.88+j*.04;
      wire([[x1,y1,z-.14],[x1,y1,z+.14]],P,1.2);
    }
    solid(new THREE.CylinderGeometry(.038,.038,.36,12),[3.19,3.59,z],P,[Math.PI/2,0,0]);
    solid(new THREE.CylinderGeometry(.062,.062,.35,12),[x,y,z],P,[0,0,.36]);
    solid(new THREE.CylinderGeometry(.029,.029,.18,10),[3.145,3.53,z],P,[0,0,.36]);
  }
  // ---- labels ----
  const CTL = { ail: [-2.9, 7.0, -13.4], flap: [-3.7, 6.75, -5.7], elev: [-17.6, 4.62, -3.6], rud: [-18.85, 6.6, 0], trim: [-17.55, 4.62, 1.75] };
  const TG = tags3d(F.stage); const T = (txt, at, dx, dy, grp, cls = "", tight = false) => ({ t: TG.add(txt, { dx, dy, cls: (tight ? "tight " : "") + cls, tight }), at, grp });
  const LBL = [
    T("Wing",[-.4,7,10],-17,-37,"air"), T("Strut",[.1,5.5,-6],45,41,"air"),
    T("Fuselage",[-2,4.2,-1.3],-50,62,"air"), T("Tail",[-17,7,0],25,-40,"air"),
    T("Battery",BAT,-17,-66,"power"), T("Alternator",ALT,-32,-46,"power"),
    T("Starter",STR,-46,44,"power"), T("Master + breakers",BUS,42,52,"power"),
    T("Avionics",AV,46,-49,"power"),
    T("Landing / taxi",LDG,4,-79,"lights"),
    T("Nav · red",TIPL,22,-31,"lights","nav-l",true),
    T("Nav · green",TIPR,-22,-31,"lights","nav-r",true),
    T("Nav · white",TAIL,18,32,"lights","nav-w",true),
    T("Beacon",BCN,58,-13,"lights","",true),
    T("Strobe",STBL,25,32,"lights","strobe",true),
    T("Strobe",STBR,-22,32,"lights","strobe",true),
    T("Pitot heat",PIT,-10,72,"lights"),
    T("Disc",DISCW,66,54,"brk"),T("Caliper",CAL,-88,-45,"brk"),T("Pads",PADW,-118,26,"brk"),
    T("Tire",[XM,WC[1]+.50,WZ-.21],-115,-36,"outer"),
    T("Rim",[XM,WC[1]-.21,WZ-.227],105,42,"outer"),
    // Seen edge-on, the pad and rim labels would point through the rubber.
    ...[-1,1].flatMap(s=>[
      T("Tread",[XM+s*.701,WC[1]-.2,WZ],s*70,35,"edge"+s),
      T("Caliper",toW(.38,0,.158),-s*64,-32,"edge"+s)
    ]),
    T("Brake line",BLP,40,-30,"brk"),T("Left line",LINE0[3],-50,-43,"lines"),
    T("Right line",rightLine[1],56,-38,"lines"),
    T("Left main",WC,-13,42,"lines"),T("Right main",rightLine[0],17,41,"lines"),
    T("Toe brakes",[3.04,3.95,-.85],-40,-42,"pedals"),T("Left cylinder",leftMaster,-41,45,"pedals"),T("Right cylinder",rightMaster,57,73,"pedals"),
    T("Aileron",CTL.ail,-20,-34,"ctl"), T("Flap",CTL.flap,-14,-40,"ctl"),
    T("Elevator",CTL.elev,-20,30,"ctl"),T("Rudder",CTL.rud,22,-30,"ctl"), T("Trim tab",CTL.trim,26,26,"ctl")
  ];
  LBL.forEach((l) => (l.t.on = false));
  // Use the aircraft's render clock for controls, lights and labels. A
  // separate 30 Hz callback can land on the wrong side of a camera update.
  let live=null,side;
  const hub=new THREE.Vector3(...WC);
  const surface=S.renderer.domElement;
  const dimensions=F.stage.querySelector(".corner.tr").textContent;
  surface.setAttribute("role","img");
  // A line drawn through the tire can make the disc look as if it is
  // bolted to the outside face. Change the labels as the axle turns away.
  function updateWheelSide(){
    if(!B.visible)return;
    const close=S.camera.position.distanceToSquared(hub)<49;
    S.P.root.visible=!close;
    const dz=S.camera.position.z-WZ;
    const next=!close?"approach":Math.abs(dz)<.78?"edge"+(S.camera.position.x<XM?-1:1):dz<0?"outer":"brk";
    if(next===side)return;
    side=next;
    LBL.forEach(l=>l.t.on=side===l.grp);
    if(close){
      const view=side==="outer"?"Outboard":side==="brk"?"Inboard":"Edge on";
      F.corner("tr","Left\u00a0main\nFairing\u00a0off");
      S.viewCtl?.setAspect(view);
    }
    surface.setAttribute("aria-label",!close?systemName.brk:side.startsWith("edge")?
      "The tread runs around one tire. The brake caliper sits beside it on the inboard side.":
      side==="outer"?
      "Outboard face of the left main wheel. The brake is hidden on the other side.":
      "Left main wheel, inboard side. The line reaches a caliper with a pad on either side of the disc.");
  }
  S.setOverlay(now => {
    const on = live?.includes("lights"), t = reduced()?0:now/1000;
    glows.land.set(LDG, on ? 1 : 0); glows.navL.set(TIPL, on ? 0.95 : 0); glows.navR.set(TIPR, on ? 0.95 : 0); glows.navT.set(TAIL, on ? 0.8 : 0);
    glows.beacon.set(BCN, on ? lightPulse(t, "beacon") : 0); const fl = on ? lightPulse(t, "strobe") : 0; glows.strobesL.set(STBL, fl); glows.strobesR.set(STBR, fl);
    updateWheelSide();
    TG.place(LBL.map(({ t, at, ats }) => ({
      t, q: t.on ? S.project(at) : null, qs: t.on && ats ? ats.map(p => S.project(p)) : []
    })), Math.max(40,top()));
  });
  const systemName={
    air:"Wing, supporting strut, fuselage and tail of the Skyhawk.",
    pedals:"Each toe brake connects to a separate master cylinder.",
    lines:"An amber line runs to the left main brake and a blue line to the right main brake.",
    ctl:"Highlighted flight controls on the wings and tail.",
    lights:"Position, anti-collision and landing lights and the heated pitot tube.",
    power:"Engine compartment electrical components and wiring to the instrument panel.",
    brk:"Left main wheel with the fairing removed."
  };
  const show = (keys) => {
    if(side){
      F.corner("tr",dimensions);
      S.viewCtl?.setAspect(null);
    }
    side=null;
    S.P.root.visible=true;
    const label=keys.find(k=>Object.hasOwn(systemName,k));
    surface.setAttribute("aria-label",systemName[label]);
    hideModelWheel(keys.includes("brk"));
    Object.entries(groups).forEach(([k, g]) => (g.visible = keys.includes(k)));
    LBL.forEach(l => l.t.on = keys.includes(l.grp));
    live = keys;
    S.setFlow(keys.includes("lights"),null);
    S.kick();
  };
  // Flight controls: each surface in turn deflects and returns, smoothly, over and over while on screen (setFlow keeps the
  // loop alive; off-screen it stops). Ailerons move opposite each other; elevator up and down; rudder left and right;
  // flaps down and back up. The caption names the surface that is moving and the axis it works.
  const CYC = [["ail", "Ailerons · roll", 22], ["elev", "Elevator · pitch", 20], ["rud", "Rudder · yaw", 22], ["flap", "Flaps · extra lift", 30]], SEG = 2600;
  let ctlPose = {}, ctlI = -1, ctlT0 = 0;
  const deflect=(i,v)=>{
    const [key,cap]=CYC[i];
    ctlPose={ail:0,elev:0,rud:0,flap:0,trim:0,[key]:v};
    setPoseNow(ctlPose);
    if(i===ctlI)return;
    ctlI=i;
    F.caption("Flight controls",cap);
    S.highlight([["ailerons","elevator","rudder","flaps"][i]]);
    LBL.forEach(l=>l.grp==="ctl"&&l.t.el.classList.toggle("on",l.at===CTL[key]));
  };
  const cycle=now=>{
    if(!ctlT0)ctlT0=now;
    const t=(now-ctlT0)%(SEG*CYC.length),i=Math.floor(t/SEG),a=2*Math.PI*(t/SEG-i);
    const [key,,amt]=CYC[i];
    deflect(i,amt*(key==="flap"?(1-Math.cos(a))/2:Math.sin(a)));
  };
  const VIEW = { ctl: { tg: [-5.6, 5.4, -2.6], az: -150, el: 22, d: 47, fitAll: true }, lights: { tg: [-3.5, 4.8, 0], az: -177, el: 42, d: 43, fitAll: true },
    power: {tg:[4.5,4.46,-.48],az:-75,el:20,d:12},
    lines: {tg:[.46,2.12,0],az:-165,el:44,d:17},
    brk: { tg: [XM - 0.03, 0.76, WZ + 0.135], az: 131, el: 6, d: 2.85 }, pedals: { tg: [3.04, 3.63, -.62], az: -161, el: 15, d: 2.84 } };
  const systems=[
    ["air","Airframe"],["elec","Electrical system"],["ctl","Flight controls"],["brk","Brakes"]
  ];
  const brakeOptions=[["pedals","Rudder pedals"],["lines","Brake lines"],["wheel","Main wheel"]];
  const electricalOptions=[["power","Power sources"],["lights","Lights & heat"]];
  const controlOptions=CYC.map(([key,cap])=>[key,cap.split(" · ")[0]]);
  if(!reduced())controlOptions.unshift(["auto","Cycle"]);
  const sub=(options,field,label,change)=>{
    const el=h("div",{class:"sys-sub"});
    F.ctrl.append(el);
    const init=options.some(([v])=>v===draft[field])?draft[field]:options[0][0];
    return {el,control:chips(el,options,init,change,{label})};
  };
  const explain=(text,ref="C172S POH 7")=>F.explain(`${rich(text)} <span class="src">${ref}</span>`);
  function brakeView(v){
    S.setInkOpacity(v==="pedals" ? .16 : .38);
    S.setView(v==="wheel"?VIEW.brk:VIEW[v],1050);
    show(v==="pedals"?["brkLine","pedals"]:v==="lines"?["brkLine","lines"]:["brk"]);
    if(v==="pedals"){
      F.caption("Brakes","Pressure starts at your toes");
      explain("Press the top of the left pedal. Its master cylinder pressurizes the fluid in the left brake line. The right pedal has its own cylinder.");
    }else if(v==="lines"){
      F.caption("Brakes","Separate paths to the mains");
      explain("Follow the amber line to the left main wheel and the blue line to the right. Braking one side more than the other helps you turn. There’s no nosewheel brake. The routing is schematic.");
    }else{
      F.caption("Brakes","Left main wheel");
      explain("Move View to see both sides. Follow the amber line to the caliper. It squeezes the pads against the turning disc. Look for leaks, a loose line or excessive wear on the walkaround.","C172S POH 7 · AFH 2");
    }
  }
  function electricView(v){
    const power=v==="power";
    S.setInkOpacity(power ? .26 : .5);
    S.setView(VIEW[v],1050);
    show([v]);
    if(power){
      F.caption("Electrical system","Where the power comes from");
      explain("The battery supplies the starter. With the engine running, the alternator normally supplies the electrical loads and recharges the battery. The BAT and ALT halves of the master switch control different parts of the system. Wire routes are schematic.");
    }else{
      F.caption("Electrical system","Where the power goes");
      explain("Find the red left and green right [[position lights|Nav lights]], then the steady white tail light. The beacon and strobes flash. On this model the left wing also carries the landing and taxi lights and a heated pitot tube.");
    }
  }
  function controlsView(v){
    ctlI=-1;
    ctlT0=0;
    const run=v==="auto";
    S.setFlow(run,run?cycle:null);
    if(run)cycle(performance.now());
    else {
      const i=CYC.findIndex(([k])=>k===v);
      deflect(i,CYC[i][2]);
    }
    explain("Turn the yoke and the [[ailerons]] move opposite each other to roll the airplane. Push or pull for pitch with the [[elevator]]. Use the pedals for yaw with the [[rudder]]. Flaps move together to change lift and drag. The [[trim tab]] relieves pressure on the yoke.","PHAK 3, 6");
  }
  function pick(k){
    F.root.dataset.reading=k;
    for(const [key,item] of Object.entries(views))item.el.hidden=k!==key;
    cowl(k!=="elec",k==="elec");
    S.setInkOpacity(.5);
    S.highlight([]);
    if(k!=="ctl"){
      setPoseNow(ctlPose);
      ctlPose={};
      animatePose({});
    }
    if(k==="brk")return brakeView(views.brk.control.value);
    if(k==="elec")return electricView(views.elec.control.value);
    if(k==="ctl"){
      S.setView(VIEW.ctl,1050);
      show(["ctl"]);
      return controlsView(views.ctl.control.value);
    }
    show(["air"]);
    S.highlight(["fuselage","fairing","wing","fin","hstab","struts"]);
    S.setView("iso");
    F.caption("Airframe","Where do the loads go?");
    explain("Follow a lift strut from the wing down to the fuselage. The strut and the wing attachment help transfer the flight loads into the fuselage that carries the people and bags.","PHAK 3");
  }
  const system=chips(F.ctrl,systems,draft.system||initial||"air",pick,{label:"System"});
  const views={
    brk:sub(brakeOptions,"brake","Brake view",brakeView),
    elec:sub(electricalOptions,"electrical","Electrical view",electricView),
    ctl:sub(controlOptions,"surface","Control movement",controlsView)
  };
  pick(system.value);
  return ()=>{
    Object.assign(draft,{system:system.value,brake:views.brk.control.value,
      electrical:views.elec.control.value,surface:views.ctl.control.value});
    S.setOverlay(null);
  };
}
