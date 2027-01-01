// A position on crosswind, a planned exit, and a Tower-assigned turn
// convey different facts. Parse them independently of the script and ID.
const bearings={n:"north",ne:"northeast",e:"east",se:"southeast",s:"south",sw:"southwest",w:"west",nw:"northwest"};
const compass=/\b(northeast|northwest|southeast|southwest|north|south|east|west)(?:bound)?\b(?! (?:(?:ga |general aviation )?(?:ramp|apron|parking|hangars?|terminal|tie ?downs?|f ?b ?o)|side|end|of)\b)/g;
function flightWords(spoken) {
  return spoken
    .replace(/\b([ns]) ([ew])\b/g,"$1$2")
    .replace(/\b(ne|se|sw|nw)(?: ?(bound))?\b/g,(_,d,b)=>bearings[d]+(b||""))
    .replace(/\b(to the|departing|outbound|turning|departure|headed) ([nesw])\b/g,(_,lead,d)=>lead+" "+bearings[d])
    .replace(/\b(north|south)(?: |-) *(east|west)/g,"$1$2")
    .replace(/\b((?:north|south)?(?:east|west)|north|south) bound\b/g,"$1bound")
    .replace(/\bturn out\b/g,"turnout")
    .replace(/\b(?:a |the )?(?:forty five|four five|45)(?: degrees?)?\b/g,"45")
    .replace(/\b(?:remain(?:ing)?|stay(?:ing)?) (?:in )?(?:the )?(?:traffic )?(?:pattern|circuit)\b/g,"closed traffic");
}
export function departureBearing(spoken) {
  // A distance from the airport and a direction of flight may differ.
  // Treat "southwest, correction, southeast" as one corrected value.
  const text=flightWords(spoken).replace(/\b(?:miles?|nm) (?:to the )?(?:(?:north|south)(?:east|west)?|east|west)\b/g," ");
  let values=[];
  for(const part of text.split(/\bcorrection\b/)){
    const found=[...part.matchAll(compass)].map(m=>m[1]);
    if(found.length)values=found;
  }
  return values;
}

// A non-towered pilot can announce the initial leg and the subsequent
// course together. Require a sequence word and one terminal bearing. A
// choice of routes ("or"), pattern turn or condition still needs a reply.
export function straightThen(spoken,airport=""){
  let text=flightWords(spoken);
  if(airport){
    const name=airport.toLowerCase();
    for(const ending of [name+" traffic",name+" airport traffic",name+" airport",name]){
      if(text.endsWith(" "+ending)){text=text.slice(0,-ending.length).trimEnd();break;}
    }
  }
  if(/\b(?:or|except|if|maybe|possibly|when|unless|after|negative|not|unable|going around|crosswind|downwind|base|final|left|right|correction)\b/.test(text))return null;
  const match=text.match(/\b(?:straight ?out|straight ahead|runway heading)(?: departure)? (?:and )?then (?:(?:heading|turning|turn|going|departing|out) )?(?:(?:to|toward|towards) (?:the )?)?((?:north|south)(?:east|west)?|east|west)(?:bound)?(?: departure)?$/);
  if(!match||departureBearing(text).length!==1||/\b(?:straight ?out|straight ahead|runway heading)\b/.test(text.slice(0,match.index)))return null;
  return match[1];
}

