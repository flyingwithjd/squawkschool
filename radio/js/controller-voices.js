// The first six are Pocket TTS presets. The others use Kokoro's US English
// IDs. The IDs also distinguish these George and Michael recordings from
// the similarly named Kokoro voices.
export const controllers = Object.freeze({
  marius:"Marius", bill_boerst:"Bill Boerst", george:"George", jane:"Jane",
  mary:"Mary", michael:"Michael", af_kore:"Kore", af_river:"River",
  am_echo:"Echo", am_eric:"Eric", am_fenrir:"Fenrir", am_liam:"Liam",
  am_puck:"Puck", am_onyx:"Onyx"
});

const positions = ["tower","ground","approach","departure"];

// Reserve saved assignments first. If the student changed their own voice
// while away, only the conflicting controller needs a new assignment.
export function assignControllers(pilotVoice,saved) {
  const available=Object.keys(controllers).filter(id=>id!==pilotVoice);
  const roster={};
  for(const role of positions) {
    const index=available.indexOf(saved?.[role]);
    if(index!==-1)roster[role]=available.splice(index,1)[0];
  }
  for(const role of positions) {
    if(!roster[role])roster[role]=available.splice(Math.floor(Math.random()*available.length),1)[0];
  }
  return roster;
}

// All voices reuse the same phrase lookup. Only the requested speaker's MP3s
// are fetched. Marius retains the original filenames and browser cache.
export function controllerClip(voice,id) {
  return voice==="marius" || !Object.hasOwn(controllers,voice) ? id : "c1-"+voice+"-"+id;
}
