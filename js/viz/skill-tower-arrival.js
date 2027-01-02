// A routine arrival at a towered airport, stepped through on a pattern map.
// Facts: AIM 4-2-3, 4-3-2, 4-3-3, 4-3-5, 4-3-21, 4-3-23, 4-4-7, 4-4-13;
// JO 7110.65 3-8-1, 3-10-1, 3-10-5, 3-10-9; Pilot/Controller Glossary.
import { ink, dim, muted, fine, gold, blue, green, line, path, box, dot, label, arrow, plane, choice, range, trial } from "./plot.js?v=026efb1c50";
import { edge, shadow, controlTower } from "./drafting.js?v=026efb1c50";

const ME = "Skyhawk Four Two Six";
const RY = 104, DY = 196, W = 30, R0 = 74, R1 = 184, NORMAL = 276;
const dash = (d, c = muted, w = 1.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="5 5" stroke-linecap="round"/>`;
const route = (x, from = 120, r = 14) => `M${from} ${DY}H${x - r}Q${x} ${DY} ${x} ${DY - r}V${RY + r}Q${x} ${RY} ${x - r} ${RY}H${R1}`;
const loop = `M${R0} ${RY}H${W + 14}Q${W} ${RY} ${W} ${RY + 14}V${DY - 14}Q${W} ${DY} ${W + 14} ${DY}H${NORMAL - 14}Q${NORMAL} ${DY} ${NORMAL} ${DY - 14}V${RY + 14}Q${NORMAL} ${RY} ${NORMAL - 14} ${RY}H${R1}`;

function field(rwy = "27", mirror = false) {
  const X = x => mirror ? 360 - x : x;
  const pave = "#2a3a4c";
  let a = path(`M${X(96)} ${RY}V40H${X(150)}`, pave, 10) + box(X(180) - 32, 22, 64, 36, pave, "none", 3) +
    line(X(96) - 7, 84, X(96) + 7, 84, gold, 1.5) +
    controlTower(X(240), 70, .38) +
    box(Math.min(X(R0), X(R1)), RY - 9, R1 - R0, 18, "#3a4b5e", edge, 2) +
    line(X(R0) + (mirror ? -8 : 8), RY, X(R1) + (mirror ? 30 : -30), RY, dim, 1.5, "7 6");
  a += label(X(R1) + (mirror ? 15 : -15), RY + 5, rwy, ink, "middle", 13);
  a += label(X(180), 45, "RAMP", dim, "middle", 13);
  a += label(X(126), 72, "B", gold, "middle", 13);
  return a;
}
const north = (x = 16) => arrow(x, 40, x, 20, dim, 1.5, 6) + label(x, 58, "N", dim, "middle", 13);
const me = (x, y, h) => dot(x, y, 17, gold + "22") + plane(x, y, h, .95, gold);
const other = (x, y, h) => plane(x, y, h, .85, blue);
const strip = (t, c = ink) => box(6, 238, 348, 30, shadow, edge, 5) + label(180, 258, t, c, "middle", 14);

// Each sequencing plan: where base is flown, where you and the traffic are at each step.
const plans = [
  { base: 276, seq: [140, DY, 90], traffic: [[240, DY, 90], [130, RY, 270]], fin: [234, RY, 270],
    call: "Number two, follow the Cherokee ahead on downwind.", reply: `Traffic in sight, number two, ${ME}.`,
    why: "Find the Cherokee first, then keep it in sight and hold your spacing. If you can’t see it, say “negative contact.”",
    tag: "NUMBER 2 · FOLLOW", name: "following traffic" },
  { base: 340, seq: [262, DY, 90], traffic: [[290, RY, 270], [130, RY, 270]], fin: [270, RY, 270],
    call: "Extend downwind for traffic on a three-mile final.", reply: `Extending downwind, ${ME}.`,
    why: "Keep flying past your usual turn point. The extra distance opens a gap behind the airplane on final. If the controller says “I’ll call your base,” wait for that call. Ask if you’re unsure when to turn.",
    tag: "EXTEND DOWNWIND", name: "extended downwind" },
  { base: 248, seq: [170, DY, 90], traffic: [[340, RY, 270], [320, RY, 270]], fin: [216, RY, 270],
    call: "Make short approach, traffic on a six-mile final.", reply: `Short approach, ${ME}.`,
    why: "Turn base early for a short final, ahead of the traffic farther out. If that would leave you high and fast, say “unable.”",
    tag: "SHORT APPROACH", name: "short approach" },
];
const steps = ["Call", "Enter", "Sequence", "Clearance", "Exit", "Taxi"];

function scene({ at, plan, clr }) {
  const step = at - 1;
  const P = plans[plan], opt = clr === 1;
  let art = field() + north(), pos, tr = null, tag, tc = ink, title, why, where;
  const entry = `M296 221L246 ${DY}`;
  if (step === 0) {
    pos = [330, 218, 300];
    art += dash(loop) + dash(`M314 210L286 ${DY}`, gold, 2);
    tag = "15 MILES SOUTHEAST";
    title = `You: “Squawk Tower, ${ME}, one five miles southeast, three thousand five hundred, with information Delta, ${opt ? "request closed traffic" : "inbound full stop"}.”`;
    why = "Call about 15 miles out with who you are, where you are, your altitude, the ATIS letter and what you want. Contact is established when the controller answers with your call sign.";
    where = "You are 15 miles southeast of the airport, inbound.";
  } else if (step === 1) {
    pos = [282, 214, 297];
    art += dash(loop) + dash(entry, gold, 2);
    tag = "ENTER LEFT DOWNWIND 27";
    title = `Tower: “${ME}, enter left downwind Runway Two Seven, report midfield.”`;
    why = `You: “Enter left downwind Runway Two Seven, report midfield, ${ME}.” This lets you join the pattern at about 1,000 ft above the ground. You still need a clearance to land.`;
    where = "You are joining left downwind south of Runway 27.";
  } else if (step === 2) {
    pos = P.seq; tr = P.traffic[0];
    art += dash(loop) + path(route(P.base, pos[0]), gold, 2.5) + arrow(P.base, 150, P.base, 136, gold, 2.5);
    tag = P.tag; tc = gold;
    title = `Tower: “${P.call}”`;
    why = `You: “${P.reply}” ${P.why}`;
    where = `You are on downwind with a ${P.name} path drawn ahead of you and other traffic nearby.`;
  } else if (step === 3) {
    pos = P.fin; tr = P.traffic[1];
    art += dash(loop) + path(route(P.base), gold + "88", 2) + line(pos[0], RY, R1, RY, green, 3);
    tag = opt ? "RWY 27 · CLEARED FOR THE OPTION" : "RWY 27 · CLEARED TO LAND"; tc = green;
    title = opt ? `Tower: “${ME}, Runway Two Seven, cleared for the option.”` : `Tower: “${ME}, Runway Two Seven, cleared to land.”`;
    why = opt ? `You: “Runway Two Seven, cleared for the option, ${ME}.” You may choose a touch-and-go, stop-and-go, low approach, missed approach or full stop.`
      : `You: “Runway Two Seven, cleared to land, ${ME}.” Read back the runway, the clearance and your call sign. Keep looking for traffic.`;
    where = "You are on final for Runway 27 with a clearance.";
  } else if (step === 4) {
    if (opt) {
      pos = [52, RY, 270];
      art += dash(loop) + path(`M150 ${RY}H${W + 14}Q${W} ${RY} ${W} ${RY + 14}V${DY - 14}Q${W} ${DY} ${W + 14} ${DY}H120`, green, 2.5) + arrow(110, DY, 130, DY, green, 2.5);
      tag = "TOUCH-AND-GO · LEFT TRAFFIC"; tc = green;
      title = "Tower: “Left closed traffic approved.”";
      why = `You: “Left closed traffic, ${ME}.” After a touch-and-go you stay in the pattern. If you choose a stop-and-go or full stop and will be delayed on the runway, tell Tower promptly.`;
      where = "After a touch-and-go you climb out and rejoin left traffic.";
    } else {
      pos = [96, 64, 0];
      art += dash(loop, fine) + path(`M160 ${RY}H96V82`, green, 2.5);
      tag = "RIGHT ON BRAVO · CONTACT GROUND"; tc = green;
      title = "Tower: “Turn right on Bravo, contact Ground point niner.”";
      why = `You: “Right on Bravo, Ground point niner, ${ME}.” That means 121.9. Taxi until the whole airplane is past the hold line, then stop unless you have further instructions.`;
      where = "You have turned right off the runway onto Taxiway Bravo.";
    }
  } else {
    pos = [96, 64, 0];
    art += dash(loop, fine) + path(`M96 50V40H120`, green, 2.5) + arrow(120, 40, 142, 40, green, 2.5);
    tag = "TAXI TO RAMP VIA BRAVO"; tc = green;
    title = `You: “Squawk Ground, ${ME}, clear of Runway Two Seven on Bravo, taxi to the ramp.”`;
    why = "Ground: “Taxi to the ramp via Bravo.” Repeat the route with your call sign. Any runway on the way needs its own crossing clearance, and you must read back every hold-short instruction.";
    where = "You are clear of the runway on Taxiway Bravo, ready to taxi to the ramp.";
  }
  if (step !== 2 && step !== 3) art += dash(route(P.base, 246), gold + "99", 2);
  if (step < 4) art += label(140, 154, "LEFT TRAFFIC", dim, "middle", 13);
  if (step === 2) art += label(tr[0] > 300 ? 318 : tr[0], tr[1] === RY ? RY - 20 : DY + 30, "TRAFFIC", blue, "middle", 13);
  if (tr) art += other(...tr);
  art += me(...pos) + strip(tag, tc);
  return { art, desc: `Map of Runway 27, north up. ${where}`, title, why };
}

// Practice cases use Runway 9 with right traffic: landing east, pattern south.
const M = x => 360 - x;
const mloop = `<g transform="translate(360 0) scale(-1 1)">${dash(loop)}</g>`;
function exam(pos, tr, tag) {
  return field("9", true) + north(344) + mloop + (tr ? other(...tr) : "") + me(...pos) + strip(tag);
}
// A closer ground map for the one case where a second runway crosses the way to the ramp.
function crossing(tag) {
  const pave = "#2a3a4c", ty = 112, cx = 170;
  const hold = (x, y, across) => [0, 4].map(o => across ? line(x - 11, y + o, x + 11, y + o, gold, 1.5) : line(x + o, y - 11, x + o, y + 11, gold, 1.5)).join("");
  return path(`M276 200V${ty}H96`, pave, 18) + box(24, 78, 80, 68, pave, "none", 4) + label(62, ty + 5, "RAMP", dim, "middle", 13) +
    box(cx - 13, 10, 26, 218, "#3a4b5e", edge, 2) + line(cx, 40, cx, 218, dim, 1.5, "7 6") + label(cx, 30, "18", ink, "middle", 13) +
    box(200, 190, 150, 24, "#3a4b5e", edge, 2) + line(236, 202, 340, 202, dim, 1.5, "7 6") + label(216, 207, "9", ink, "middle", 13) +
    hold(276, 174, true) + hold(198, ty, false) +
    label(304, 150, "B", gold, "middle", 13) + label(244, ty - 18, "B", gold, "middle", 13) +
    north(344) + me(276, 146, 0) + strip(tag);
}
const C = "Cessna Seven One Bravo";
const cases = [
  () => trial(exam([130, RY, 90], null, "TOWER CALLS CESSNA 71B"), "You are on final for Runway 9.",
    `You’re ${C}. Tower says “Runway Niner, cleared to land.” Which reply is complete?`,
    `“Runway Niner, cleared to land, ${C}.”`, "A landing clearance readback includes the runway and your call sign.",
    ["“Cleared to land, roger.”", "That leaves out both the runway and your call sign."],
    [`“Roger, ${C}.”`, "That acknowledges the call but skips the runway assignment."]),
  () => trial(exam([200, DY, 270], [40, RY, 90], "CESSNA 71B ON DOWNWIND"), "You are on right downwind for Runway 9. Another airplane is on final.",
    "Tower: “Number two, follow the Piper on a three-mile final.” You can’t find the Piper. What do you say?",
    `“Negative contact, ${C}.”`, "“Negative contact” tells the controller you don’t see the traffic, and you can ask for help.",
    [`“Traffic in sight, ${C}.”`, "Claiming traffic you can’t see leaves you responsible for spacing you can’t judge."],
    [`“Unable, going around, ${C}.”`, "Report that you don’t see it first, so the controller can help."]),
  () => trial(exam([170, DY, 270], [30, RY, 90], "CESSNA 71B ON DOWNWIND"), "You are on right downwind for Runway 9 with traffic far out on final.",
    "Tower: “Make short approach.” You’re high and fast and can’t set up a stable approach that way. What do you reply?",
    `“Unable short approach, ${C}.”`, "You may refuse an instruction you can’t safely fly. Say so early so the controller can resequence you.",
    [`“Wilco, ${C}.”`, "Accepting commits you to an approach you already doubt."],
    [`“Making a three-sixty, ${C}.”`, "An unrequested 360 can disrupt the whole sequence."]),
  () => trial(exam([230, DY, 270], null, "CESSNA 71B ENTERING DOWNWIND"), "You are entering right downwind for Runway 9.",
    "You want to practice a stop-and-go but may decide on a touch-and-go instead. What do you ask for as you enter downwind?",
    "The option", "“Cleared for the option” covers touch-and-go, stop-and-go, low approach, missed approach and full stop.",
    ["A touch-and-go", "A touch-and-go clearance doesn’t cover stopping on the runway."],
    ["Closed traffic", "Closed traffic keeps you in the pattern. It doesn’t choose the type of landing."]),
  () => trial(exam([130, RY, 90], [236, RY, 90], "CESSNA 71B ON FINAL"), "You are on final for Runway 9. Another airplane is on the runway.",
    "Tower: “Go around.” No other instructions follow. What path do you fly?",
    "Over the runway, climbing to pattern altitude, then crosswind", "Unless told otherwise, a VFR go-around overflies the runway while climbing to pattern altitude and rejoins on crosswind.",
    ["An immediate turn toward downwind", "Turning early cuts across the pattern."],
    ["Straight out until you leave the airspace", "The default is to rejoin the pattern."]),
  () => trial(crossing("CESSNA 71B CLEAR ON BRAVO"), "You are clear of Runway 9 on Taxiway Bravo. Runway 18 crosses Bravo between you and the ramp.",
    "Ground: “Taxi to the ramp via Bravo, hold short of Runway One Eight.” Which reply does Ground need?",
    `“Via Bravo, hold short of Runway One Eight, ${C}.”`, "Controllers must get a readback of every runway hold-short instruction.",
    [`“Taxi to the ramp, ${C}.”`, "That drops the hold-short instruction."],
    ["“Roger, wilco.”", "That has neither the hold-short instruction nor your call sign."]),
  () => trial(exam([60, 214, 60], null, "CESSNA 71B INBOUND"), "You are inbound from the southwest.",
    "Tower answers your call: “Aircraft calling, standby.” You’re nearing the Class D boundary. What now?",
    "Stay outside until Tower uses your call sign", "Without your call sign in the reply, two-way communication isn’t established.",
    ["Enter, since Tower heard you", "Hearing a reply isn’t enough. It has to include your call sign."],
    ["Enter and hold over the field", "Holding inside is still entering."]),
  () => trial(exam([140, DY, 270], [84, 150, 0], "CESSNA 71B · NUMBER 2"), "You are on right downwind following traffic that is turning base.",
    "You’re closing on the traffic you’re following and small corrections aren’t enough. What should you do?",
    "Tell Tower you need more spacing", "Advise the controller before any major maneuver. A 360 without warning can conflict with traffic behind you.",
    ["Make a 360 and rejoin behind it", "The controller can’t anticipate an unannounced 360."],
    ["Pass it on the inside", "When following traffic, don’t pass it while it’s still a factor."]),
];

export default {
  name: "Tower arrival, step by step",
  source: "AIM 4-2-3, 4-3-2, 4-4-7 · Example calls. Not to scale.",
  height: 272,
  controls: [
    range("at", "Step", 1, 6, 1, 3, v => `${v} of 6 · ${steps[v - 1]}`),
    choice("plan", "Sequencing", ["Follow", "Extend", "Short"]),
    choice("clr", "Clearance", ["Land", "Option"]),
  ],
  scene,
  check: n => cases[n % cases.length](),
};
