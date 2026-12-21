// Independent observations. No exercise continues a takeoff with a fault.
// PHAK 8, IFH 5 and AIM 7-2. Draw the same dials as the individual lessons.
import {chips} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {pitot,fitting} from "./pressure-openings.js?v=c7741bf882";
import {asi,alt,vsi,ai,tc,hi} from "./round-gauges.js?v=c7741bf882";
import {magneticCard} from "./magnetic-card.js?v=c7741bf882";
import {edge,steel,shadow,metal} from "./drafting.js?v=c7741bf882";
import {dot,line,grid,label,path,box,group,many,dim,ink,gold,bg,rad} from "./plot.js?v=c7741bf882";

function thermometer(c){
  const angle=t=>2.8*(t-10);
  const bezel=dot(0,0,91,shadow,steel,1.5)+dot(0,0,86,bg,edge,3)+
    many(51,i=>group(line(0,-82,0,i%5?-76:-71,i%5?dim:ink,i%5?1:2),0,0,angle(i*2-40)))+
    many(11,i=>{
      const v=i*10-40,a=rad(angle(v));
      return label(58*Math.sin(a),5-58*Math.cos(a),v,ink,"middle",14);
    })+label(0,37,"OAT",dim,"middle",14)+label(0,65,"°C",ink,"middle",18)+
    group(path("M-3 19L-2 -39L0 -46L2 -39L3 19Z M-3 -67L0 -80L3 -67Z",gold,1,gold),0,0,angle(c))+
    dot(0,0,9,edge,steel,1.5)+dot(0,0,4,shadow);
  const tube=path("M-50 -10H40Q61 0 40 10H-50Z",metal,1.5,bg)+
    path("M-64 0H31L34 -6M38 0H46",steel,2)+many(11,i=>group(
      path("M-4 -6L0 6",gold,2.3)+path("M-2 -6L2 6",dim,1.8)+path("M0 6L2 -6",edge,.9),i*6-31,0))+
    box(-57,-19,9,38,edge,metal,1)+line(3,-9,17,-31,gold,1.2);
  return group(bezel,99,128)+group(tube,282,119)+
    label(275,76,"Metal coil",gold,"middle",16)+
    label(275,163,"In the shade",dim,"middle",15)+label(275,188,"ATIS   20°C",ink,"middle",18);
}
const phases=[
  ["Preflight",["pitot","static","oat"]],
  ["Parked",["asi","alt","hdg"]],
  ["Taxi",["turn","bank","right"]],
  ["Roll",["early","late"]]
];
// name, observation, accessible reading, as expected, inference, next step
const checks={
  pitot:["Pitot","Walkaround · left wing","A cover with a streamer is on the pitot inlet.",false,
    "The cover blocks the inlet. In still air the airspeed indicator could read zero with or without it.",
    "Remove and stow the cover. Inspect both the inlet and the small drain. Follow the checklist."],
  static:["Static port","After painting · check port","Tape crosses the face of the static port.",false,
    "Tape covers the port. The altimeter and VSI could stay frozen as the airplane climbs. The airspeed reading could be wrong too.",
    "Resolve the obstruction and verify that the system is safe before flight. Never poke or blow into the port."],
  oat:["OAT","Compare with the current ATIS","The mechanical gauge reads 20°C in the shade. ATIS reports 20°C.",true,
    "The two readings agree. Two bonded metals expand at different rates, twisting the coil and moving the pointer.",
    "On a hot ramp, sunlight or engine heat can bias a probe. Compare with a representative air temperature before calculating performance."],
  asi:["Airspeed","Parked · still air · level ramp","Airspeed and vertical speed both read zero.",true,
    "Both needles are at rest. A covered pitot tube could give you exactly this picture.",
    "Check the openings outside and verify a normal rise in airspeed on the roll."],
  alt:["Altitude","Ramp 1,500 ft · setting 29.92","Set to 29.92, the altimeter shows 1,400 ft. The known ramp elevation is 1,500 ft.",false,
    "The altimeter reads 100 ft low. The long hand points to 4 and the short hand lies between 1 and 2.",
    "Verify the setting and your spot elevation. An error of 75 ft or more in either direction calls for qualified evaluation."],
  hdg:["Heading","Facing 090° · no deviation","Compass and aligned heading indicator both show east, 090°.",true,
    "Both references show east. The gyro has settled and agrees with a known direction and the compass.",
    "Check the correction card, fluid level and freedom of movement. Wait for straight, steady motion or stop before aligning."],
  turn:["Turn","Right turn · level pavement","The turn coordinator tips right, ball left. The attitude indicator stays level.",true,
    "The little airplane tips right with the turn. The ball swings outside, to the left. The real wings stay level.",
    "Compare with the attitude indicator. It should remain nearly level as the tires turn the airplane."],
  bank:["Attitude","Left taxi turn · gyros ready","The turn coordinator tips left, ball right. The attitude indicator shows a 15° left bank on level pavement.",false,
    "The turn and ball make sense, but the attitude indicator shows 15° of bank on level pavement.",
    "Investigate before flight. More than 5° of tilt during a gentle taxi turn raises concern about a conventional attitude gyro."],
  right:["Heading","After a right turn from east","After the turn, the airplane is steady on 120°. The compass shows 120° and gyro 060°. No deviation.",false,
    "The compass moved from 090° to 120°. The heading gyro went the wrong way, from 090° down to 060°.",
    "In this example the airplane has straightened out, the compass has settled and deviation is zero. Resolve the gyro problem before flight."],
  early:["Roll A","Early roll · two moments","Airspeed increases smoothly from 35 to 45 knots as the airplane accelerates.",true,
    "Airspeed is alive and rising as the airplane accelerates. The second needle has moved clockwise.",
    "Check for a timely, plausible rise. These example speeds are neither targets nor a decision point."],
  late:["Roll B","Accelerating · past first cue","The airplane has accelerated well beyond the expected first indication, but the needle remains at its stop.",false,
    "The airplane is accelerating but the airspeed indication is missing when it should already be rising.",
    "Reject the takeoff promptly according to your briefing and aircraft procedure. Diagnose on the ground once safely stopped."]
};
function scene(k){
  const faces=[];
  const place=(el,c,w=166)=>{faces.push({el,c,w});return "";};
  const compare=(a,b,sa,sb)=>place(a,91)+(b?place(b,269):magneticCard(269,125,k==="right"?120:90,.99))+
    label(91,232,sa,ink,"middle",16)+label(269,232,sb,ink,"middle",16);
  const art=()=>{
    switch(k){
      case "pitot":return group(pitot(true,false,false),31,51,0,1.07);
      case "static":return group(fitting("port",true),8,40,0,1.21)+
        path("M94 114L91 149M97 128L207 136M263 120L266 143",gold,1.3);
      case "oat":return thermometer(20);
      case "asi":return compare(asi(0),vsi(0),"Airspeed","Vertical speed");
      case "alt":return place(alt(1400,"29.92"),105,183)+
        box(214,64,134,118,bg,edge,8)+label(281,88,"RAMP",dim,"middle",14)+label(281,113,"1,500 ft",ink,"middle",19)+
        line(224,124,338,124,edge)+label(281,146,"INDICATED",dim,"middle",14)+label(281,170,"1,400 ft",gold,"middle",19);
      case "hdg":case "right":return compare(hi(k==="right"?60:90),null,k==="right"?"060°":"090°",k==="right"?"120°":"090°");
      case "turn":return compare(tc(3,-1),ai(),"Turn coordinator","Attitude");
      case "bank":return compare(tc(-3,1),ai(0,-15),"Turn coordinator","Attitude");
      case "early":return compare(asi(35),asi(45),"First","Then");
      case "late":return compare(asi(0),asi(0),"At rest","Accelerating");
    }
  };
  return {art:grid(0,36,360,213,15,9)+box(0,0,360,36,shadow,"none",0)+
    label(180,24,checks[k][1],gold,"middle",17)+art(),faces};
}
export function mount(host,{draft={}}={}){
  const {F,draw,svg}=weatherWindow(host,"check-panel","Instrument check",248,"PHAK 8");
  let phase=draft.stage??0,k=draft.check??"pitot",vote=draft.choice??null;
  chips(F.ctrl,phases.map(([name],i)=>[i,name]),phase,i=>{
    phase=i;k=phases[i][1][0];choose();reset();
  },{label:"Stage of flight"});
  const detail=document.createElement("div");
  F.ctrl.append(detail);
  function choose(){
    detail.replaceChildren();
    chips(detail,phases[phase][1].map(v=>[v,checks[v][0]]),k,v=>{k=v;reset();},{label:"Observation"});
  }
  const decision=chips(F.ctrl,[["yes","As expected"],["no","Investigate"]],vote,v=>{vote=v;render();},{label:"Do these indications make sense?"});
  function reset(){vote=null;decision.set(null);render();}
  function render(){
    Object.assign(draft,{stage:phase,check:k,choice:vote});
    const [,observation,altText,ok,why,next]=checks[k];
    const {art,faces}=scene(k);
    const right=(vote==="yes")===ok;
    draw(art,observation+". "+altText,vote?(right?(ok?"That checks out":"Good catch"):"Take another look"):"Does this look right?",
      vote?why:"Compare the evidence with what the airplane is doing. Choose how you’d respond.",
      vote?next:"Each observation is a separate check. Resolve any fault before departing.");
    for(const {el,c,w} of faces){
      for(const [name,v] of Object.entries({x:c-w/2,y:125-w/2,width:w,height:w,"aria-hidden":true}))el.setAttribute(name,v);
      svg.append(el);
    }
  }
  choose();render();
  return F;
}
