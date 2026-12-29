import {LEAD_RADIUS} from "../js/pavement.js?v=a9a436c6c2";
import {runwayPlan,courseRunways} from "./runways.js?v=a9a436c6c2";
// Fictional training airports. Distances in the scene are compressed, so the
// pavement artist uses the published dimensions of the simulated strips below.
// Local X follows the reciprocal runway heading. Local Z points to its right.
// World coordinate convention:
//   +X = East (090°), -X = West (270°), +Z = South (180°), -Z = North (000°).
//   Scale: ~90 units ≈ 1 NM airborne; runways/taxiways scaled clearly for crisp 3D sign & marking legibility.
//   Each airport is defined cleanly in its local runway frame (u = along runway, v = perpendicular right/south)
//   and rotated by its true magnetic runway alignment (+10° for KSQR 100°/280°, +30° for KSQF 120°/300°).

const D2R = Math.PI / 180;

function makeRotator(rotDeg) {
  const rad = rotDeg * D2R;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return {
    rotDeg,
    pt(u, v) {
      return {
        x: +(u * c - v * s).toFixed(2),
        z: +(u * s + v * c).toFixed(2),
      };
    },
    hdg(h) {
      return Math.round(((h + rotDeg) % 360 + 360) % 360) || 360;
    },
    // Three.js Y-rotation increases CCW; clockwise airport rotation subtracts rad.
    ang(localRad = 0) {
      return +(localRad - rad).toFixed(4);
    },
    seg(u1, v1, u2, v2) {
      const p1 = this.pt(u1, v1);
      const p2 = this.pt(u2, v2);
      return [p1.x, p1.z, p2.x, p2.z];
    },
  };
}

