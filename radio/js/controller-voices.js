// The first six are Pocket TTS presets. The others use Kokoro's US English
// IDs. The IDs also distinguish these George and Michael recordings from
// the similarly named Kokoro voices.
export const controllers = Object.freeze({
  marius:"Marius", bill_boerst:"Bill Boerst", george:"George", jane:"Jane",
  mary:"Mary", michael:"Michael", af_kore:"Kore", af_river:"River",
  am_echo:"Echo", am_eric:"Eric", am_fenrir:"Fenrir", am_liam:"Liam",
  am_puck:"Puck", am_onyx:"Onyx"
});

// The three lesson Towers have their own complete recordings. The generic
// phrase library remains available for standalone exercises and outages.
export const towerStations = Object.freeze({
  KSQM:{name:"James",displayName:"Jamie",airport:"Liberty",preview:"turn right base now, Runway three two, cleared to land."},
  KSQR:{name:"Jeffrey",airport:"Regional",preview:"Runway two eight right, cleared to land."},
  KSQI:{name:"Nick",airport:"International",preview:"Runway two two right, cleared to land."}
});
const towerBanks = new Map(Object.entries(towerStations).map(([id,station])=>
  [station.name,"tower-"+id.toLowerCase()]));
export function towerBank(voice) {
  return towerBanks.get(voice) || "tower";
}
// All Ground recordings, including the phonetic fallback, use the same speaker.
export const groundVoice="af_kore";
const TOWER_VOICE = "marius";
const positions = ["approach","departure"];

// Older saves may put Marius on another frequency. Reserve Tower first
// and restore every compatible assignment before filling any vacancies.
export function assignControllers(pilotVoice,saved,airportId) {
  const available=Object.keys(controllers).filter(id=>id!==pilotVoice && id!==TOWER_VOICE && id!==groundVoice);
  const roster={tower:towerStations[airportId]?.name || TOWER_VOICE,ground:groundVoice};
  for(const role of positions) {
    const index=available.indexOf(saved?.[role]);
    if(index!==-1)roster[role]=available.splice(index,1)[0];
  }
  for(const role of positions) {
    if(!roster[role])roster[role]=available.splice(Math.floor(Math.random()*available.length),1)[0];
  }
  return roster;
}

// All voices reuse the same phrase lookup. Only the requested speaker’s clips
// are fetched. Marius retains the original filenames and browser cache.
export function controllerClip(voice,id) {
  return voice==="marius" || !Object.hasOwn(controllers,voice) ? id : "c1-"+voice+"-"+id;
}
