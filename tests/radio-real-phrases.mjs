// Student wording from the flight context, independent of each scripted example.
// The value that changes between a good and a bad response must affect grading.
import assert from "node:assert/strict";
import {collectP7Corpus} from "./radio-p7-corpus.mjs";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {practiceCases} from "../radio/data/school.js";

const rows=collectP7Corpus().filter(t=>t.id.startsWith("practice/") && practiceCases.some(m=>m.local && m.id===t.scenario));
const turns=new Map(rows.map(t=>[t.id.split("/").at(-1),t]));
const failures=[];
let tested=0;
function check(id,good,bad){
  const t=turns.get(id);
  assert.ok(t,id);
  turns.delete(id);
  const {airport,weather}=t.context;
  function transcript(text){
    const line=text.replaceAll("$",weather.atisWord).replaceAll("@","Skyhawk 172SP").replaceAll("%","2SP").replaceAll("{traffic}",t.spec.trafficType);
    return t.spec.ctafClosing?airport.shortName+" traffic, Skyhawk 172SP, "+line+", "+airport.shortName:line;
  }
  function expect(text,accept){
    for(const voice of [true,false]){
      const r=evaluateTransmission(text,t.spec,{...t.context,voice,positionReport:t.kind==="transmit"});
      tested++;
      if(accept?r.score!==100:r.passed){
        failures.push([id,voice?"spoken":"typed",accept?"rejected":"accepted",r.score,text,r.missingCritical?.join(", "),r.polishTips?.join(", ")].join(" "));
      }
    }
  }
  for(const line of [t.text,t.spoken,...good.split(";").map(transcript)])expect(line,true);
  for(const line of bad.split(";"))expect(transcript(line),false);
  if(t.spec.allowAbbrev){
    const short=t.context.callsign;
    for(const who of [short.shortChars,short.slangSpoken,short.fullSpoken])expect(t.text.replace(short.abbrevSpoken,who),true);
    for(const who of ["4SP","two sierra tango","skyhawk 342SP"])expect(t.text.replace(short.abbrevSpoken,who),false);
  }
}
check("crosswind-departure-0","left crosswind departure to the southeast;departing left crosswind south east;crosswind departure southeast;left crosswind two four outbound southeast;left crosswind 24 leaving the pattern to the SE",
  "left crosswind 24;left crosswind departing northeast;right crosswind departure southeast;left downwind southeastbound;left crosswind remaining in the pattern southeast;left crosswind departing southeast runway 6;left crosswind inbound from the southeast");
check("forty-five-out-0","taking 24 southbound via a left forty five;taking runway two four left 45 to the south;departing runway 24 on the forty five to the left southbound",
  "departing runway 24 right forty five southbound;departing runway 24 left forty five northbound;departing runway 24 left crosswind southbound");
