// Match questions to existing course material. Hints guide ranking and the
// first activity. Never infer aircraft performance, legal minima or a go/no-go.
const flight = (id, title) => [title, "./radio/?flight=" + id];
const tower = flight("municipal-arrival", "Make your first call to Tower");
const traffic = flight("sqf-inbound", "Announce your entry to downwind");
const crossing = flight("sqr-holdshort-hs1", "Read back a hold-short instruction");
const activities = new Map([
  ["flight lab", ["Flight Lab", "#/flight"]],
  ["radio trainer", ["Radio Trainer", "./radio/"]],
  ["radio practice", ["Radio Trainer", "./radio/"]],
  ["landing challenge", ["Landing Challenge", "./landing/"]],
  ["checklists", ["Cessna 172S checklists", "#/procedures"]],
  ["practice checklists", ["Cessna 172S checklists", "#/procedures"]],
  ["preflight checklist", ["Cessna 172S checklists", "#/procedures"]],
  ["skill checks", ["Flight Lab skill checks", "#/flight/checks"]],
  ["glossary", ["Glossary", "#/glossary"]]
]);

// These run on normalized student language, before word-by-word matching.
// Keep similar requests distinct, e.g. reading a report vs. weather minima.
const requests = [
  [/^(?:know if i |how (?:can|do) i (?:know|tell) if i )?can (?:i )?(?:fly|go) vfr(?: today| in this weather)?$/, ["gl10/wx","gl8/metar"],"vfr minimums"],
  [/^(?:how (?:can|do) i )?(?:calculate|find|work out) (?:my |the )?crosswind(?: component)?$/, ["wx1/comp","wx1/lim"]],
  [/^(?:how (?:can|do) i )?(?:read|decipher|decode|interpret) (?:the |a |an )?metar$/, ["gl8/metar","gl8/catgame"]],
  // “Minimum fuel” is also a named radio advisory. Keep the planning rule
  // nearby without replacing that definition with a reserve calculation.
  [/^(?:whats (?:the )?)?(?:atc )?minimum fuel(?:$| (?:advisory|call|declaration|emergency|vs emergency|on the radio|atc)\b)|\b(?:declare|report|say|tell atc|advise atc) (?:about )?minimum fuel\b/, ["ad2/sbt","rg3/fuel"]],
  [/^(?:how much (?:gas|fuel) (?:do i|should i|will i|must i|do we|should we) (?:need|bring|carry|take|have)|how much fuel is required|how long (?:does|should) my fuel (?:need to )?last|(?:whats (?:the )?)?minimum (?:vfr fuel|fuel (?:required|requirements?|reserves?|for|to|at|by|day|night|vfr))|(?:day|night|vfr|day vfr|night vfr) fuel reserves?|fuel (?:required|requirements?|reserves?))\b/, ["rg3/fuel","gl14/calc","gl14/plan"], "fuel reserve"],
  [/^(?:calculate|work out|plan|figure out) (?:my )?fuel (?:burn|use|consumption|for a trip)/, ["gl14/calc","gl14/plan","rg3/fuel"], "fuel planning"],
  [/\b(?:talk to|call|contact|speak to|check in with|what (?:do|should) i say to|first call to) (?:the |a |an )?(?:control )?(?:tower|towered airport|atc|air traffic control|controller)\b|^tower (?:calls?|communications?)$/, ["rc1/tech","ap7/twr"], null,tower],
  [/^(?:practice )?(?:radio calls?|radio trainer|radio practice|radio communication|talk on the radio)$/, ["rc1/tech","rc1/call"],null,["Radio Trainer","./radio/"]],
  [/\b(?:what (?:do|should) i say (?:on|at)|announce (?:on|at)|call (?:on|at)|talk (?:on|at)|radio calls? (?:on|at)) (?:the |a |an )?(?:ctaf|untowered|non towered)\b|^ctaf$/, ["ap7/ctaf","rc1/call"],null,traffic],
  [/^(?:(?:enter|join) (?:the )?downwind|45 (?:degree )?entry|downwind entry)/, ["ap7/entry","gl4/entry"],null,traffic],
  [/^((?:where (?:do|should) i )?(?:hold short|stop (?:before|at) (?:a |the )?runway)|taxi clearance)\b/, ["ap3/hold","ap7/twr"],"hold short",crossing],
  [/\b(?:how (?:far|close|high|low) (?:do|does|should|can|must)|how (?:far|close) (?:from|to)|how much (?:room|space|distance)|stay away from)\b.*\bclouds?\b|^cloud (?:distance|separation|clearances?)$/, ["gl10/wx","gl7/cloud"],"cloud clearance"],
  [/^(?:how (?:can|do) i (?:find|tell|know|calculate)|identify|find|calculate|figure out) (?:the )?(?:cloud )?ceiling\b/, ["gl8/metar","gl7/cloud"],"cloud cover"],
  [/^(?:why (?:do|does|can|would|will)|can) .*\bstall\b.*\bturn(?:s|ing)?\b|^stall speed (?:in|during) a turn$/, ["gl3/load","fl3/stall"],"angle of attack"],
  [/^(?:why (?:do|does|can|would|will) (?:a |an |the |my )?(?:wing|wings|plane|planes|airplane|airplanes|aircraft) stall|what causes (?:a )?stall)$/, ["gl3/lift","fl3/stall"],"angle of attack"],
  [/^(?:why (?:do|does|is) (?:a |an |the |my )?(?:plane|airplane|aircraft) (?:pull|turn|yaw|pulling|turning|yawing) (?:to the )?left|why (?:do i )?need right rudder)/, ["gl3/left"]],
  [/^(?:how (?:do|can) i )?(?:calculate|find|work out) (?:my |the )?(?:center of gravity|cg|weight and balance|weight balance)$/, ["gl5/calc","gl5/terms"],"cg calculation"],
  [/^(?:land (?:with|in) (?:a )?crosswind|crosswind landing|how (?:do|can) i handle (?:a )?crosswind)$/, ["fl8/xwind","wx1/comp"],null,["Fly a crosswind landing","./landing/high-mesa"]],
  [/^(?:when (?:should|do|can|must) i )?go around\b/, ["fl4/dec","fl4/exec"]]
];