function buildKSQR(delta=0,regional=false) {
  // The parallel runway exercises share a common north-side FBO.
  const R = makeRotator(10+delta);
  const N = (u, v, y, hdg, extra = {}) => {
    const p = R.pt(u, v);
    return { x: p.x, y, z: p.z, hdg: R.hdg(hdg), ...extra };
  };

  return {
    id: "KSQR",
    patternSide: "right",
    name: "Squawk Regional",
    shortName: "Squawk Regional",
    city: "Fictional airport",
    type: "towered",
    airspace: "Class C",
    airspaceRadiusNm: 5,
    rotDeg: R.rotDeg,
    elevation: 0,
    tpa: 1000,
    description: "Fictional towered airport inside Class C airspace. Parallel Runways 10L/28R and 10R/28L, Taxiways A and B, an FBO ramp on the north side, and Squawk Approach for arrivals.",
    freqs: {
      atis:     { freq: "127.4", label: "Squawk ATIS", short: "ATIS" },
      ground:   { freq: "121.7", label: "Squawk Ground", short: "GND" },
      tower:    { freq: "118.1", label: "Squawk Tower", short: "TWR" },
      departure:{ freq: "125.2", label: "Squawk Departure", short: "DEP" },
      approach: { freq: "124.6", label: "Squawk Approach", short: "APP" },
    },
    defaultWind: { dir: 280, speed: 9 },
    activeRunway: "28R",
    center: R.pt(0, 18),
    runways: [
      {
        id: "10L-28R",
        ends: ["10L", "28R"],
        ...(() => { const a = R.pt(-240, -42), b = R.pt(240, -42); return { x1: a.x, z1: a.z, x2: b.x, z2: b.z }; })(),
        width: 26, footWidth: 150, footLength: 6800, approach: "precision",
      },
      {
        id: "10R-28L",
        ends: ["10R", "28L"],
        // Stagger the thresholds for parallel identification.
        ...(() => { const a = R.pt(-205, 78), b = R.pt(265, 78); return { x1: a.x, z1: a.z, x2: b.x, z2: b.z }; })(),
        width: 26, footWidth: 150, footLength: 5800, approach: "nonprecision",
      },
    ],
    taxiways: [
      // Parallel Taxiway B along North GA / the FBO & Airline Terminal
      { id: "B", segments: [R.seg(-225, -96, 225, -96)], width: 12 },
      // Central Parallel Taxiway A between 10L/28R and 10R/28L
      { id: "A", segments: [R.seg(-225, 18, 250, 18)], width: 12 },
      // Connector W (west end — Hot Spot HS 1 area!)
      { id: "W", segments: [R.seg(-225, -96, -225, 18)], width: 12 },
      // Connector F (west-mid — FBO exit & parallel crossing)
      { id: "F", segments: [R.seg(-115, -96, -115, 78)], width: 12 },
      // Connector C (midfield)
      { id: "C", segments: [R.seg(5, -96, 5, 78)], width: 12 },
      // Connector D (east-mid)
      { id: "D", segments: [R.seg(120, -96, 120, 78)], width: 12 },
      // Connector M (east end — Runway 28R & 28L thresholds)
      { id: "M", segments: [R.seg(225, -96, 225, 18), R.seg(250, 18, 250, 78)], width: 12 },
      // FBO Ramp lead-in from the FBO
      { id: "RAMP_IN", label: "", segments: [R.seg(-145, -142, -145, -96)], width: 12 },
    ],
    twyLabels: [
      { ...R.pt(-170, -108), t: "B" },
      { ...R.pt(68, -108), t: "B" },
      { ...R.pt(-58, 30), t: "A" },
      { ...R.pt(178, 30), t: "A" },
      { ...R.pt(-129, -68), t: "F" },
      { ...R.pt(-9, -68), t: "C" },
      { ...R.pt(211, -68), t: "M" },
      { ...R.pt(-239, -68), t: "W" },
    ],
    aprons: [
      { id: "fbo", label: "FBO RAMP", ...R.pt(-152, -154), w: 94, h: 42, angleDeg: R.rotDeg, nonMovement: true },
      { id: "terminal", label: "TERMINAL", ...R.pt(55, -154), w: 124, h: 42, angleDeg: R.rotDeg, nonMovement: true },
      { id: "runup", label: "RUN-UP", ...R.pt(182, -108), w: 72, h: 26, angleDeg: R.rotDeg, nonMovement: false },
    ],
    hotSpots: [
      {
        id: "HS 1",
        ...R.pt(-115, -42),
        rx: 32,
        ry: 24,
        note: "Taxiway F crosses active Runway 10L/28R — never cross without explicit ATC clearance.",
      },
    ],
    nonMovementLines: [
      { ...(() => { const a = R.pt(-156, -132), b = R.pt(-134, -132); return { x1: a.x, z1: a.z, x2: b.x, z2: b.z }; })(), angle: R.ang(0) },
    ],
    signs: [
      { ...R.pt(-136, -106), type: "dir", text: "← B", angle: R.ang(Math.PI) },
      { ...R.pt(-103, 7), type: "dir", text: "← A", angle: R.ang(Math.PI) },
    ],
    buildings: [
      { type: "tower", ...R.pt(-38, -134), label: "TOWER" },
      { type: "hangar", ...R.pt(-176, -182), w: 46, d: 24, h: 12, angle: R.ang(0), label: "FBO" },
      { type: "hangar", ...R.pt(-122, -182), w: 36, d: 20, h: 10, angle: R.ang(0) },
      { type: "terminal", ...R.pt(55, -186), w: 118, d: 26, h: 10, angle: R.ang(0), label: "TERMINAL" },
      { type: "windsock", ...R.pt(-56, 128) },
    ],
    towerPos: { ...R.pt(-38, -134), y: 29 },
    // 3D glowing blue Right Traffic Pattern corridor for Runway 28R (north of Runway 28R)
    patternLoop: [
      { ...R.pt(225, -42),  y: 8 },
      { ...R.pt(-270, -42), y: 42 },
      { ...R.pt(-245, -210), y: 64 },
      { ...R.pt(0, -210),   y: 64 },
      { ...R.pt(290, -210), y: 64 },
      { ...R.pt(386, -95), y: 42 },
      { ...R.pt(315, -42),  y: 22 },
      { ...R.pt(225, -42),  y: 8 },
    ],
    nodes: {
      // Ground nodes (North FBO -> Taxiway B -> 28R or cross 28R at F -> Alpha -> 28L)
      ramp:       N(-145, -148, 0, 180, { area: "the FBO Ramp", ground: true }),
      ramp_edge:  N(-145, -122, 0, 180, { area: "FBO Movement Boundary", ground: true }),
      twy_b_w:    N(-145, -96,  0, 90,  { area: "Taxiway B (West)", ground: true }),
      twy_b_join: N(-129, -96,  0, 90,  { area: "Taxiway B before Foxtrot", ground: true }),
      twy_b_f:    N(-115, -96,  0, 90,  { area: "Taxiway B at Foxtrot", ground: true }),
      hs_28r_f:   N(-115, -72,  0, 180, { area: "Hold Short Runway 28R at Foxtrot", ground: true, holdShort: "28R" }),
      cross_28r:  N(-115, -42,  0, 180, { area: "Crossing Runway 10L/28R on Foxtrot", ground: true, onRunway: "28R" }),
      twy_a_f:    N(-115, 18,   0, 90,  { area: "Taxiway A at Foxtrot", ground: true }),
      twy_a_c:    N(5,    18,   0, 90,  { area: "Taxiway A at Charlie", ground: true }),
      twy_a_d:    N(120,  18,   0, 90,  { area: "Taxiway A at Delta", ground: true }),
      twy_a_m:    N(250,  18,   0, 180, { area: "Taxiway A at Mike (Approach 28L)", ground: true }),
      hs_28l:     N(250,  46,   0, 180, { area: "Hold Short Runway 28L at Mike", ground: true, holdShort: "28L" }),
      rwy_28l_lu: N(250-LEAD_RADIUS,  78,   0, 270, { lineUp:true, area: "Runway 28L — Lined Up", ground: true, onRunway: "28L" }),
      rwy_28l_md: N(20,   78,   0, 270, { area: "Runway 28L Takeoff Roll", ground: true, onRunway: "28L" }),
      twy_b_c:    N(5,    -96,  0, 90,  { area: "Taxiway B at Charlie", ground: true }),
      twy_b_d:    N(120,  -96,  0, 90,  { area: "Taxiway B at Delta", ground: true }),
      b_before_d: N(94,-96,0,90,{area:"On Bravo short of Delta",ground:true}),
      b_before_m: N(201,-96,0,90,{area:"On Bravo short of Mike",ground:true}),
      a_before_m: N(219,18,0,90,{area:"On Alpha short of Mike",ground:true}),
      a_before_d: N(94,18,0,90,{area:"On Alpha short of Delta",ground:true}),
      runup:      N(182,  -114, 0, 90, { bay: {depth:18,reach:33}, area: "Run-Up Pad (Runway 28R)", ground: true }),
      twy_b_m:    N(225,  -96,  0, 180, { area: "Taxiway B at Mike", ground: true }),
      hs_28r:     N(225,  -72,  0, 180, { area: "Hold Short Runway 28R at Mike", ground: true, holdShort: "28R" }),
      rwy_28r_lu: N(225-LEAD_RADIUS,  -42,  0, 270, { lineUp:true, area: "Runway 28R — Lined Up", ground: true, onRunway: "28R" }),
      rwy_28r_td: N(145,  -42,  0, 270, { area: "Runway 28R Touchdown Zone", ground: true, onRunway: "28R" }),
      rwy_28r_md: N(20,   -42,  0, 270, { area: "Runway 28R Rollout", ground: true, onRunway: "28R" }),
      rwy_28r_rot: N(-45, -42,  0, 270, { area: "Runway 28R Touch-and-Go Liftoff", ground: true, onRunway: "28R" }),
      rwy_28r_ex: N(-115, -42,  0, 0,   { area: "Exiting Runway 28R at Foxtrot", ground: true, onRunway: "28R" }),
      clear_f:    N(-115, -76,  0, 0,   { area: "Clear of Runway 28R on Foxtrot", ground: true }),
      // Extra traffic rollout/exit nodes (for authentic animated traffic!)
      twy_b_whiskey: N(-225,-96,0,90,{ground:true,area:"Bravo at Whiskey"}),
      rwy_28r_c: N(5,-42,0,180,{ground:true,onRunway:"28R",area:"Runway 28R at Charlie"}),
      rwy_28r_w:  N(-225, -42,  0, 270, { area: "Runway 28R West End", ground: true, onRunway: "28R" }),
      clear_c_s:  N(5,    -12,  0, 180, { area: "Clear of Runway 28R on Charlie", ground: true }),
      clear_f_s:  N(-115, -10,  0, 180, { area: "Clear of Runway 28R on Foxtrot (South)", ground: true }),
      // The other fields inherit the north circuit but have different
      // pavement. Only Regional uses these Charlie and far-parallel paths.
      ...(regional && {
        departing_west:N(-1110,-42,205,270,{area:"Westbound · Leaving the area",altFt:4500,ground:false}),
        before_c:N(-26,-96,0,90,{area:"On Bravo short of Charlie",ground:true}),
        hs_28r_c:N(5,-72,0,180,{area:"Hold short Runway 28R on Charlie",ground:true,holdShort:"28R"}),
        final_28l:N(355,78,22,270,{area:"One-mile final — Runway 28L",altFt:350,distNm:1,ground:false}),
        short_28l:N(301,78,10,270,{area:"Short final — Runway 28L",altFt:170,distNm:.4,ground:false}),
        rwy_28l_td:N(170,78,0,270,{area:"Runway 28L touchdown zone",ground:true,onRunway:"28L"}),
        rwy_28l_roll:N(20,78,0,270,{area:"Runway 28L rollout",ground:true,onRunway:"28L"}),
        rwy_28l_ex:N(-115,78,0,0,{area:"Exiting Runway 28L at Foxtrot",ground:true,onRunway:"28L"}),
        hs_28r_south:N(-115,-12,0,0,{area:"On Foxtrot short of Runway 28R",ground:true,holdShort:"28R"})
      }),
      // Airborne nodes (Right traffic 28R is north of 28R)
      low_28r: N(0,-42,10,270,{altFt:200,area:"Low approach · Runway 28R",ground:false}),
      stop_28r: N(67,-42,0,270,{area:"Stop-and-go · Runway 28R",ground:true,onRunway:"28R",stopMs:1350}),
      upwind_28r: N(-270, -42,  44,  270, { altFt: 700, distNm: 1.4, area: "Departure leg — Runway 28R", ground: false }),
      upwind_28l: N(-250, 78,   44,  270, { altFt: 700, distNm: 1.4, area: "Departure leg — Runway 28L", ground: false }),
      outbound_boundary:N(-1810,-42,130,270,{altFt:3500,distNm:21,area:"21 NM west · Leaving radar service",ground:false}),
      dep_west:   N(-620, -42,  92,  270, { altFt: 1700, distNm: 6.2, area: "Departing Westbound", ground: false }),
      dep_right:  N(-344,-535,  92,    0, { altFt: 1900, distNm: 6, area: "Departing on right crosswind", ground:false }),
      dep_left:   N(-344, 470,  92,  180, { altFt: 1900, distNm: 6, area: "Left turnout", ground:false }),
      dep_south:  N(-344, 720, 114,  180, { altFt: 2500, distNm: 9, area: "Southbound departure", ground:false }),
      dep_ahead:  N(-445, -42,  65,  270, { altFt: 1200, distNm: 3, area: "Runway heading", ground:false }),
      vector_north:N(-535,-240,86,350,{altFt:1900,distNm:4,area:"Climbing · Heading 360°",ground:false}),
      vector_climb:N(-580,-510,136,350,{altFt:3000,distNm:6,area:"Departure · Heading 360°",ground:false}),
      extended_upwind: N(-427,-42,64,270,{altFt:1000,distNm:2.7,area:"Extended departure leg",ground:false}),
      late_cross: N(-493,-170,64,0,{altFt:1000,area:"Right crosswind after extension",ground:false}),
      late_downwind: N(-366,-285,64,90,{altFt:1000,area:"Right downwind",ground:false}),
      dep_turn:   N(-542,-400, 110,    0, { altFt: 2500, distNm: 6, area: "Right turnout", ground:false }),
      dep_retry:  N(-756,-42,110,270,{altFt:2400,distNm:8.4,area:"Climbing westbound",ground:false}),
      dep_oncourse:N(-945,-42, 136,  270, { altFt: 3000, distNm: 10, area: "Departing Westbound", ground:false }),
      crosswind:  N(-344, -165, 64,  0,  { altFt: 1000, distNm: 1.8, area: "Right Crosswind — Runway 28R", ground: false }),
      cruise: N(2250,-390,128,260,{altFt: 5500,distNm:25,area:"25 miles east · En route",ground:false}),
      radar_east: N(1765,-310,205,260,{altFt:4500,distNm:20,area:"20 miles east · En route",ground:false}),
      radar_scan: N(1650,-290,205,260,{altFt:4500,distNm:19,area:"Looking for traffic",ground:false}),
      radar_fix: N(1325,-235,205,260,{altFt:4500,distNm:15,area:"15 miles east · En route",ground:false}),
      radar_north: N(1420,-715,205,350,{altFt:4500,distNm:18,area:"Northbound · Outside airspace",ground:false}),
      radar_south: N(1560,242,205,170,{altFt:4500,distNm:18,area:"Southbound · Outside airspace",ground:false}),
      radar_west: N(875,-900,205,260,{altFt:4500,distNm:14,area:"Westbound · Own navigation",ground:false}),
      south_west: N(1120,370,205,260,{altFt:4500,distNm:13,area:"Westbound · Own navigation",ground:false}),
      bravo_in: N(800,-140,205,260,{altFt:4500,distNm:9,area:"Inside Bravo · Westbound",ground:false}),
      bravo_over: N(40,-7,205,260,{altFt:4500,distNm:0.5,area:"Bravo transition · Westbound",ground:false}),
      bravo_lower: N(410,-72,159,260,{altFt:3500,distNm:4.6,area:"Inside Bravo · Westbound",ground:false}),
      charlie_in: N(800,-140,91,260,{altFt:2000,distNm:9,area:"Inside Charlie · Westbound",ground:false}),
      charlie_over: N(40,-7,91,260,{altFt:2000,distNm:0.5,area:"Charlie transition · Westbound",ground:false}),
      charlie_west: N(-560,98,159,260,{altFt:3500,distNm:6.3,area:"West of the field · Heading west",ground:false}),
      traffic_level: N(1280,-70,205,80,{altFt:4500,area:"Opposite direction",ground:false}),
      traffic_level_pass:N(1700,-143,205,80,{altFt:4500,area:"Passing traffic",ground:false}),
      traffic_level_past:N(2170,-225,205,80,{altFt:4500,area:"Clear of traffic",ground:false}),
      radar_260: N(1390,-174,205,250,{altFt:4500,distNm:16,area:"Vector to Squawk Regional",ground:false}),
      traffic_high: N(1280,-70,250,80,{altFt:5500,area:"Opposite direction",ground:false}),
      traffic_closer: N(1400,-91,250,80,{altFt:5500,area:"Closing from the left",ground:false}),
      traffic_abeam: N(1700,-143,250,80,{altFt:5500,area:"Passing traffic",ground:false}),
      traffic_past: N(2170,-225,250,80,{altFt:5500,area:"Clear of traffic",ground:false}),
      outside: N(1080, -180, 128, 285, {altFt: 5500,distNm:12,area:"12 miles east · Outside airspace",ground:false}),
      // Turn away from the boundary, then parallel it before turning inbound.
      // The intermediate points inherit the holding altitude of each flight.
      outside_turn: N(1170,-315,128,90,{altFt:5500,distNm:13.5,area:"Turning away · Outside airspace",ground:false,
        via:[N(1070,-250,0,0)]}),
      outside_hold: N(1100,-155,128,270,{altFt:5500,distNm:12.3,area:"Outside airspace",ground:false,
        via:[N(1250,-235,0,180)]}),
      inbound_10mi: N(888,-146,128,261,{altFt:5500,distNm:10,area:"10 miles east · Inbound",ground:false}),
      inbound_5mi: N(444,-75,91,285,{altFt:2000,distNm:5,area:"5 miles east · Inbound",ground:false}),
      straight_5mi: N(690,-42,79,270,{altFt:1600,distNm:5,area:"Five-mile final — Runway 28R",ground:false}),
      inbound_e:  N(900,  -220, 128, 285, { altFt: 5500, distNm: 10.0, area: "10 Miles East — Inbound Squawk Regional", ground: false }),
      dw_entry:   N(-100, -285, 68, 90, { altFt: 1000, distNm: 2.2, area: "Entering Right Downwind — Rwy 28R", ground: false,
        via:[N(-85,-463,0,270),N(-175,-373,0,180)] }),
      dw_mid:     N(0,    -285, 64,  90,  { altFt: 1000, distNm: 1.1, area: "Midfield Right Downwind — Rwy 28R", ground: false }),
      // One tower-requested orbit, away from the runway. Lead in and
      // roll out tangent to the same downwind rather than cutting across.
      after_orbit:N(70,-285,64,90,{altFt:1000,area:"Right downwind after a left 360",ground:false,spacingTurn:true,
        via:Array.from({length:49},(_,i)=>{
          const a=i*Math.PI/24;
          return {...R.pt(26+44*Math.sin(a),-329+44*Math.cos(a)),arc:true};
        })}),
      short_abeam:N(191,  -285, 46,  90,  { altFt: 900, area:"Abeam the numbers · Right Downwind",ground:false }),
      dw_ext:     N(290,  -285, 60,  90, { altFt: 1000, distNm: 1.9, area: "Right Base Turn Point — Runway 28R", ground: false }),
      // Stay parallel until Tower calls the base. A wider circuit rolls
      // out two miles from the threshold when landing clearance is delayed.
      extend_28r: N(397,-285,45,90,{altFt:1000,area:"Extended right downwind",ground:false}),
      wide_base: N(475,-120,36,180,{altFt:800,area:"Right base",ground:false}),
      short_base: N(318,-132,26,180,{altFt:540,area:"Short right base",ground:false}),
      // "Report base" pauses five units past rollout (z = -215), well before turning final.
      base_28r:   N(386,  -210,  44,  180, { altFt: 800, distNm: 1.8, area: "Right Base — Runway 28R", ground: false }),
      base_gate:  N(386,-655,82,180,{altFt:1800,distNm:6,area:"Approaching the right base entry · Runway 28R",ground:false}),
      final_28r:  N(330,  -42,  22,  270, { altFt: 350, distNm: 1, area: "One-mile final — Runway 28R", ground: false }),
      final_2mi:  N(420,  -42,  36,  270, { altFt: 650, distNm: 2, area: "2-Mile Final — Runway 28R", ground: false }),
      short_fin:  N(276,  -42,  10,  270, { altFt: 170, distNm: 0.4, area: "Short Final — Runway 28R", ground: false }),
      go_around:  N(-140, -42,  48,  270, { altFt: 700, distNm: 0.8, area: "Go-Around Climb — Runway 28R", ground: false }),
    },
  };
}