check("straight-out-1","we'll hold short two four","taking runway 24;holding short 24 then rolling");
check("straight-out-3","taking two four for a straight out departure","departing 24 straight out then right crosswind;holding short 24 straight out");
check("practice-area-0","6 miles SE 2500 heading out to the practice area","6 miles southeast 2500 inbound;8 miles southeast 2500 departing");
check("midfield-transit-0","eight miles northwest forty five hundred will cross midfield","8 miles northwest 4500 crossing midfield now;8 miles northwest 4500 to overfly midfield for landing");
check("midfield-transit-1","crossing midfield 4500 heading southeast","over midfield 4500 northwestbound;approaching midfield 4500 southeastbound");
check("taking-the-45-0","entering left downwind on the 45 runway 24 full stop","on the 45 right downwind runway 24 full stop;on the 45 left downwind 24 touch and go");
check("taking-the-45-1","midfield left downwind two four full stop","left base 24 full stop;midfield right downwind 24 full stop");
check("change-full-stop-1","left base two four full stop this time","left base 24 touch and go;right base 24 full stop");
check("change-full-stop-2","final two four full stop","final 24 low approach");
check("change-full-stop-3","off runway two four at alpha three","clear runway 24 on Alpha;clear 24 Alpha two;still on runway 24 exiting at A3");
check("late-go-around-1","going around two four","cleared to land two four;final runway 24 full stop");
check("late-go-around-2","turning left crosswind runway two four staying in left traffic","left crosswind 24 departing;left crosswind 24 closed traffic right traffic");
check("right-crosswind-departure-0","right crosswind departure northeastbound;right crosswind three zero departing to the north east","right crosswind departure northwest;left crosswind northeastbound");
check("downwind-departure-0","leaving right downwind to the southeast;right downwind departure SE","right downwind departing southwest;right crosswind departing southeast");
check("right-forty-five-0","departing three zero northbound right forty five","departing three zero right forty five southbound");
check("taxi-runup-0","FBO ramp taxiing alpha to the runup area runway three zero","FBO taxiing Bravo to the runway 30 runup area;FBO taxiing to runway 30 via Alpha");
check("short-final-update-1","short final three zero full stop","right base 30 full stop;short final 30 touch and go");
check("short-final-update-2","clear three zero alpha two","clear runway 30 alpha three;not clear runway 30 on Alpha two");
check("low-pass-0","final three zero low pass remaining in right traffic","final 30 full stop;final 30 low approach leaving the pattern");
check("spacing-call-1","extending right downwind three zero to follow traffic","turning right base 30;extending right downwind runway 30 number one");
check("spacing-call-3","right base runway three zero full stop","left base 30 full stop");
check("spacing-call-4","two mile final three zero full stop","final 30 touch and go;five mile final runway 30 full stop");
check("after-the-touch-0","turning left base two four touch and go","right base 24 touch and go;left base 24 full stop");
check("after-the-touch-1","final two four for a touch and go","final 24 stop and go;left base 24 touch and go");
check("after-the-touch-2","on left crosswind two four leaving to the southeast","left crosswind departing northwest;right crosswind departing southeast");
check("leave-downwind-0","taking runway 30 for right traffic","departing 30 straight out;departing runway 30 left closed traffic");
check("leave-downwind-1","right crosswind three zero staying in the pattern","right crosswind 30 leaving the pattern;left crosswind 30 remaining in the pattern");
check("leave-downwind-2","right downwind departing southeast","left downwind departing southeast;right downwind departing southwest");
check("out-after-traffic-0","FBO ramp taxiing via Alpha runway 30","FBO ramp taxiing to 30 via bravo;FBO ramp departing runway 30 via Alpha");
check("out-after-traffic-2","holding short of three zero","rolling on runway 30;holding short runway 12");
check("out-after-traffic-4","taking 30 right forty five northbound","departing three zero left forty five northbound;departing three zero straight out");
check("occupied-on-final-1","left base two four full stop","left base two four touch and go;right base 24 full stop");
check("occupied-on-final-3","going around two four","landing 24;going around 42;going around 24 full stop");
check("occupied-on-final-4","departing straight out two four","departing 24 on the left forty five;remaining in the pattern 24");
check("last-three-0","Liberty Tower @ at Mike ready runway 32","Liberty Ground @ at Mike ready runway 32;Liberty Tower @ ready 32 at Bravo");
check("last-three-1","hold short three two @","cleared for takeoff runway 32 @;holding short runway 23 @");
check("last-three-2","cleared for takeoff three two two sierra papa;% cleared for takeoff runway three two;cleared takeoff 32 %","cleared to land 32 %;cleared for takeoff 23 %;not cleared for takeoff 32 %");
check("turnout-request-0","Liberty Tower @ ready for departure at Mike runway 32 request right turn northeast;Liberty Tower @ holding short 32 at Mike ready for departure requesting a right crosswind departure to the northeast",
  "Liberty Tower @ at Mike ready for departure runway 32 request left turn northeast;Liberty Tower @ holding short runway 32 at mike ready right turnout southwest");
