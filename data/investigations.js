// Small index shared by the lesson figures and Flight Lab. The actual
// illustrations, practice cases and explanations load by subject on demand.
export const subjects = {
  air:"Airplane & performance", weather:"Weather", ops:"Flight operations", nav:"Navigation & instruments"
};
export const abilities = {
  notice:"Spot the hazard", verify:"Check the source", compute:"Work the numbers", decide:"Make the call"
};
// For a multi-view page, the optional final number opens this illustration
// even if a previous visit left a different tab selected.
const rows = [
  ["aileron","air","gl2/primary","Check the controls","verify",2],
  ["angle","air","gl3/lift","Pitch and flight path","notice",2],
  ["keel","air","gl3/stab","Keel effect","notice",2],
  ["power","air","gl3/drag","Two different minimums","decide",2],
  ["moment","air","gl5/effects","Balance as fuel burns","compute"],
  ["gradient","air","wx4/eff","Can you clear the ridge?","compute",2],
  ["glide","air","gl9/terrain","Which field is in reach?","decide",1],

  ["barb","weather","gl7/press","Read a wind barb","verify",2],
  ["cover","weather","gl7/cloud","Find the ceiling","compute",3],
  ["mass","weather","gl7/mass","Air over a new surface","notice"],
  ["freezing","weather","gl7/precip","The warm layer aloft","notice",2],
  ["beam","weather","gl8/obs","Reading a radar beam","verify",2],
  ["timing","weather","gl8/taf","Which forecast applies?","verify",2],
  ["margin","weather","gl10/wx","The space below a cloud","decide",2],

  ["available","ops","gl4/tower","Intersection departure","compute"],
  ["closure","ops","gl4/kinds","Runway closure across midnight","verify"],
  ["directive","ops","gl11/ad","A recurring inspection","compute",1],
  ["logbook","ops","gl11/maint","Read a maintenance entry","verify",1],
  ["taxi","ops","gl15/ground","Taxi instructions at night","decide"],
  ["chain","ops","gl16/hf","Break the accident chain","decide",1],
  ["escape","ops","gl9/eft","Height after a power loss","notice",1],

  ["fix","nav","gl14/gps","Two navigation displays","verify",2],
  ["static","nav","gl13/block","A shared static port","notice",2],
  ["modes","nav","gl16/auto","Armed or active?","notice"],
  ["avoid","nav","gl10/other","Time over a restriction","decide",3],
  ["radial","nav","gl14/vor","Read the radial","verify",2],
  ["horizon","nav","gl15/climb","Bank angle at night","notice"],
  ["fuel","nav","gl14/plan","Recheck the fuel","compute",2]
];
export const investigations = Object.fromEntries(rows.map(([id,group,page,name,ability,pane]) =>
  [id,{id,group,page,name,ability,pane,lesson:pane?page+"/view/"+pane:page}]));
export function lookup(id) {
  return Object.hasOwn(investigations,id) ? investigations[id] : null;
}
