import {atNorth,wantsProgressive} from "./taxi-readback.js?v=bd57d5d5b4";
import {point} from "../radio/js/frequency-motion.js?v=bd57d5d5b4";
import {draw} from "./channel.js?v=bd57d5d5b4";

const route=taxiways=>({taxiways,taxiCritical:true});
const yes=/\b(?:affirm(?:ative)?|yes|yep|yeah|that s right|correct|you bet|sure|we do|i do)\b/;
const no=/\b(?:negative|no|nope|don t|do not|won t|without|skip|already done|not today)\b/;
const bay=/\b(?:run ?ups?|run ?up (?:area|pad)|run ?up bay|run it up|run our checks|engine checks?|warm ?up)\b/;
const finished=/\b(?:ready (?:to (?:go|taxi|roll)|for (?:departure|takeoff))|already (?:did|done)|all set|(?:checks?|run ?up) (?:is |are )?(?:complete[d]?|done|finished)|(?:completed|did|finished|done with) (?:the |our |my )?run ?up)\b/;
const parked=/\b(?:fbo|f b o|ramp|parking|park|tie ?down|apron|hangar)\b/;
const again=/\b(?:taxi(?:ing)? back|back (?:out|to (?:the )?runway)|another (?:trip|lap|departure|circuit|takeoff|one)|for (?:takeoff|departure)|back for (?:closed|pattern)|do it again)\b/;
const clear=/\b(?:clear (?:of|runway|at|on)|vacated|off (?:of )?(?:the )?(?:runway|three two|two four|three zero|32|24|30))\b/;
const hold=/\bhold(?:ing)? (?:short|position)\b/;
const dangerous=/\b(?:cross(?:ing)?|through|past|beyond|enter(?:ing)? (?:the )?runway|line up|cleared)\b/;

function bayChoice(words){
  if(finished.test(words)&&!/\b(?:not|almost|when|after)\b/.test(words))return false;
  if(no.test(words))return false;
  if(bay.test(words)||yes.test(words))return true;
  return null;
}

