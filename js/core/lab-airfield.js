import { heading } from "./circuit.js?v=9342e66129";

const aim = "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/";
const afh = "https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/";
const markings = ["FAA · Airport markings and signs", aim+"chap2_section_3.html"];
const radio = ["FAA · Operations at airports without a tower", aim+"chap4_section_1.html"];
const operations = ["FAA · Airport operations", aim+"chap4_section_3.html"];
const taxi = ["FAA · Ground operations", afh+"03_afh_ch2.pdf#page=19"];
const takeoff = ["FAA · Takeoffs and departure climbs", afh+"07_afh_ch6.pdf"];
const performance = ["FAA · Aircraft performance", "https://www.faa.gov/sites/faa.gov/files/13_phak_ch11.pdf"];
const signs = {lessonId:"ap4/learn", lesson:"Airport signs", source:markings, practice:"Read airport signs", viz:{type:"signs"}};
const hold = {lessonId:"ap3/hold", lesson:"Holding positions", source:markings, practice:"Inspect the holding position", viz:{type:"holdmarks"}};
const margin = {lessonId:"gl5/perf", lesson:"Takeoff and landing distance", source:performance, practice:"Compare takeoff distances", viz:{type:"perf"}};
const after = {lessonId:"fl1/taxi", lesson:"Taxi operations", source:operations, practice:"Open the after-landing checklist", viz:{type:"checklist",opts:{flow:"afterland"}}};
const ctaf = {lessonId:"ap7/ctaf", lesson:"Traffic calls", source:radio, practice:"Review the traffic pattern"};
const ft = n => n.toLocaleString("en-US")+" ft";

