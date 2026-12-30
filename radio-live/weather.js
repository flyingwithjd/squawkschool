import {conditions} from "../radio/data/frequency-calls.js?v=bd57d5d5b4";
import {towerAtis,weatherReport} from "../radio/data/regional.js?v=bd57d5d5b4";

const surface={observedUTC:"1853",temp:19,dew:6,altimeter:"30.01",ceiling:null};
// The complete weather take follows the same observed wind as Tower.
// Summit has its own ATIS and does not share Liberty’s information bank.
export function metroAtis(f,index){
  const {word,wind,speed}=conditions[index];
  const report=weatherReport({...surface,windDir:wind,windSpd:speed});
  const intro=`${f.name} information ${word}. `;
  const close=`. Read back all runway hold short instructions. Advise on initial contact you have information ${word}.`;
  const line=(wx,left,right,fiveL,fiveR)=>intro+wx+" Visual approaches in use. Landing Runway "+left+
    ". Departures on Runways "+left+" and "+right+". Intersection departures at Victor on Runways "+fiveL+" and "+fiveR+close;
  return {text:line(report.text,"32L","32R","5L","5R"),
    tts:line(report.tts,"three two left","three two right","five left","five right"),take:"atis."+index};
}

// The observation, field strip, readback checks, wind checks and recording
// all describe the same simulated conditions. The pilot can leave the
// broadcast at any point. Traffic keeps moving on the other frequencies.
export function observation(w){
  const f=w.field,wx=w.weather,key=f.tower?"atis":"awos";
  if(f.tower&&!f.metro&&wx.atisWord==="Hotel"){
    // Only use letters covered by both the municipal ATIS and controllers.
    // Keep the wind group and its recorded wind-check response intact.
    const index=w.seed%2,book=w.air.book;
    wx.atisWord=index?"Foxtrot":"Bravo";wx.atisCode=wx.atisWord[0];
    for(const prefix of ["ground.code","tower.check"])book.set(prefix+w.info,book.get(prefix+index));
  }
  Object.assign(wx,surface,{windSpd:wx.windSpeed});
  const station=w.airport.freqs[key];
  const broadcast=()=>{
    if(f.metro)return metroAtis(f,w.info);
    if(f.tower)return towerAtis(wx,f.name).broadcast;
    const conditions=weatherReport(wx,"awos");
    const intro=f.name+" automated weather observation. ";
    return {text:intro+conditions.text,tts:intro+conditions.tts};
  };
  const line={...broadcast(),role:key,station:key,speaker:station.label,key:"weather."+key};
  w.air.book.set(line.key,line);
  return {...line,freq:station.freq};
}
export function listenToWeather(w){
  const q=w.observation;
  const repeat=delay=>{
    if(w.tuned!==q.station||w.done)return;
    // A frequency change cuts the weather call without running its end
    // callback. Only a complete report advances the coaching prompt.
    w.air.put(q.key,{tag:"weather",priority:3,delay,life:40,end:()=>{
      q.received=true;
      repeat(1.3);
    }});
  };
  repeat(.1);
}
