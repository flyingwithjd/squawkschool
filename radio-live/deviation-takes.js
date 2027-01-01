// A complete default callsign and the corresponding instruction-only
// take for custom registrations, recorded by both Tower controllers.
// Liberty and Summit use the same words, without a facility or digits.
export const deviationTakes={};
export const deviationMs={};
for(const [key,[hash,ms]] of Object.entries({
  "Nick":["55e08d9d486ddbe6",3886],
  "Nick/Skyhawk One Seven Two Sierra Papa":["acdb6d6e2eccc1d0",5618],
  "Nick/Skyhawk Two Sierra Papa":["f547a32c86669ed9",4866],
  "James":["b6c9a53535a7011f",3589],
  "James/Skyhawk One Seven Two Sierra Papa":["c9be679cf519ab14",7158],
  "James/Skyhawk Two Sierra Papa":["91ea76abcbd1ee7e",5940]
})){
  const id="takes/op"+hash;
  for(const airport of ["KSQM","KSQX"])deviationTakes[airport+"/"+key]=id;
  deviationMs[id]=ms;
}