function buildKSQF(delta=0, county=false) {
  // Right traffic 30 and left traffic 12 stay on the same side of the field.
  const R = makeRotator(30+delta);
  const N = (u, v, y, hdg, extra = {}) => {
    // Reflect the circuit, inbound aircraft and their headings together.
    // Ramp, run-up and exit lanes stay on the same side of the pavement.
    const mirror = county && !extra.ground;
    const p = R.pt(u, mirror ? -v : v);
    return { x: p.x, y, z: p.z, hdg: R.hdg(mirror ? 180-hdg : hdg), ...extra };
  };

  return {
    id: "KSQF",
    patternSide: county ? "left" : "right",
    name: "Squawk Field",
    shortName: "Squawk Field",
    city: "Fictional airport",
    type: "nontowered",
    airspace: "Class G / E",
    rotDeg: R.rotDeg,
    elevation: 0,
    tpa: 1000,
    description: "Fictional non-towered training field. Single Runway 12/30 with a parallel Taxiway A. Runway 30 uses right traffic and Runway 12 left traffic (published so both patterns stay northeast of the field). CTAF/UNICOM 122.8.",
    freqs: {
      awos: { freq: "118.325", label: "Squawk Field AWOS", short: "AWOS" },
      ctaf: { freq: "122.8",   label: "Squawk Field Traffic (CTAF)", short: "CTAF" },
    },
    defaultWind: { dir: 300, speed: 8 },
    activeRunway: "30",
    center: R.pt(0, 0),
    runways: [
      {
        id: "12-30",
        ends: ["12", "30"],
        ...(() => { const a = R.pt(-210, 0), b = R.pt(210, 0); return { x1: a.x, z1: a.z, x2: b.x, z2: b.z }; })(),
        width: 22, footWidth: 100, footLength: 4200, approach: "nonprecision",
      },
    ],
    taxiways: [
      // Parallel Taxiway A, reached via the FBO taxilane.
      { id: "A", segments: [R.seg(-195, -56, 195, -56)], width: 11 },
      { id: "A1", segments: [R.seg(-195, -56, -195, 0)], width: 11 },
      { id: "A2", segments: [R.seg(-35, -56, -35, 0)], width: 11 },
      { id: "A3", segments: [R.seg(85, -56, 85, 0)], width: 11 },
      { id: "A4", segments: [R.seg(195, -56, 195, 0)], width: 11 },
      { id: "RAMP_IN", label: "", segments: [R.seg(-75, -104, -75, -56)], width: 11 },
    ],
    twyLabels: [
      { ...R.pt(-125, -68), t: "A" },
      { ...R.pt(25, -68), t: "A" },
    ],
    aprons: [
      { id: "ramp", label: "FBO RAMP", ...R.pt(-85, -118), w: 94, h: 42, angleDeg: R.rotDeg, nonMovement: true },
      { id: "runup", label: "RUN-UP", ...R.pt(158, -66), w: 62, h: 24, angleDeg: R.rotDeg, nonMovement: false },
    ],
    hotSpots: [],
    nonMovementLines: [],
    signs: [
      { ...R.pt(-60, -64), type: "loc", text: "A", angle: R.ang(Math.PI / 2) },
    ],
    buildings: [
      { type: "hangar", ...R.pt(-108, -144), w: 42, d: 22, h: 11, angle: R.ang(0), label: "FBO" },
      { type: "hangar", ...R.pt(-56, -144), w: 32, d: 18, h: 9.5, angle: R.ang(0) },
      { type: "segcircle", ...R.pt(25, 62) },
      { type: "windsock", ...R.pt(25, 62) },
    ],
    // Right pattern for the published training procedure on Runway 30.
    patternLoop: [
      { ...R.pt(195, 0),    y: 8 },
      { ...R.pt(-230, 0),   y: 44 },
      { ...R.pt(-205, -165), y: 62 },
      { ...R.pt(15, -165),  y: 62 },
      { ...R.pt(260, -165), y: 58 },
      { ...R.pt(333, -64),  y: 34 },
      { ...R.pt(285, 0),    y: 22 },
      { ...R.pt(195, 0),    y: 8 },
    ],
    nodes: {
      // Ground nodes (North the FBO FBO -> Taxiway A -> Runway 30)
      ramp:          N(-75, -112, 0, 180, { area: "FBO Ramp", ground: true }),
      twy_a_w:       N(-75, -56,  0, 90,  { area: "Taxiway A", ground: true }),
      twy_a_mid:     N(-35, -56,  0, 90,  { area: "Taxiway A (Midfield)", ground: true }),
      twy_a_a3:      N(85,  -56,  0, 90,  { area: "Taxiway A (East-Mid)", ground: true }),
      hs_a3:         N(85,-28,0,180,{area:"Holding short of Runway 30 · Alpha 3",ground:true}),
      line_a3:       N(85-LEAD_RADIUS,0,0,270,{area:"Runway 30 · Alpha 3 departure",ground:true,onRunway:"30",lineUp:true}),
      back_a3:       N(85+LEAD_RADIUS,0,0,90,{area:"Back-taxi Runway 30 · From Alpha 3",ground:true,onRunway:"30",lineUp:true}),
      back_end:      N(191,-4,0,90,{area:"Runway 30 · Turnaround",ground:true,onRunway:"30"}),
      back_ready:    N(187,0,0,270,{area:"Runway 30 · Ready for departure",ground:true,onRunway:"30",
        via:[N(196,-3,0,140,{ground:true}),N(196,1,0,210,{ground:true})]}),
      reciprocal_in: N(-386,0,26,90,{area:"Two-mile final · Runway 12",altFt:570,distNm:2,ground:false}),
      reciprocal_td: N(-139,0,0,90,{area:"Touchdown · Runway 12",ground:true,onRunway:"12"}),
      runup:         N(158, -72,  0, 90, { bay: {depth:16,reach:28}, area: "Run-Up Pad (Runway 30)", ground: true }),
      twy_a_e:       N(195, -56,  0, 180, { area: "Taxiway A (Approach End 30)", ground: true }),
      hs_30:         N(195, -28,  0, 180, { area: "Hold Short Runway 30 on Alpha 4", ground: true, holdShort: "30" }),
      rwy_30_lu:     N(195-LEAD_RADIUS, 0,    0, 270, { lineUp:true, area: "Runway 30 — Taking the Runway", ground: true, onRunway: "30" }),
      low_30: N(0,0,10,270,{altFt:200,area:"Over Runway 30",ground:false}),
      rwy_30_td:     N(135, 0,    0, 270, { area: "Runway 30 Touchdown Zone", ground: true, onRunway: "30" }),
      stop_30:       N(58,0,0,270,{area:"Stopped on Runway 30",ground:true,onRunway:"30"}),
      rwy_30_mid:    N(15,  0,    0, 270, { area: "Runway 30 Rollout", ground: true, onRunway: "30" }),
      rwy_30_rot:    N(-45, 0,    0, 270, { area: "Runway 30 Touch-and-Go Liftoff", ground: true, onRunway: "30" }),
      rwy_30_ex:     N(-35, 0,    0, 0,   { area: "Exiting Runway 30 at Alpha 2", ground: true, onRunway: "30" }),
      clear_mid:     N(-35, -34,  0, 0,   { area: "Clear of Runway 30 on Alpha 2", ground: true }),
      // Extra traffic rollout/clear nodes
      rwy_30_a3:     N(85,  0,    0, 0,   { area: "Exiting Runway 30 at Alpha 3", ground: true, onRunway: "30" }),
      clear_a3:      N(85,  -38,  0, 0,   { area: "Clear of Runway 30 on Alpha 3", ground: true }),
      clear_ramp:    N(-75, -80,  0, 0,   { area: "Taxiing to the FBO ramp", ground: true }),
      // Airborne nodes (Right traffic 30 is Northeast = -v in local frame!)
      upwind_30:     N(-230, 0,    44,  270, { altFt: 700, distNm: 1.1, area: "Departure leg — Runway 30", ground: false }),
      cross_30:      N(-296, -82, 62,  0,  { altFt: 1000, distNm: 1.4, area: "Right Crosswind — Runway 30", ground: false }),
      long_upwind:   N(-370, 0, 62,270,{altFt:1000,distNm:2,area:"Extended departure leg — Runway 30",ground:false}),
      late_cross_30: N(-432,-82,62,  0,{altFt:1000,distNm:2.2,area:"Right Crosswind — Runway 30",ground:false}),
      // Planned exits use the centerline to pattern altitude. An aircraft
      // leaving an existing circuit instead continues along its current leg.
      dep_axis:      N(-310,   0, 45,270,{altFt:1000,distNm:1.8,area:"Beyond Runway 30 · Pattern altitude",ground:false}),
      dep_straight:  N(-710,   0,114,270,{altFt:2500,distNm:6,area:"Straight out · Northwestbound",ground:false}),
      dep_diagonal:  N(-602,-274,114,315,{altFt:2500,distNm:6,area:"45° departure · Northbound",ground:false}),
      dep_cross:     N(-296,-520, 91,  0,{altFt:2000,distNm:6,area:"Leaving on crosswind · Northeastbound",ground:false}),
      dep_downwind:  N(620,-165, 91, 90,{altFt:2000,distNm:6,area:"Leaving on downwind · Southeastbound",ground:false}),
      practice_leave:N(40,-961,136,0,{altFt:3000,distNm:11,area:"Leaving the practice area",ground:false}),
      practice_high: N(156, -523,159,110,{altFt:3500,distNm:6,area:"6 miles northeast · Maneuvering",ground:false}),
      practice_away: N(360, -490,159,75, {altFt:3500,distNm:7,area:"Clear of practice traffic",ground:false}),
      divert_turn:   N(95, -535,205,0,   {altFt:4500,distNm:6,area:"6 miles northeast · Turning away",ground:false,via:[N(35,-575,205,180),N(65,-510,205,90)]}),
      practice_area: N(40, -539,114,  0,{altFt:2500,distNm:6,area:"6 miles northeast · Practice area",ground:false}),
      practice_out:  N(40, -724,136,  0,{altFt:3000,distNm:8,area:"8 miles northeast · Practice area",ground:false}),
      transit_over:  N(0,     0,205,  0,{altFt:4500,distNm:0,area:"Over midfield · Northeastbound",ground:false}),
      transit_out:   N(0,  -720,205,  0,{altFt:4500,distNm:8,area:"8 miles northeast · Leaving the area",ground:false}),
      dep_ne:        N(-420, -420, 92,  315, { altFt: 1800, distNm: 6.2, area: "Departing Pattern Northbound", ground: false }),
      // 10 miles NE (right-traffic entry side for Rwy 30!)
      inbound_ne:    N(40,   -880, 122, 200, { altFt: 4500, distNm: 10.0, area: "10 Miles Northeast — Inbound", ground: false }),
      // 8 miles SW (opposite side from right traffic 30 -> midfield overflight + teardrop!)
      inbound_sw:    N(-20,  720,  118, 0,   { altFt: 4500, distNm: 8.0, area: "8 Miles Southwest — Opposite Side", ground: false }),
      direct_in:     N(-15, 200, 45, 0, {altFt:1000,distNm:2,area:"Approaching midfield · Pattern altitude",ground:false}),
      direct_over:   N(-15, 0, 45, 0, {altFt:1000,distNm:0.1,area:"Crossing midfield · Pattern altitude",ground:false}),
      direct_turn:   N(-15,-130,45,0,{altFt:1000,distNm:0.8,area:"Joining right downwind · Runway 30",ground:false}),
      midfield_over: N(0,    0,    84,  0,   { altFt: 1500, distNm: 0.1, area: "Overflying Midfield (TPA + 500 ft)", ground: false }),
      weather_sw:    N(-45,1250,130,0,{altFt:3500,distNm:14,area:"14 miles southwest · Inbound",ground:false}),
      arrival_sw:    N(-30,900,114,0,{altFt:2500,distNm:10,area:"10 miles southwest · Inbound",ground:false}),
      far_side:      N(-24,720,114,0,{altFt:2500,distNm:8,area:"8 miles southwest · Approaching from the opposite side",ground:false}),
      approach_high: N(-10,320,68,0,{altFt:1500,distNm:3.5,area:"Approaching above pattern altitude",ground:false}),
      beyond_pattern:N(0,-399,68,0,{altFt:1500,distNm:2.5,area:"Beyond the pattern · Check for traffic",ground:false,
        via:[N(0,-365,68,0)]}),
      tear_level:    N(0,-486,45,0,{altFt:1000,distNm:3.4,area:"Level at pattern altitude · Outside the pattern",ground:false}),
      tear_return:   N(-249,-386,45,135,{altFt:1000,distNm:3.2,area:"Turning onto the 45° · Runway 30",ground:false,
        via:[N(0,-519,45,0),N(-90,-573,45,270),N(-260,-532,45,235),N(-282,-428,45,180)]}),
      practice_back: N(40,-539,114,180,{altFt:2500,distNm:6,area:"6 miles northeast · Returning from practice",ground:false}),
      final_6mi:     N(675,0,82,270,{altFt:1800,distNm:6,area:"6 mile final · Runway 30",ground:false}),
      outer_45:      N(-455, -532, 84,  130, { altFt: 1500, distNm: 5.5, area: "Inbound for the 45° entry", ground: false }),
      approaching_45:N(-295, -398, 74,  130, { altFt: 1200, distNm: 3.4, area: "Approaching the 45° entry", ground: false }),
      space_out:     N(-439,-353,55,255,{altFt:1200,distNm:4,area:"Outside the pattern · Giving way",ground:false}),
      space_back:    N(-390,-485,45,120,{altFt:1000,distNm:4,area:"Clear of traffic · Returning to the 45°",ground:false,
        via:[N(-515,-445,45,0),N(-485,-505,45,65)]}),
      entry_45:      N(-118, -255, 62,  135, { altFt: 1000, distNm: 1.6, area: "45° Entry to Right Downwind — Rwy 30", ground: false }),
      early_dw_30:   N(-65,  -165, 62,  90,  { altFt: 1000, distNm: 1.0, area: "Right Downwind — Runway 30", ground: false }),
      dw_30:         N(15,   -165, 62,  90,  { altFt: 1000, distNm: 0.9, area: "Midfield Right Downwind — Runway 30", ground: false }),
      close_abeam:   N(144,  -165, 40,  90,  { altFt: 900,area:"Abeam the numbers · Right Downwind",ground:false }),
      close_base:    N(267,  -98,  24,  180, { altFt: 530,area:"Right Base · Short approach",ground:false }),
      back_30:       N(-151, 0,     0,  90,  { area:"On Runway 30 · Back-taxi toward Alpha 2",ground:true,onRunway:"30" }),
      // Finish the extension parallel to the runway until ready to turn.
      dw_30_ext:     N(297,  -165, 58,  90, { altFt: 950, distNm: 1.5, area: "Right Base Turn Point — Runway 30", ground: false }),
      // CTAF "on base" follows rollout (z = -105). "Turning base" uses dw_30_ext.
      base_30:       N(357,  -100, 40,  180, { altFt: 700, distNm: 1.5, area: "Right Base — Runway 30", ground: false }),
      final_30:      N(300,  0,    22,  270, { altFt: 350, distNm: 1, area: "Final — Runway 30", ground: false }),
      // An extended pattern crosses the normal turn point at pattern altitude.
      // Its base turn and rollout onto final are a full mile farther out.
      extend_30:     N(387, -165, 62,  90, { extendedDownwind:true, altFt: 1000, distNm: 2.5, area: "Extended Right Downwind — Runway 30", ground: false }),
      wide_base_30:  N(447, -100, 49, 180, { altFt: 850, distNm: 2.5, area: "Right Base — Extended Pattern", ground: false }),
      final_30_2mi:  N(390, 0, 36, 270, { altFt: 650, distNm: 2, area: "2-Mile Final — Runway 30", ground: false }),
      final_3mi:     N(480,  0,    42,  270, { altFt: 950, distNm: 3.0, area: "3-Mile Straight-In — Runway 30", ground: false }),
      final_4mi:     N(570,  0,    56,  270, { altFt: 1250, distNm: 4.0, area: "4-Mile Straight-In — Runway 30", ground: false }),
      short_fin:     N(246,  0,    10,  270, { altFt: 170, distNm: 0.4, area: "Short Final — Runway 30", ground: false }),
    },
  };
}