check("turnout-request-1","runway three two cleared for takeoff right turn @","left turn approved runway 32 cleared for takeoff @;cleared for takeoff 32 @");
check("crosswind-request-0","@ right crosswind request northeast departure;request right crosswind departure northeast @","right crosswind requesting southwest departure @;left crosswind request northeast departure @");
check("crosswind-request-1","northeastbound %","northwest departure approved %;request northeast departure %");
check("crosswind-request-2","frequency change %;switching %","holding short %");
check("delayed-turnout-1","cleared for takeoff three two fly runway heading %","runway 32 cleared for takeoff right turn %;cleared for takeoff 32 %");
check("delayed-turnout-2","turning right on course %","turning left %;runway heading %");
check("radio-check-0","Liberty Ground @ radio check","Liberty Tower @ radio check;Liberty Ground @ request taxi");
check("student-pilot-0","Liberty Ground @ at the FBO student pilot with information $ request taxi for closed traffic","Liberty Ground @ FBO with $ request taxi for closed traffic;Liberty Ground @ student pilot at the FBO with $ taxi for a departure");
check("student-pilot-1","32 via bravo mike @","32 via mike bravo @;23 via bravo mike @");
check("need-a-minute-1","unable %;negative %","affirm %;unable we are ready %");
check("need-a-minute-2","hold short 32 %","rolling 32 %");
check("need-a-minute-3","ready now %","not ready %;unable %");
check("need-a-minute-4","cleared takeoff 32 %","cleared takeoff 23 %");
check("request-low-0","@ requesting a low pass","@ requesting full stop;@ request low approach and touch and go");
check("request-low-1","cleared low approach 32 %","cleared to land 32 %");
check("stop-and-go-0","@ requesting a stop and go","@ request touch and go;@ request full stop");
check("stop-and-go-1","cleared stop and go three two %","cleared touch and go 32 %");
check("left-turnout-0","Squawk Tower @ ready 28 left at Mike requesting a left turn southbound","Squawk Tower @ ready 28 right at Mike left turn southbound;Squawk Tower @ ready 28 left at Mike right turn southbound");
check("left-turnout-1","cleared for takeoff two eight left left turnout @","right turnout cleared for takeoff two eight left @;cleared for takeoff 28L @");
check("left-turnout-2","one two five point two %","departure 125.3 %");
check("left-turnout-3","Squawk Departure @ passing 1900","Squawk Tower @ passing 1900;Squawk Departure @ passing 2900");
{
  const t=turns.get("taxi-again-1");
  const r=evaluateTransmission("Roger 2SP say again taxi instructions",t.spec,t.context);
  assert.ok(r.passed && r.score<100 && r.polishTips.some(x=>x.includes("Roger")));
}
{
  const t=turns.get("taxi-again-2");
  for(const text of ["Ground, speak slower please, 2SP","2SP, say again, speak slower","say again a bit slower 2SP","say that again slowly, 2SP"]){
    const r=evaluateTransmission(text,t.spec,t.context);
    assert.ok(r.sayAgain && r.slow && r.score==null,text);
  }
  assert.equal(evaluateTransmission("say again taxi instructions, 2SP",t.spec,t.context).slow,false);
}
check("taxi-again-1","% say again please;say again taxiing instructions %;repeat the taxi route %;say again taxi instructions speak slower %","roger %;taxiing via Bravo Mike say again %");
check("taxi-again-2","runway 28R bravo mike %","28L bravo mike %;28R Mike Bravo %");
check("taxi-back-0","Squawk Ground @ clear two eight right on Foxtrot request taxi back","Squawk Ground @ on Foxtrot request taxi;Squawk Ground @ clear 28 left on foxtrot request taxi back");
check("taxi-back-1","two eight right via bravo mike @","28R via Mike Bravo @");
check("takeoff-cancelled-1","hold position %","holding short %;cleared for takeoff %;holding position rolling %");
check("takeoff-cancelled-2","cleared for takeoff two eight right %","cleared for takeoff two eight left %");
check("flight-following-0","Squawk Approach @ VFR flight following request;Squawk Approach @ request traffic advisories","Squawk Approach @ cancel flight following;Squawk Tower @ VFR request");
check("flight-following-1","@ 20 miles east of Squawk Regional 4500 VFR to Butler County requesting flight following","@ 20 miles west of Squawk Regional 4500 VFR to Butler County request flight following;@ 20 miles east of Squawk Regional 4500 VFR to Twin Star request flight following");
check("flight-following-2","four two six three %","squawk 4262 %;squawk 4263 negative %");
check("single-call-following-0","Squawk Approach @ twenty miles east 4500 to Butler County requesting traffic advisories","Squawk Approach @ 20 miles east 5500 to Butler County request flight following");
check("single-call-following-1","squawking five one four two @","squawk five one two four @");
check("following-unavailable-0","Squawk Approach @ request VFR advisories","Squawk Approach @ cancel VFR flight following");
check("following-unavailable-1","thanks @","assigned 1212 @");
check("cancel-following-0","@ request frequency change;@ cancel flight following","@ cancel my flight plan;@ switching now");
check("cancel-following-1","squawking one two zero zero %;squawk vfr %","squawk one two zero one %;squawk 1200 and ident %");
check("verify-altitude-1","four thousand five hundred %;maintaining 4500 %","climbing to 4500 %;5500 %");
check("heading-check-1","two seven zero %","heading two seven one %");
check("heading-check-2","right to three six zero %;turn right heading three six zero %","left heading three six zero %;right heading zero three six %;making a right three sixty %;one right 360 for spacing %");
check("heading-check-3","resume own navigation %","unable to resume own navigation %");
check("traffic-advisory-1","traffic in sight %;looking %;negative contact %","traffic in sight negative contact %;roger %");
check("field-in-sight-1","wilco %;looking %","we have the field %;airport in sight %");
check("field-in-sight-2","field in sight %;we have the airport %","negative contact %;traffic in sight %");
check("field-in-sight-3","one one eight point one %","tower one one eight point two %");
check("field-in-sight-4","Squawk Tower @ inbound to land","Squawk Ground @ full stop;Squawk Tower @ touch and go");
check("field-in-sight-5","right downwind 28R @","left downwind 28R @;right downwind 28L @");
check("heading-help-1","% I am lost requesting a heading for Squawk Regional","I am lost %;I am lost request heading to Twin Star %");
check("heading-help-2","turning left two six zero %","right heading 260 %;left heading 270 %");
check("expedite-unable-1","negative %","affirmative %;unable ready immediate %");
check("expedite-unable-2","holding short two two right %","holding short 22 left %");
check("expedite-unable-3","cleared takeoff two two right %","cleared takeoff two two left %");

