import {centers} from "../viz/airframe-centers.js?v=ca0d48736e";
// C172S round and G1000 panels. A stationary training rig, not a flight or engine
// dynamics model. All units on this boundary are the ones printed on the panel.
// Source for the panel, run-up and markings: 172S POH §§2, 4 and 7, Fig 7-2.
export const fields = {
  baro:[2800,3100,1], dg:[0,359,1], obs:[0,359,1], ref:[-6,6,1],
  throttle:[800,2350,50], mixture:[50,100,5], trim:[-10,10,1], flaps:[0,30,10],
  roll:[-100,100,1],pitch:[-100,100,1],standby:[118000,136975,25],
  ignition:["L","R","BOTH"], master:true, alternator:true, avionics:true,
  nav:true, beacon:true, taxi:true, landing:true, strobe:true, pitot:true, pump:true,
  brake:true, standbyOn:true, bus2:true, mapRange:[1,10,1]
};
export const frequency=khz=>(khz/1000).toFixed(3);
export const heading=deg=>String(deg||360).padStart(3,"0")+"°";
export const pressure=hundredths=>(hundredths/100).toFixed(2);
export const openings=["Closed","⅛ in","¼ in","⅜ in","½ in","⅝ in","¾ in","⅞ in","1 in"];
export function parked(){
  return {baro:2992,dg:276,obs:270,ref:0,throttle:1000,mixture:100,trim:0,flaps:0,
    ignition:"BOTH",roll:0,pitch:0,master:true,alternator:true,avionics:true,
    nav:true,beacon:true,taxi:false,landing:false,strobe:false,pitot:false,pump:false,brake:true,
    active:121700,standby:118000,standbyOn:true,bus2:true,mapRange:5};
}
export function preferredPanel(){
  try{return localStorage.getItem("sqs.panel")==="g"?"g":"r"}catch{return "r"}
}
export function rememberPanel(panel){
  try{localStorage.setItem("sqs.panel",panel)}catch{}
}
// NAV III POH, electrical schematic. Model the loads used by this trainer.
// COM1 and the PFD are on the essential bus. The MFD is on avionics bus 2.
const comPower=s=>s.glass?s.master||s.standbyOn:s.master&&s.avionics;
// Clamp to real detents even for pointer, keyboard and scripted checklist input.
export function change(s,key,value){
  if(key==="flip")return comPower(s) ? {...s,standby:s.active,active:s.standby}:s;
  if(!Object.hasOwn(fields,key)||(key==="flaps"&&!s.master))return s;
  if(s.glass&&((key==="standby"&&!comPower(s))||(key==="mapRange"&&!(s.master&&s.bus2))))return s;
  const f=fields[key];
  if(f===true)value=Boolean(value);
  else if(key==="ignition"){if(!f.includes(value))return s}
  else{
    if(!Number.isFinite(value))return s;
    if(key==="obs"||key==="dg") value=((value%360)+360)%360;
    value=Math.max(f[0],Math.min(f[1],f[0]+Math.round((value-f[0])/f[2])*f[2]));
  }
  if(key==="avionics"&&!s.glass)return {...s,avionics:value,bus2:value};
  return s[key]===value ? s : {...s,[key]:value};
}
export function readings(s){
  // Fixed field and compass references for this exercise. The barometric
  // change is the approximate near-sea-level 10 ft per .01 inHg.
  const rpm=s.ignition==="OFF"||s.ignition==="START"?0:Math.max(0,Math.round(s.throttle*(s.mixture/100)**.24)-({R:80,L:100,BOTH:0})[s.ignition]);
  const powered=s.master, charging=powered&&s.alternator&&rpm>=900;
  const vacuum=rpm<800?0:Math.min(5.1,rpm/280);
  const pfd=powered||!!(s.glass&&s.standbyOn);
  const load=5+3*s.nav+4*s.pump+9*s.pitot+4*s.landing+4*s.taxi+3*s.strobe+(s.glass?2*s.avionics+2*s.bus2:4*s.avionics);
  return {rpm,altitude:(s.baro-3002)*10,compass:280,ias:0,vsi:0,
    powered,pitotHeat:powered&&s.pitot,pfd,mfd:powered&&s.bus2,com:comPower(s),charging,oil:powered&&rpm?Math.min(78,Math.round(rpm*.055)):0,
    temp:powered?172:0,fuelL:powered?20:0,fuelR:powered?19:0,
    amps:!powered?0:charging?3:-load,vacuum,flow:rpm?Math.round(rpm*rpm/490000*10)/10:0};
}
// Keep the orbit fixed as the wheel moves. Allow for a banked wingtip
// passing close to the camera as well as the full span on narrow screens.
export const exteriorFov=20;
export function exteriorCamera(aspect){
  const distance=Math.max(72,Math.hypot(18.5,112/aspect));
  return {distance,rise:1+distance*.26};
}
// Outside illustrates the direction of the response. These bounded angles
// are a visual aid only, independent of the stationary instrument readings.
export const exteriorPivot=centers.c172;
export function airframePose(s,prop=0){
  const rad=Math.PI/180;
  return {prop,flap:s.flaps*rad,ail:s.roll*.003,elev:-s.pitch*.003,trim:s.trim*.017,
    bank:s.roll*.20*rad,pitch:s.pitch*.12*rad};
}
// A check advances only on an observable state change at the right control.
// Distinguish these short drills from the complete procedures in startflow.
export const drills={
  setup:[
    ["alt","Set the altimeter to 30.02 inHg for Squawk Field, elevation 0 ft.",s=>s.baro===3002],
    ["dg","Match the heading indicator to the magnetic compass, 280°.",s=>s.dg===280],
    ["com","Tune Tower 118.100 in the standby window.",s=>s.standby===118100&&readings(s).com],
    ["com","Swap active and standby to put Tower on COM1.",s=>s.active===118100&&readings(s).com]
  ],
  mags:[
    ["throttle","Brakes set, area clear, engine warm. Set 1,800 RPM on BOTH.",s=>s.throttle===1800&&s.ignition==="BOTH"],
    ["ignition","Select R. Read the tachometer and note the drop.",s=>s.ignition==="R"],
    ["ignition","Return to BOTH and verify 1,800 RPM.",s=>s.ignition==="BOTH"],
    ["ignition","Select L. Compare this drop to the first.",s=>s.ignition==="L"],
    ["ignition","Return to BOTH. Check that RPM recovers.",s=>s.ignition==="BOTH"]
  ]
};