// Airport-specific infrastructure. Retain shared route IDs so the exact same
// exchange can be practised at different fields, including mid-flight retries.
function countyField(delta) {
  const ap=buildKSQF(delta,true);
  const R=makeRotator(ap.rotDeg);
  ap.id="KSQA";
  ap.description="Butler County has a short visual Runway 12/30, standard left traffic on both ends and one run-up area. CTAF 122.7.";
  ap.defaultWind.speed=4;
  Object.assign(ap.runways[0],{footLength:3200,footWidth:75,approach:"visual"});
  // Partial parallel and a compact flying-club ramp. There is no taxiway to
  // the opposite threshold. Both exits used by AI arrivals are still present.
  ap.taxiways=ap.taxiways.filter(t=>t.id!=="A1");
  ap.taxiways[0].segments=[R.seg(-90,-56,195,-56)];
  ap.twyLabels.shift();
  Object.assign(ap.aprons[0],R.pt(-77,-115),{w:65,h:38});
  ap.buildings=[
    {type:"hangar",...R.pt(-90,-143),w:37,d:18,h:8,angle:R.ang(),label:"FBO"},
    {type:"hangar",...R.pt(-31,-116),w:26,d:18,h:7,angle:R.ang(Math.PI/2)},
    {type:"windsock",...R.pt(96,48)}
  ];
  return ap;
}

