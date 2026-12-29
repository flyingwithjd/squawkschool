// The same evidence belongs with the lesson, the check and the follow-up.
// Keep the layer boundaries and units visible before any answer is revealed.
export const classEWeather = {
  title:"Class E · VFR weather minimums",
  headings:["Altitude (MSL)","Below 10,000 ft","10,000 ft and above"],
  rows:[["Flight visibility","3 SM","5 SM"],["Below clouds","500 ft","1,000 ft"],["Above clouds","1,000 ft","1,000 ft"],["Horizontally from clouds","2,000 ft","1 SM"]]
};

// FAA-H-8083-2A, Fig. 4-1. Use the same cells as the full interactive matrix.
export const riskLevels = [
  ["High", "High", "Serious", "Medium"],
  ["High", "Serious", "Medium", "Low"],
  ["Serious", "Medium", "Medium", "Low"],
  ["Medium", "Medium", "Medium", "Low"]
];
export const riskComparison = {
  title:"Risk matrix · likelihood and severity",
  headings:["Likelihood","Catastrophic","Critical"],
  rows:["Probable","Occasional","Remote","Improbable"].map((label,i)=>[label,...riskLevels[i].slice(0,2)])
};
