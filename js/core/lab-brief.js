const reports = ["FAA · Aviation weather reports", "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html"];
const briefing = ["FAA · Pilot’s Guide to a Preflight Briefing", "https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_91-92.pdf"];
const fuel = ["FAA · Navigation and fuel planning", "https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/phak/chapter-16-navigation"];
const loading = ["FAA · Weight and balance", "https://www.faa.gov/sites/faa.gov/files/12_phak_ch10.pdf"];
const feet = n => n.toLocaleString("en-US") + " ft";
const degrees = n => String((n + 360) % 360 || 360).padStart(3,"0") + "°";

// Use the actual observation on the card, including the groups that vary by seed.
function readReport(plan, index, pick, decision) {
  const {sm, low, ceiling, groups} = plan.weather;
  const group = re => groups.find(([code]) => re.test(code))[0];
  const read = (info, choices) => decision({
    panel:"weather", lesson:"Reading a METAR", lessonId:"gl8/metar", source:reports,
    practice:"Decode more reports and forecasts", viz:{type:"metar"}, ...info
  }, choices);
  switch (index) {
    case 0: {
      const marginal = sm <= 5 || ceiling <= 3000;
      const ruling = sm <= 5 ? "Visibility of 5 SM" : "A ceiling at or below 3,000 ft";
      return read({
        title:"Color the weather map",
        question:"The flight category symbol is missing from the map. Which category should the app show for this observation?",
        explanation:`The ceiling is ${feet(ceiling)} above ground. The scattered layer at ${feet(low)} doesn’t set it. ` +
          (marginal ? `${ruling} puts this report in MVFR.` : `With ${sm} SM and a ceiling above 3,000 ft, the field is VFR.`) +
          " The VFR map category requires more than 5 SM and more than 3,000 ft. Your own flight limits are a separate check.",
        lesson:"Weather categories", lessonId:"gl8/catgame"
      }, [marginal ? "Marginal VFR" : "VFR", marginal ? "VFR" : "Marginal VFR", "IFR"]);
    }
    case 1: {
      const [temp, dew] = group(/^\d\d\/\d\d$/).split("/").map(Number);
      const spread = temp - dew;
      const change = Math.abs(spread - 3);
      return read({
        title:"Watch for mist",
        note:"One hour ago the temperature group was 16/13.",
        question:"A passenger asks about mist forming. How has the gap between temperature and dew point changed?",
        explanation:`The spread was 3°C. Now it’s ${temp} − ${dew} = ${spread}°C. ` +
          (spread < 3 ? "The air is closer to saturation. Check the visibility trend and forecast before you go." :
            "The air is farther from saturation. A wider spread alone can’t tell you what visibility will be on return.")
      }, [`${change}°C ${spread < 3 ? "narrower" : "wider"}`, `${change}°C ${spread < 3 ? "wider" : "narrower"}`,
          `${spread}°C ${spread < 3 ? "narrower" : "wider"}`]);
    }
    case 2: {
      const shift = pick([-40,30,50,-20]);
      const delta = pick([-3,2,3]);
      const turn = shift > 0 ? "clockwise" : "counterclockwise";
      const speed = delta > 0 ? "stronger" : "lighter";
      return read({
        title:"Track a wind shift",
        note:`Previous observation · Wind from ${degrees(plan.wind - shift)} true at ${plan.kt - delta} kt.`,
        question:"Arrivals are comparing winds on the radio. How did the reported wind change between observations?",
        explanation:`The new wind is from ${degrees(plan.wind)} true at ${plan.kt} kt. Follow the shorter turn around the compass, crossing north if needed. The wind shifted ${Math.abs(shift)}° ${turn} and is ${Math.abs(delta)} kt ${speed}.`
      }, [`${Math.abs(shift)}° ${turn} and ${Math.abs(delta)} kt ${speed}`,
          `${Math.abs(shift)}° ${turn} and ${Math.abs(delta)} kt ${delta > 0 ? "lighter" : "stronger"}`,
          `${Math.abs(shift)}° ${shift > 0 ? "counterclockwise" : "clockwise"} and ${Math.abs(delta)} kt ${speed}`]);
    }
    case 3: {
      const code = group(/^A\d{4}$/);
      const setting = Number(code.slice(1));
      const diff = setting - 2986;
      const gap = (Math.abs(diff) / 100).toFixed(2);
      return read({
        title:"Catch a stale setting",
        note:"The performance worksheet still shows 29.86 inHg from the last flight.",
        question:"How far would you need to adjust the worksheet’s altimeter setting to match the observation?",
        explanation:`${code} gives ${(setting / 100).toFixed(2)} inHg. That’s ${gap} inHg ${diff > 0 ? "above" : "below"} the saved value. Refresh the performance inputs and get the latest local setting before departure.`
      }, [`${diff > 0 ? "Up" : "Down"} ${gap} inHg`, `${diff > 0 ? "Down" : "Up"} ${gap} inHg`,
          `${diff > 0 ? "Up" : "Down"} ${(Math.abs(diff) / 10).toFixed(2)} inHg`]);
    }
    case 4: {
      const layer = group(/^(BKN|OVC)/);
      return read({
        title:"Check the cloud display",
        note:"A backup display labels the lowest reported cloud base as the ceiling.",
        question:"By how much does the displayed ceiling differ from the ceiling in the METAR?",
        explanation:`The display picked scattered clouds at ${feet(low)}. ${layer} sets the actual ceiling at ${feet(ceiling)} above ground, a difference of ${feet(ceiling-low)}. Keep the lower clouds in mind when planning clearance.`
      }, [`${feet(ceiling-low)} too low`, `${feet(ceiling-low)} too high`, "The two ceilings agree"]);
    }
    case 5: {
      const delay = pick([15,25,35,45]);
      const time = group(/^\d{6}Z$/);
      const age = 19 * 60 + delay - Number(time.slice(2,4)) * 60 - Number(time.slice(4,6));
      return read({
        title:"Check the observation clock",
        note:`Briefing at 1900Z on the 18th · Next scheduled tablet refresh at 19${delay}Z.`,
        question:"If the same report is still on screen at the next refresh, how old will the observation be?",
        explanation:`${time} gives the day and observation time. From ${time.slice(2)} to 1900Z is ${age-delay} minutes, plus ${delay} minutes to the next refresh. Check for newer reports and changes before departure.`
      }, [`${age} minutes`, `${delay} minutes`, `${age-delay} minutes`]);
    }
    case 6: {
      const vis = sm > 7 ? "improved" : "decreased";
      const trend = ceiling > 4000 ? "rose" : "fell";
      return read({
        title:"Compare two observations",
        note:"Previous report at Squawk Field · 7SM SCT015 BKN040.",
        question:"Your instructor asks what changed in the latest report. What happened to visibility and ceiling?",
        explanation:`Visibility went from 7 to ${sm} SM. The ceiling moved from 4,000 to ${feet(ceiling)}. Compare the lowest broken or overcast layer in each report. Two observations alone can’t predict the return conditions.`
      }, [`Visibility ${vis} and the ceiling ${trend}`, `Visibility ${vis} and the ceiling ${trend === "rose" ? "fell" : "rose"}`,
          `Visibility ${vis === "improved" ? "decreased" : "improved"} and the ceiling ${trend}`]);
    }
  }
}

