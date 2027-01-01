// These prompts never grant authority. The original clearance and all
// safety checks remain in force. A short response is possible only when
// readback-turn has separately verified the rest of the instruction.
const acknowledge=/^(?:(?:okay|ok|affirm(?:ative)?|yes|yep|roger|wilco|copy|copied|understood|got it|thanks|thank you|we copy|we will|will do|that|all that)(?: |$))+$/;
const justRunway=/^(?:runway |rwy )?\d{1,2}(?: ?(?:left|right|[lr]))?$/;
const status=/\b(?:confirm|verify|are we|am i|was that|did you|did we|do (?:we|i) have|have (?:we|i) been|can (?:we|i)|can you|cleared to land (?:yet|now))\b/;
const asking=/\b(?:say again|repeat|missed|unable|need|unsure|stand ?by|negative contact|lost sight|go around|going around|mayday|emergency)\b/;

export function studentPrompt(w,body,p){
  if(body==null||!p.issue||p.slow||asking.test(body)||w.pending||w.incursion)return p;
  const reply=(key,hint=p.hint)=>({issue:true,reply:key,hint});
  const short=acknowledge.test(body)||justRunway.test(body);
  if(w.need==="follow"&&p.reply==="confirm"&&short)
    return reply("readFollow","Acknowledge the aircraft you’re following. If you lose sight, tell Tower.");
  if(w.need==="lineup"&&p.reply==="readbackLineup"&&/\b(?:cleared (?:for )?take ?off|take ?off clearance)\b/.test(body))
    return reply("readLineupOnly","Line up on the runway and stop. Read back the runway and “line up and wait.”");
  if(p.reply&&p.reply!=="incorrect")return p;
  if(status.test(body))return p;
  switch(w.need){
    case "taxiRead":{
      const o=w.surfaceRoute?.issued;
      if(!o)return p;
      if(o.runwayChange)return short?reply("readRunwayHold"):p;
      if(!o.cross&&o.hold&&/\bcross(?:ing)? (?:the )?(?:runway )?\d/.test(body))
        return reply("readNoCross","Ground has not issued a crossing clearance. Remain stopped and read back the assigned hold.");
      // When a runway clearance is involved, never suggest giving
      // just the route again. The full crossing stays in the readback.
      if(o.cross&&o.parking&&(short||/\bcross(?:ing)?\b/.test(body)))return reply("readCrossParking");
      if(o.parking&&(short||/\b(?:ramp|parking|via|taxi)\b/.test(body)||/taxiways in order/.test(p.hint)))return reply("readParkingRoute");
      if(o.bay&&(short||/\b(?:run ?up|via|taxi)\b/.test(body)))return reply("readRunup");
      if(o.wait&&/\bhold(?:ing)? short\b/.test(body))return reply("repeatHold");
      if(!short)return p;
      if(o.wait||w.surfaceRoute.holdDue===o)return reply("repeatHold","Read back “hold short” with the assigned limit and your call sign.");
      if(o.cross)return reply(o.hold?"readCrossHold":"readCrossing",
        "Read back the runway to cross and where to cross it"+(o.hold?", then the next hold point.":", then the onward route."));
      if(o.hold)return reply("readTaxiHold","Give the taxiways in order and the hold point. If you need one turn at a time, ask for progressive taxi.");
      return reply("repeatRoute");
    }
    case "surfaceHold":case "bayHold":
      if(short||/^(?:holding|staying|waiting|stopped)(?: here)?$/.test(body))
        return reply("pilotVerify","Say “holding position” with your call sign. Wait for Ground before moving.");
      break;
    case "park":
      if(short||/\b(?:via|ramp|taxi)\b/.test(body))return reply("readParkingRoute");
      break;
    case "bay":
      if(short||/\b(?:run ?up|via|taxi)\b/.test(body))return reply("readRunup");
      break;
    case "via":case "proceed":
      if(short)return reply("readAssignment","Repeat the runway and taxi route with your call sign.");
      break;
    case "bayExit":case "taxiLimit":
      if(short)return reply("readTaxiHold");
      break;
    case "last":
      if(short||/\bhold(?:ing)? short\b/.test(body))return reply("repeatHold");
      break;
    case "takeoff":
      if(short||/\b(?:runway heading|closed traffic|take ?off|(?:left|right) turn ?out|ready to go|cleared to go)\b/.test(body))
        return reply("readTakeoff","Include “cleared for takeoff,” the runway and any departure instructions with your call sign.");
      break;
    case "land":
      if(short||/\b(?:cleared|turning|base|full stop|land|landing|option|touch and go|stop and go|low approach|continue|number 2)\b/.test(body)){
        if(w.plan==="full"&&/\bcleared (?:for )?(?:the |a )?(?:option|touch and go|stop and go|low approach)\b/.test(body))
          return reply("readFullStop");
        return reply(({option:"readOption",low:"readLow",tng:"readTouch",stopgo:"readStopGo"})[w.plan]||"readLanding");
      }
      break;
    case "switch":
      if(w.station==="ground"&&w.squawkAssigned&&short)return reply("readTowerCode","Read back both the Tower frequency and the assigned transponder code.");
      if(w.station==="ground"&&!w.squawkAssigned&&(short||/^(?:tower|over to tower|switching to tower|tower .+|\d{3}.+)$/.test(body)))
        return reply("readTowerFrequency","Repeat the Tower frequency and your call sign before you switch.");
      break;
    case "exit":
      if(w.station!=="tower")break;
      if(w.exitTurn&&short)return reply("readExitAndGround","Repeat the exit, the Ground frequency and your call sign.");
      if(!w.exitTurn&&(short||/\b(?:ground|point)\b/.test(body)))return reply("readGroundFrequency","Read back the Ground frequency with your call sign.");
      break;
    case "exitOnly":
      if(w.own.phase!=="clear"&&(short||/\b(?:stay|staying|with you|turn|turning|exit|right|left|ground|report clear)\b/.test(body)))
        return reply("readStay");
      break;
    case "entryInstruction":
      if(short||/\b(?:straight in|downwind|midfield|report)\b/.test(body))return reply("readEntry");
      break;
    case "extend":
      if(short||/\b(?:base|downwind)\b/.test(body))return reply("readDownwind");
      break;
    case "extendUp":
      if(short||/\b(?:crosswind|upwind)\b/.test(body))return reply("readUpwind");
      break;
    case "continue":
      if(short)return reply("negativeLand");
      break;
    case "reportPoint":case "reportNext":
      if(short)return reply("readPoint");
      break;
    case "vector":
      if(short&&w.radar?.order?.degrees)return reply("readDegrees");
      if(short&&w.radar?.order?.heading&&w.radar.order.altitude&&!w.radar.order.degrees)
        return reply("readVector","Read back the assigned turn, heading and altitude with your call sign.");
      break;
  }
  return p;
}