function municipalField(delta) {
  const ap=buildKSQR(delta);
  const R=makeRotator(ap.rotDeg);
  Object.assign(ap,{id:"KSQM",name:"Liberty Municipal",shortName:"Liberty",
    airspace:"Class D",airspaceRadiusNm:4,center:R.pt(0,-42),
    description:"Liberty Municipal has one Runway 10L/28R. Bravo connects the FBO and the run-up pad. Ground and Tower work separate frequencies."});
  // Fly through the surface area across the runway midpoint, or pass
  // around it. Both routes start well outside its four-mile boundary.
  const transit=(u,v,hdg,area)=>({...R.pt(u,v-42),hdg:R.hdg(hdg),y:2000/FEET_PER_UNIT,
    altFt:2000,distNm:Math.hypot(u,v)/90,ground:false,area});
  Object.assign(ap.nodes,{
    delta_in:transit(0,720,0,"8 miles south · Northbound"),
    delta_over:transit(0,0,0,"Over midfield · Northbound"),
    delta_out:transit(0,-540,0,"6 miles north · Clear of the Delta"),
    delta_away:transit(0,-720,0,"8 miles north · En route"),
    delta_turn:transit(0,590,0,"Outside Class D"),
    delta_around:transit(560,485,70,"Diverting around Class D"),
    delta_abeam:transit(590,0,0,"Outside Class D · Northbound"),
    delta_bypass:transit(590,-520,0,"Clear of the Delta")
  });
  ap.defaultWind.speed=5;
  delete ap.freqs.departure;
  // This nearby radar facility becomes relevant when the pilot requests
  // a new service after leaving Liberty's frequency.
  ap.freqs.approach.optional=true;
  ap.runways.length=1;
  Object.assign(ap.runways[0],{footLength:4800,footWidth:100,approach:"nonprecision"});
  ap.aprons=ap.aprons.filter(a=>a.id!=="terminal");
  ap.buildings=ap.buildings.filter(b=>b.type!=="terminal");
  ap.buildings.push({type:"hangar",...R.pt(67,-155),w:48,d:22,h:10,angle:R.ang()});
  Object.assign(ap.buildings.find(b=>b.type==="windsock"),R.pt(52,8));
  ap.hotSpots=[];
  ap.signs=ap.signs.slice(0,1);
  // All connectors terminate on the single runway. No orphaned Alpha or
  // second-runway nodes appear as routes back to parking.
  ap.taxiways=ap.taxiways.filter(t=>t.id!=="A");
  for(const [id,x] of [["W",-225],["F",-115],["C",5],["D",120],["M",225]]){
    ap.taxiways.find(t=>t.id===id).segments=[R.seg(x,-96,x,-42)];
  }
  ap.twyLabels=ap.twyLabels.filter(t=>t.t!=="A");
  for(const key of Object.keys(ap.nodes)){
    if(/(^twy_a_|_28l|^cross_28r|^clear_[cf]_s)/.test(key))delete ap.nodes[key];
  }
  return ap;
}

