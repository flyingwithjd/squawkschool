import {speakRunway} from "../radio/js/callsign.js?v=557c2abf23";
import {reportTake} from "./crew.js?v=557c2abf23";
import {conditions} from "../radio/data/frequency-calls.js?v=557c2abf23";
import {towerAtis,weatherReport} from "../radio/data/regional.js?v=557c2abf23";

const surface={observedUTC:"1853",temp:19,dew:6,altimeter:"30.01",ceiling:null};
// The complete weather take follows the same observed wind as Tower.
// Summit has its own ATIS and does not share Liberty’s information bank.
export function metroAtis(f,index,word=conditions[index].word){
  const {wind,speed}=conditions[index];
  const report=weatherReport({...surface,windDir:wind,windSpd:speed});
  const intro=`${f.name} information ${word}. `;
  const close=`. Read back all runway hold short instructions. Advise on initial contact you have information ${word}.`;
  const line=(wx,left,right,fiveL,fiveR)=>intro+wx+" Visual approaches in use. Landing Runway "+left+
    ". Departures on Runways "+left+" and "+right+". Intersection departures at Victor on Runways "+fiveL+" and "+fiveR+close;
  return {text:line(report.text,"32L","32R","5L","5R"),
    tts:line(report.tts,"three two left","three two right","five left","five right"),take:"atis."+index};
}

// Victor lies north of both 32s. Do not send departures back through
// their intersections or assign the 5s with a tailwind.
export const victorOpen=f=>!!f.metro&&f.rw==="32L"&&f.report.wind>=320;
export function fieldBroadcast(f,wx){
  const role=f.tower?"atis":"awos";
  const report=weatherReport(wx,role);
  const take=f.rw+"/"+role+"."+f.report.info;
  if(!f.tower){
    const intro=f.name+" automated weather observation. ";
    return {text:intro+report.text,tts:intro+report.tts,...f.rw===f.baseRw?{}:{take}};
  }
  if(victorOpen(f))return metroAtis(f,f.report.info,wx.atisWord);
  if(!f.parallel){
    const {text,tts}=towerAtis(wx,f.name).broadcast;
    // The original Liberty phrase bank has only Bravo and Foxtrot on
    // Runway 32. Use a full take for Hotel, as for all reciprocal reports.
    const segmented=f.rw==="32"&&["Bravo","Foxtrot"].includes(wx.atisWord);
    return {text:text.replace("runway 32","runway "+f.rw),
      tts:tts.replace("runway three two","runway "+speakRunway(f.rw)),...segmented?{}:{take}};
  }
  const line=(wxText,rw,other)=>`${f.name} information ${wx.atisWord}. ${wxText} Visual approaches in use. Landing Runway ${rw}. Departures on Runways ${rw} and ${other}. Read back all runway hold short instructions. Advise on initial contact you have information ${wx.atisWord}.`;
  return {text:line(report.text,f.rw,f.parallel.rw),tts:line(report.tts,speakRunway(f.rw),speakRunway(f.parallel.rw)),take};
}
export function recordedWeather(f,report){
  const wx={...surface,windDir:report.wind,windSpd:report.speed,atisWord:report.word};
  return {...fieldBroadcast({...f,report},wx),voice:f.tower?"atis":"awos"};
}

// The observation, field strip, readback checks, wind checks and recording
// all describe the same simulated conditions. The pilot can leave the
// broadcast at any point. Traffic keeps moving on the other frequencies.
export function observation(w){
  const f=w.field,wx=w.weather,key=f.tower?"atis":"awos";
  Object.assign(wx,surface,{windSpd:wx.windSpeed});
  const station=w.airport.freqs[key];
  const line={...fieldBroadcast(f,wx),role:key,station:key,speaker:station.label,key:"weather."+key};
  if(f.tower&&f.cast?.info)line.voiceClip=reportTake(f);
  w.air.book.set(line.key,line);
  return {...line,freq:station.freq};
}
export function listenToWeather(w){
  const q=w.observation;
  const repeat=delay=>{
    if(w.tuned!==q.station||w.done)return;
    // A retune cuts this recording. Only an uninterrupted broadcast
    // counts as a complete report, independent of the next radio cue.
    w.air.put(q.key,{tag:"weather",priority:3,delay,life:40,end:()=>{
      q.received=true;
      q.leftEarly=false;
      repeat(1.3);
    }});
  };
  repeat(.1);
}