function assessBriefing(plan, index, pick, decision) {
  const {sm, ceiling, hold} = plan.weather;
  const limits = "Personal limits · At least 6 SM visibility and a 3,000 ft ceiling.";
  const limiting = sm < 6 ? `Visibility of ${sm} SM` : `The ${feet(ceiling)} ceiling`;
  const status = hold ? `${limiting} keeps you on the ground until a fresh briefing shows improvement.` :
    `${sm} SM and a ${feet(ceiling)} ceiling meet your limits. Continue the remaining checks.`;
  const assess = (info, choices) => decision({
    panel:"weather", lesson:"Personal minimums", lessonId:"gl16/pave", source:briefing,
    practice:"Practice reading weather categories", viz:{type:"wxgame"}, ...info
  }, choices);
  switch (index) {
    case 0: {
      const miss = sm < 6 ? "visibility" : "ceiling";
      return assess({
        title:"Separate the forecast from the report",
        note:limits + " A nearby forecast calls for 10 SM and clear skies by 2100Z.",
        question:"Which assessment belongs in the current weather column of your go/no-go checklist?",
        explanation:status + " A nearby forecast can help with timing. Only a current local check can tell you whether the improvement has reached Squawk Field."
      }, [hold ? `Wait for better ${miss}, then rebrief` : "Both current limits are met",
          hold ? `Wait for better ${sm < 6 ? "ceiling" : "visibility"}, then rebrief` : "Wait for the scattered layer to reach 3,000 ft",
          "Use the forecast values for both checks now"]);
    }
    case 1: {
      const ride = sm >= 8 && ceiling >= 3500;
      return assess({
        title:"Plan for a nervous passenger",
        note:limits + " With a first-time passenger you agreed on at least 8 SM and a 3,500 ft ceiling.",
        question:"Your passenger can take a later flight. Which plans meet their respective weather limits right now?",
        explanation:`${sm} SM and a ${feet(ceiling)} ceiling meet ${ride ? "both sets of limits" : hold ? "neither set of limits" : "only your solo limits"}. ` +
          (ride ? "Complete your briefing and verify loading for two." : hold ? "Wait and reassess both sets with a new briefing." : "Rebook the ride and recheck the solo loading."),
        lesson:"Pilot, plan and passengers", lessonId:"gl16/p5"
      }, [ride ? "Solo or with the passenger" : hold ? "Neither flight" : "Solo only",
          ride ? "Solo only" : "Solo or with the passenger", hold ? "Solo only" : "Neither flight"]);
    }
    case 2: {
      const start = 19 * 60 + 15;
      const returnTime = start + plan.minutes;
      const work = 20 * 60;
      const zulu = m => String(Math.floor(m / 60)) + String(m % 60).padStart(2,"0") + "Z";
      return assess({
        title:"Spot a runway closure",
        note:`Tentative takeoff at 1915Z for ${plan.minutes} minutes. A NOTAM closes the only runway from 2000Z to 2015Z. You want it open for 10 minutes after landing too.`,
        question:"Check the timing alone. Can the original flight fit completely before the closure with your buffer?",
        explanation:`Landing at ${zulu(returnTime)} puts the end of your buffer at ${zulu(returnTime + 10)}. ` +
          (returnTime + 10 <= work ? "That leaves five minutes to spare." : "The closure conflicts with this plan.") +
          " You later verify the NOTAM was canceled. Your weather limits still apply at 6 SM and a 3,000 ft ceiling. " + status,
        lesson:"Preflight briefing", lessonId:"gl8/brief"
      }, [returnTime + 10 <= work ? "Yes, with 5 minutes to spare" : `No, the plan runs ${returnTime + 10 - work} minutes past the cutoff`,
          returnTime < work ? "Yes, with 15 minutes to spare" : returnTime === work ? "Yes, landing is right at the cutoff" : "No, the plan runs 15 minutes past the cutoff",
          returnTime < work ? "No, the plan runs 10 minutes past the cutoff" : "Yes, the closure ends by the time the buffer expires"]);
    }
    case 3: {
      const windHigh = plan.kt > 10;
      return assess({
        title:"Choose a wind limit",
        note:limits + " Your steady wind cap is 10 kt solo and 15 kt with your instructor aboard.",
        question:"Your instructor can join you. Which plan meets all three limits right now?",
        explanation:`The reported ${plan.kt} kt is ${windHigh ? "over the solo cap but within the dual cap" : "within both wind caps"}. ` + status +
          (windHigh ? " Your instructor joins for the flight and you recheck loading." : ""),
        lesson:"Personal minimums", lessonId:"gl16/pave"
      }, [hold ? "Wait for improved weather even with the instructor" : windHigh ? "Fly with the instructor only" : "Solo or with the instructor",
          hold ? "Fly with the instructor only" : "Wait for improved weather even with the instructor",
          hold || windHigh ? "Solo or with the instructor" : "Fly with the instructor only"]);
    }
    case 4: {
      return assess({
        title:"Resolve conflicting weather feeds",
        note:limits + " Your tablet shows 8 SM and a 4,000 ft ceiling, but its last successful download was at 1750Z.",
        question:"The later observation above came directly from the station. How should you handle the conflicting tablet data?",
        explanation:"A missing update can leave a stale report on screen. Compare the station and observation times, restore the data feed and verify current conditions. The refreshed tablet confirms this METAR. " + status,
        lesson:"Weather sources", lessonId:"gl8/sources"
      }, ["Refresh the tablet and check the station and time", "Average the two observations to estimate current conditions", "Use the tablet report because it covers your flight area"]);
    }
    case 5: {
      const latest = pick([2015,2030,2045]);
      return assess({
        title:"Protect your decision time",
        note:limits + ` A booking requires a takeoff by ${latest}Z. The next chance to fly after a weather hold is 2100Z.`,
        question:"A friend is waiting for you. What should you do with the booking based on the current report?",
        explanation:status + (hold ? ` A 2100Z start misses the ${latest}Z cutoff. You release the slot and arrange a later flight.` :
          " Keep the booking provisional. A time limit doesn’t change your weather limits or justify rushing the preflight.")
      }, [hold ? "Release the booking and arrange a later flight" : "Keep the booking while completing the briefing",
          hold ? "Keep the booking because the field meets one limit" : "Release it because scattered clouds are below 3,000 ft",
          hold ? "Take off by the cutoff if the forecast meets both limits" : "Commit to departure now because the METAR meets your limits"]);
    }
    case 6: {
      const distance = pick([8,10,12]);
      return assess({
        title:"Weigh a pilot report",
        note:limits + ` A pilot ${distance} NM west reports 2 SM in rain. A passenger wants to see a lake there. The shower is moving away from the field.`,
        question:"Which part of the plan can you keep under consideration right now?",
        explanation:"The airport observation describes the field. The pilot’s report is a direct warning about the proposed detour. Drop the lake visit and check weather movement and escape options for the local circuit. " + status,
        lesson:"Pilot weather reports", lessonId:"gl8/pirep"
      }, [hold ? "Wait and rebrief for the local circuit only" : "Continue checking a local circuit only",
          hold ? "Keep the local circuit now because the rain is moving away" : "Keep the lake visit if the field report stays the same",
          hold ? "Plan both legs as soon as the airport meets limits" : "Apply the reported 2 SM to the entire airport area"]);
    }
  }
}