// These are requests, instructions, readbacks and position reports. Only a
// matching readback (or a CTAF self-announcement) may start a taxi track.
export function readSurface(w,c){
  const {ground,traffic,phase,need,words,unsafe,conflict,rolling,ready,more,wrongSide,
    direction,depart,pattern,leaving,ask,grade,verified,deny,facility,initial,runway,optional}=c;
  if(!ground&&!traffic)return;
  const atRamp=w.northRamp?atNorth(words):parked.test(words),taxi=/\b(?:taxi(?:ing)?|progressive|ready to roll)\b/.test(words);
  const progressive=wantsProgressive(words);
  const dangerousMove=unsafe||rolling||dangerous.test(words);
  const badRead=dangerousMove||conflict||ask;
  const hasBay=bay.test(words),back=again.test(words);
  if(need==="ramp"){
    if(dangerousMove||(!taxi&&!hasBay&&!(ground&&progressive)))return;
    if(wrongSide||new Set(direction).size>1||pattern&&leaving)return deny("Give one departure plan. Check the traffic pattern on the strip.");
    if(traffic){
      if(!hasBay||bayChoice(words)!==true)return;
      if(!atRamp||!taxi)return deny("Announce that you’re taxiing from the ramp to the run-up area via Alpha.");
      return verified({...facility,...optional,...route(["A"])},{act:"toBay"});
    }
    const wants=hasBay||finished.test(words)?bayChoice(words):null;
    return verified({...initial,...optional},{act:"groundStart",progressive,wants,atRamp,
      advised:depart,atis:grade({atis:true}).passed});
  }
  if(ground&&phase==="ramp"&&need==="spot"){
    if(!atRamp||dangerousMove)return deny("Give your current position on the FBO ramp.","saySpot");
    return verified(optional,{act:"spot",atis:grade({atis:true}).passed});
  }
  if(ground&&["bayQuery","bayConfirm"].includes(need)){
    if(dangerousMove||hold.test(words))return deny("Stay on the ramp. Say if you need the run-up area.");
    const wants=bayChoice(words);
    if(progressive&&wants===null)return {act:"progressive"};
    if(wants===null)return deny("Tell Ground if you need the run-up area or you’re ready to go.");
    const ambiguous=need==="bayQuery"&&w.air.lastOwn?.key==="ground.needBay_2"&&!hasBay&&!finished.test(words);
    return verified(optional,{act:"bayChoice",wants,ambiguous,progressive});
  }
  if(need==="groundPlan"){
    if(dangerousMove||!depart||conflict||wrongSide||pattern&&leaving||new Set(direction).size>1)
      return deny("Tell Ground your planned direction of departure, or say you’re staying in the pattern.");
    return verified(optional,{act:"groundPlan",depart});
  }
  if(ground&&phase==="ramp"&&["via","limit","first","bay","taxiLimit"].includes(need)&&
    hasBay&&ask&&!dangerousMove&&!hold.test(words)){
    return verified(optional,{act:"bayChoice",wants:bayChoice(words),progressive});
  }
  if(need==="bay"){
    if(progressive&&!dangerousMove)return {act:"progressive"};
    if(!hasBay||badRead||hold.test(words))return deny("Read back Bravo and the run-up area. Stop there.");
    return verified({...route(["B"]),...optional},{act:"toBay"});
  }
  if(need==="runupReady"){
    if(traffic){
      if(!taxi||dangerousMove||conflict||!hasBay)return deny("Announce your taxi from the run-up area via Alpha to the runway.");
      return verified({...facility,...runway,...route(["A"])},{act:"leaveBay"});
    }
    if(dangerousMove||hold.test(words))return deny("Remain in the run-up area until Ground gives you the rest of the route.");
    if(more||/\b(?:still|not (?:done|finished|complete)|another minute|more time)\b/.test(words))return {act:"bayWait"};
    if(!finished.test(words)&&!ready&&!taxi&&!(w.verifyBay&&yes.test(words)))
      return deny("Report run-up complete and ready to taxi when you’re ready.");
    return verified(optional,{act:"bayReady",progressive});
  }
  if(need==="bayHold"||need==="surfaceHold"){
    if(dangerousMove||conflict||!/\bhold(?:ing)? (?:our |my |in )?(?:position|here|on the ramp|on foxtrot|in the run ?up area)\b/.test(words))
      return deny("Read back “hold position” and remain stopped.");
    return {act:"waitTaxi"};
  }
  if(need==="bayExit"||need==="taxiLimit"){
    if(progressive&&!dangerousMove&&!conflict&&!hold.test(words))return {act:"progressive"};
    if(badRead||!/\bhold(?:ing)? short\b/.test(words))return deny("Read back Bravo, Mike and hold short of Runway "+w.field.rw+".","repeatHold");
    return verified({...runway,...route(["B","M"]),holdShort:w.field.rw},{act:need==="bayExit"?"leaveBay":"via"},"repeatHold");
  }
  if(need==="clear"||need==="parkingChoice"){
    if(dangerousMove||conflict)return deny("Report clear and where you want to taxi. Stay off the runway.","position");
    const parking=atRamp&&!/\b(?:back to (?:the )?runway|for (?:takeoff|departure))\b/.test(words);
    const redepart=back&&!parking;
    if(need==="clear"){
      if(!clear.test(words))return;
      if(traffic){
        if(!redepart)return;
        if(!/\balpha\b/.test(words))return deny("Include Alpha Two and tell traffic you’ll taxi back via Alpha.");
        return verified({...facility,...runway},{act:"returnToHold"});
      }
      if(!/\b(?:foxtrot|f)\b/.test(words))return deny("Report clear at Foxtrot.","position");
      if(parking)return;
      return verified({...initial,...runway},{act:redepart?"taxiBack":"parkingQuery"});
    }
    if(!parking&&!redepart)return deny("Tell Ground if you want to park at the FBO or taxi back for departure.","backOrPark");
    return verified(optional,{act:parking?"parkRequest":"taxiBack"});
  }
  if(need==="park"&&back&&!atRamp&&!dangerousMove&&ask)return verified(optional,{act:"taxiBack"});
  if(need==="taxiBack"){
    if(atRamp&&ask&&!dangerousMove)return {act:"parkRequest"};
    if(badRead||hold.test(words))return deny("Confirm the runway and the route via Bravo and Mike. Stay short of the runway.");
    return verified({...runway,...route(["B","M"])},{act:"returnToHold"});
  }
}

