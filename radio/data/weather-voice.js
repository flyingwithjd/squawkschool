import {DIGITS_TTS,spellString} from "../js/callsign.js?v=a9a436c6c2";

// Each receiver plays one consistent station voice. Record whole observations
// with their labels and a quiet interval between digits. Small pieces are retained
// for unusual winds, alternate times and exercise runway overrides.
const digits=n=>spellString(String(n),{tts:true});
function inventory(atis){
  const bank={};
  function add(key,words) {
    bank[words]=(atis?"wx4-tower-":"wx4-field-")+key;
  }
  DIGITS_TTS.forEach((word,i)=>add(String(i),word));
  for(const word of ["zulu","wind","at","temperature","altimeter"])add(word,word);
  add("dew","dew point");
  add("time","one eight five three zulu");
  for(let n=16;n<=23;n++)add("temp"+n,"temperature "+digits(n));
  for(let n=4;n<=9;n++)add("dew"+n,"dew point zero "+digits(n));
  for(let n=2992;n<=3019;n++)add("pressure"+n,"altimeter "+digits(n));
  // One uninterrupted wind group for each station's normal range.
  for(const [heading,min] of (atis?[[100,9],[130,9],[210,5],[220,9],[280,9],[320,5]]:[[240,4],[300,8],[320,5]])){
    for(const dir of [heading-10,heading,heading+10]){
      for(let spd=min;spd<min+5;spd++){
        add("wind"+dir+"-"+spd,"wind "+digits(String(dir).padStart(3,"0"))+" at "+digits(spd));
      }
    }
  }
  if(atis){
    for(const word of ["bravo","delta","foxtrot","kilo","mike","romeo","tango","whiskey"]){
      for(const name of ["squawk regional","liberty municipal","squawk international"]){
        add(name.replace(/^squawk | municipal$/,"")+"-"+word,name+" information "+word);
      }
      add("advise-"+word,"advise on initial contact you have information "+word);
    }
    add("conditions","visibility one zero sky clear");
    add("visual","visual approaches in use");
    add("split13","landing runway one three left departing runway one three right");
    add("split22","landing runway two two right departing runway two two left");
    add("split13C","landing runway one three left departing runway two two center");
    add("split22C","landing runway two two right departing runway two two center");
    add("lahso","land and hold short operations in effect");
    for(const n of [10,22,28]){
      add("parallel"+n,"landing and departing runways "+digits(n)+" right and "+digits(n)+" left");
    }
    add("single21","landing and departing runway two one");
    add("single32","landing and departing runway three two");
    add("parallel","landing and departing runways");
    add("single","landing and departing runway");
    add("and","right and");
    add("left","left");
    add("hold","read back all runway hold short instructions");
  }else{
    add("liberty","liberty municipal automated weather observation");
    add("butler","butler county automated weather observation");
    add("twin","twin star automated weather observation");
    add("field","squawk field automated weather observation");
    add("visibility","visibility one zero");
    add("ceiling","clear below one two thousand");
  }
  return bank;
}
export const weatherVoice={awos:inventory(false),atis:inventory(true)};
