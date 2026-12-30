import {positions} from "./pilot-meaning.js?v=bd57d5d5b4";

// A position is a statement about the aircraft at push-to-talk. A request
// to enter a leg and a readback promising a future report aren't positions.
const patternReports=new Set(["report","crosswind","base","final","markBase","markAbeam","backDownwind","oneFinal","threeFinal"]);
const circuit=/\b(?:crosswind|downwind|base|final)\b/g;
const otherTraffic=/\b(?:following|behind|watching|traffic (?:on|turning) (?:the )?(?:left |right |short |long )?(?:base|final|downwind|crosswind) (?:in sight|is|has)|looking for|in sight of|number (?:2|two) behind|(?:for|have|see) (?:the )?(?:traffic|aircraft|skyhawk|cherokee|cirrus|mooney|diamond|bonanza))\b/;

export function ownReport(w,text){
  const station=w.field.short.toLowerCase()+" traffic";
  return text.replace(station,"").split(otherTraffic)[0]
    .split(/\b(?:then|after (?:the |this )?|request(?:ing)?|will (?:be |make )?|plan(?:ning)? to|inbound for)\b/)[0];
}

export function finalReport(f,p){
  const d=f.finalMiles(p);
  if(d<.6)return "short final";
  if(d<1.5)return "one mile final";
  if(d<2.5)return "two mile final";
  if(d<3.5)return "three mile final";
  return Math.round(d)+" mile final";
}
function wrongFinal(f,p,report){
  const d=f.finalMiles(p);
  const fix="You’re "+(d<0?"over the runway":(d<.6?"on short final, ":"")+d.toFixed(1)+" NM from the approach end")+". Give your current position.";
  if(/\bshort final\b/.test(report)&&d>.75)return fix;
  if(/\blong final\b/.test(report)&&d<1)return fix;
  // Whole-mile estimates can be rounded. Keep a little extra room near
  // a rounding boundary. Never count a runway designator as a range.
  const text=report.replace(/\brunway \d+\b/g,"runway")
    .replace(/\b(\d+) and (?:a |1 )?half\b/g,(_,n)=>String(+n+.5))
    .replace(/\b(?:a |1 )?half(?: a)?\b/g,"0.5");
  const distances=text.replace(/\b\d+ miles? (?:north|south|east|west)\w*\b/g,"");
  const matches=[...distances.matchAll(/\b(\d+(?:\.\d+)?) (?:nautical )?(?:miles?|nm|out)\b/g)];
  if(matches.some(m=>Math.abs(+m[1]-d)>(m[1].includes(".")?.31:.58)))return fix;
}

const bearings=["north","northeast","east","southeast","south","southwest","west","northwest"];
function airportReport(f,p,report){
  if(!/\bmiles?\b/.test(report))return;
  // A compass report is relative to the airport. A plain "mile final"
  // is relative to the threshold. Don't compare it with both.
  const reports=positions(report.replace(/\brunway \d+\b/g,"runway")).filter(m=>/\bmiles?\b/.test(m[0]));
  if(!reports.length)return;
  const {x,z}=f.relative(p),bearing=(Math.atan2(x,-z)*180/Math.PI+360)%360;
  const range=f.range(p);
  for(const [_,distance,sector] of reports){
    const error=Math.abs((bearings.indexOf(sector)*45-bearing+540)%360-180);
    if(Math.abs(+distance-range)>.6||error>40&&range>.35)
      return "Check your position. You’re "+(range<.35?"over the field":range.toFixed(1)+" NM "+bearings[Math.round(bearing/45)%8]+" of the field")+".";
  }
}

// Check the present report separately from the named entry and intended
// downwind. "On the 45 for midfield left downwind" is a future join.
export function entryMismatch(w,words,digits){
  const {frame:f,own:{p},need}=w;
  const error=airportReport(f,p,ownReport(w,digits));
  if(error)return error;
  const report=ownReport(w,words).split(/\b(?:to (?:enter|join)|for|joining|entering|entry (?:to|on)|making (?:a |the )?)\b/)[0];
  if(/\b(?:(?:established |now )?on (?:the )?(?:midfield )?|midfield )(?:left |right )?(?:downwind|base|final)\b/.test(report))
    return (need==="direct"?"You’re still approaching midfield.":need==="overhead"?"You’re above midfield.":"You’re on the 45°.")+
      " Announce the entry before reporting yourself established on downwind.";
}

// "Will report clear" and "contact Ground when clear" acknowledge
// instructions. Neither is a report that the airplane has exited.
export function reportsClear(words){
  const current=words
    .replace(/\b(?:turn(?:ing)?|right|left|coming) off\b/g," ")
    .replace(/\b(?:report|call|advise|once|when|until|after|will|ll|going to|about to|not|negative)(?: (?:i|we|am|are|re|m|be|you|i m|we re|yet|well))* (?:clear|off|vacated)\b/g," ");
  return /\b(?:clear of|clear (?:at|on|runway|three two|two four|three zero)|(?:runway|now|re|am|are) clear|vacated|exited|off (?:of )?(?:(?:the )?runway|three two|two four|three zero|at|on))\b/.test(current);
}