// Use the same points for the aircraft and the paint. A run-up detour
// rejoins the taxiway before Mike / Alpha Four, never on the runway.
function waitBehind(w,onward){
  const occupied=[...w.planes.values()].some(a=>["hold","ready","joining","entering"].includes(a.phase)||a.phase==="rolling"&&a.age<5);
  w.taxiQueue=occupied;
  if(occupied)w.after(1.5,()=>waitBehind(w,onward));
  else onward();
}
function taxiFrom(w,bay){
  const a=w.own,f=w.frame;
  w.expect("listen");
  const finish=()=>{
    a.place("hold");
    if(w.taxiOnly)w.finish("Taxi complete");
    else if(w.field.tower)w.order(w.squawkAssigned?"towerCode":"tower","switch");
    else w.expect("departure");
  };
  if(bay){
    waitBehind(w,()=>a.move("taxi",[...f.bayPath.slice(25),...f.toHold],10,finish,"brake"));
  }else{
    w.resetLeg();
    w.note("Taxi back","You’re going back to the departure end. The local traffic and weather continue.");
    a.move("taxi",[point(f.exit.u,f.lane),point(f.hold.u-25,f.lane)],w.field.tower?35:23,()=>{
      waitBehind(w,()=>a.move("taxi",f.toHold,8,finish,"brake"));
    });
  }
}
function taxiToBay(w){
  const a=w.own,f=w.frame;
  const path=[...a.phase==="ramp"?[f.turn]:[],...f.bayPath.slice(0,25)];
  w.expect("listen");
  a.move("taxi",path,a.phase==="ramp"?39:32,()=>{
    a.place("runup");
    w.expect("runupReady");
    w.note("Run-up area","You stopped in the bay. Report when you’re ready to continue.");
  },"brake");
}
export function processSurface(w,p){
  switch(p.act){
    case "groundStart":
      w.taxiPlan={radar:p.radar,asked:p.wants!==null,needsBay:p.wants,advised:p.advised,atis:p.atis};
      w.progressive=p.progressive;
      if(!p.atRamp)w.order(w.northRamp?"northSpot":"saySpot","spot");
      else if(!p.atis)w.order("code"+w.info,"atis");
      else w.taxiClearance();
      break;
    case "spot":
      w.progressive||=!!p.progressive;
      if(!p.atis&&!w.taxiPlan.atis)w.order("code"+w.info,"atis");
      else w.taxiClearance();
      break;
    case "groundPlan":
      w.taxiPlan.advised=p.depart;
      w.taxiPlan.radar||=p.radar;
      w.taxiClearance();break;
    case "bayChoice":
      if(p.ambiguous){w.order("confirmBay","bayConfirm");break;}
      w.progressive||=p.progressive;
      Object.assign(w.taxiPlan,{asked:true,needsBay:p.wants});
      w.taxiClearance();break;
    case "toBay":taxiToBay(w);break;
    case "bayWait":w.order("bayWait","runupReady");break;
    case "bayReady":
      w.progressive||=p.progressive;
      w.taxiClearance();break;
    case "waitTaxi":
      w.expect("listen");w.waitOnBravo=true;break;
    case "second":
      if(w.own.phase!=="runup")return false;
      w.expect("listen");
      waitBehind(w,()=>w.own.move("taxi",w.frame.bayPath.slice(25),8,()=>{
        w.own.place("mike");
        w.taxiClearance();
      },"brake"));
      break;
    case "leaveBay":taxiFrom(w,true);break;
    case "parkingQuery":w.order("backOrPark","parkingChoice");break;
    case "parkRequest":
      if(w.taxiPlan)w.taxiPlan.back=false;
      w.order("park","park");break;
    case "taxiBack":
      w.taxiPlan={back:true};
      w.taxiClearance();break;
    case "returnToHold":taxiFrom(w,false);break;
    default:return false;
  }
  return true;
}
const fromGolf=w=>[...w.planes.values()].some(a=>a.golfToRamp&&a.p.v>w.frame.lane-16);
export function bravoOccupied(w){
  const p=w.own.phase;
  if(p==="clear"&&fromGolf(w))return true;
  return [...w.planes.values()].some(a=>{
    if(p==="runup")return ["hold","ready","joining","entering"].includes(a.phase);
    if(p==="clear")return ["taxi","joining"].includes(a.phase)&&a.p.u<w.frame.hold.u-22;
    return ["taxi","joining","runup"].includes(a.phase);
  });
}
export function taxiOrder(w){
  const phase=w.own.phase,plan=w.taxiPlan||={};
  const event=(key,p)=>draw(w,key,w.legs)<p;
  w.taxiWait=w.waitOnBravo=false;
  if(phase==="ramp"){
    if(!plan.asked&&!w.progressive&&event("askBay",w.free?.71:.38)){
      plan.asked=true;w.order("needBay","bayQuery");return true;
    }
    if(!plan.advised&&!w.progressive&&event("askPlan",w.free?.4:.22)){
      w.order("askPlan","groundPlan");return true;
    }
    if(!plan.held&&bravoOccupied(w)){
      plan.held=true;
      w.order("holdAtRamp","surfaceHold");return true;
    }
    if(!plan.standby&&!w.progressive&&!plan.held&&event("standBy",.15)){
      plan.standby=true;
      w.order("standbyTaxi","listen",{end:()=>w.after(4,()=>w.taxiClearance())});return true;
    }
    if(w.taxiConflict()||w.progressive)return false;
    if(plan.needsBay){w.order("bay","bay");return true;}
    if(event("longTaxi",.38)){w.order("taxiLimit","taxiLimit");return true;}
  }
  if(phase==="foxtrot"&&plan.needsBay&&!w.taxiConflict()){
    w.order("bayFromF","bay");return true;
  }
  if(phase==="runup"){
    if(bravoOccupied(w))w.order("delayBay","bayHold");
    else if(w.progressive)w.order("bayMike","second");
    else w.order("bayExit","bayExit");
    return true;
  }
  if(phase==="clear"&&plan.back){
    if(bravoOccupied(w))w.order(fromGolf(w)?"waitGolf":"exitHold","surfaceHold");
    else w.order("taxiBack","taxiBack");
    return true;
  }
  return false;
}
