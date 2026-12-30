import {PHONETIC,speakRunway} from "../radio/js/callsign.js?v=6644f9879f";
import {optionsFor,flightRoute,limitName,sharesRoad,parkingRoad} from "./ground-routes.js?v=6644f9879f";
import {checkTaxiReadback,clearAtExit,unassignedMove,wantsProgressive} from "./taxi-readback.js?v=6644f9879f";
import {draw} from "./random.js?v=6644f9879f";

// Bravo connects these two landing ends directly to the other runway.
// The other six exits either point away or require a turn onto a new
// taxiway. Keep their usual Ground handoffs and clearance limits.
const parallel={"5R":"5L","23L":"23R"};
const otherParking=/\b(?:f ?b ?o|(?:south|east|west|cent(?:er|re)) (?:ramp|apron|parking)|terminal)\b/;
const parking=/\b(?:ramp|apron|park(?:ing)?|hangars?|tie ?downs?)\b/;
const taxiways=new Set([...Object.values(PHONETIC).map(word=>word.toLowerCase()),"alpha","juliet"]);
const eligible=w=>w.field.metro&&w.field.exit==="Bravo"&&parallel[w.field.rw]&&
  w.station==="tower"&&w.own.phase==="clear"&&Math.hypot(w.own.p.u-w.frame.exit.u,w.own.p.v-w.frame.exit.v)<.1;
export function addExitLines(f,book){
  const rw=parallel[f.rw];
  if(!f.metro||!rw)return;
  const runway="Runway "+speakRunway(rw);
  const add=(key,text)=>book.set(key,{...book.get("tower.parkGround"),key,text,take:f.rw+"/"+key});
  add("tower.exitHold","continue on Bravo, hold short of "+runway+". Remain this frequency.");
  add("tower.exitCross","cross "+runway+" at Bravo.");
}

export function startExitCrossing(w){
  if(!eligible(w))return false;
  w.exitCrossing={runway:parallel[w.field.rw]};
  w.expect("exitReport");
  return true;
}

// “Clear of 5L at Bravo, taxi back to 5R” has two different runway
// references. Split at the request before interpreting “to five” as 25.
function namedReturn(w,c,request){
  const from=c.digits.split(/\b(?:taxi|back|return)\b/)[0];
  const reported=[...from.matchAll(/\b(\d+) ?(left|right|l|r)?\b/g)];
  const cleared=reported.length===1&&reported[0][2]&&
    String(+reported[0][1])+reported[0][2][0].toUpperCase()===w.exitCrossing.runway;
  const target=request.replace(/ (?:for (?:another )?departure|please)$/,"");
  const rw=w.field.rw;
  const approved=target===speakRunway(rw)||target===rw.toLowerCase()||
    target===parseInt(rw)+" "+(rw.endsWith("L")?"left":"right");
  return cleared&&approved;
}

function report(w,c){
  const {words,digits,ground,deny,verified}=c;
  // After crossing, the last runway cleared is the parallel, even
  // though the active landing runway and weather haven't changed.
  const rw=ground?w.exitCrossing.runway:w.field.rw;
  const position=digits.replace(/\b(?:summit(?: metro)? )?tower\b/g," ");
  if(unassignedMove(c)||!clearAtExit({field:{...w.field,rw}},position))
    return deny("Report clear of Runway "+rw+" at Bravo. Wait for instructions before moving.");
  const progressive=wantsProgressive(words);
  const spec={...c.initial,runway:rw,runwayCritical:true};
  const canReturn=ground&&w.free&&w.exitCrossing.crossed;
  // “One turn at a time” is a request for help, never a runway number.
  const request=words.replace(/\b(?:one|1) (?:(?:taxi )?instruction |turn |step |taxiway |leg )?(?:at )?a time\b/,"").trim();
  const named=request.match(/\b(?:taxi(?: back)?|back|return) (?:(?:to|towards?|for|on) )?(?:the )?(?:runway )?((?:\d|zero|one|two|three|four|five|six|seven|eight|nine).*)$/);
  const back=/\b(?:for (?:another )?departure|another (?:departure|circuit|lap)|back to (?:the )?runway)\b/.test(words)||
    named||/\btaxi back\b(?! (?:to|for) (?:the )?(?:north )?(?:parking|ramp|apron))/.test(words);
  if(canReturn&&back&&!parking.test(words)&&!otherParking.test(words)){
    if(named&&!namedReturn(w,c,named[1]))
      return deny("You cleared Runway "+rw+" at Bravo. The departure runway is "+w.field.rw+".");
    return verified(named?c.initial:spec,{act:"metroTaxi",afterTower:true,back:true,progressive:progressive||w.progressive});
  }
  if(otherParking.test(words)||back||/\b(?:departure|another flight)\b/.test(words)||!parking.test(words))
    return deny(canReturn?"Choose the north ramp or request taxi back for another departure.":"Include your parking destination, the north ramp.");
  return verified(spec,{act:ground?"exitGround":"exitReport",progressive});
}