export function airfieldSteps(plan, variant, pick, decision) {
  const {runway:r, other, kt, angle, wind, clear} = plan;
  const hdg = r*10, offset = Math.abs(angle);
  const side = angle>0 ? "right" : "left", opposite = angle>0 ? "left" : "right";
  const across = speed => Math.round(Math.sin(offset*Math.PI/180)*speed);
  const along = Math.round(Math.cos(offset*Math.PI/180)*kt);
  const components = {lessonId:"wx1/comp", lesson:"Wind components", source:takeoff,
    practice:"Explore wind components", viz:{type:"xwind",opts:{rwy:hdg,wind,kt}}};
  const traffic = {...ctaf, viz:{type:"pattern",opts:{right:true,runway:r,wind,kt}}};
  const gust = kt+pick([6,8,10]);
  const limit = across(gust)+pick([-1,1]);
  const fits = across(gust)<limit;
  const {lengthFt:length, displacedFt:displaced} = plan;
  const distance = pick([1760,1840,1920]);
  const needed = distance*1.25;
  const available = needed+pick([-80,120]);
  const enough = available>needed;
  const speed = pick([55,60]);
  const stop = clear ? "The tail has passed both solid lines." : "Part of the airplane is still on the runway side of the marking.";
  const groundWind = {lessonId:"gl1/wind", lesson:"Taxiing in wind", source:taxi,
    practice:"Set the taxi controls", viz:{type:"taxiwind",opts:{start:angle>0?"tl":"tr"}}};

  // All airfield decisions use the runway-up map. Wind is FROM the reported
  // direction. On parallel Alfa the airplane is pointing the other way.
  const brief = [
    [{...components, title:"Plan for the gust",
      note:`Exercise limit · Round to the nearest knot. Include gusts. Maximum crosswind ${limit} kt.`,
      question:`The forecast adds gusts to ${gust} kt from the reported direction. What does that mean on Runway ${r}?`,
      explanation:`Take the sine of ${offset}° times ${gust} kt. That gives about ${across(gust)} kt from the ${side}, versus ${across(kt)} kt steady. ${fits?"The gust stays inside your limit.":"Wait for better conditions. In this flight the gust risk passes before taxi."} Changing ends would reverse the side but keep the crosswind magnitude.`,
      viz:{type:"xwind",opts:{rwy:hdg,wind,kt:gust}}},
      [`${across(gust)} kt, ${fits?"within the limit":"over the limit"}`,`${across(kt)} kt, within the limit`,`Use Runway ${other} to reduce the crosswind`]],
    [{...components, title:"Compare liftoff speeds", lessonId:"wx1/perf",lesson:"Wind and performance",
      question:`For a first estimate, use ${speed} kt true airspeed at liftoff. Ignoring drift, what groundspeed would that give on Runway ${r}?`,
      explanation:`The wind is ${offset}° off your nose. Its headwind component is about ${along} kt. Subtract that component from ${speed} kt for roughly ${speed-along} kt over the ground. Use the flight manual for actual takeoff distances and speeds.`},
      [`About ${speed-along} kt`,`About ${speed+along} kt`,`About ${speed-across(kt)} kt`]],
    [{...traffic, title:"Sort out the active runway", lessonId:"ap7/rwy",lesson:"Choosing a runway",
      traffic:[{at:"opposite",label:"Cub"}], note:`CTAF · “Squawk Field traffic, Cub on short final Runway ${other}, Squawk Field.”`,
      question:`The windsock agrees with the report. You’re still on the ramp. How do you reconcile the call and the wind?`,
      explanation:`Runway ${r} offers about ${along} kt of headwind. The Cub is approaching the opposite end. Check both approaches, listen and coordinate so you don’t start an opposite-direction departure into traffic. The Cub lands and clears before your taxi.`},
      [`Favor ${r}, but resolve the conflict before departure`,`Commit to ${other} because the Cub chose it`,`Take ${r} immediately because it favors the wind`]],
    [{...margin, title:"Find the usable pavement",lessonId:"ap2/disp",lesson:"Displaced thresholds",source:markings,
      note:`Airport data · ${ft(length)} paved. Runway ${r} threshold displaced ${ft(displaced)}. White arrows before the threshold. No other restrictions.`,
      question:`You’ll depart and return on Runway ${r}. How much pavement can you use for takeoff and for landing in that direction?`,
      explanation:`The arrows mark pavement available for takeoff. For landing in this direction, touchdown must be beyond the displaced threshold. Subtract ${ft(displaced)} from ${ft(length)} to get ${ft(length-displaced)}.`},
      [`${ft(length)} takeoff, ${ft(length-displaced)} landing`,`${ft(length-displaced)} for both`,`${ft(length)} for both`]],
    [{...components, title:"Catch a reversed wind",
      note:`Tablet preview · Runway ${r} · ${along} kt tailwind · ${across(kt)} kt from the ${opposite}.`,
      question:"The windsock matches the station report. Why should you recheck the tablet before using its performance estimate?",
      explanation:`The wind comes from ${heading(wind)}, only ${offset}° off Runway ${r}. Expect a headwind and a crosswind from the ${side}. Both displayed components are reversed. Check the wind entry and selected direction, then recompute.`},
      ["It has reversed both wind components","Only the crosswind side is reversed","The tablet is correct for this runway"]],
    [{...components, title:"Weigh the shortcut",
      note:`The ramp is closer to the start of Runway ${other}. Your school permits at most 3 kt of tailwind today.`,
      question:`How does the shorter taxi option compare with Runway ${r}?`,
      explanation:`Runway ${other} points ${heading(hdg+180)}. The wind would give about ${along} kt of tailwind, over today’s cap. Use the extra taxi distance to reach Runway ${r} if the remaining checks allow.`},
      [`${along} kt tailwind on ${other}, outside the cap`,`${along} kt headwind on ${other}, within the cap`,"Both ends have the same headwind component"]],
    [{...components, title:"Read the wind shift",
      note:`Forecast for your return · ${heading(hdg-angle)} at ${kt} kt. Compare this with the current wind on the map.`,
      question:`On Runway ${r}, which part of your wind correction would change if that forecast verifies?`,
      explanation:`Both winds make a ${offset}° angle with the runway. The headwind stays about ${along} kt. The crosswind stays about ${across(kt)} kt but shifts from your ${side} to your ${opposite}. Check the actual wind again before landing.`},
      [`Crosswind switches to the ${opposite}, headwind stays the same`,"Headwind becomes a tailwind, crosswind side stays the same","Both direction and strength of the crosswind stay the same"]]
  ];

  const taxiOut = [
    [{...groundWind,title:"Reverse the wind picture",
      question:`Taxiing parallel to the runway on Alfa, your nose points ${heading(hdg+180)}. With a quartering tailwind, how do you position the yoke?`,
      explanation:`Heading toward the start of Runway ${r} puts the wind behind you from the ${opposite}. Turn the yoke away from the wind and push it forward. Reassess as you turn.`},
      [`Forward and ${side}`,`Forward and ${opposite}`,`Neutral elevator and ${side}`]],
    [{...margin,title:"Account for an intersection",
      note:`Exercise data · Full length ${ft(length)}. Intersection departure ${ft(available)} available. Calculated distance over a 50 ft obstacle ${ft(distance)}.`,
      question:"A shorter taxi would mean less runway. School policy requires 25% extra beyond the calculated distance. What is the intersection margin?",
      explanation:`${ft(distance)} × 1.25 gives ${ft(needed)}. The intersection is ${ft(Math.abs(available-needed))} ${enough?"above":"below"} that target. You elect to use full length for more margin.`},
      [`${ft(Math.abs(available-needed))} ${enough?"above":"below"} target`,`${ft(available-distance)} above target`,`${ft(length-needed)} above target`]],
    [{...traffic, title:"Pick out the local call", radio:"wait",
      traffic:[{at:"short",label:"Archer"}],
      note:`CTAF · “Lakeside traffic, Skyhawk clear Runway ${r}, Lakeside.” Then “Squawk Field traffic, Archer short final ${r}, Squawk Field.”`,
      question:"Both pilots used your runway number. What should you carry forward as you taxi toward the hold line?",
      explanation:"Nearby airports can share a CTAF. Match the airport names at the beginning and end of each transmission. The Archer is the local arrival. Stay clear until you can verify it has landed and exited."},
      ["The Archer is inbound here. Keep clear","The Skyhawk just cleared your runway","Both aircraft belong on your airport diagram"]],
    [{...signs,title:"Find the full-length entry",
      sign:[["location","A"],["hold",String(r)]],
      question:`You want full length on Runway ${r}. At the upcoming hold line, what does this sign combination tell you?`,
      explanation:`Yellow on black locates you on Alfa. A single white runway designation on red marks a holding position at the beginning of Runway ${r}. Stop short and verify the runway and approaches before entry.`},
      [`On Alfa, holding position at the start of ${r}`,`On Runway ${r}, Alfa ahead`,`On Alfa, Runway ${r} is closed`]],
    [{...after,source:taxi,title:"Check the brakes",practice:"Review the taxi checklist",viz:{type:"checklist",opts:{flow:"taxi"}},
      question:"At walking speed with open pavement ahead, equal brake pressure gives almost no braking on the left. The airplane pulls sharply right. What now?",
      explanation:"Use the available controls to bring the airplane to a safe stop, reduce power and arrange assistance. Resolve a brake discrepancy before further taxi. For this exercise the airplane is repaired and the brake check passes on restart.",
      nextLabel:"Resume after the brake check"},
      ["Stop safely and resolve the uneven braking","Ride the left brake to warm it on the way","Use extra power for rudder control and test again at run-up"]],
    [{...hold,title:"Protect the hold line",radio:"wait",traffic:[{at:"final",label:"Bonanza"}],
      note:`CTAF · “Squawk Field traffic, Bonanza final Runway ${r}, Squawk Field.”`,
      question:"Another airplane wants to pass behind you at the hold line. The only way to leave space would put your spinner over the first solid line. How far can you move?",
      explanation:"The whole airplane needs to stay on the taxiway side of the solid lines while holding short. Coordinate with the other pilot and let the arrival clear. A few feet of nose overhang counts."},
      ["Only as far as keeps every part short of the line","Up to the line with the nosewheel","Across the marking if the wings stay clear of the runway edge"]],
    [{...signs,title:"Recheck a shortcut",sign:[["no-entry",""]],
      question:"A service road looks like a shortcut to the run-up pad. This sign faces you at the entrance. How does it change your route?",
      explanation:"The white bar in a red circle prohibits aircraft entry. Stay on the marked taxiway. If the route is unclear, stop in a safe spot and confirm it before taxiing further."},
      ["Stay on Alfa. Aircraft may not enter that road","Enter after announcing the turn on CTAF","Check for vehicles, then cross at walking speed"]]
  ];

  const roll = pick([980,1040,1100]);
  const over = pick([1780,1850,1900]);
  const buffer = pick([90,150]);
  const pavement = over+buffer;
  const depart = [
    [{...components,title:"As the controls come alive",lessonId:"fl8/xwind",lesson:"Crosswind takeoff",radio:"local",
      question:`You’re holding short of Runway ${r}. With wind as shown, how should your aileron input change as you accelerate?`,
      explanation:`Start with full aileron into the wind from the ${side}. As airflow increases, reduce the deflection while keeping the wings level. Use the rudder for directional control.`},
      [`Full ${side} initially, then reduce as needed`,`Full ${opposite} initially, then neutral at rotation`,`Start neutral, add full ${side} just before rotation`]],
    [{...margin,title:"Test the takeoff margin",
      note:`Training calculation · Ground roll ${ft(roll)}. Total over 50 ft ${ft(over)}. Distance to the school’s 50 ft height checkpoint ${ft(pavement)}.`,
      question:"After a loading change these are your corrected figures. School policy requires reaching 50 ft at least 200 ft before the checkpoint. How does the plan hold up?",
      explanation:`The total already includes ground roll. You need ${ft(over+200)} to meet your margin. With only ${ft(pavement)} to the checkpoint, hold short. For the next phase you’ve reduced weight, checked balance and confirmed adequate margins.`,
      nextLabel:"Depart after replanning"},
      [`Short by ${ft(200-buffer)}. Replan`,`Meets the target by ${ft(buffer)}`,`Short by ${ft(roll+200-buffer)}. Add ground roll to total`]],
    [{...traffic,title:"Trace the silent approach",radio:"wait",
      traffic:[{at:"base",label:"Cub"},{at:"runway",label:"RV"}],
      note:`CTAF · “Squawk Field traffic, RV rolling Runway ${r}, Squawk Field.” The Cub has made no calls.`,
      question:"You see the RV accelerate away and a Cub turning from base toward final. What needs to happen before you take the runway?",
      explanation:"The RV’s call accounts for one airplane. A silent Cub can still be landing. Hold short, keep both in sight and reassess the runway and approaches after the Cub clears."},
      ["Let the RV depart and the Cub land and clear","Enter and wait on the centerline once the RV lifts off","Depart behind the RV unless the Cub makes a call"]],
    [{...margin,title:"Spot the optimistic estimate",
      note:"Practice data · Dry, level pavement. Wind component correction has already been applied to the chart result.",
      question:`A second calculation subtracts another wind allowance using the full ${kt} kt. Which estimate belongs in the briefing?`,
      explanation:`Only about ${along} kt acts along the runway. The chart result already includes that correction. Count it once, following the chart instructions, then check your margin against the available distance.`},
      ["Use the once-corrected figure and check margins","Use both corrections because one accounts for gusts",`Replace the applied component with all ${kt} kt`]],
    [{...margin,title:"Brief an early power loss",lessonId:"fl1/run",lesson:"Before takeoff",source:takeoff,
      practice:"Rehearse an engine failure on the roll",viz:{type:"checklist",opts:{flow:"efroll"}},
      question:"Brief this before entering. Early in the roll the engine runs rough and cannot produce expected power. There’s ample runway to stop. What comes first?",
      explanation:"Reject the takeoff while there is runway to stop. Close the throttle, retain directional control and brake as needed. Communicate when workload allows. This was a briefing exercise. Your actual takeoff checks are normal."},
      ["Reduce power and stop under control","Troubleshoot the roughness while accelerating","Announce the abort before reducing power"]],
    [{...hold,title:"The gap is shrinking",source:operations,radio:"wait",
      traffic:[{at:"final",label:"Cirrus"}],
      note:"Cirrus on a 2 NM final at 120 kt groundspeed. Your conservative estimate for entering and clearing the runway on departure is 70 seconds.",
      question:"You’re ready to go. With speed and distance unchanged, what margin would that give you?",
      explanation:"At 120 kt the Cirrus travels two nautical miles each minute. It could reach the threshold 10 seconds before your estimate. Stay short until it lands and clears, then check again. Timing alone never assures separation."},
      ["A 10 second shortfall. Hold short","A 10 second cushion. Begin the roll","A 50 second cushion. Take the runway"]],
    [{...traffic,title:"An unexpected back-taxi",source:operations,radio:"wait",
      traffic:[{at:"runway",label:"Cessna",reverse:true}],
      note:`CTAF · “Squawk Field traffic, Cessna back-taxiing on Runway ${r} to the approach end, Squawk Field.”`,
      question:"The Cessna turns to face you. You see no traffic on final. How do you interpret the call?",
      explanation:"The Cessna is using the runway as a taxi route toward the end where you’re waiting. Stay behind the hold line, coordinate and wait for the runway and approaches to be clear."},
      ["The Cessna is coming toward this end. Stay short","It is already on parallel Alfa. Line up","It is departing the far end. Follow onto the runway"]]
  ];

  const remaining = pick([1,2]);
  const exit = [
    [{...groundWind,title:"Turn off in wind",
      question:`The wind is from ${heading(wind)} magnetic at ${kt} kt. After clearing the runway, you’ll taxi toward the ramp on Alfa, heading ${heading(hdg+180)}. Which quarter will the wind come from?`,
      explanation:`The airplane will be pointing opposite the landing direction. A wind from the ${side} front on approach now comes from the ${opposite} rear. Set the controls for each new heading as you taxi.`},
      [`${opposite} rear`,`${side} front`,`${side} rear`].map(s=>s[0].toUpperCase()+s.slice(1))],
    [{...signs,title:"Read the last distance board",sign:[["distance",String(remaining)]],
      question:"Just before turning off you passed this runway sign. What did the number tell you at that point?",
      explanation:"White numerals on black give thousands of feet of runway remaining. They give distance along the runway, separate from taxiway identifiers and the location of the next turnoff."},
      [`${ft(remaining*1000)} of runway left`,`${ft(remaining*100)} to the next exit`,`Exit number ${remaining} on Alfa`]],
    [{...traffic,title:"Time the clear call",radio:"clear",
      question:"An airplane waiting to depart asks if you’re clear. The exit ahead is open. What can you report from the position shown?",
      explanation:`${stop} Clear means the entire airplane is beyond the runway holding position. ${clear?"Report clear now and continue out of the way.":"Keep moving and report clear only after the tail passes the marking."}`},
      [clear?"Report clear and continue taxiing":"Keep moving. You’re still exiting",clear?"Wait until you reach the ramp to report clear":"Report clear because the main wheels are past the runway edge","Wait for a controller to confirm your position"]],
    [{...after,title:"Missed the turnoff",radio:"clear",
      question:"On rollout you were too fast for the first exit. The next exit was open with ample pavement ahead. Which choice should have brought you to the position shown?",
      explanation:"Maintain control and use the first exit you can safely make. A rushed turn risks a skid or loss of control. Keep moving beyond the hold line before stopping out of the way."},
      ["Slow under control and take the next safe exit","Brake sharply while turning onto the first exit","Stop on the runway to explain the missed exit"]],
    [{...after,title:"An unexpected indication",
      question:"The flap indication looks unusual during exit. Handling is normal and the path ahead is clear. Where should you stop to sort it out?",
      explanation:`${stop} Keep your attention outside while moving. Get fully clear of the holding position and traffic, then stop safely, check the indication and arrange help if needed.`},
      ["Fully clear and out of the traffic flow","Straddling the hold line to avoid blocking Alfa","At the runway edge as soon as all tires are off the pavement"]],
    [{...hold,title:"Make room for the next arrival",radio:"clear",
      question:"The next pilot reports short final. The taxiway ahead is unobstructed. Does the airplane meet the runway clearance test in the diagram?",
      explanation:`${stop} Check the last part of the airplane against the solid lines on exit. Pressure from following traffic doesn’t change that boundary.`},
      [clear?"Yes. The tail has cleared the marking":"No. Continue until the tail passes the marking","Yes, because the nose has crossed the marking","No, the entire taxiway has to be empty first"]],
    [{...after,title:"The parking plan changed",source:taxi,
      question:"The ramp attendant calls with a new parking spot. You need to look it up on the ramp diagram. The exit is open. What’s the best sequence?",
      explanation:"Keep your eyes outside as you clear the runway. Once safely stopped in a spot that leaves space for other aircraft, confirm the revised route and your position before proceeding."},
      ["Clear the runway, stop out of the way, then review","Read the diagram while taxiing slowly","Stop at the runway edge before crossing the hold line"]]
  ];
  const make = (slot, cases, panel) => {
    const [info, choices] = cases[variant(slot)];
    return decision({panel,...info},choices);
  };
  return {2:make(2,brief),5:make(5,taxiOut),7:make(7,depart),10:make(10,exit,"exit")};
}