check("contact-ground-1","right foxtrot ground point seven %","right foxtrot ground point eight %;left at foxtrot ground point seven %;right foxtrot monitor point seven %;right delta ground point seven %");
check("contact-ground-2","Squawk Ground @ off at Foxtrot for the FBO","Squawk Ground @ clear 28L at Foxtrot for the FBO;Squawk Ground @ at mike for the FBO");
check("contact-ground-3","via Bravo @","to the FBO via Charlie @;cross runway 28 right via Bravo @");
check("monitor-ground-1","right on foxtrot monitoring one two one point seven %","right on foxtrot contact Ground point seven %;left on foxtrot monitor Ground point seven %");
check("monitor-ground-3","taxi via Bravo @","taxi via mike @");
check("report-midfield-1","right traffic report midfield %","left traffic report midfield %;right traffic will report base %");
check("report-midfield-2","right downwind full stop %;downwind for a full stop %","left downwind full stop %;will report right downwind full stop %;right downwind touch and go %");
check("report-midfield-3","cleared to land three two %","cleared to land two three %");
check("confirm-landing-1","continue two eight right %","cleared to land two eight right %;continue two eight left %");
check("confirm-landing-2","are we cleared to land %;% verify landing clearance twenty eight right","cleared to land 28 right %;verify cleared to land two eight left %;verify takeoff clearance %");
check("confirm-landing-3","cleared to land two eight right %","confirm cleared to land two eight right %;cleared to land two eight left %");
check("squawk-ident-1","four one two seven %;squawk four one seven two correction four one two seven ident %","squawk four one seven two and ident %;squawk four one seven two four one two seven ident %");
check("squawk-ident-2","level at four thousand five hundred %","five thousand five hundred %;climbing to four thousand five hundred %");
check("squawk-ident-3","destination Butler County %;kilo sierra quebec alpha %","twin star %;squawk regional %");
check("traffic-update-1","looking for traffic %;negative contact %","traffic in sight %;traffic in sight on the screen %;negative contact traffic in sight %");
check("traffic-update-2","we have the traffic %;% we see him;{traffic} in sight %;we have the {traffic} %","airport in sight %;looking for traffic %;traffic in sight on the screen %;bonanza in sight %");
check("parallel-change-1","cleared to land runway two eight left %;switching to 28L cleared to land %;unable %;unable runway change request 28R %;cannot accept two eight left %;unable 28L request 28R %;unable the left request the right %;can’t switch %",
  "28R clear to land %;28 cleared to land %;cleared to land 28R 28L %;changing to the left %;unable 28R %;unable request 28L %;unable to copy %;unable cleared to land 28L %;unable the right %;unable request the left %;unable 28L clear to land %");