function internationalField(delta) {
  const ap=buildKSQR(delta);
  const R=makeRotator(ap.rotDeg);
  Object.assign(ap,{id:"KSQI",name:"Squawk International",shortName:"International",
    airspace:"Class B",airspaceRadiusNm:7,center:R.pt(-150,48),
    description:"Runways 19L and 19R both intersect 28C and 28L. The staggered 28R stays clear. Check the crossing clearance and runway suffix at each stop."});
  // Source designators rotate with the airport in runwayPlan. A +90° bank
  // points down the local v axis. Its left threshold is on the +u side.
  function runway(ends,u,v,x,z,footLength,axis=0){
    const [x1,z1,x2,z2]=R.seg(u,v,x,z);
    return {id:ends.join("-"),ends,x1,z1,x2,z2,width:26,footWidth:150,footLength,approach:"precision",axis};
  }
  ap.signs[0].text="← B →";
  ap.runways[0].footLength=7600;
  // Two pairs cross at four intersections. The third parallel is
  // staggered to keep the main arrival strip clear of the 13s.
  ap.runways.splice(1,1,
    runway(["10C","28C"],-794,78,265,78,12900),
    runway(["10R","28L"],-835,198,300,198,13400),
    runway(["19L","1R"],-430,-230,-430,435,10000,90),
    runway(["19R","1L"],-550,-230,-550,410,9700,90)
  );
  const set=(id,...segments)=>{
    let t=ap.taxiways.find(t=>t.id===id);
    if(!t){t={id,width:12};ap.taxiways.push(t)}
    t.segments=segments.map(s=>R.seg(...s));
  };
  // Preserve the Regional FBO, approach fixes and arrival exit at Foxtrot.
  set("B",[-352,-96,225,-96],[-352,-96,-352,18]);
  set("A",[-352,18,250,18]);
  set("D",[120,-96,120,136]);
  set("M",[225,-96,225,18],[250,18,250,136],[285,136,285,254]);
  set("S",[-352,136,285,136]);
  set("E",[-280,18,-280,136]);
  set("G",[-182,18,-182,254]);
  set("K",[175,18,175,254]);
  set("Z",[-820,254,285,254]);
  set("P",[-235,136,-235,254]);
  set("J",[5,136,5,254]);
  // Hotel crosses the first of the perpendicular runways. November
  // runs between them, with Tango at the threshold and Lima midfield.
  set("H",[-352,18,-490,18]);
  set("N",[-490,-215,-490,420]);
  set("T",[-550,-215,-352,-215]);
  set("L",[-550,136,-352,136]);
  set("V",[-820,136,-820,254]);
  set("R",[-820,136,-550,136]);
  set("U",[-779,18,-779,136]);
  set("Q",[-779,18,-550,18]);
  set("X",[-646,18,-646,254]);
  set("Z1",[-550,395,-490,395]);
  set("Z2",[-490,420,-430,420]);
  set("Y",[-352,-215,-352,-96],[-352,18,-352,254]);
  set("CARGO_IN",[-101,254,-101,300]);
  set("TERMINAL_IN",[56,-154,56,-96]);
  ap.taxiways.filter(t=>t.id.endsWith("_IN")).forEach(t=>t.label="");
  ap.twyLabels=[
    [-257,-107,"B"],[68,-108,"B"],[-129,-68,"F"],[-9,-68,"C"],[211,-68,"M"],[-239,-68,"W"],
    [-235,5,"A"],[-58,30,"A"],[65,30,"A"],[106,49,"D"],[-266,66,"E"],[-195,50,"G"],
    [188,166,"K"],[-25,148,"S"],[146,148,"S"],[271,166,"M"],[-135,266,"Z"],[100,266,"Z"],
    [-248,166,"P"],[18,166,"J"],[-365,-156,"Y"],[-366,225,"Y"],[-383,6,"H"],
    [-476,-112,"N"],[-477,47,"N"],[-516,-201,"T"],[-384,123,"L"],[-804,167,"V"],[-697,122,"R"],[-588,266,"Z"],[-764,53,"U"],[-705,6,"Q"],[-630,170,"X"],[-524,381,"Z1"],[-459,406,"Z2"]
  ].map(([x,z,t])=>({...R.pt(x,z),t}));
  // A remote terminal between the two west entrances gives the
  // cross-field route real destinations beyond the intersections.
  set("WEST_IN",[-710,-37,-710,18]);
  ap.taxiways.at(-1).label="";
  ap.aprons.push({id:"remote",label:"WEST RAMP",...R.pt(-710,-41),w:122,h:54,angleDeg:R.rotDeg,nonMovement:true});
  ap.buildings.push({type:"terminal",...R.pt(-710,-81),w:108,d:30,h:12,angle:R.ang(),label:"WEST"});
  ap.aprons.push({id:"cargo",label:"CARGO · ZULU",...R.pt(-104,296),w:126,h:44,angleDeg:R.rotDeg,nonMovement:true});
  for(const x of [-146,-104,-62])ap.buildings.push(
    {type:"hangar",...R.pt(x,328),w:39,d:22,h:14,angle:R.ang(Math.PI)});
  Object.assign(ap.buildings.find(b=>b.type==="windsock"),R.pt(74,108));
  for(const [x,z] of [[-101,274],[56,-132],[-710,-14]]){
    const p=R.pt(x-9,z),q=R.pt(x+9,z);
    ap.nonMovementLines.push({x1:p.x,z1:p.z,x2:q.x,z2:q.z,angle:R.ang()});
  }
  ap.hotSpots.push(
    {id:"HS 2",...R.pt(120,78),rx:29,ry:22,note:"Delta crosses Runway 28C. A clearance to cross Runway 28R does not cover Center."},
    {id:"HS 3",...R.pt(-430,18),rx:23,ry:27,note:"Hotel ends at November. Check your turn before crossing Runway 19L."}
  );
  function node(id,u,v,hdg,area,extra={}){
    ap.nodes[id]={...R.pt(u,v),hdg:R.hdg(hdg),ground:true,area,...extra};
  }
  node("hs_28c_m",250,48,180,"Hold short Runway 28C at Mike",{holdShort:"28C"});
  node("rwy_28c_lu",250-LEAD_RADIUS,78,270,"Runway 28C · Lined up",{onRunway:"28C",lineUp:true});
  node("rwy_28c_md",112,78,270,"Runway 28C · Takeoff roll",{onRunway:"28C"});
  const airborne=(u,v,altFt,hdg,area)=>({...R.pt(u,v),hdg:R.hdg(hdg),altFt,ground:false,area});
  ap.nodes.upwind_28c=airborne(-150,78,650,270,"Runway 28C · Climbing out");
  ap.nodes.bravo_final=airborne(359,-96,375,270,"Final · Cleared for Runway 28R");
  ap.nodes.bravo_short=airborne(279,-96,110,270,"Short final");
  ap.nodes.bravo_climb=airborne(220,-96,545,270,"Go-around above Bravo");
  ap.nodes.bravo_upwind=airborne(-165,-96,1250,270,"Climb on runway heading");
  ap.nodes.final_19l_long=airborne(-430,-410,650,180,"Two-mile final Runway 19L");
  ap.nodes.climb_19l=airborne(-430,0,900,180,"Go-around · Runway 19L");
  ap.nodes.upwind_19l=airborne(-430,480,1500,180,"Runway heading · Runway 19L");
  node("taxi_c_a",5,18,90,"Charlie at Alpha");
  node("hs_28l_k",175,168,180,"Hold short Runway 28L at Kilo",{holdShort:"28L"});
  node("cross_28l",175,198,180,"Crossing Runway 28L on Kilo",{onRunway:"28L"});
  node("twy_z_k",175,254,270,"Zulu at Kilo");
  node("twy_z_j",5,254,270,"Zulu at Juliet");
  node("cargo_in",-101,254,180,"Cargo ramp entrance");
  node("cargo",-101,296,180,"Cargo ramp");
  // From the west ramp, Quebec and Romeo join the outermost crossings
  // of the two long parallels. Zulu passes both perpendicular runways.
  node("west_ramp",-710,-37,180,"West ramp");
  node("west_quebec",-710,18,270,"West ramp at Quebec");
  node("q_before_u",-756,18,270,"On Quebec short of Uniform");
  node("quebec_uniform",-779,18,180,"Quebec at Uniform");
  node("hs_28c_u",-779,48,180,"Hold short Runway 28C at Uniform",{holdShort:"28C"});
  node("cross_28c_u",-779,78,180,"Crossing Runway 28C at Uniform",{onRunway:"28C"});
  node("clear_28c_u",-779,111,180,"Clear of Runway 28C on Uniform");
  node("uniform_romeo",-779,136,270,"Uniform at Romeo");
  node("r_before_v",-798,136,270,"On Romeo short of Victor");
  node("romeo_victor",-820,136,180,"Romeo at Victor");
  node("hs_28l_v",-820,168,180,"Hold short Runway 28L at Victor",{holdShort:"28L"});
  node("cross_28l_v",-820,198,180,"Crossing Runway 28L at Victor",{onRunway:"28L"});
  node("clear_28l_v",-820,231,180,"Clear of Runway 28L on Victor");
  node("victor_zulu",-820,254,90,"Victor at Zulu");
  node("hs_19r_z",-580,254,90,"Hold short Runway 19R at Zulu",{holdShort:"19R"});
  node("cross_19r_z",-550,254,90,"Crossing Runway 19R at Zulu",{onRunway:"19R"});
  node("clear_19r_z",-517,254,90,"Clear of Runway 19R on Zulu");
  node("hs_19l_z",-460,254,90,"Hold short Runway 19L at Zulu",{holdShort:"19L"});
  node("cross_19l_z",-430,254,90,"Crossing Runway 19L at Zulu",{onRunway:"19L"});
  node("hs_28c_d",120,48,180,"Hold short Runway 28C at Delta",{holdShort:"28C"});
  node("cross_28c",120,78,180,"Crossing Runway 28C on Delta",{onRunway:"28C"});
  node("twy_s_d",120,136,90,"Sierra at Delta");
  node("twy_s_k",175,136,90,"Sierra at Kilo");
  node("twy_s_east",220,136,90,"Taxiway Sierra");
  node("twy_s_m",285,136,180,"Sierra at Mike");
  node("hs_28l",285,168,180,"Hold short Runway 28L at Mike",{holdShort:"28L"});
  node("rwy_28l_lu",285-LEAD_RADIUS,198,270,"Runway 28L · Lined up",{onRunway:"28L",lineUp:true});
  node("rwy_28l_md",20,198,270,"Runway 28L · Takeoff roll",{onRunway:"28L"});
  Object.assign(ap.nodes.upwind_28l,R.pt(-883,198));
  node("bravo_west",-300,-96,270,"Bravo past Whiskey");
  node("bravo_bend",-352,-96,180,"Bravo at Yankee");
  node("twy_b_h",-352,18,270,"Bravo at Hotel");
  node("b_before_h",-352,-7,180,"On Bravo short of Hotel");
  node("b_before_y",-326,-96,270,"On Bravo short of Yankee");
  node("y_before_t",-352,-190,0,"On Yankee short of Tango");
  node("twy_y_t",-352,-215,270,"Yankee at Tango");
  node("hs_19l_t",-400,-215,270,"Hold short Runway 19L at Tango",{holdShort:"19L"});
  node("cross_19l_t",-430,-215,270,"Crossing Runway 19L at Tango",{onRunway:"19L"});
  node("clear_19l_t",-463,-215,270,"Clear of Runway 19L on Tango");
  node("clear_19l_h",-463,18,270,"Clear of Runway 19L on Hotel");
  node("n_before_t",-490,-186,0,"On November short of Tango");
  node("clear_28c_d",120,111,180,"Clear of Runway 28C on Delta");
  node("s_before_k",153,136,90,"On Sierra short of Kilo");
  node("s_before_m",259,136,90,"On Sierra short of Mike");
  node("clear_28l_k",175,231,180,"Clear of Runway 28L on Kilo");
  node("lima_sierra",-352,136,90,"Lima at Sierra");
  node("sierra_golf",-182,136,90,"Sierra at Golf");
  node("s_before_d",96,136,90,"On Sierra short of Delta");
  node("sierra_delta",120,136,0,"Sierra at Delta");
  node("hs_28c_south",120,108,0,"Hold short Runway 28C at Delta",{holdShort:"28C"});
  node("cross_28c_north",120,78,0,"Crossing Runway 28C at Delta",{onRunway:"28C"});
  node("clear_28c_north",120,45,0,"Clear of Runway 28C on Delta");
  node("alpha_delta",120,18,270,"Alpha at Delta");
  node("alpha_charlie",5,18,270,"Alpha at Charlie");
  node("a_before_f",-90,18,270,"On Alpha short of Foxtrot");
  node("alpha_foxtrot",-115,18,0,"Alpha at Foxtrot");
  node("hs_28r_south",-115,-12,0,"Hold short Runway 28R on Foxtrot",{holdShort:"28R"});
  node("before_c",-26,-96,90,"On Bravo short of Charlie");
  node("hs_28r_c",5,-72,180,"Hold short Runway 28R on Charlie",{holdShort:"28R"});
  node("cross_28r_north",-115,-42,0,"Crossing Runway 28R on Foxtrot",{onRunway:"28R"});
  node("hs_19l_h",-400,18,270,"Hold short Runway 19L at Hotel",{holdShort:"19L"});
  node("cross_19l",-430,18,270,"Crossing Runway 19L on Hotel",{onRunway:"19L"});
  node("twy_n_h",-490,18,0,"November at Hotel");
  node("twy_n_t",-490,-215,270,"November at Tango");
  node("hs_19r_t",-520,-215,270,"Hold short Runway 19R at Tango",{holdShort:"19R"});
  node("rwy_19r_lu",-550,-215+LEAD_RADIUS,180,"Runway 19R · Lined up",{onRunway:"19R",lineUp:true});
  node("rwy_19l_td",-430,-132,180,"Runway 19L · Touchdown",{onRunway:"19L"});
  node("rwy_19l_ex",-430,136,90,"Runway 19L · Exit Lima",{onRunway:"19L"});
  node("rwy_19l_through",-430,204,180,"Runway 19L · Crossing Runway 28L",{onRunway:"19L"});
  node("rwy_19l_z",-430,254,90,"Runway 19L · Exit Zulu",{onRunway:"19L"});
  node("clear_z",-390,254,90,"Clear of Runway 19L on Zulu");
  node("clear_l",-390,136,90,"Clear of Runway 19L on Lima");
  ap.nodes.short_19l={...R.pt(-430,-266),hdg:R.hdg(180),altFt:170,ground:false,area:"Short final Runway 19L"};
  ap.nodes.final_19l={...R.pt(-430,-320),hdg:R.hdg(180),altFt:360,ground:false,area:"Final Runway 19L"};
  ap.signs.push(...[
    [-124,-105,"F →",-1],[106,7,"D →",-1],[161,125,"K →",-1],[271,125,"M →",-1],
    [-337,-86,"← B",1],[-341,6,"H →",2],[-477,6,"N →",1],[-502,-201,"← T",0]
  ].map(([x,z,text,q])=>({...R.pt(x,z),type:"dir",text,angle:R.ang(q*Math.PI/2)})));
  return ap;
}

