// Complete calls in each Ground voice. Unaddressed takes support custom registrations.
export const groundSafetyTakes={};
export const groundSafetyMs={};
for(const [key,[hash,ms]] of Object.entries({
  "am_onyx/ground.stopReason":["e9f3976504897c34",2344],
  "am_onyx/ground.stopReason/Skyhawk Two Sierra Papa":["fb325f114c6513a6",3803],
  "am_onyx/ground.stopReason/Skyhawk One Seven Two Sierra Papa":["be5a69552fa9ef39",4566],
  "am_onyx/ground.stopConfirm":["ebd8b968ffcbc5ea",2708],
  "am_onyx/ground.stopConfirm/Skyhawk Two Sierra Papa":["247015137dacb7e0",4300],
  "am_onyx/ground.stopConfirm/Skyhawk One Seven Two Sierra Papa":["3ad8cd1fcd9b235b",4997],
  "am_onyx/ground.stopHelp":["b468f1bc5c0eb650",3048],
  "am_onyx/ground.stopHelp/Skyhawk Two Sierra Papa":["558a3ac341896cdd",4639],
  "am_onyx/ground.stopHelp/Skyhawk One Seven Two Sierra Papa":["6f9f4fdedf6a4427",5378],
  "am_onyx/ground.deviation":["7930226997b0c4dc",3402],
  "am_onyx/ground.deviation/Skyhawk Two Sierra Papa":["18a03632b4c91b70",5102],
  "am_onyx/ground.deviation/Skyhawk One Seven Two Sierra Papa":["d5dfa7d1deb561f0",5797],
  "af_kore/ground.stopReason":["7b960395e07e69ab",2138],
  "af_kore/ground.stopReason/Skyhawk Two Sierra Papa":["c575177a66b81e9a",3983],
  "af_kore/ground.stopReason/Skyhawk One Seven Two Sierra Papa":["d1633631017df50f",4813],
  "af_kore/ground.stopConfirm":["a4e04b2001505c7c",2485],
  "af_kore/ground.stopConfirm/Skyhawk Two Sierra Papa":["fb5ecd404a1d31ec",4401],
  "af_kore/ground.stopConfirm/Skyhawk One Seven Two Sierra Papa":["f04d713d8214a475",5275],
  "af_kore/ground.stopHelp":["29c0f4b8e7cc7d3b",2893],
  "af_kore/ground.stopHelp/Skyhawk Two Sierra Papa":["7f7b2783448dd544",4858],
  "af_kore/ground.stopHelp/Skyhawk One Seven Two Sierra Papa":["1cfb8b0fa457a88a",5930],
  "af_kore/ground.deviation":["c21feb18308c661f",3515],
  "af_kore/ground.deviation/Skyhawk Two Sierra Papa":["ff52c00df2a33f40",5512],
  "af_kore/ground.deviation/Skyhawk One Seven Two Sierra Papa":["d939a3b242dc4ee3",6351]
})){
  const id="takes/op"+hash;
  groundSafetyTakes[key]=id;
  groundSafetyMs[id]=ms;
}