function readBravo(w,c,cross){
  const {runway}=w.exitCrossing;
  const hint=cross?"Read back “cross” with Runway "+runway+" at Bravo.":
    "Include Bravo and “hold short of Runway "+runway+".” You have no crossing clearance.";
  // Keep the side with the runway. Never splice instructions across an
  // aircraft ID or accept an unrelated turn or frequency in the readback.
  let words=c.digits.replace(/\b(?:uh|um|ah|please)\b/g," ").replace(/ +/g," ").trim()
    .replace(/^(?:summit(?: metro)? )?tower /,"")
    .replace(/^aircraftid | aircraftid$/g,"")
    .replace(/^(?:roger|wilco|okay|ok|copy) /,"")
    .replace(/ (?:roger|wilco|thanks|thank you(?: very much)?|good day|over)$/,"")
    .replace(/\b(?:we (?:re|are|ll|will)|i (?:m|am|ll|will)|will) (?:be )?(?=stay(?:ing)? |remain(?:ing)? )/g,"")
    .replace(/ (?:and )?(?:stay(?:ing)?|remain(?:ing)?) (?:with you|with tower|(?:on )?this frequency|on tower(?: frequency)?)$/,"");
  if(!/\b(?:bravo|b)\b/.test(words)||/\b(?:aircraftid|ground|tower|switch(?:ing)?|contact(?:ing)?)\b/.test(words))
    return c.deny(hint);
  if(cross){
    // “At Bravo, cleared to cross ...” is the same single movement.
    // Unlike a Ground route, it ends at the crossing. Do not discard
    // an extra “then continue taxi” as connective words between legs.
    const first=words.match(/^(?:(?:at|on) )?(?:taxiway |taxi way |twy )?(?:bravo|b) /);
    if(first)words=words.slice(first[0].length)+" at bravo";
    words=words.replace(/ now$/,"");
    if(/\b(?:bravo|b) /.test(words))return c.deny(hint);
  }else{
    words=words.replace(/^stay(?:ing)? on (?=(?:taxiway )?(?:bravo|b) )/,"continue on ");
    // Only a plane already waiting at the line can check in this way.
    // The digit transcript sometimes renders “waiting for” as “waiting 4”.
    if(w.exitCrossing.waiting)words=words.replace(/\bstill holding short /,"holding short ")
      .replace(/ (?:and )?(?:ready|(?:awaiting|waiting (?:for|4)) clearance) to cross$/,"");
  }
  const order={route:"B",turns:[""],via:"B",bay:false,hold:cross?"":runway,cross:cross?runway:""};
  const result=checkTaxiReadback(order,{...c,words},!cross);
  if(result.issue)return c.deny(hint);
  return {act:cross?"exitCross":"exitHold"};
}

