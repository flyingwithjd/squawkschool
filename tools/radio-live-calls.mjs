// Render inventory for additions to Squawk Radio. The main Radio Trainer
// voice library is shared unmodified. Run from the project root.
// node tools/radio-live-calls.mjs > "$stage/jobs.json"
// Use the school's offline voice workflow, package in the staging folder,
// then node tools/radio-live-calls.mjs --install "$stage"
import {readFileSync,writeFileSync,existsSync,copyFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {resolve} from "node:path";
import {frequencyFields} from "../radio-live/fields.js";
import {metroAtis} from "../radio-live/weather.js";
import {conditions,channelBook} from "../radio/data/frequency-calls.js";
import {extraLines} from "../radio-live/lines.js";

const hash=data=>createHash("sha256").update(data).digest("hex");
// Keep the chosen takes consistent across offline rebuilds.
const selected={
  "KSQX/tr-skylane4kv.toGround.toStrip": 31,
  "KSQX/tr-visionjet19z.toGround.rampCall": 31,
  "KSQX/tr-bonanza.toTower.turnTouch": 31,
  "KSQX/tr-visionjet7bw.toTower.launchStrip": 43,
  "KSQX/tr-skylane8qv.toGround.toStrip": 59,
  "KSQX/tr-cirrus.toTower.takeoffV": 59,
  "KSQX/tr-bonanza.toGround.mike": 31,
  "KSQX/departure.direct": 43,
  "KSQM/tr-bonanza.fromTower.cancel": 59,
  "KSQA/tr-bonanza.aroundV": 31,
  "KSQA/tr-diamond.radio": 31,
  "KSQA/tr-mooney.radioAlt": 31,
  "KSQA/tr-skyhawk.radioAlt": 43,
  "KSQA/tr-skyhawk.second": 31,
  "KSQM/departure.active": 59,
  "KSQM/departure.altitude": 59,
  "KSQM/departure.byright50": 31,
  "KSQM/departure.confirm": 43,
  "KSQM/departure.direct": 31,
  "KSQM/departure.down2000": 31,
  "KSQM/departure.down3000": 59,
  "KSQM/departure.down4000": 43,
  "KSQM/departure.hold3500": 31,
  "KSQM/departure.initial350-3000": 43,
  "KSQM/departure.left180": 59,
  "KSQM/departure.left230": 59,
  "KSQM/departure.left290": 59,
  "KSQM/departure.left310": 31,
  "KSQM/departure.left320": 31,
  "KSQM/departure.left90": 31,
  "KSQM/departure.level": 59,
  "KSQM/departure.noFactor": 31,
  "KSQM/departure.reportLevel": 59,
  "KSQM/departure.resume": 31,
  "KSQM/departure.right110": 31,
  "KSQM/departure.right20": 59,
  "KSQM/departure.right210": 43,
  "KSQM/departure.right240": 43,
  "KSQM/departure.right290": 59,
  "KSQM/departure.right30": 43,
  "KSQM/departure.right50": 31,
  "KSQM/departure.see": 59,
  "KSQM/departure.terminate": 31,
  "KSQM/departure.terminate2": 43,
  "KSQM/departure.thanks": 31,
  "KSQM/departure.up2000": 43,
  "KSQM/departure.wind0": 43,
  "KSQM/departure.wind1": 31,
  "KSQM/departure.wind2": 59,
  "KSQM/tower.afterLeft": 31,
  "KSQM/tower.afterStraight": 43,
  "KSQM/tower.altimeter": 43,
  "KSQM/tower.askLocal": 31,
  "KSQM/tower.askLocal_1": 31,
  "KSQM/tower.askShort": 59,
  "KSQM/tower.circleCheck": 43,
  "KSQM/tower.clearAndAsk_v0": 31,
  "KSQM/tower.delayedReport": 31,
  "KSQM/tower.departureIntend": 59,
  "KSQM/tower.downwindPlan_v0": 43,
  "KSQM/tower.exitOnly_1": 31,
  "KSQM/tower.holdHeading": 43,
  "KSQM/tower.immediate": 59,
  "KSQM/tower.immediate_1": 43,
  "KSQM/tower.leftNow": 59,
  "KSQM/tower.leftOrbit": 59,
  "KSQM/tower.outboundCheck_1": 43,
  "KSQM/tower.parkGround": 31,
  "KSQM/tower.patternInstead": 43,
  "KSQM/tower.radar4263": 43,
  "KSQM/tower.radarOffer": 31,
  "KSQM/tower.radarRelease2": 43,
  "KSQM/tower.radio": 43,
  "KSQM/tower.radio_2": 31,
  "KSQM/tower.readyExit": 43,
  "KSQM/tower.released_v0": 59,
  "KSQM/tower.repeatCode": 43,
  "KSQM/tower.sayApproach": 31,
  "KSQM/tower.sayApproach_1": 59,
  "KSQM/tower.short_v0": 31,
  "KSQM/tower.verifyDeparture": 59,
  "KSQM/tower.windLand1": 59,
  "KSQM/tr-bonanza.fromTower.clearV": 59,
  "KSQM/tr-bonanza.fromTower.wind2": 59,
  "KSQM/tr-bonanza.toDeparture.copy": 31,
  "KSQM/tr-bonanza.toDeparture.out": 31,
  "KSQM/tr-bonanza.toTower.northReady": 59,
  "KSQM/tr-bonanza.toTower.southRead": 31,
  "KSQM/tr-bonanza.toTower.southReady": 43,
  "KSQM/tr-cherokee.fromTower.clearV": 43,
  "KSQM/tr-cherokee.toDeparture.copy": 31,
  "KSQM/tr-cirrus.toTower.takeoffV": 43,
  "KSQM/tr-diamond.toGround.taxiV": 31,
  "KSQM/tr-diamond.toTower.windCheck": 31,
  "KSQM/tr-mooney.fromTower.north": 31,
  "KSQM/tr-mooney.fromTower.wind2": 31,
  "KSQM/tr-mooney.toDeparture.copy": 31,
  "KSQM/tr-mooney.toTower.southRead": 31,
  "KSQM/tr-skyhawk.toGround.location": 43,
  "KSQM/tr-skyhawk.toTower.readyClosedV": 31,
  "KSQT/tr-bonanza.baseV": 59,
  "KSQT/tr-bonanza.inboundTouch": 31,
  "KSQT/tr-bonanza.thanks": 59,
  "KSQT/tr-diamond.radio": 31,
  "KSQT/tr-mooney.radioAlt": 31,
  "KSQT/tr-skyhawk.distanceCheck": 31,
  "KSQT/tr-skyhawk.radioAlt": 43,
  "KSQT/tr-skyhawk.thanks": 31
};
const jobs=[];
for(const field of frequencyFields){
  const original=channelBook(field),extra=extraLines(field);
  if(field.metro){
    for(const line of extraLines({...field,metro:false}).values())original.set(line.key,line);
    for(const i of conditions.keys()){
      const {take,tts}=metroAtis(field,i);
      extra.set(take,{key:take,text:tts,voice:"atis"});
    }
  }
  for(const line of extra.values()){
    if(!field.metro&&original.has(line.key))throw Error("Overwriting "+line.key);
    if(line.alternateFor){
      const orig=extra.get(line.alternateFor)||original.get(line.alternateFor);
      if(!orig||orig.station!==line.station||orig.voice!==line.voice||orig.target!==line.target||orig.who!==line.who)
        throw Error("Wrong speaker for "+line.key);
    }
    const key=field.id+"/"+line.key;
    const {voice}=line;
    const script=key==="KSQX/departure.direct"?line.text.replace(/\bresume\b/gi,"ree-zoom"):line.text;
    const text=script.replaceAll("’","'").replace(/\bCirrus six\b/ig,"Cirrus, six").replace(/\bread back/ig,"reed back");
    const seed=selected[key]??(voice==="James"?17:7);
    const id="live"+hash([voice,text,seed].join("|")).slice(0,14);
    jobs.push({id,voice,role:"squawk",text,key,seed});
  }
}
if(process.argv[2]==="--install"){
  const audio=resolve(process.argv[3],"radio/audio/");
  const name=JSON.parse(readFileSync(resolve(process.argv[3],"radio/data/recordings.js"),"utf8").split(" = ")[1].split(";")[0]).squawk;
  const records=JSON.parse(readFileSync(resolve(audio,name+".json"),"utf8"));
  if(Object.keys(records).length!==jobs.length)throw Error("Unexpected count");
  for(const job of jobs){
    const id=records[job.key];
    if(!/^takes\/rt[a-f0-9]{16}$/.test(id))throw Error("No take for "+job.key);
    const file=resolve(audio,id+".mp3");
    if(!id.endsWith(hash(readFileSync(file)).slice(0,16)))throw Error("Check "+id);
    if(!existsSync("radio/audio/"+id+".mp3"))copyFileSync(file,"radio/audio/"+id+".mp3");
  }
  writeFileSync("radio-live/takes.js","// Generated from tools/radio-live-calls.mjs · "+hash(JSON.stringify(jobs))+"\nexport const liveTakes = "+JSON.stringify(records,null,2)+";\n");
  console.log(jobs.length,"transmissions installed");
}else console.log(JSON.stringify(jobs));