function checkFuel(plan, index, pick, decision) {
  const {minutes, burn, onboard} = plan;
  const trip = burn * minutes / 60;
  const required = 1 + trip + burn;
  const margin = onboard - required;
  const balance = n => n === 0 ? "Exactly enough" : `${Math.abs(n)} gal ${n > 0 ? "extra" : "short"}`;
  const original = `The original plan needs ${required} usable gal. ` +
    (margin < 0 ? `Add at least ${-margin} gal and recheck loading and performance.` : `You have ${margin} gal above that. Recheck loading and performance.`);
  const check = (info, choices) => decision({
    panel:"fuel", lesson:"Time and fuel", lessonId:"gl14/calc", source:fuel,
    practice:"Explore usable fuel in the 172S", viz:{type:"fuellim",opts:{usable:onboard}}, ...info
  }, choices);
  switch (index) {
    case 0: {
      const extra = pick([15,30]);
      const gallons = extra * burn / 60;
      return check({
        title:"Allow for a diversion",
        note:`Compare a longer route with a weather diversion. Allow an extra ${extra} minutes at ${burn} gal/hr, keeping the full personal reserve on arrival.`,
        question:"How does the fuel on board compare with that longer plan?",
        explanation:`Add ${gallons} gal for the diversion to 1 gal for taxi, ${trip} gal for the flight and ${burn} gal for reserve. That’s ${required+gallons} gal total. ` +
          "You drop the longer route and keep the local circuit. " + original
      }, [balance(margin-gallons), balance(margin), balance(margin-gallons+1)]);
    }
    case 1: {
      const room = pick([14,19,25]);
      const max = Math.floor(room / 6);
      const enough = max + margin >= 0;
      return check({
        title:"Trade fuel for payload",
        note:`With the current fuel and load you have ${room} lb left under the school’s weight cap for this trip. Use 6 lb per gallon of avgas.`,
        question:"What’s the most you could add in whole gallons under that weight limit, and would it cover your plan?",
        explanation:`Adding ${max} gal costs ${max*6} lb. Another gallon would put you over the limit. You’d have ${onboard+max} usable gal. ` +
          (enough ? "That covers the flight. " : "You’re a gallon short. You leave a 10 lb bag behind to make room. ") + original,
        lesson:"Weight, arm and moment", lessonId:"gl5/terms", source:loading
      }, [`${max} gal, ${enough ? "enough" : "too little"} for the plan`, `${max+1} gal, enough for the plan`,
          `${max} gal, ${enough ? "too little" : "enough"} for the plan`]);
    }
    case 2: {
      const wait = pick([20,30]);
      const extra = wait * 3 / 60;
      const left = onboard - 1 - trip - extra;
      return check({
        title:"Budget for a departure queue",
        note:`A fly-in could add ${wait} minutes of ground running at 3 gal/hr beyond the normal taxi allowance.`,
        question:"If you started with the fuel shown and flew the full route after that delay, how much usable fuel would remain at landing?",
        explanation:`The queue burns ${extra} gal. Subtract that, 1 gal for normal taxi and ${trip} gal in flight from ${onboard} gal. The remaining ${left} gal is ${left < burn ? "below" : "above"} your ${burn} gal reserve. The queue clears before start. ` + original
      }, [`${left} gal`, `${left+extra} gal`, `${left-extra} gal`]);
    }
    case 3: {
      const climb = pick([12,14]);
      const needed = required + (climb - burn) / 4;
      return check({
        title:"Recalculate the climb",
        note:`Consider an optional high climb. The first 15 minutes would use ${climb} gal/hr. Keep the remaining time and reserve at ${burn} gal/hr.`,
        question:"How much usable fuel would you need at engine start for this version of the flight?",
        explanation:`The first quarter-hour uses ${climb/4} gal and the remaining ${minutes-15} minutes use ${trip-burn/4} gal. Add 1 gal for taxi and ${burn} gal for reserve. That makes ${needed} gal. You keep the original local profile. ` + original
      }, [`${needed} gal`, `${required+climb/4} gal`, `${required} gal`]);
    }
    case 4: {
      const logged = onboard + pick([2,4,6]);
      return check({
        title:"Reconcile a fuel discrepancy",
        note:`The calibrated dipstick gives the usable quantity shown. The fuel totalizer shows ${logged} gal remaining after a partial refuel.`,
        question:"The difference could change the decision to fly. How should you handle it before engine start?",
        explanation:`A totalizer that subtracts fuel flow depends on the right starting quantity. Account for any unexplained loss before departure. A duplicate fuel entry explains the discrepancy. You verify ${onboard} usable gal and correct the totalizer. ` + original,
        lesson:"Refueling and fuel checks", lessonId:"gl2/refuel", source:["FAA · Fuel totalizers", "https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_23-17C.pdf#page=200"]
      }, ["Verify the quantity, records and system before resetting the totalizer", "Use the totalizer because it measured the previous flight’s burn", "Reset to the lower reading and investigate the difference after landing"]);
    }
    case 5: {
      const max = (onboard - 1 - burn) * 60 / burn;
      return check({
        title:"Set a return deadline",
        question:"With the fuel currently aboard, how many minutes can you spend airborne while preserving your full personal reserve after landing?",
        explanation:`Set aside 1 gal for taxi and ${burn} gal for reserve. The remaining ${onboard-1-burn} gal at ${burn} gal/hr allow ${max} minutes, including the return and landing. Your planned flight takes ${minutes} minutes. ` + original
      }, [`${max} minutes`, `${max+60/burn} minutes`, `${max+60} minutes`]);
    }
    case 6: {
      const added = pick([15,30]);
      const extra = added * burn / 60 + 0.5;
      const change = extra - margin;
      return check({
        title:"Fit in one more stop",
        note:`An optional stop at a nearby airport adds ${added} minutes of flight time and another 0.5 gal on the ground. Keep the same landing reserve.`,
        question:"How much additional usable fuel would you have to buy for this revised plan?",
        explanation:`The extra flying and ground time add ${extra} gal. The revised plan needs ${required+extra} gal. ` +
          (change > 0 ? `You’re ${change} gal short.` : `You’d have ${-change} gal to spare.`) +
          " You leave the stop for another day. " + original
      }, [`${Math.max(0,change)} gal`, `${extra} gal`, `${Math.max(0,change)+0.5} gal`]);
    }
  }
}

export function briefSteps(plan, variant, pick, decision) {
  return {
    0:readReport(plan, variant(0), pick, decision),
    1:assessBriefing(plan, variant(1), pick, decision),
    3:checkFuel(plan, variant(3), pick, decision)
  };
}