check("parallel-change-2","right foxtrot hold short two eight right %;foxtrot holding short of runway 28R %",
  "right foxtrot hold short of two eight left %;foxtrot cross 28R %;right alpha holding short of 28R %;hold short of 28R %;left foxtrot hold short 28R %");
check("missed-turn-0","@ on bravo before charlie request progressive;holding short of charlie on bravo request progressive taxi @;on taxiway bravo approaching charlie need directions @;on bravo between foxtrot and charlie request progressive @;on bravo between charlie and foxtrot request progressive taxi @",
  "on bravo short of charlie @;request progressive @;on foxtrot short of charlie request progressive @;past charlie on bravo request progressive @;on bravo before charlie no progressive needed @;on bravo between alpha and charlie request progressive @");
check("missed-turn-1","hold position %;stopping here %","moving now %;hold position crossing %");
check("missed-turn-2","right charlie holding short two eight right %;charlie hold short of runway 28R %",
  "right charlie cross 28R %;right on charlie holding short 28L %;right foxtrot hold short 28R %;left charlie hold short runway two eight right %");
check("missed-turn-3","crossing 28R at charlie %;cross runway two eight right at charlie %",
  "hold short 28R at charlie %;cross 28R at foxtrot %;cross 28L at charlie %;cross 28R %");
check("missed-turn-4","two eight left via alpha mike %;alpha mike to runway 28L %",
  "28R via alpha mike %;28L via mike alpha %;28L via bravo mike %;28L via alpha mike line up and wait %");
check("new-service-1","frequency change approved %;thanks %;switching %","negative %;remain outside %;request flight following %");
check("new-service-2","Liberty Approach @ six northeast of liberty two thousand to Butler requesting traffic advisories;Liberty Approach @ six miles northeast 2000 request VFR flight following to Butler County",
  "Liberty Tower @ six miles northeast 2000 requesting flight following to Butler;Liberty Approach @ six southeast 2000 request flight following to Butler;Liberty Approach @ six miles northeast 2000 to Butler");
check("new-service-3","5142 @;@ squawk five one four two","squawk 5124 @;squawking VFR @;squawk five one four two ident @");
check("copy-code-1","departure one two five point two squawk four two six three %;125.2 4263 @;squawk 4263 departure 125.2 %","departure 125.2 %;squawk 4263 %;departure 125.2 squawk 4264 %;departure 125.3 squawk 4263 %;switching to departure 125.2 squawk 4263 %;departure 125.2 squawk 4263 ident %");
check("departure-check-1","departure one two five point two %;twenty five two %","approach 125.2 %;departure 125.5 %;monitor departure 125.2 %");
check("departure-check-2","Squawk Departure @ twelve hundred for forty five hundred;Departure @ out of 1200 climbing to 4500;Squawk Departure @ climbing through one thousand two hundred for four thousand five hundred;Squawk Departure @ leaving 1400 correction 1200 climbing to 4500;Departure @ climbing to 4500 out of 1200;Departure @ for 4500 passing 1200;Departure @ one point two for four point five;Departure @ 1.2 for 4.5",
  "Squawk Departure @ 4500 for 1200;Squawk Departure @ 1200 climbing to 3500;Squawk Departure @ descending through 1200 to 4500;Squawk Departure @ leaving 1200;Squawk Departure @ climbing to 4500;Squawk Tower @ 1200 for 4500;Departure @ 1200 not 4500;Departure @ climbing to 1200 from 4500;Departure @ 4.5 for 1.2");
