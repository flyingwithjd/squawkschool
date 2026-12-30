// Inventory only. Use the same approved station and pilot voices as the
// course. Complete visitor transmissions preserve cadence and call signs.
// Only the student address is variable, using the station's existing bank.
import {copyFileSync,existsSync,readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {createHash} from "node:crypto";
import {frequencyFields,channelBook} from "../radio/data/frequency-calls.js";

// Selected takes keep the controller consistent across instructions.
// The default seed stays stable for all other transmissions.
const selected={
  "KSQM/tower.arrivalStraight":43,
  "KSQM/tower.check0":31,
  "KSQM/tower.check1":31,
  "KSQM/tower.check2":31,
  "KSQM/tower.enterPattern":31,
  "KSQM/tower.enterStraight":61,
  "KSQM/tower.reportThree":61,
  "KSQM/tower.checkReady":11,"KSQM/tower.short":11,"KSQM/tower.exit":11,
  "KSQM/tr-bonanza.toTower.ready":11,"KSQM/tr-mooney.toTower.land":11,"KSQM/tr-mooney.toTower.takeoff":11,
  "KSQM/tr-mooney.toTower.right":11,
  "KSQM/tower.takeoffCheck":19,"KSQM/tower.squawkVFR":19,"KSQM/tr-bonanza.fromTower.clear":19,
  "KSQM/tr-mooney.toTower.hold":19,"KSQM/tr-cirrus.fromTower.extend":19,"KSQM/tr-skyhawk.toTower.hold":19,
  "KSQM/tr-diamond.toTower.land":19,"KSQM/tr-diamond.toTower.closed":19,"KSQM/tr-diamond.toTower.overhead":19,
  "KSQA/tr-skyhawk.wait":19,"KSQT/tr-cirrus.rolling":19,"KSQT/tr-skyhawk.final":19,
  "KSQT/tr-skyhawk.mile":19,"KSQT/tr-skyhawk.rolling":19,"KSQT/tr-skyhawk.overhead":19,
  "KSQM/tower.repeatShort":23,"KSQM/tower.clearClosed":23,"KSQM/tower.option":23,
  "KSQM/tower.waitLand":23,"KSQM/tower.handoff":23,"KSQM/tower.traffic-tr-diamond":23,
  "KSQM/tr-cherokee.toTower.overhead":23,"KSQM/tr-bonanza.toTower.readyClosed":23,"KSQM/tr-bonanza.toGround.taxi":23,
  "KSQM/tower.clearStraight":29,"KSQM/tower.cancelInPosition":29,"KSQM/tower.cross":29,
  "KSQM/tower.shortOK":29,"KSQM/tower.baseFull":29,"KSQM/tower.exiting":29,
  "KSQM/tower.final":29,"KSQM/tower.follow-tr-mooney":29,"KSQM/tower.traffic-tr-cirrus":29,
  "KSQM/tower.follow-tr-cirrus":29,"KSQM/tr-mooney.fromTower.land":29,"KSQM/tr-cirrus.fromTower.clear":29,
  "KSQM/tr-diamond.fromTower.clear":29,
  "KSQM/tower.shortDepart":31,"KSQM/tower.shortBusy":31,"KSQM/tower.onCourse":31,
  "KSQM/tr-mooney.toTower.turn":31,"KSQM/tr-cirrus.toTower.mile":31,"KSQM/tr-skyhawk.toTower.turn":31,
  "KSQM/tower.intent":43,"KSQM/tower.land":43,"KSQM/tower.changeAck":43,
  "KSQM/tower.negativeLand":43,"KSQM/tr-cherokee.fromTower.enter":43,"KSQM/tr-mooney.fromTower.continue":43,
  "KSQM/tr-mooney.fromTower.takeoff":43,"KSQM/tr-mooney.fromTower.right":43,"KSQM/tr-cirrus.fromTower.out":43,
  "KSQM/tr-diamond.fromTower.turn":43,
  "KSQM/tower.wind0":59,"KSQM/tower.clearLeft":59,"KSQM/tower.trafficBase-tr-cherokee":59,
  "KSQM/tower.lineup-tr-skyhawk":59,
  "KSQM/tower.delayAck":61,"KSQM/tower.stay":61,"KSQM/tower.traffic-tr-mooney":61,
  "KSQM/tr-cherokee.toTower.out":61,"KSQM/tr-skyhawk.toTower.mile":61,"KSQT/tr-cirrus.final":61,
  "KSQM/tower.clearAndAsk":71,"KSQM/tower.goConfirm":71,"KSQM/tower.sayFull":71,
  "KSQM/tower.followingBase-tr-cirrus":71,"KSQM/tower.lineup-tr-diamond":71,"KSQM/tr-cherokee.fromTower.closed":71,
  "KSQM/tr-cirrus.fromTower.land":71,"KSQM/tr-diamond.fromTower.out":71,
};
const jobs=[],keys=new Set();
for(const field of frequencyFields){
  for(const line of channelBook(field).values()){
    const key=field.id+"/"+line.key;
    if(keys.has(key))throw Error("Duplicate frequency line "+key);
    keys.add(key);
    const voice=line.voice;
    const text=line.text.replaceAll("’","'").replace(/\bCirrus six\b/ig,"Cirrus, six")
      .replace(/\bread back/ig,"reed back").replace(/\bVFR\b/ig,"V F R");
    const seed=selected[key]??(voice==="James"?17:7);
    const id="fq"+createHash("sha256").update([voice,text,seed].join("|")).digest("hex").slice(0,14);
    jobs.push({id,voice,role:"frequency",text,key,seed});
  }
}
// Write jobs -> render with the existing speakers -> run
// package-radio-recordings.py inside a staging directory -> install here
// with --install <staging>. This leaves every course index unchanged.
if(process.argv[2]==="--install"){
  const root=resolve(process.argv[3],"radio"),json=path=>JSON.parse(readFileSync(path,"utf8"));
  const index=JSON.parse(readFileSync(root+"/data/recordings.js","utf8").split(" = ")[1].split(";")[0]).frequency;
  const table=json(root+"/audio/"+index+".json");
  if(Object.keys(table).length!==jobs.length)throw Error("Unexpected number of lines");
  for(const job of jobs){
    const take=table[job.key];
    if(!/^takes\/rt[a-f0-9]{16}$/.test(take))throw Error(job.key);
    const source=root+"/audio/"+take+".mp3";
    const hash=createHash("sha256").update(readFileSync(source)).digest("hex").slice(0,16);
    if(!take.endsWith(hash))throw Error(job.key);
    const dest="radio/audio/"+take+".mp3";
    if(!existsSync(dest))copyFileSync(source,dest);
  }
  const registry=createHash("sha256").update(JSON.stringify(jobs)).digest("hex");
  writeFileSync("radio/data/frequency-audio.js","// Generated via tools/radio-frequency.mjs · "+registry+"\nexport const frequencyTakes = "+JSON.stringify(table,null,2)+";\n");
  console.log(jobs.length+" complete transmissions installed.");
}else console.log(JSON.stringify(jobs));