function readHandoff(w,c,rw){
  // The handoff grants no further taxi. If the pilot also reports
  // clear, check both the parallel and the exit before accepting it.
  const clear=/\b(?:clear\b|vacated\b|off (?:runway |\d))/.test(c.digits);
  const wrongPlace=clear?!clearAtExit({field:{...w.field,rw}},c.digits):
    /\b(?:runway|taxiway|(?:at|on) [a-z])\b/.test(c.words)||c.words.split(" ").some(t=>taxiways.has(t));
  if(wrongPlace||unassignedMove(c)||/\b(?:taxi|via|onto)\b/.test(c.words))
    return c.deny("You’re already clear on Bravo. Confirm the Ground frequency before switching.");
  if(clear&&!c.grade({runway:rw,runwayCritical:true}).passed)
    return c.deny("You’re clear of Runway "+rw+". Read back the Ground frequency.");
  return c.verified({freq:w.airport.freqs.ground.freq},{act:"exitHandoff"});
}

export function readExitCrossing(w,c){
  const x=w.exitCrossing;
  if(!x&&w.free&&c.need==="parkWithTower"&&eligible(w)){
    if(otherParking.test(c.words)||parking.test(c.words)&&/\b(?:departure|another (?:trip|circuit|lap)|go again|via|onto)\b/.test(c.words))
      return c.deny("Give Tower your parking destination, the north ramp, or request taxi back for another departure.","parkQuery");
    // Taxi-back requests still follow the existing handoff. Keep a
    // request for progressive taxi made during the parking inquiry.
    if(parking.test(c.words)&&!unassignedMove(c))
      return c.verified(c.optional,{act:"parkWithTower",progressive:wantsProgressive(c.words)});
  }
  if(!x)return;
  if(c.need==="exitReport"||c.need==="exitGround")return report(w,c);
  if(w.air.missed&&w.air.missed===w.air.lastOwn)
    return c.deny("You missed part of Tower’s instruction. Ask for it again before moving.");
  if(c.need==="exitHold"||c.need==="exitCross")return readBravo(w,c,c.need==="exitCross");
  if(c.need==="exit"&&x.crossed)return readHandoff(w,c,x.runway);
  if(c.need==="listen"){
    if(x.waiting&&!readBravo(w,c,false).issue)return {act:"exitWaiting"};
    return c.deny(x.waiting?"Stay short of Runway "+x.runway+". Wait for Tower to issue a crossing clearance.":
      "Stay with Tower. Listen for the next instruction.");
  }
}

function beginRoute(w,progressive){
  const choices=optionsFor(w.field.ops,"tower");
  const id=choices[Math.floor(draw(w,"arrival-route",w.legs)*choices.length)];
  if(w.surfaceRoute)(w.surfaceHistory??=[]).push(w.surfaceRoute);
  const x=w.exitCrossing={runway:parallel[w.field.rw]};
  const r=w.surfaceRoute=flightRoute(w,id,"tower");
  w.taxiPlan={home:true,asked:true};
  w.northRamp=true;
  w.progressive=!!progressive;
  w.exitTurn=w.stayWithTower=w.reportClear=false;
  w.expect("listen");
  // Protect the first stretch of Bravo while the clearance and its
  // readback are pending. An earlier parking clearance has priority.
  r.clearedTo=1;
  r.joining=true;
  const issue=()=>{
    if(w.done||w.exitCrossing!==x)return;
    if([...w.planes.values()].some(a=>a.parkingAssigned&&["clear","parking"].includes(a.phase)&&
        sharesRoad(w,parkingRoad(w.frame,a)))){
      w.after(1,issue);return;
    }
    w.order("exitHold","exitHold");
  };
  issue();
}

function atHold(w,x,r){
  if(w.done||w.exitCrossing!==x)return;
  // The same lock protects a departure's clearance and roll, or our
  // crossing from before Tower keys up until the entire airplane is past
  // the far hold bar. No timeout or repeat grants movement or frees it.
  if(w.stripTraffic?.gate.rw===x.runway){
    x.waiting=true;
    w.after(1,()=>atHold(w,x,r));return;
  }
  x.waiting=false;
  r.reserved=x.runway;
  r.clearedTo=2;
  w.order("exitCross","exitCross");
}