check("departure-check-3","proceeding on course @;wilco @","unable @;holding @;not proceeding on course @");
check("spacing-turn-1","left three sixty %;one left 360 %;making a left three sixty then rejoining right downwind %;left full circle %",
  "right 360 %;left heading three six zero %;turning left to 360 %;left three thirty %;one left turn %;unable left three sixty %;two left 360s %");
check("spacing-turn-2","28 right cleared to land %","28 left cleared to land %;28 right %");
check("maintain-visual-1","traffic in sight %;got him %","looking %;no longer have him in sight %;lost sight of the traffic %;traffic in sight on my screen %");
check("maintain-visual-2","number two cleared to land 28R %;maintaining visual separation cleared to land 28 right %;following the {traffic} runway two eight right cleared to land %;following the Mooney correction {traffic} runway 28R cleared to land %",
  "number one cleared to land 28R %;traffic in sight number two %;unable to maintain visual separation cleared to land 28R %;following traffic cleared to land 28L %;following the Cirrus 28R cleared to land %");
{
  const t=turns.get("lost-traffic-1");
  const grade=(phrase,voice)=>evaluateTransmission(phrase,t.spec,{...t.context,voice});
  assert.equal(grade("unable lost side of the traffic two sierra papa",true).score,100);
  assert.ok(!grade("unable lost side of the traffic 2SP",false).passed);
  assert.ok(!grade("unable lost side of the runway 2SP",true).passed);
}
check("lost-traffic-1","lost sight %;% no longer have him in sight;negative contact %;unable to maintain visual separation %;lost the traffic %;traffic no longer in sight %",
  "traffic in sight %;will maintain visual separation %;lost sight of the runway %;negative contact now traffic in sight %;we have him %;looking %");
check("lost-traffic-2","extend downwind you will call our base %;you’ll call our base %;you call my base %;you have my base %;extending downwind on your call %","extending downwind %;we will call base %;extend downwind I will call my base %;turning base you’ll call my base %;unable to extend you’ll call our base %;extending downwind will call my base %;extending downwind I have my base %");
check("lost-traffic-3","turning right base clear to land 32 %","left base cleared to land 32 %;right base cleared to land 23 %;32 cleared to land %");
check("wake-delay-1","we need another minute for wake turbulence %;holding for wake %;not ready due to the jet %;request delay for wake turbulence %",
  "ready for departure %;no delay for wake turbulence %;cleared for takeoff %;request a minute for wake turbulence rolling %;request more time for wake turbulence taking the runway %");
check("wake-delay-2","hold short 22 right %","hold short 22 left %;22 right %;rolling 22 right %");
check("ask-final-1","right downwind three zero traffic on final how far out;right downwind runway 30 inbound pilot say position;right downwind 30 how many miles out on final;right downwind 30 {traffic} how far out",
  "right downwind runway 30 full stop;right downwind 30 any traffic in the area please advise;turning final 30 how far out are you;right downwind runway 12 aircraft on final how far out;right downwind 30 Cherokee on final how far out");
check("ask-final-3","extending my downwind to follow traffic on final;extending right downwind three zero for traffic;extend downwind to follow",
  "turning base 30;extending downwind going ahead of traffic;extending right downwind in front of traffic;extending left downwind 30 behind traffic");
