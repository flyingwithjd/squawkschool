// The compact hub directory and the full flight library must suggest the same
// next lesson, including checkpoints saved before the airport split.
export function flightSelection(stages,course,journey) {
  const stageOf=m=>stages.find(s=>s.lessons.includes(m?.id)) || stages.find(s=>s.id===m?.airportId);
  function nextFlight(store) {
    const saved=store.mode!=="checkride" && course.find(m=>m.id===store.resume?.id);
    if(saved) {
      // A pre-airport-school save may still be part way through a right-hand circuit.
      if(["KSQA","KSQT"].includes(saved.airportId) && (!store.resume.airportId || store.resume.airportId==="KSQF"))
        return saved.id===journey.id ? journey : {...saved,airportId:"KSQF"};
      return saved;
    }
    return course.find(m=>!store.missions[m.id]?.done) || course[0];
  }
  return {stageOf,nextFlight};
}
