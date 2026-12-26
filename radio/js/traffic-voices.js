// Cast the calling aircraft, never another pilot mentioned in the message.
// Voices belong to exactly one aircraft type. The flight seed selects a
// recorded take once per type, including after a reload or a replay.
import {visitors,bonanza44,skyhawk512,twin,diamond} from "../data/traffic.js?v=ca0d48736e";
import {recordingKey} from "./voice-info.js?v=ca0d48736e";

export const pilotVoicesByModel={
  sf50:["Roscoe","Allen"], c172:["Hannah","Jeremy_Q"], pa28:["LC"],
  bonanza:["Sir_TJ"], sr22:["MrHat"], da42:["Hillbilly_Jim"],
  s2c:["af_aoede"], cub:["Glenn"], mooney:["af_jessica","Lara"]
};
const cast=new Map([...visitors,bonanza44,skyhawk512].map(actor=>[
  recordingKey(actor.spoken),{model:actor.model,offset:actor===skyhawk512?1:0}
]));
const diamondID=recordingKey(diamond.spoken);
cast.set(diamondID,{model:diamond.model,id:recordingKey(twin.spoken)});
const drillCast=new Map([
  ["cherokee three alfa",{model:"pa28"}],
  ["skyhawk five two delta",{model:"c172"}],
  ["skyhawk four tango",{model:"c172",offset:1}]
]);

export function trafficPilot(words,drill=false,seed=0){
  const call=words.match(/^[^,]+ traffic,\s*(.+)/i)?.[1];
  if(!call)return null; // Narration shares the traffic volume control.
  const caller=recordingKey(call);
  const matches=[...cast,...(drill?drillCast:[])].filter(([id])=>caller.startsWith(id+" "));
  if(matches.length!==1)return null;
  const [[name,{model,offset=0,id=name}]]=matches;
  const voices=pilotVoicesByModel[model];
  if(!voices?.length)return null;
  // Independent parts of the seed keep multi-voice aircraft from always
  // appearing in the same pairs. Two Skyhawks use opposite slots.
  const shift={sf50:0,c172:8,mooney:16}[model]??0;
  const slot=((seed>>>shift)+offset)%voices.length;
  return {id,model,voices,slot,voice:voices[slot]};
}

export function checkCast(pilots){
  const owners=new Map();
  for(const {voice,id} of pilots){
    if(!voice)throw Error("Missing voice for "+id);
    if(owners.has(voice) && owners.get(voice)!==id){
      throw Error(voice+" assigned to both "+owners.get(voice)+" and "+id);
    }
    owners.set(voice,id);
  }
}