check("answer-final-1","two out on final 30 full stop;two mile final runway three zero full stop",
  "three mile final 30 full stop;two mile final 30 touch and go;2 mile final 30 full stop go ahead;final 30 full stop");
check("short-approach-0","left downwind two four short approach full stop;midfield left downwind 24 simulated engine out short approach full stop",
  "right downwind 24 short approach full stop;left downwind 24 extending short approach full stop;left downwind 24 engine out short approach full stop");
check("short-approach-1","final 24 full stop","short final 24 touch and go;left base 24 full stop");
check("short-approach-2","off runway 24 at alpha 2","clear runway 24 on alpha 3");
check("back-taxi-0","backtaxi runway 24 to alpha 2;back taxi on two four to alpha two",
  "clear of 24 on alpha two;back taxi runway 24 to alpha 3;back taxi runway 6 to alpha 2;back taxiing 24 to alpha");
check("back-taxi-1","vacated two four at alpha two","back taxiing runway 24 to alpha 2;clear of runway 24 on alpha 4");
for(const id of ["delta-transition","delta-outside"]){
  check(id+"-0","Liberty Tower @ 8 miles southwest at 2000 request northeastbound transition;Liberty Tower @ eight miles southwest two thousand requesting transition to the northeast over midfield;Liberty Tower @ eight miles southwest two thousand northeast request delta transition over midfield;Liberty Tower @ eight southwest two thousand northeastbound request transition",
    "Liberty Tower @ 8 miles southeast 2000 northeastbound request delta transition;Liberty Tower @ 8 miles southwest 2500 northeastbound request delta transition;Liberty Tower @ 8 miles southwest 2000 southwestbound request delta transition;Liberty Tower @ 8 miles southwest 2000 northeastbound for landing");
}
check("delta-transition-1","will report midfield at two thousand @;two thousand across midfield @",
  "cross midfield at one thousand @;stay above two thousand over midfield @");
check("delta-transition-2","@ over the field;@ midfield","@ will report midfield;approaching midfield @;@ midfield downwind");
check("delta-outside-1","we'll stay outside the delta @;remaining clear of the delta @","entering the delta @;remain outside the bravo @;transition approved @");
check("delta-outside-2","roger %;switching %","transition approved %;negative %");
check("similar-callsigns-1","tower verify clearance for @;was that for @;confirm takeoff clearance @",
  "verify clearance for %;verify clearance for Skyhawk 642SP;cleared for takeoff 32 @;rolling @");
check("similar-callsigns-2","hold short 32 @","hold short 32 %;hold short 32 Skyhawk 642SP;hold short runway 23 @");
check("similar-callsigns-3","cleared takeoff 32 @","cleared takeoff 32 %;cleared takeoff 32 Skyhawk 642SP;cleared to land 32 @");
check("request-short-1","% requesting a short approach for a full stop","short approach for touch and go %;unable short approach full stop %");
check("request-short-2","make short approach runway 32 cleared to land %","short approach approved %;normal approach runway 32 cleared to land %;short approach 23 cleared to land %");
check("full-stop-taxi-back-1","% request a full stop taxi back on the next one","full stop back taxi %;stop and go %;full stop %");
check("full-stop-taxi-back-2","cleared to land 32 %","cleared touch and go 32 %");
check("full-stop-taxi-back-3","right foxtrot ground point seven %","right foxtrot monitor ground point seven %;right foxtrot ground point eight %");
check("full-stop-taxi-back-4","Liberty Ground @ off runway 32 at foxtrot request taxi back","Liberty Ground @ clear 32 at foxtrot request back taxi;Liberty Ground @ clear 32 at mike taxi back");
check("full-stop-taxi-back-5","32 via bravo mike @","32 via mike bravo @;runway 23 via bravo mike @");
check("on-the-go-1","touch and go then right turn northeast %","touch and go left turn northeast %;touch and go right turn southwest %;right turn northeast %");
check("on-the-go-2","cleared touch and go 32 right turn %","cleared touch and go 32 left turn %;cleared touch and go 32 right turnout to the southwest %;cleared to land 32 right turn %");
check("wind-check-1","continue %;roger %","cleared to land runway 32 %;negative %");
check("wind-check-2","tower % request current winds;wind check please %","cleared to land %;wind check cleared to land %");
check("wind-check-3","cleared to land three two %","continue 32 %;cleared to land 23 %");
for(const id of ["say-direction-0","say-direction-1"]){
  const t=turns.get(id);
  const premature=evaluateTransmission(t.text.replace(t.context.callsign.fullSpoken,"2SP"),t.spec,t.context);
  assert.equal(premature.score,92,id);
  assert.match(premature.polishTips.join(" "),/abbreviating early/i);
}
check("say-direction-0","Liberty Tower @ holding short three two at Mike ready northeast departure",
  "Liberty Tower @ holding short 32 at Mike ready southbound");