function advance(w,cross){
  const x=w.exitCrossing,r=w.surfaceRoute;
  const {stop}=r.legs[r.at],a=w.own;
  w.expect("listen");
  r.copied.push({route:"B",via:"B",hold:cross?"":x.runway,cross:cross?x.runway:""});
  r.until=r.at+1;
  r.moving=true;
  a.move("taxi",[stop],Math.hypot(a.p.u-stop.u,a.p.v-stop.v)/8.1,()=>{
    a.place("junction");
    r.at++;r.moving=false;
    if(!cross){
      w.note("Short of Runway "+x.runway,"You stopped on Bravo. Stay with Tower until the handoff.");
      atHold(w,x,r);
      return;
    }
    x.crossed=true;
    r.reserved="";
    r.crossed.push(x.runway);
    w.crossedAfterLanding=x.runway;
    w.note("Clear of Runway "+x.runway,"You crossed at Bravo. Call Ground only after Tower hands you off.");
    w.order("parkGround","exit");
  },"brake");
}

export function processExitCrossing(w,p){
  // Tower already knows the destination on this free-flight branch.
  // Keep the ordinary handoff when the pilot asks to taxi back.
  if(w.free&&p.act==="parkWithTower"&&!p.back&&eligible(w)){
    beginRoute(w,p.progressive);
    return true;
  }
  if(!w.exitCrossing)return false;
  switch(p.act){
    case "exitReport":beginRoute(w,p.progressive);break;
    case "exitHold":advance(w,false);break;
    case "exitWaiting":w.aside("standby");break;
    case "exitCross":advance(w,true);break;
    case "exitHandoff":w.expect("tune");break;
    case "exitGround":
      w.exitCrossing=null;
      w.progressive||=p.progressive;
      w.taxiClearance();break;
    default:return false;
  }
  return true;
}

export function exitCrossingPosition(w){
  const x=w.exitCrossing;
  if(!x)return;
  if(x.crossed)return "Clear of "+x.runway+" at Bravo";
  if(w.own.phase==="junction")return "Holding short of "+x.runway+" at Bravo";
  if(w.own.phase==="taxi")return w.surfaceRoute.at?"Crossing RWY "+x.runway+" at Bravo":"Taxiing on Bravo";
  return "Clear of "+w.field.rw+" at Bravo";
}

export function exitCrossingHelp(w){
  const x=w.exitCrossing;
  if(!x)return;
  const landing=limitName(w.field.rw),rw=limitName(x.runway);
  const full=w.cs.fullSpoken,id=w.air.short?w.cs.abbrevSpoken:full;
  const ground="Summit Ground, "+full+", clear of "+rw+" at Bravo, ";
  switch(w.need){
    case "exitReport":return {title:"Report clear to Tower",detail:"You’ve exited Runway "+w.field.rw+" on Bravo. Stay with Tower and give your parking destination.",
      example:"Summit Tower, "+full+", clear of "+landing+" at Bravo, north ramp."};
    case "exitHold":return {title:"Read back the hold on Bravo",detail:"Use the other runway’s number and side. Stop before its hold line and stay on Tower.",
      example:"Bravo, hold short of "+rw+", "+id+"."};
    case "exitCross":return {title:"Read back the crossing",detail:"Repeat the runway, side and taxiway. Only this crossing is authorized.",
      example:"Cross "+rw+" at Bravo, "+id+"."};
    case "exit":return {title:"Read back Ground’s frequency",detail:"You’re clear of Runway "+x.runway+". Confirm the frequency before switching.",
      example:"Ground one two one point niner, "+id+"."};
    case "exitGround":return {title:"Call Ground on Bravo",
      detail:w.free?"Report the runway you just crossed. Ask for parking, progressive taxi or another departure.":
        "Report the runway you just crossed and request taxi to the north ramp.",
      example:ground+"taxi to the north ramp.",
      alternative:ground+(w.free?"request taxi back for departure.":"request progressive taxi to the north ramp.")};
    case "listen":return {title:exitCrossingPosition(w),detail:w.surfaceRoute?.moving?"Stay on Tower and watch for traffic.":"Stay stopped. Wait for Tower to call you."};
  }
}