// Derive every holding position from the taxiway segment that reaches the
// strip. Facing south in the local frame, the positive-X threshold is on the
// pilot's left. Reverse the legend when crossing from the opposite side.
// FAA AIM 2-3-5 and 2-3-8.
function addHoldingPositions(ap) {
  ap.holdLines=[];
  for(const runway of ap.runways){
    // Work in this strip’s frame so the bars and the pilot-left sign
    // turn with the crosswind pair as well as the whole airport.
    const R=makeRotator(ap.rotDeg+(runway.axis||0)),unrotate=makeRotator(-R.rotDeg);
    const local=(x,z)=>{const p=unrotate.pt(x,z);return [Math.round(p.x),Math.round(p.z)]};
    const [lo,z]=local(runway.x1,runway.z1),[hi]=local(runway.x2,runway.z2);
    const [low,high]=runway.ends;
    for(const twy of ap.taxiways)for(const seg of twy.segments){
      const [x,z1]=local(seg[0],seg[1]),[x2,z2]=local(seg[2],seg[3]);
      if(x!==x2 || x<lo || x>hi || z<Math.min(z1,z2) || z>Math.max(z1,z2))continue;
      for(const side of [-1,1]){
        // A taxiway ending at the runway centerline only approaches from one side.
        if((z1-z)*side<=0 && (z2-z)*side<=0)continue;
        const v=z+side*(runway.width/2+9);
        const angle=R.ang(side<0?Math.PI:0);
        const rwy=x-lo<30?low:hi-x<30?high:side<0?high+"-"+low:low+"-"+high;
        const loc=twy.label||twy.id;
        const nodeId=Object.keys(ap.nodes).find(k=>{
          const n=ap.nodes[k];
          if(!n.holdShort)return false;
          const [u,w]=local(n.x,n.z);
          return u===x && (w-v)*side>0 && Math.abs(w-v)<18;
        });
        ap.holdLines.push({...R.pt(x,v),angle,rwy,twy:loc,width:twy.width,...(nodeId&&{nodeId})});
        // Leave the runway guard lights visible next to longer legends.
        const offset=twy.width/2+5+Math.max(0,(rwy.length-3)*.5);
        ap.signs.push({...R.pt(x-side*offset,v+side),angle,type:"hold",text:rwy,loc});
        if(ap.type==="nontowered"){
          // Numbered exits use the same connector ID on the chart, holding
          // sign, and yellow exit sign facing landings from the high end.
          ap.twyLabels.push({...R.pt(x+30,z-36),t:loc});
          if(x+25<hi)ap.signs.push({...R.pt(x+25,z-runway.width/2-5),angle:R.ang(Math.PI/2),type:"dir",text:loc+" →"});
        }
      }
    }
  }
}
export const FEET_PER_UNIT=22;
export function createAirport(id,selection={}) {
  const plan=runwayPlan(id,selection);
  const builders={KSQA:countyField,KSQF:buildKSQF,KSQT:buildKSQF,KSQM:municipalField,KSQR:delta=>buildKSQR(delta,true),KSQI:internationalField};
  const ap=builders[id](plan.delta);
  ap.defaultWind.dir=plan.number*10;
  if(id==="KSQI" || id==="KSQM"){
    for(const freq of Object.values(ap.freqs))freq.label=freq.label.replace(/^Squawk/,ap.shortName);
  }

  // Only signage and descriptions are renamed. Routing keys never change.
  function label(obj) {
    for (const [k,v] of Object.entries(obj)) {
      if (v && typeof v==="object") label(v);
      else if (typeof v==="string" && !["nodeId","path"].includes(k)) obj[k]=plan.text(v,true);
    }
  }
  label(ap);
  // The nearby approach facility is only on the panel in flights that
  // actually transition between advisory service and a local CTAF.
  if(ap.type==="nontowered" && selection.advisories){
    ap.freqs.approach={...AIRPORTS.KSQR.freqs.approach};
  }
  // Liberty is part-time in the training chart. Closing the tower changes
  // the service and published frequencies, never the pavement or pattern.
  // Never infer closure from silence on frequency.
  if(id==="KSQM" && selection.towerClosed){
    const R=makeRotator(ap.rotDeg);
    ap.towerClosed=true;
    ap.airspace="Class E";
    delete ap.airspaceRadiusNm;
    ap.description="Liberty Tower closed by schedule. Class E surface area. CTAF "+ap.freqs.tower.freq+". Published right traffic for Runway "+ap.activeRunway+".";
    ap.freqs={
      awos:{freq:ap.freqs.atis.freq,label:"Liberty AWOS",short:"AWOS"},
      ctaf:{freq:ap.freqs.tower.freq,label:"Liberty traffic",short:"CTAF"}
    };
    ap.nodes.inbound_north={...R.pt(-636,-678),hdg:R.hdg(135),altFt:2500,distNm:10,ground:false,area:"10 miles north · Inbound"};
    ap.nodes.entry_45={...R.pt(-161,-446),hdg:R.hdg(135),altFt:1000,distNm:3,ground:false,area:"45° to right downwind · Runway "+ap.activeRunway};
  }
  // The alternate Liberty layout uses the inboard connector, not the
  // full-length threshold at Mike. All map labels and hold signs use B16.
  if(id==="KSQM" && selection.intersection==="B16"){
    const R=makeRotator(ap.rotDeg);
    ap.taxiways.find(t=>t.id==="D").label="B16";
    ap.twyLabels.push({...R.pt(103,-74),t:"B16"});
    ap.nodes.hs_b16={...ap.nodes.hs_28r,...R.pt(120,-72),area:"Hold short Runway "+ap.activeRunway+" at Bravo 16"};
    ap.nodes.b16_lu={...ap.nodes.rwy_28r_lu,...R.pt(120-LEAD_RADIUS,-42),area:"Runway "+ap.activeRunway+" at Bravo 16"};
  }
  if(id==="KSQI" && selection.crosswindBank){
    ap.activeRunway=ap.runways[3].ends[0];
    ap.defaultWind.dir=parseInt(ap.activeRunway,10)*10;
  }
  addHoldingPositions(ap);
  for(const n of Object.values(ap.nodes)) {
    if(n.ground) n.altFt=0;
    n.y=n.altFt/FEET_PER_UNIT;
  }
  const circuit=ap.type==="nontowered"?["upwind_30","cross_30","dw_30","dw_30_ext","base_30","final_30"]:
    ["upwind_28r","crosswind","dw_mid","dw_ext","base_28r","final_28r"];
  circuit.forEach((key,i)=>{
    const {x,y,z,hdg}=ap.nodes[key];
    ap.patternLoop[i+1]={x,y,z,hdg};
  });
  if(ap.towerClosed)ap.type="nontowered";
  return ap;
}
export const AIRPORTS=Object.fromEntries(Object.keys(courseRunways).map(id=>[id,createAirport(id)]));

