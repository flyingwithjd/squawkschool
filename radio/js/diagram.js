import {coursePlan,buildShapedWaypoints} from "./motion.js?v=3f6b64518b";
import {pavement} from "./pavement.js?v=3f6b64518b";
// Moving map and airport diagram for the radio trainer.
// Supports true-heading rotated runways (10L/28R, 10R/28L, 12/30), Class C 5 NM magenta ring,
// dynamic 10 NM auto-framing, live-moving choreographed ADS-B traffic, and pulsing active-speaker rings.

const NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}, parent = null) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v != null) n.setAttribute(k, String(v));
  }
  if (parent) parent.appendChild(n);
  return n;
}

// Use the rotated airport's published runway, never the template node ID.
export function trafficLocation(node) {
  const area=node?.area || "";
  const runway=area.match(/(?:Runway|Rwy) (\d+[LCR]?)/i)?.[1] || "";
  if(/final|straight-in/i.test(area))return (/short/i.test(area)?"Short final ":"Final ")+runway;
  if(node?.holdShort)return "Hold short "+node.holdShort;
  if(node?.onRunway)return "Runway "+node.onRunway;
  if(/clear of/i.test(area))return "Clear of "+runway;
  if(/run-up/i.test(area))return "Run-up";
  const leg=area.match(/(?:Left |Right )?(?:Base|Downwind|Upwind|Crosswind)|Taxiway \w+/i);
  return leg?.[0] || "";
}

function shortTrafficTag(label = "") {
  const clean = String(label).replace(/\s*·.*$/, "").trim();
  if (!clean) return "";
  if (clean.length <= 9) return clean;
  const parts = clean.split(/\s+/);
  return parts[parts.length - 1].slice(0, 8);
}

function matchesSpeaker(traffic, info) {
  if (!info) return false;
  const role = (info.role || "").toLowerCase();
  if (role === "tower" || role === "ground" || role === "approach" || role === "atis" || role === "awos") {
    return false;
  }
  if (info.trafficId) return info.trafficId === traffic.id;
  if (traffic.role && role && traffic.role.toLowerCase() === role) return true;
  const spk = (info.speaker || "").toLowerCase();
  const rawLabel = (traffic.label || "").toLowerCase();
  if (!rawLabel) return false;
  const tokens = rawLabel
    .replace(/·/g, " ")
    .split(/[^a-z0-9]+/)
    .filter((tok) => tok.length >= 3 && !["final", "downwind", "straight", "rwy", "base", "ctaf", "traffic"].includes(tok));
  return tokens.some((tok) => spk.includes(tok));
}

