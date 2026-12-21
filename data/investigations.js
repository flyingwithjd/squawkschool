// Small index shared by the lesson figures and Flight Lab. The actual
// illustrations, practice cases and explanations load by subject on demand.
export const subjects = {
  air:"Airplane & performance", weather:"Weather", ops:"Flight operations", nav:"Navigation & instruments"
};
export const abilities = {
  notice:"Spot the hazard", verify:"Check the source", compute:"Work the numbers", decide:"Make the call"
};
const rows = [
  ["aileron","air","gl2/primary","Check the controls","verify"],
  ["angle","air","gl3/lift","Pitch and flight path","notice"],
  ["keel","air","gl3/stab","Keel effect","notice"],
  ["power","air","gl3/drag","Two different minimums","decide"],
  ["moment","air","gl5/effects","Balance as fuel burns","compute"],
  ["gradient","air","wx4/eff","Can you clear the ridge?","compute"],
  ["glide","air","gl9/terrain","Which field is in reach?","decide"],

  ["barb","weather","gl7/press","Read a wind barb","verify"],
  ["cover","weather","gl7/cloud","Find the ceiling","compute"],
  ["mass","weather","gl7/mass","Air over a new surface","notice"],
  ["freezing","weather","gl7/precip","The warm layer aloft","notice"],
  ["beam","weather","gl8/obs","What radar misses","verify"],
  ["timing","weather","gl8/taf","Which forecast applies?","verify"],
  ["margin","weather","gl10/wx","The space below a cloud","decide"],

  ["available","ops","gl4/tower","A shorter runway","compute"],
  ["closure","ops","gl4/kinds","A closure at midnight","verify"],
  ["directive","ops","gl11/ad","The next inspection","compute"],
  ["logbook","ops","gl11/maint","Read a logbook entry","verify"],
  ["taxi","ops","gl15/ground","A runway in the dark","decide"],
  ["chain","ops","gl16/hf","Break the accident chain","decide"],
  ["escape","ops","gl9/eft","After a power loss","notice"],

  ["fix","nav","gl14/gps","One fix, two screens","verify"],
  ["static","nav","gl13/block","A shared static port","notice"],
  ["modes","nav","gl16/auto","Armed or active?","notice"],
  ["avoid","nav","gl10/other","Time over a restriction","decide"],
  ["radial","nav","gl14/vor","Read the radial","verify"],
  ["horizon","nav","gl15/climb","A tilted horizon","notice"],
  ["fuel","nav","gl14/plan","Recheck the fuel","compute"]
];
export const investigations = Object.fromEntries(rows.map(([id,group,page,name,ability]) =>
  [id,{id,group,page,name,ability}]));
export function lookup(id) {
  return Object.hasOwn(investigations,id) ? investigations[id] : null;
}