export const ATIS_LETTERS = [
  { code: "B", word: "Bravo" },
  { code: "D", word: "Delta" },
  { code: "F", word: "Foxtrot" },
  { code: "K", word: "Kilo" },
  { code: "M", word: "Mike" },
  { code: "R", word: "Romeo" },
  { code: "T", word: "Tango" },
  { code: "W", word: "Whiskey" },
];

export function randomWeather(airportId,ap=AIRPORTS[airportId]) {
  const atis = ATIS_LETTERS[Math.floor(Math.random() * ATIS_LETTERS.length)];
  const altWhole = 2992 + Math.floor(Math.random() * 28); // 29.92 - 30.19
  const altimeter = (altWhole / 100).toFixed(2);
  const windDir = ap.defaultWind.dir + (Math.floor(Math.random() * 3) - 1) * 10;
  const windSpd = ap.defaultWind.speed + Math.floor(Math.random() * 5);
  return {
    // The training observation is fixed in simulated time, including on replay.
    observedUTC: "1853",
    atisCode: atis.code,
    atisWord: atis.word,
    altimeter,
    windDir: ((windDir + 360) % 360) || 360,
    windSpd,
    temp: 16 + Math.floor(Math.random() * 8),
    dew: 4 + Math.floor(Math.random() * 6),
  };
}