export function createAirportDiagram(host, airport, { compact = false, preview = false } = {}) {
  host.innerHTML = "";
  const isTowered = airport.type === "towered";
  const isClassB = airport.airspace==="Class B";
  const isClassC = /class\s*c/i.test(airport.airspace || "");
  const airportCenter = airport.center || { x: 0, z: 0 };
  const towerBldg = (airport.buildings || []).find((b) => b.type === "tower") || null;

  // Ground viewBox auto-fitted cleanly to the airport's rotated runways + aprons
  const vertical=Math.abs(Math.sin(airport.rotDeg*Math.PI/180))>.53;
  // Fit the chart to the actual thresholds. International's perpendicular
  // runways and cargo ramp extend well past the old two-strip viewport.
  const large=airport.runways.length>2;
  const frame=(strips,aprons=[])=>{
    const xs=strips.flatMap(r=>[r.x1,r.x2]),zs=strips.flatMap(r=>[r.z1,r.z2]);
    for(const a of aprons){xs.push(a.x);zs.push(a.z)}
    const x=Math.min(...xs)-78,y=Math.min(...zs)-78;
    return {x,y,w:Math.max(...xs)-x+78,h:Math.max(...zs)-y+78};
  };
  // Frame the working ends of the parallels, from the terminal to
  // the thresholds. The reciprocal ends are in the overview.
  const banks=large?{
    main:frame(airport.runways.filter(r=>!r.axis).map(r=>({
      ...r,x1:r.x2+(r.x1-r.x2)*.51,z1:r.z2+(r.z1-r.z2)*.51
    })),airport.aprons.filter(a=>a.id!=="remote")),
    pair:frame(airport.runways.filter(r=>r.axis))
  }:{};
  let view="auto";
  const VB_GROUND = large?frame(airport.runways,airport.aprons):preview
    ? (isTowered?{x:-380,y:-360,w:760,h:720}:{x:-350,y:-320,w:700,h:640})
    : vertical
      ? (isTowered ? {x:-325,y:-310,w:650,h:650} : {x:-250,y:-250,w:500,h:500})
      : (isTowered ? {x:-320,y:-230,w:640,h:390} : {x:-265,y:-205,w:540,h:335});

  const svg = el("svg", {
    viewBox: `${VB_GROUND.x} ${VB_GROUND.y} ${VB_GROUND.w} ${VB_GROUND.h}`,
    class: "rd-diag-svg",
    role: "img",
    "aria-label": `${airport.name} GPS moving map and airport diagram`,
  }, host);

  // Range rings (2 NM, 5 NM Class C / 4 NM, 8 NM, 10 NM at ~90 units/NM) + crosshairs
  const bg = el("g", { opacity: "0.2" }, svg);
  for (const r of [180, 450, 720, 900]) {
    el("circle", {
      cx: airportCenter.x, cy: airportCenter.z, r,
      fill: "none", stroke: "#f2f1ec", "stroke-width": 1.1, "stroke-dasharray": "5 8",
    }, bg);
  }
  el("line", { x1: -1150, y1: airportCenter.z, x2: 1150, y2: airportCenter.z, stroke: "#f2f1ec", "stroke-width": 0.7 }, bg);
  el("line", { x1: airportCenter.x, y1: -1150, x2: airportCenter.x, y2: 1150, stroke: "#f2f1ec", "stroke-width": 0.7 }, bg);

  // Class C magenta ring (5 NM = 450 units) or Class D blue ring (4 NM = 360 units)
  if (isTowered) {
    const ringR = (airport.airspaceRadiusNm || 5) * 90;
    const strokeCol = isClassC ? "#c084fc" : "#3b82f6";
    el("circle", {
      cx: airportCenter.x, cy: airportCenter.z, r: ringR,
      fill: isClassC ? "rgba(192,132,252,0.035)" : "rgba(59,130,246,0.035)",
      stroke: strokeCol,
      "stroke-width": 2.6,
      "stroke-dasharray": isClassC || isClassB ? "none" : "14 8",
      opacity: 0.75,
    }, svg);
    if (!compact) {
      const cd = el("text", {
        x: airportCenter.x + ringR * 0.66,
        y: airportCenter.z - ringR * 0.74,
        fill: strokeCol,
        "font-size": 15,
        "letter-spacing": "0.14em",
        opacity: 0.85,
      }, svg);
      cd.textContent = `${(airport.airspace || "CLASS C").toUpperCase()} · ${airport.airspaceRadiusNm || 5} NM`;
    }
  }

  // Glowing amber traffic pattern loop
  let patternLine = null;
  if (airport.patternLoop && airport.patternLoop.length >= 2) {
    const pPts = coursePlan(airport.patternLoop).map((p) => `${p.x},${p.z}`).join(" ");
    patternLine = el("polyline", {
      points: pPts,
      fill: "none",
      stroke: "rgba(255,152,41,0.58)",
      "stroke-width": 2.4,
      "stroke-linejoin": "round",
      opacity: 0.28,
    }, svg);
  }

  // Aprons / Ramps (rotated cleanly to match true runway alignment)
  for (const ap of airport.aprons || []) {
    const ag = el("g", {
      transform: `translate(${ap.x},${ap.z}) rotate(${ap.angleDeg || 0})`,
    }, svg);
    el("rect", {
      x: -ap.w / 2,
      y: -ap.h / 2,
      width: ap.w,
      height: ap.h,
      rx: 4,
      fill: ap.nonMovement ? "#161820" : "#262b38",
      stroke: "rgba(242,241,236,0.3)",
      "stroke-width": 1.2,
    }, ag);
    if (ap.label && !compact) {
      const t = el("text", {
        x: 0,
        y: ap.id==="runup" ? -17 : 3.5,
        "text-anchor": "middle",
        fill: "rgba(242,241,236,0.55)",
        "font-size": 9,
        "letter-spacing": "0.12em",
      }, ag);
      t.textContent = ap.label;
    }
  }

  const layout=pavement(airport);
  const points=path=>path.map(([x,y])=>x.toFixed(2)+","+y.toFixed(2)).join(" ");
  for(const corner of layout.corners)el("polygon",{points:points(corner),fill:"#262b38"},svg);
  // Taxiways
  for (const twy of airport.taxiways || []) {
    for (const [x1, z1, x2, z2] of twy.segments) {
      el("line", {
        x1, y1: z1, x2, y2: z2,
        stroke: "#262b38",
        "stroke-width": twy.width || 11,
        "stroke-linecap": "round",
      }, svg);
    }
  }

  // Taxiway letter badges (read dynamically from airport.twyLabels)
  const taxiLabels = [];
  const labels=el("g",{"pointer-events":"none"});
  for (const lb of airport.twyLabels || []) {
    const badge=el("g",{transform:`translate(${lb.x} ${lb.z})`},labels);
    taxiLabels.push({badge,lb});
    const width=18+8*(lb.t.length-1);
    el("rect", {
      x:-width/2, y:-9, width, height:18, rx:3,
      fill:"#0a0a0b", stroke:"#eab308", "stroke-width":1.4,
    },badge);
    const tx=el("text", {
      x:0,y:4,"text-anchor":"middle",fill:"#eab308","font-size":12,"font-weight":800,
    },badge);
    tx.dataset.dyn="1";
    tx.textContent=lb.t;
  }

  const runwayLabels=[];
  // Runways (works at ANY true magnetic angle!)
  // Paint the continuous (priority) runway last at each intersection.
  for (const rwy of [...airport.runways].sort((a,b)=>(b.axis||0)-(a.axis||0))) {
    const dx = rwy.x2 - rwy.x1;
    const dz = rwy.z2 - rwy.z1;
    const len = Math.hypot(dx, dz) || 1;
    const ux = dx / len;
    const uz = dz / len;

    el("line", {
      x1: rwy.x1, y1: rwy.z1, x2: rwy.x2, y2: rwy.z2,
      stroke: "#363c4b",
      "stroke-width": rwy.width || 22,
      "stroke-linecap": "butt",
    }, svg);
    el("line", {
      x1: rwy.x1, y1: rwy.z1, x2: rwy.x2, y2: rwy.z2,
      stroke: "rgba(242,241,236,0.74)",
      "stroke-width": 1.5,
      "stroke-dasharray": "9 8",
    }, svg);

    const [end1,end2]=rwy.ends.map(name=>{
      const end=el("text",{"text-anchor":"middle",fill:"#f2f1ec",
        "font-size":name.length>2?10.5:12.5,"font-weight":800},labels);
      end.textContent=name;
      return end;
    });
    // Offset the numbers past the thresholds so they don't cover the
    // parallel taxiway labels when displayed in the small cockpit map.
    for(const [i,end] of [end1,end2].entries()){
      const d=i?36:-36;
      end.setAttribute("x",(i?rwy.x2:rwy.x1)+d*ux);
      end.setAttribute("y",(i?rwy.z2:rwy.z1)+d*uz);
      runwayLabels.push({end,x:+end.getAttribute("x"),z:+end.getAttribute("y"),ux,uz});
      end.setAttribute("dominant-baseline","central");
      end.dataset.runway="1";
      end.setAttribute("paint-order","stroke");
      end.setAttribute("stroke","#101620");
      end.setAttribute("stroke-width",3);
    }
    if (preview) {
      // Labels stay at their approach thresholds. The arrow points along
      // the selected magnetic heading, with north fixed at the top.
      if(rwy.ends.includes(airport.activeRunway)) {
        const x=(rwy.x1+rwy.x2)/2,z=(rwy.z1+rwy.z2)/2;
        const direction=Math.atan2(-ux,uz)*180/Math.PI+(rwy.ends[0]===airport.activeRunway?180:0);
        el("path",{class:"rd-heading-arrow",transform:`translate(${x} ${z}) rotate(${direction})`,
          d:"M0 99 V-99 M-22 -71 L0 -99 22 -71",stroke:"#ffad42","stroke-width":9,
          "stroke-linecap":"round","stroke-linejoin":"round",fill:"none"},svg);
        svg.setAttribute("aria-label",`${airport.name}, north up. Runway ${airport.activeRunway}, ${Math.round((direction+360)%360)||360} degrees magnetic.`);
      }
      for(const [i,t] of [end1,end2].entries()) {
        const sign=i?1:-1;
        t.dataset.dyn="1";
        t.removeAttribute("dominant-baseline");
        t.setAttribute("x",(i?rwy.x2:rwy.x1)+sign*ux*49);
        t.setAttribute("y",(i?rwy.z2:rwy.z1)+sign*uz*49+13);
        t.setAttribute("font-size",isTowered?39:48);
        t.setAttribute("fill",i?"#ffda65":"#fff");
      }
    }
  }

  for(const {kind,path} of layout.paint){
    if(kind==="white"||kind==="edge")continue;
    el("polyline",{points:points(path),fill:"none",stroke:"#eab308","stroke-width":1.35,
      "stroke-linejoin":"round","stroke-linecap":"round",opacity:.88},svg);
  }
  // Hold-short bars (exact arbitrary rotation!)
  for (const hl of airport.holdLines || []) {
    const hw = (hl.width || 11) * 0.65;
    const c = Math.cos(hl.angle || 0);
    const s = Math.sin(hl.angle || 0);
    el("line", {
      x1: (hl.x - c * hw).toFixed(1),
      y1: (hl.z + s * hw).toFixed(1),
      x2: (hl.x + c * hw).toFixed(1),
      y2: (hl.z - s * hw).toFixed(1),
      stroke: "#ef4444",
      "stroke-width": 3.4,
    }, svg);
  }

  // Hot spots
  for (const hs of airport.hotSpots || []) {
    el("ellipse", {
      cx: hs.x, cy: hs.z, rx: hs.rx, ry: hs.ry,
      fill: "rgba(239,68,68,0.12)",
      stroke: "#ef4444",
      "stroke-width": 1.6,
      "stroke-dasharray": "4 4",
    }, svg);
    const t = el("text", {
      x: hs.x + hs.rx - 2, y: hs.z - hs.ry + 6,
      fill: "#f87171", "font-size": 11, "font-weight": 800,
    }, svg);
    t.textContent = hs.id;
  }

  // Tower / Segmented circle marker
  for (const b of airport.buildings || []) {
    if (b.type === "tower") {
      el("circle", { cx: b.x, cy: b.z, r: 7.5, fill: "#0a0a0b", stroke: "#ff9829", "stroke-width": 2.2 }, svg);
      const t = el("text", { x: b.x, y: b.z - 12, "text-anchor": "middle", fill: "#ffad42", "font-size": 10, "font-weight": 700, "letter-spacing": "0.14em" }, svg);
      t.textContent = "TWR";
    } else if (b.type === "segcircle") {
      el("circle", { cx: b.x, cy: b.z, r: 10, fill: "none", stroke: "rgba(242,241,236,0.55)", "stroke-width": 1.5, "stroke-dasharray": "3 3" }, svg);
    }
  }

  // Active amber route path (Guided mode)
  const routePath = el("polyline", {
    points: "",
    fill: "none",
    stroke: "#ffad42",
    "stroke-width": 3.6,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    opacity: 0.95,
  }, svg);

  svg.appendChild(labels);

  // Magenta GPS line (ownship -> airport center when airborne)
  const gpsLine = el("line", {
    x1: 0, y1: 0, x2: airportCenter.x, y2: airportCenter.z,
    stroke: "#e879f9",
    "stroke-width": 2.6,
    "stroke-dasharray": "10 6",
    opacity: 0,
  }, svg);

  // Active speaker pulsing ring
  const speakerRingG = el("g", { opacity: "0" }, svg);
  const speakerOuter = el("circle", { cx: 0, cy: 0, r: 22, fill: "none", stroke: "#ff9829", "stroke-width": 2.6, class: "rd-gps-pulse" }, speakerRingG);
  const speakerInner = el("circle", { cx: 0, cy: 0, r: 14, fill: "rgba(255,152,41,0.22)", stroke: "#ffad42", "stroke-width": 1.6 }, speakerRingG);

  const trafficG = el("g", {}, svg);
  const reportingPoints=Object.values(airport.nodes || {});

  // Ownship icon
  const ownG = el("g", { class: "rd-ownship" }, svg);
  el("circle", { cx: 0, cy: 0, r: 15, fill: "rgba(255,152,41,0.24)" }, ownG);
  el("path", {
    d: "M 0,-11.5 L 2.6,-2.5 L 11.5,1.2 L 11.5,3.5 L 2.6,2.2 L 1.8,8.2 L 5.4,10 L 5.4,11.8 L 0,10.4 L -5.4,11.8 L -5.4,10 L -1.8,8.2 L -2.6,2.2 L -11.5,3.5 L -11.5,1.2 L -2.6,-2.5 Z",
    fill: "#ff9829",
    stroke: "#f2f1ec",
    "stroke-width": 1.1,
  }, ownG);

  let currentTraffic = [];
  let guideNodes = [];
  let activeSpeakerInfo = null;
  let lastOwn = { x: 0, z: 0, hdg: 0, onGround: true };
  let curIconScale = 1;
  let dirty=true, lastWidth, lastHeight;

  function computeAirViewBox(ownX, ownZ) {
    let minX = isTowered ? -310 : -260;
    let maxX = isTowered ? 330 : 300;
    let minZ = isTowered ? -270 : -240;
    let maxZ = isTowered ? 220 : 185;

    const include = (px, pz) => {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (pz < minZ) minZ = pz;
      if (pz > maxZ) maxZ = pz;
    };
    if(large){
      include(VB_GROUND.x,VB_GROUND.y);
      include(VB_GROUND.x+VB_GROUND.w,VB_GROUND.y+VB_GROUND.h);
    }
    include(ownX, ownZ);
    for(const p of guideNodes)include(p.x,p.z);
    for (const t of currentTraffic) include(t.x, t.z);

    let w = maxX - minX;
    let h = maxZ - minZ;
    const padX = Math.max(95, w * 0.18);
    const padZ = Math.max(75, h * 0.18);
    minX -= padX; maxX += padX;
    minZ -= padZ; maxZ += padZ;
    w = maxX - minX;
    h = maxZ - minZ;

    // SVG fits the bounds to the actual viewport. Forcing a wide frame in
    // the expanded phone map used to leave the airport tiny in the middle.
    if(!compact)return {x:minX,y:minZ,w,h};
    const targetAspect = 1.72;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;
    if (w / h < targetAspect) w = h * targetAspect;
    else h = w / targetAspect;
    if (w < 680) {
      w = 680;
      h = w / targetAspect;
    }
    return { x: cx - w / 2, y: cz - h / 2, w, h };
  }

  // Fit the labels and their backgrounds together. Hide the surface details at enroute scale.
  let pxPerUnit = 0;
  function fitTexts(vb,r) {
    if (!r.width || !r.height) return;
    const ppu = Math.min(r.width / vb.w, r.height / vb.h);
    if (Math.abs(ppu - pxPerUnit) < 1e-4) return;
    pxPerUnit = ppu;
    // Thin out the taxiway badges at overview scale. Runway numbers and
    // the aircraft remain legible in the cockpit preview and on phones.
    const surface=ppu>=(large ? .375 : .4);
    for(const {badge,lb} of taxiLabels){
      const visible=surface && (!large || ppu>=.62 || "BFADSKMHNT".includes(lb.t));
      badge.style.display=visible?"":"none";
      if(visible)badge.setAttribute("transform",`translate(${lb.x} ${lb.z}) scale(${Math.max(1,(large ? .88 : .94)/ppu)})`);
    }
    svg.querySelectorAll("text").forEach((t) => {
      if (t.dataset.dyn) return;
      if (!t.dataset.fs) t.dataset.fs = String(parseFloat(t.getAttribute("font-size") || getComputedStyle(t).fontSize) || 11);
      if(t.dataset.runway){
        t.style.display=ppu>=(large ? .23 : .38)?"":"none";
        t.setAttribute("font-size",Math.max(+t.dataset.fs,(large && ppu<.38?10.5:12)/ppu));
      }else t.style.display = +t.dataset.fs * ppu < 11 ? "none" : "";
    });
  }

  function renderTrafficAndSpeaker() {
    trafficG.innerHTML = "";
    const ppu=pxPerUnit || 1;
    // A traffic arrow used to shrink to a few pixels and disappear into
    // the threshold number on short final. Keep both readable.
    const sc = Math.max(curIconScale,.82/ppu);
    if(!preview)for(const {end,x,z,ux,uz} of runwayLabels){
      const overlap=currentTraffic.some(t=>Math.hypot(t.x-x,t.z-z)*ppu<20);
      if(overlap)end.setAttribute("transform",`translate(${-uz*21/ppu},${ux*21/ppu})`);
      else end.removeAttribute("transform");
    }
    let matchedTraffic = null;

    for (const t of currentTraffic) {
      const isSpk = matchesSpeaker(t, activeSpeakerInfo);
      if (isSpk) matchedTraffic = t;

      const g = el("g", {
        class:"rd-traffic",
        transform: `translate(${(t.x || 0).toFixed(1)},${(t.z || 0).toFixed(1)}) scale(${sc.toFixed(2)}) rotate(${(t.hdg || 0).toFixed(1)})`,
      }, trafficG);

      const isJet = t.kind === "jet";
      const truck=t.kind==="fuelTruck";
      const color=isJet?"#7dd3fc":"#ffda65";
      el("circle",{r:11.5,fill:"#0b131f",stroke:color,"stroke-width":1.1},g);
      el("path", {
        d: truck ? "M-5 -8H5V-3H-5Z M-5 -1H5V8H-5Z" :
          isJet ? "M 0,-11 L 8,5 L 0,2 L -8,5 Z" : "M 0,-10 L 7,6 L 0,2.5 L -7,6 Z",
        fill: isSpk ? "#fde047" : color,
        stroke: "#0a0a0b",
        "stroke-width": 1.1,
      }, g);

      // The aircraft that is talking gets its full callsign; others a short tag in the mini map.
      const where=!compact && trafficLocation(reportingPoints.find(n=>n.x===t.x && n.z===t.z));
      const tag = compact && !isSpk && !truck ? shortTrafficTag(t.label) :
        [t.label,where].filter(Boolean).join(" · ");
      if (tag) {
        // Never smaller than 11.5 screen px, whatever the map zoom.
        const fontSize = Math.max((compact ? 11 : 10.5) * sc, 11.5 / ppu);
        const vb=svg.viewBox.baseVal;
        if(view!=="auto" && (t.x<vb.x || t.x>vb.x+vb.width))continue;
        const half=fontSize*tag.length*.34;
        const x=Math.max(vb.x+half,Math.min(t.x,vb.x+vb.width-half));
        const above=t.z-16*sc;
        const lb = el("text", {
          x: x.toFixed(1),
          y: (above-fontSize<vb.y?t.z+16*sc+fontSize:above).toFixed(1),
          "text-anchor": "middle",
          fill: isSpk ? "#fef08a" : isJet ? "#bae6fd" : "#fbbf24",
          "font-size": fontSize.toFixed(1),
          "font-weight": 700,
          "paint-order": "stroke",
          stroke: "#0a0a0b",
          "stroke-width": (2.6 * sc).toFixed(1),
        }, trafficG);
        lb.textContent = tag;
        lb.dataset.dyn = "1";
      }
    }

    if (matchedTraffic) {
      speakerRingG.setAttribute("opacity", "1");
      speakerRingG.setAttribute("transform", `translate(${(matchedTraffic.x || 0).toFixed(1)},${(matchedTraffic.z || 0).toFixed(1)}) scale(${sc.toFixed(2)})`);
      speakerOuter.setAttribute("stroke", "#f59e0b");
      speakerInner.setAttribute("stroke", "#fde047");
      speakerInner.setAttribute("fill", "rgba(245,158,11,0.25)");
    } else if (
      activeSpeakerInfo &&
      towerBldg &&
      ["tower", "ground", "approach"].includes((activeSpeakerInfo.role || "").toLowerCase())
    ) {
      speakerRingG.setAttribute("opacity", "1");
      speakerRingG.setAttribute("transform", `translate(${towerBldg.x.toFixed(1)},${towerBldg.z.toFixed(1)}) scale(${sc.toFixed(2)})`);
      speakerOuter.setAttribute("stroke", "#ff9829");
      speakerInner.setAttribute("stroke", "#93c5fd");
      speakerInner.setAttribute("fill", "rgba(255,152,41,0.28)");
    } else {
      speakerRingG.setAttribute("opacity", "0");
    }
  }

  // A GPS tick used to rebuild every traffic label twice, even at rest.
  // Batch ownship and traffic, and keep the SVG intact until something moves.
  function updateOwnship(x, z, hdg, onGround = true, traffic) {
    if (traffic) setTraffic(traffic, true);
    const rect=svg.getBoundingClientRect();
    if (!dirty && x===lastOwn.x && z===lastOwn.z && hdg===lastOwn.hdg &&
        onGround===lastOwn.onGround && lastWidth===rect.width && lastHeight===rect.height) return;
    dirty=false;
    lastWidth=rect.width;
    lastHeight=rect.height;
    lastOwn = { x, z, hdg, onGround };
    // An arrival still matters after the transmission ends, particularly
    // when waiting behind a hold line. Respect manually selected map views.
    const outside = currentTraffic.some(t=>(t.role!=="ambient" || matchesSpeaker(t,activeSpeakerInfo)) &&
      (t.x<VB_GROUND.x || t.x>VB_GROUND.x+VB_GROUND.w || t.z<VB_GROUND.y || t.z>VB_GROUND.y+VB_GROUND.h));
    let vb = onGround && !outside ? VB_GROUND : computeAirViewBox(x, z);
    if(view==="airport")vb=VB_GROUND;
    if(banks[view])vb=banks[view];
    if(view==="follow")vb={x:x-161,y:z-161,w:322,h:322};
    // In a guided readback the student needs both ends of the current
    // clearance. Keep even the last hold line inside the usable map.
    if(view==="route" && guideNodes.length>1){
      const xs=[x,...guideNodes.map(p=>p.x)],zs=[z,...guideNodes.map(p=>p.z)];
      const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
      const ratio=rect.width/Math.max(rect.height,1)||1;
      const h=Math.max(200,(right-left+158)/ratio,bottom-top+158),w=h*ratio;
      vb={x:(left+right-w)/2,y:(top+bottom-h)/2,w,h};
    }
    svg.setAttribute("viewBox", `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
    fitTexts(vb,rect);

    curIconScale = onGround || view!=="auto" ? (large?Math.max(1,Math.min(3,.81/pxPerUnit)):1)
      : Math.max(1.05, Math.min(2.6, vb.w / 620));
    ownG.setAttribute(
      "transform",
      `translate(${x.toFixed(1)},${z.toFixed(1)}) scale(${curIconScale.toFixed(2)}) rotate(${hdg.toFixed(1)})`
    );

    if (patternLine) {
      patternLine.setAttribute("opacity", onGround ? "0.18" : "0.78");
      patternLine.setAttribute("stroke-width", (onGround ? 1.8 : 2.6 * Math.min(1.8, curIconScale)).toFixed(1));
    }
    routePath.setAttribute("stroke-width", (view==="route" ? 4.2/pxPerUnit :
      onGround ? 3.4 : 4.2 * Math.min(1.8, curIconScale)).toFixed(1));

    if (!onGround) {
      gpsLine.setAttribute("x1", x.toFixed(1));
      gpsLine.setAttribute("y1", z.toFixed(1));
      gpsLine.setAttribute("x2", airportCenter.x);
      gpsLine.setAttribute("y2", airportCenter.z);
      gpsLine.setAttribute("stroke-width", (2.4 * Math.min(1.9, curIconScale)).toFixed(1));
      gpsLine.setAttribute("stroke-dasharray", `${(10 * curIconScale).toFixed(0)} ${(6 * curIconScale).toFixed(0)}`);
      gpsLine.setAttribute("opacity", "0.88");
    } else {
      gpsLine.setAttribute("opacity", "0");
    }

    renderTrafficAndSpeaker();
  }

  function setRouteHint(nodeIds = []) {
    const nodes=(nodeIds||[]).map(id=>airport.nodes[id]).filter(Boolean);
    dirty=true;
    guideNodes=nodes;
    const pts=(nodes.length ? buildShapedWaypoints(nodes[0],nodes.slice(1)) : [])
      .map((n) => `${n.x},${n.z}`)
      .join(" ");
    routePath.setAttribute("points", pts);
  }

  function setTraffic(list = [], defer = false) {
    // Map-only movement mutates poses in place, so retain values, not references.
    const traffic = (Array.isArray(list) ? list : []).map((t) => {
      if (t.nodeId && airport.nodes[t.nodeId]) {
        const n = airport.nodes[t.nodeId];
        return { ...t, x: n.x, z: n.z, hdg: n.hdg };
      }
      return {id:t.id, role:t.role, label:t.label, kind:t.kind, x:t.x, z:t.z, hdg:t.hdg};
    });
    if (traffic.length===currentTraffic.length && traffic.every((t,i)=>{
      const u=currentTraffic[i];
      return t.id===u.id && t.role===u.role && t.label===u.label && t.kind===u.kind &&
        t.x===u.x && t.z===u.z && t.hdg===u.hdg;
    })) return;
    currentTraffic=traffic;
    dirty=true;
    if (!defer) renderTrafficAndSpeaker();
  }

  function setActiveSpeaker(info = null) {
    dirty=true;
    activeSpeakerInfo = info || null;
    renderTrafficAndSpeaker();
  }

  // The pattern is drawn larger than true scale so the legs stay readable, while far nodes sit at
  // 90 units per NM. Interpolate between the airport's own labelled nodes so the live GPS readout
  // always agrees with the distances the prompts state.
  const distTable = (() => {
    const pts = Object.entries(airport.nodes || {})
      .filter(([key,n]) => n && n.ground === false && n.distNm != null && !/^(final_|short_fin)/.test(key))
      .map(([,n])=>n)
      .map((n) => [Math.hypot(n.x - airportCenter.x, n.z - airportCenter.z), n.distNm])
      .sort((p, q) => p[0] - q[0]);
    const out = [[0, 0]];
    for (const [u, nm] of pts) {
      const last = out[out.length - 1];
      if (u > last[0] + 1 && nm >= last[1]) out.push([u, nm]);
    }
    return out;
  })();
  function unitsToNm(u) {
    for (let i = 1; i < distTable.length; i++) {
      const [u1, n1] = distTable[i];
      if (u <= u1) { const [u0, n0] = distTable[i - 1]; return n0 + ((u - u0) / (u1 - u0)) * (n1 - n0); }
    }
    const [uL, nL] = distTable[distTable.length - 1];
    return distTable.length > 1 ? nL + (u - uL) / 90 : u / 90;
  }

  function getGpsInfo(x, z, onGround, exactDistNm = null) {
    const dx = airportCenter.x - x;
    const dz = airportCenter.z - z;
    const distUnits = Math.hypot(dx, dz);
    const distNm = onGround
      ? 0
      : exactDistNm != null
        ? +Number(exactDistNm).toFixed(1)
        : Math.max(0.1, +unitsToNm(distUnits).toFixed(1));
    const brg = Math.round(((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360) || 360;
    return { distNm, brg };
  }

  function setView(value){
    dirty=true;
    view=value;
    const {x,z,hdg,onGround}=lastOwn;
    updateOwnship(x,z,hdg,onGround);
  }
  return { setView, updateOwnship, setRouteHint, setTraffic, setActiveSpeaker, getGpsInfo, unitsToNm };
}