export function departureChecks(spoken,plan,check,notes,runway) {
  const {direction,leg,route,turn,request}=plan;
  const text=flightWords(spoken);
  const corrected=text.split(/\bcorrection\b/).at(-1);
  const negative=/\b(?:negative|no|not|never|cannot|unable|cancel(?:ing|led)?|don t|won t)\b/.test(corrected);
  const staying=/\b(?:closed traffic|(?:left|right) traffic|staying (?:in|local)|remain(?:ing)? local|full stop|returning|inbound|landing|joining (?:the )?pattern|back to (?:the )?(?:pattern|field))\b/.test(text) ||
    (!plan.afterTouch && /\btouch and go\b/.test(text));
  // “Two eight right, turn left” has one turn. The parallel runway
  // designator is part of the runway, even if the speaker omits “runway”.
  const turnText=/[LRC]$/i.test(runway) ?
    text.replace(/\b(?:\d{1,2}|(?:zero|one|two|three) (?:zero|one|two|three|four|five|six|seven|eight|nine|niner)) (?:left|right|center)\b/g,"") : text;
  const turns=[...turnText.matchAll(/\b(?:(left|right) (?:45|turnout|turn|crosswind|downwind|base|departure|break)|(?:turn|turning|break|turnout|45)(?: to(?: the)?)? (left|right))\b/g)].map(m=>m[1]||m[2]);
  const has45=/\b45\b/.test(text);
  const ahead=/\b(?:straight (?:ahead|out)|runway heading|on (?:the )?(?:extended )?centerline)\b/.test(text);
  const leaving=/\b(?:depart(?:ure|ing)?|leav(?:ing|e)|exit(?:ing)?|outbound|on course|clear of (?:the )?(?:traffic )?pattern|head(?:ed|ing)|continu(?:ing|e) (?:out|to)|turnout|(?:north|south|east|west|northwest|northeast|southwest|southeast)bound)\b/.test(text);
  if (leg) {
    const [side,where]=leg.split(" ");
    const here=new RegExp("\\b"+where+"\\b").test(text);
    const wrongLeg=/\b(?:downwind|crosswind|base|final|upwind)\b/.test(text.replace(new RegExp("\\b"+where+"\\b","g"),""));
    const sideOK=!turns.some(value=>value!==side);
    const valid=here && !wrongLeg && sideOK && !has45 && !ahead &&
      !new RegExp("\\b(?:not|negative|unable|no)(?: on)? (?:the )?(?:left |right )?"+where+"\\b").test(text);
    // A CTAF pilot may simply update traffic that they are leaving the
    // pattern. Coach the extra position detail. An explicit wrong leg,
    // wrong turn, or an incomplete request to Tower is still a conflict.
    const generalExit=!request && !here && !wrongLeg && !turns.length && !has45 && !ahead &&
      /\b(?:leaving|departing|exiting) (?:the )?(?:traffic )?pattern\b/.test(text);
    check(valid,leg,!generalExit,"You’re already on "+leg+". Give your current leg before your direction of flight.");
    if(generalExit)notes.push("You told traffic where you’re going. Add “"+leg+"” so pilots know where to look for you now.");
    if(valid && !turns.length)notes.push("Adding “"+leg+"” helps other pilots find you.");
  }
  if(route==="straight")check(ahead && !negative && !turns.length && !has45 && !/\b(?:crosswind|downwind|base)\b/.test(text),
    "Straight out",true,"You’ll continue on the extended centerline. Say “straight out”.");
  // In an ordinary departure call the destination can be enough. If the
  // pilot volunteers a route, it must fit the planned pattern-side exit.
  if(plan.exitSide && (turns.length || ahead || /\b(?:crosswind|downwind|base)\b/.test(text))){
    check(turns.every(d=>d===plan.exitSide) && !ahead && !/\b(?:crosswind|downwind|base)\b/.test(text),
      "Planned exit",true,"Today’s plan is the "+plan.exitSide+" 45° exit at pattern altitude. You can simply give your departure direction.");
  }
  if(route==="diagonal"){
    check(has45 && !negative && !ahead && turns.includes(turn) && turns.every(d=>d===turn) && !/\b(?:crosswind|downwind|base)\b/.test(text),
      "45° exit to the "+turn,true,"Include a "+turn+" 45° exit so traffic knows which side you’ll use.");
  }else if(turn){
    check(turns.includes(turn) && turns.every(d=>d===turn) && !negative && !ahead && !has45,
      turn+" turn",true,"Read back the "+turn+" turn. The runway number is a separate part of the clearance.");
  }
  if(direction || plan.ifGiven) {
    const directions=departureBearing(spoken);
    const expected=direction || plan.ifGiven;
    if(direction || directions.length) check(directions.length>0 && directions.every(d=>d===expected) && !negative &&
      !/\b(?:from|out of) (?:the )?(?:north|south|east|west)/.test(corrected),
      "Departure to the "+expected,true,
      "Your destination is to the "+expected+". Say “"+expected+"bound” or “to the "+expected+"”.");
  }
  if(!plan.readback) {
    const going=leaving || (route==="straight" && ahead) || (route==="diagonal" && has45) ||
      (plan.exitSide && /\b(?:taking|takeoff|rolling|entering)\b/.test(text)) ||
      (plan.afterTouch && turns.length>0);
    const asksPermission=/\b(?:request(?:ing)?|cleared|permission|approved|line up and wait)\b/.test(text);
    check(going && !staying && !negative && (request ? !/\b(?:cleared|approved|rolling|taking (?:the )?runway)\b/.test(text) : !asksPermission),
      request?"Request a departure":"Leaving the pattern",true,
      request?"Tell the controller which departure you want. Wait for approval.":"Tell traffic you’re departing. Don’t assign yourself a clearance on CTAF.");
  }
}