export function positionMismatch(w,words,digits){
  const {frame:f,own:{phase,p},need}=w;
  if(phase==="rollout"&&reportsClear(words))
    return "You’re still on the runway side of the hold line. Wait until the whole airplane is clear before reporting clear.";
  if((need==="clear"||need==="clearTower")&&/\b(?:still (?:on|crossing)|not (?:yet )?clear|about to (?:exit|clear)|will (?:be )?clear|will report clear|report when clear|taking off)\b/.test(words))
    return "You’re already clear of the runway. Report your present position.";
  if(phase==="hold"&&/\b(?:at|on|in) (?:the )?(?:fbo|f b o|ramp|parking|run ?up (?:area|bay|pad))\b/.test(words))
    return "You’re holding short at "+w.field.hold+". Report that position.";
  if(phase==="lined"&&/\b(?:holding short|behind the (?:line|hold))\b/.test(words))
    return "You’re already lined up on the runway. Remain stopped until cleared for takeoff.";
  if((need==="bayHold"||need==="surfaceHold")&&
      (/\b(?:on|at) (?:the )?ramp\b/.test(words)||need==="bayHold"&&/\bon foxtrot\b/.test(words)||need==="surfaceHold"&&/\brun ?up (?:area|bay|pad)\b/.test(words)))
    return "Hold position "+(phase==="runup"?"in the run-up area.":"on Foxtrot.");
  if(need==="ramp"&&phase==="ramp"&&/\b(?:holding short|just landed|vacated (?:the )?runway|(?:at|on) (?:the )?(?:runway|run up (?:area|pad)))\b/.test(words))
    return "You’re at the "+(w.northRamp?"north":"FBO")+" ramp. Give your starting location and your taxi request.";
  if(need==="departure"&&phase==="hold"&&/\b(?:vacated|just landed|clear of (?:the )?runway)\b/.test(words)&&!/\b(?:stay(?:ing)?|holding|remain(?:ing)?) clear\b/.test(words))
    return "You’re holding short for departure. Check your position before transmitting.";
  if(!w.field.tower&&["clear","departure"].includes(need)){
    const place=digits.match(/\b(?:at|via|on|off at) (?:taxiway )?(alpha|bravo|mike|foxtrot|a) ?(\d+)?\b/);
    const expected=need==="clear"?2:4;
    if(place&&(!/^(?:a|alpha)$/.test(place[1])||place[2]&&+place[2]!==expected))
      return need==="clear"?"You exited at Alpha Two. Report clear there.":"You’re holding at Alpha Four. Check the intersection.";
  }
  // Keep readbacks, coordination about another airplane and future
  // intentions out of the check. An omitted distance is not a wrong one.
  const selfAnnouncing=!w.field.tower&&need==="listen"&&["downwind","base","final"].includes(phase);
  if(need==="overhead"||need==="on45")return entryMismatch(w,words,digits);
  if(!patternReports.has(need)&&!selfAnnouncing&&need!=="clearDelta")return;
  if(/\b(?:say (?:your )?intentions|what (?:is|are|s) your (?:plan|intentions?)|are you|how far|will report|report back|will call|confirm|verify)\b/.test(words))return;
  const present=ownReport(w,digits);
  const level=present.match(/\b(?:at |level |maintaining )?(\d{3,5})\b(?! (?:degrees|heading|knots|miles?))/);
  if(level&&Math.abs(+level[1]-p.ft)>200)
    return "Check your altitude. You’re at about "+(Math.round(p.ft/100)*100).toLocaleString("en-US")+" feet.";
  const wrongPosition=airportReport(f,p,present);
  if(wrongPosition)return wrongPosition;
  if(need==="clearDelta"){
    if(/\b(?:overhead|over (?:the )?(?:field|airport|midfield)|midfield|downwind|base|final|inside (?:the )?delta)\b/.test(present))
      return "You’re outside the Delta. Report your present position.";
    return;
  }
  if(/\b(?:overhead|over (?:the )?(?:field|airport|midfield)|crossing midfield)\b/.test(present))
    return "You’re on "+phase+". Give your present leg and runway.";
  if(phase==="downwind"){
    if(/\bmid ?field\b/.test(present)&&!f.midfield(p))
      return "You’re past midfield. Report "+w.field.side+" downwind and the runway.";
    if(/\babeam (?:the )?(?:numbers|approach end|threshold|runway|\d+)\b/.test(present)&&!f.abeam(p))
      return "Abeam the numbers is alongside the approach end. Give your present downwind position.";
    if(/\bon (?:the )?(?:45|forty five)\b/.test(present))
      return "You’re established on downwind. Report the leg you’re flying.";
  }
  if(["downwind","base","final","crosswind"].includes(phase)){
    // Use the words here. Normalized radio digits turn "to final"
    // into "2 final" and "for downwind" into "4 downwind".
    const legText=ownReport(w,words).split(/\b(?:for|to|from) (?:a |the )?(?:left |right )?(?:base|downwind|crosswind|final)\b/)[0];
    const legs=legText.match(circuit)||[];
    if(legs.some(leg=>leg!==phase))return "You’re on "+phase+". Report your current leg and runway.";
  }
  if(phase==="final")return wrongFinal(f,p,present);
}
