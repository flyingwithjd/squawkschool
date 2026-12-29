import {towerAtis,weatherReport} from "../radio/data/regional.js?v=33d76644fd";

// The observation, field strip, readback checks, wind checks and recording
// all describe the same simulated conditions. The pilot can leave the
// broadcast at any point. Traffic keeps moving on the other frequencies.
export function observation(w){
  const f=w.field,wx=w.weather,key=f.tower?"atis":"awos";
  if(f.tower&&wx.atisWord==="Hotel"){
    // Only use letters covered by both the municipal ATIS and controllers.
    // Keep the wind group and its recorded wind-check response intact.
    const index=w.seed%2,book=w.air.book;
    wx.atisWord=index?"Foxtrot":"Bravo";wx.atisCode=wx.atisWord[0];
    for(const prefix of ["ground.code","tower.check"])book.set(prefix+w.info,book.get(prefix+index));
  }
  Object.assign(wx,{observedUTC:"1853",windSpd:wx.windSpeed,temp:19,dew:6,altimeter:"30.01",ceiling:null});
  const station=w.airport.freqs[key];
  const broadcast=()=>{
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
    if(w.station!==q.station||w.done)return;
    w.air.put(q.key,{tag:"weather",priority:3,delay,life:40,end:()=>repeat(1.3)});
  };
  repeat(.1);
}
