// Stable page ids keep practice destinations independent of course order.
// Neither a detour nor returning from it gives reading or quiz credit.
import { S } from "./store.js?v=0307e35d86";

const routes = [
  ["gl4/legs ap7/ctaf rc1/tech", "sqf-pattern-first", "Make the calls from downwind to landing"],
  ["gl4/entry ap7/entry", "sqf-inbound", "Announce a 45° entry to downwind"],
  ["gl4/tower ap7/twr gl10/classes", "municipal-arrival", "Check in with Tower at Liberty"],
  ["ap3/twy rc1/call", "municipal-departure", "Request taxi and switch to Tower"],
  ["gl4/incursion ap3/hold ap3/hs", "sqr-holdshort-hs1", "Read back a hold-short instruction"],
  ["fl4/exec", "county-go-around", "Announce a go-around and rejoin the pattern"],
  ["fl8/normal", "valley", "Practice the flare at Valley"],
  ["wx1/comp fl8/xwind", "high-mesa", "Hold the centerline in a crosswind"],
  ["fl5/what fl5/fwd em1/fly", "harvest-field", "Manage excess height with the engine out"],
  ["fl8/short", "pine-hollow", "Plan your touchdown on a short runway"],
  ["gl5/terms gl5/calc gl5/wbgraph gl5/shift gl5/effects gl5/da gl5/perf gl5/tochart gl5/runway", "capstone", "See how your load changes the departure"],
  ["gl8/metar gl8/brief gl7/cloud gl14/wind gl14/calc gl14/plan gl14/xc", "capstone", "Plan a flight and adapt to a change in weather"]
];
const byPage = new Map(routes.flatMap(([keys,id,title]) => keys.split(" ").map(k=>[k,{id,title}])));
export function practiceLink(key) {
  const route = byPage.get(key);
  if (!route) return;
  const {id,title} = route;
  const source = "lesson="+encodeURIComponent(key);
  if (id === "capstone") {
    const log = S().fieldTrips?.capstone;
    return {type:"Course flight", href:"#/flight/trips/capstone",
      title: log?.finished ? "Review your flight decisions" : log?.marks?.length ? "Resume your cross-country flight" : title};
  }
  if (["valley","high-mesa","harvest-field","pine-hollow"].includes(id))
    return {type:"Landing Challenge", title, href:"./landing/"+id+"/?"+source};
  return {type:"Radio Trainer", title, href:"./radio/?flight="+id+"&"+source};
}