// FAA AIM 7-1, METAR sky condition. Interpret only an isolated layer.
// A digit group of 000 can describe an obscuration. Never label a single
// group the ceiling or decode an entire METAR as if it were one layer.
const layers = {few:"Few",sct:"Scattered",bkn:"Broken",ovc:"Overcast"};
const weather = /^(?:(?:few|sct|bkn|ovc|vv)\s?\d{3}(?:tcu|cb)?|(?:\d{3}|vrb)\d{2,3}(?:g\d{2,3})?kt|(?:p|m)?\d+sm|a[23]\d{3})$/;
export function lookupTarget(query) {
  if (!query || query.length>400) return {};
  const tool=activities.get(query);
  if (tool) return {tool};
  const code=query.replace(/^(?:(?:read|decode|interpret) |metar )/,"");
  const layer=/^(few|sct|bkn|ovc)\s?(\d{3})$/.exec(code);
  if (layer && Number(layer[2])) {
    const height=(Number(layer[2])*100).toLocaleString("en-US");
    return {pages:["gl8/metar","gl7/cloud"], example:"cloud cover",
      preview:layers[layer[1]]+" layer at "+height+" ft above ground · "+layer[2]+" × 100 ft"};
  }
  for(const [pattern,pages,example,practice] of requests){
    if(pattern.test(query))return {pages,example,practice};
  }
  // Match an isolated code or the opening of a weather report. A complete
  // question that quotes a METAR may be testing a wholly different skill.
  if(/^(?:taf$|taf (?:amd |cor )?[a-z0-9]{4} \d{6}z\b)/.test(query))return {pages:["gl8/taf"],example:"taf"};
  const fragments=code.replace(/^taf /,"").split(" ");
  const onlyWeather=fragments.every(token=>weather.test(token));
  if(onlyWeather && (code.startsWith("taf ") || fragments.includes("p6sm")))return {pages:["gl8/taf"],example:"taf"};
  if(onlyWeather || /^(?:metar|speci)$|^(?:(?:metar|speci) )?[a-z0-9]{4} \d{6}z\b/.test(query)) {
    return {pages:["gl8/metar"],example:/\b(?:few|sct|bkn|ovc)\s?\d{3}/.test(query)?"cloud cover":null};
  }
  return {};
}