check("say-direction-1","cleared for takeoff 32 departing northeast @;three two clear for takeoff northeastbound @",
  "cleared for takeoff 32 @;cleared for takeoff 32 westbound @;runway 32 northeastbound @;cleared for takeoff 23 northeastbound @");
check("say-direction-2","right turn %;turning right %","left turn approved %;right turn southwest %");
check("say-parking-1","right Foxtrot FBO %;turn right at Foxtrot for the f b o %",
  "left foxtrot FBO %;right Mike FBO %;turn right foxtrot %;right foxtrot contact ground FBO %");
check("say-parking-2","taxi via Bravo %;FBO via Bravo staying with you %;Bravo to parking with you %;with you Bravo to the FBO %",
  "taxi via Mike %;via Bravo switching to Ground %;Bravo to the FBO cross runway 28 right %;Bravo not staying with you %;Bravo leaving this frequency %");
check("extend-upwind-1","extending upwind %;we'll continue straight ahead %",
  "extending downwind %;turning crosswind now %;extend upwind turning base %");
check("extend-upwind-2","right crosswind %;turning right %","left crosswind %;extending upwind %;turning right base %");
check("report-final-1","straight in will report two mile final %;straight in three two report two miles on final %",
  "straight in runway 32 %;straight in report a three mile final %;straight in report two mile final cleared to land %;straight in runway 23 report two mile final %");
check("report-final-2","two out on final %;two-mile final %;two miles out on final 32 %",
  "final runway 32 %;two miles out %;three mile final %;will report two mile final %;two mile final runway 23 %;two mile final then three mile final %");
check("report-final-3","cleared to land 32 %","two mile final 32 %;cleared 23 %");
assert.deepEqual([...turns.keys()],[]);
{
  const t=rows.find(r=>r.id.endsWith("/report-final-1"));
  const text="straight and runway three two will report two mile final two sierra papa";
  const grade=(text,voice=true)=>evaluateTransmission(text,t.spec,{...t.context,voice});
  assert.equal(grade(text).score,100);
  assert.ok(!grade(text,false).passed);
  for(const word of ["two mile","straight","three two"])assert.ok(!grade(text.replace(word,"")).passed);
  assert.ok(!grade(text.replace("two mile","five mile")).passed);
}
// Local pilots also announce just the pattern exit. They can continue
// with coaching, but naming the wrong leg or direction is a different call.
{
  const t=rows.find(r=>r.scenario==="radio-crosswind-departure");
  for(const voice of [true,false]){
    const grade=line=>evaluateTransmission("Butler traffic Cessna 172SP "+line+" Butler",t.spec,{...t.context,voice});
    const r=grade("departing the pattern to the southeast");
    assert.ok(r.passed && !r.perfect);
    assert.match(r.polishTips.join(" "),/left crosswind/);
    for(const conflict of ["left downwind departing the pattern southeast","leaving the pattern southwest",
      "departing the pattern northwest southeast","leaving the pattern right forty five southeast"]){
      assert.ok(!grade(conflict).passed,conflict);
    }
  }
}
if(failures.length)console.error(failures.join("\n"));
assert.equal(failures.length,0);
console.log("Passed",tested,"typed and spoken variants across",rows.length,"pilot calls.");
