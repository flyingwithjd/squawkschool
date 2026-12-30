// node tests/radio-live-home.mjs
import assert from "node:assert/strict";
import {airportDiagram} from "../radio-live/airport-diagram.js";
import {practiceGroups} from "../radio-live/home.js";
import {available,frequencyFields,Flight} from "../radio-live/flight.js";
import {ends,forecasts,inUse} from "../radio-live/runways.js";
import {pilot} from "./radio-live-driver.mjs";

let options=0,starters=0,observations=0;
for(const field of frequencyFields){
  const id=field.id;
  const svg=airportDiagram(field);
  assert.match(svg,/^<svg /);
  assert.ok(!/undefined|NaN|Infinity|<script/i.test(svg));
  const ids=[...svg.matchAll(/<text [^>]*>([^<]+)<\/text>/g)].map(m=>m[1].replace(/^0/,""));
  assert.deepEqual(ids.sort(),ends[id].map(r=>r.rw).sort(),id);
  const groups=practiceGroups(field);
  assert.deepEqual(groups.map(g=>g.id),["free","taxi","departure","pattern","arrival"]);
  assert.deepEqual(groups[1].goals.map(m=>m.id),field.metro?["taxi","taxi-in","exit-crossing"]:["taxi","taxi-in"]);
  assert.deepEqual(new Set(groups.flatMap(g=>g.goals)),new Set(available(id)));
  for(const {wind,speed} of forecasts(id)){
    const flight=new Flight({field:id,wind,seed:2});
    assert.equal(flight.world.weather.windDir,wind);
    assert.equal(flight.world.field.ops.heading,inUse(id,wind,speed).heading);
    observations++;
  }
  for(const m of available(id)){
    options++;
    for(const start of m.free?["hold","arrival","ramp","inbound"]:[m.start]){
      const opts={field:id,mission:m.id,start,seed:7};
      const flight=new Flight(opts), w=flight.world;
      const expected=field.tower?(["ramp","clear"].includes(start)&&m.id!=="exit-crossing"?"ground":"tower"):"ctaf";
      assert.equal(w.start,start);
      assert.equal(w.tuned,expected);
      assert.ok(flight.help().example,id+" "+m.id);
      assert.ok(!flight.title.match(/undefined|NaN/));
      assert.ok(flight.com.onChannel);
      // Deliberately monitor a different channel before taking over.
      // The first student call must use the station for this start.
      const listener=pilot(opts,31);
      listener.flight.changeStation(field.tower?(expected==="tower"?"ground":"tower"):"122.825");
      listener.join();
      assert.equal(listener.w.tuned,expected,id+" "+m.id);
      assert.equal(listener.w.own.phase,w.own.phase);
      assert.ok(listener.flight.com.onChannel);
      starters++;
    }
  }
}
console.log({options,starters,observations});
