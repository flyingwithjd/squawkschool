import {checkExchanges} from "./radio-exchange-phrases.mjs";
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
for(const [id,side,number,opposite,wrong,plan,other] of [
  ["direct-midfield","left",12,"right",30,"full stop","touch and go"],
  ["midfield-right","right",30,"left",12,"touch and go","full stop"],
  ["teardrop-45","left",24,"right",6,"touch and go","full stop"],
  ["teardrop-right","right",30,"left",12,"full stop","touch and go"]
]){
  const leg=side+" downwind Runway "+number;
  const contrary=opposite+" downwind Runway "+number;
  const tear=id.startsWith("teardrop");
  if(tear){
    check(id+"-0","over midfield at fifteen hundred for the 45 to "+leg+";crossing midfield 1500 tear drop back to the forty five for "+leg+
      ";overhead 1500 teardrop to 45 into the pattern runway "+number+";crossing midfield 1500 teardrop to 45 for "+leg,
      "crossing midfield at 1000 teardrop for "+leg+";over midfield 1500 for "+leg+";crossing midfield at 1500 for the forty five for "+contrary+";direct midfield entry at 1500 for "+leg);
    check(id+"-1","entering "+leg+" on the 45;on the forty five to join "+leg,
      "midfield "+leg+";on the 45 for "+contrary+";on the 45 for "+side+" downwind runway "+wrong+";on the forty five at 1500 for "+leg);
  }else{
    check(id+"-0","making a direct midfield entry for the downwind for runway "+number+";crossing midfield to join "+leg+";over midfield entering "+leg+";midfield crosswind for "+leg,
      "midfield "+leg+";crossing midfield for "+contrary+";direct midfield entry for "+side+" downwind runway "+wrong+";teardrop to the 45 for "+leg+";crossing midfield 1500 for "+leg+";midfield entry for base runway "+number+";not making a direct midfield entry for "+leg);
  }
  check(id+(tear?"-2":"-1"),"midfield "+leg+" "+plan,
    "midfield "+leg+" "+other+";midfield "+contrary+" "+plan+";crossing midfield for "+leg+" "+plan+";on the 45 for midfield "+leg+" "+plan);
}
check("practice-return-0","six miles southeast 2500 inbound left downwind 24 for a full stop",
  "six miles southeast 2500 inbound right downwind 24 full stop;6 miles northwest 2500 inbound left downwind runway 24 full stop");
check("practice-return-1","entering left downwind on the 45 runway 24 full stop",
  "left downwind 24 full stop;on the 45 for left downwind 24 touch and go");
check("practice-return-2","midfield left downwind 24 full stop",
  "midfield right downwind 24 full stop;on the 45 for midfield left downwind 24 full stop");
check("defer-entry-1","staying outside the pattern to follow traffic;remaining outside to get behind the other airplane",
  "joining now behind traffic;remaining outside the pattern;staying outside then entering ahead of traffic");
check("defer-entry-2","on the 45 to join right downwind 30 full stop","on the 45 to join left downwind 30 full stop;right base 30 full stop");
check("practice-approach-0","six mile final runway 30 practice RNAV approach low pass straight ahead",
  "six mile final 30 practice approach full stop;six mile final 30 low pass straight out;five mile final 30 practice approach low pass straight out");
check("practice-approach-1","two miles out on final 30 low pass","two mile final 30 full stop;three mile final 30 low approach");
check("practice-approach-2","leaving runway 30 straight out","turning crosswind 30;departing 30 right forty five");
check("long-final-0","4 mile final 24 full stop","4 mile final 24 touch and go;3 mile final 24 full stop");
check("long-final-1","one mile final runway 24 for a full stop","two mile final 24 full stop;one mile final runway 6 full stop");
check("long-final-2","off runway 24 at A2","still on 24;clear of 24 on alpha three");
check("stop-go-ctaf-0","turning right base 30 stop and go","left base 30 stop and go;right base 30 touch and go");
check("stop-go-ctaf-1","final runway 30 stop and go","final 30 full stop;right base runway 30 stop and go");
check("stop-go-ctaf-2","rolling runway 30 staying in the pattern","rolling 30 straight out;rolling runway 30 left traffic");
check("taxi-back-ctaf-0","final 24 full stop","final 24 stop and go;left base 24 full stop");
check("taxi-back-ctaf-1","off runway 24 at alpha two taxi back","back taxi 24 to alpha two;clear of 24 on alpha three taxi back");
check("taxi-back-ctaf-2","departing 24 left traffic","departing 24 right traffic;holding short 24 left traffic");
check("birds-hold-0","at the ramp taxiing to 24","taxiing to 24;departing 24 straight out");
check("birds-hold-1","holding short 24 flock of birds on the runway","departing 24 birds on the runway;holding short 24");
check("birds-hold-2","taking 24 straight out","holding short 24;departing runway 24 left traffic");
check("birds-final-0","go around 30 for birds","go around 30;birds on runway 30 full stop");
check("birds-final-1","departing runway 30 straight out","departing 30 right forty five;leaving the pattern runway 12 straight out");
check("base-extended-1","right base runway 30 for a full stop","left base 30 full stop;right base 30 touch and go");
check("base-extended-3","two miles on final 30 full stop","two mile final 30 touch and go;three mile final 30 full stop");
check("yankee-tango-1","13 right via bravo yankee tango holding short 13 left %",
  "13R via Bravo Tango holding short 13L %;13R via Bravo Tango Yankee hold short 13L %;13R via bravo yankee tango hold short 13R %");
check("yankee-tango-2","cross 13 left at Tango 13 right via Tango %","cross 13R at Tango 13L via Tango %;cross 13 left at Hotel 13 right via Tango %");
check("parallel-taxi-1","22L via bravo charlie hold short 22R %","22L via bravo charlie %;22L via bravo charlie hold short 22C %");
check("parallel-taxi-2","cross 22 right at Charlie via Alpha Delta hold short 22 center %",
  "cross 22 right at Foxtrot via Alpha Delta hold short 22 center %;cross 22R at charlie via alpha delta cross 22C %");
check("parallel-taxi-3","cross 22C at Delta 22L via Sierra Mike %","cross 22C at Delta 22L via Sierra Kilo %;cross 22L at Delta 22C via Sierra Mike %");
for(const start of ["parallel-taxi-4","yankee-tango-3"])check(start,"tower one eighteen point one %","tower one eighteen point two %");
check("taxi-in-crossings-1","Sierra Delta hold short 22 center %","Sierra Delta hold short 22 right %;Sierra Delta cross 22 center %");
check("taxi-in-crossings-2","cross 22C at Delta via alpha foxtrot hold short runway 22R %",
  "cross 22C at Delta via foxtrot alpha hold short runway 22R %;cross 22C at Delta via Alpha Foxtrot hold short 22L %");
check("taxi-in-crossings-3","cross 22 right at foxtrot to parking via Bravo %","cross 22R at Foxtrot FBO via Alpha %;cross 22R at Charlie FBO via Bravo %");
check("base-entry-1","enter right base runway 32 report right base %","on right base 32 %;enter left base 32 report base %;right base 32 %");
check("base-entry-2","% on right base 32;right base %","will report right base runway 32 %;on left base %;right base 23 %");
check("base-entry-3","cleared to land 32 %","32 cleared for the option %;cleared to land 23 %");
check("delayed-ready-0","Liberty tower @ holding short 32 at Mike ready","Liberty tower @ holding short 32 at Charlie ready;Liberty tower @ taking 32");
check("delayed-ready-1","hold short of runway 32 %","hold short %;cross runway 32 %;holding short 23 %");
check("delayed-ready-2","cleared for takeoff 32 %","taking 32 %;32 line up and wait %");
check("number-three-1","traffic in sight %","negative contact %;traffic on final in sight %");
check("number-three-2","number 3 following the traffic cleared to land 28R %;third in line behind traffic 28 right cleared to land %",
  "number 2 following traffic cleared to land 28R %;number 3 cleared to land 28R %;number three following traffic 28R continue %;number three number four following traffic 28R cleared to land %");
check("unable-short-1","unable %;negative request a normal pattern %","affirmative %;we can make a short approach %");
check("unable-short-2","we'll extend downwind tower will call base %","turning base %;extending downwind I will call my base %");
check("unable-short-3","right base now cleared to land 28 right %","left base cleared to land 28R %;turning right base 28R %");
check("pilot-around-0","@ going around;go around runway 28R @","request go around 28R @;cleared to land 28 right @");
check("pilot-around-1","flying runway heading %","turning right %;runway heading then turning crosswind %");
check("pilot-around-2","right traffic %","left closed traffic %;departing right traffic %");
check("exit-unable-1","can't make Charlie need Foxtrot %","turning at Charlie %;unable Charlie request Bravo %");
check("exit-unable-2","right Foxtrot ground 121.7 %","right at Charlie ground point seven %;left at Foxtrot ground point seven %;right at Foxtrot ground point nine %");
check("wildlife-tower-0","@ holding short runway 28R birds on the runway","@ holding short runway 28R;@ birds taking the runway 28R;@ holding short 28L birds on the runway");
check("wildlife-tower-1","holding short of 28R %","holding short of 28 left %;holding 28R %");
check("wildlife-tower-2","we're ready %","not ready %;cleared for departure %");
check("wildlife-tower-3","cleared for takeoff 28 right %","cleared for takeoff 28L %;line up and wait 28R %");
check("option-delay-1","cleared for the option 28R %","cleared to land 28R %;request the option 28R %");
check("option-delay-2","need extra time for a stop and go %","stop and go without delay %;need extra time for touch and go %;request stop and go %");
check("option-delay-3","cleared to land 28 right %","28R cleared for the option %;cleared to land 28L %");
check("tower-departure-vector-1","cleared for takeoff 28R turn right heading 360 %",
  "cleared for takeoff 28R left heading 360 %;cleared for takeoff 28R right heading 350 %;right heading 360 runway 28L cleared for takeoff %");
check("tower-departure-vector-2","125.2 %","125.3 %;monitor departure 125.2 %");
check("tower-departure-vector-3","Squawk departure @ leaving 1900 for 3000","Squawk departure 3SP leaving 1900 for 3000;Squawk departure @ passing 3000 for 1900;Squawk departure @ at 1900");
check("continue-one-1","continue will report a one mile final %","on one mile final 22R %;continue will report two mile final %;continue cleared to land 22R report one mile final %");
check("continue-one-2","one out on final 22R %","will report one mile final %;two mile final 22R %;continuing will report one mile final %");
check("continue-one-3","cleared to land runway 22 right %","22R continuing %;cleared to land runway 22 center %");
check("lineup-check-1","line up and wait runway 22 right %","22R cleared for takeoff %;22C line up and wait %");
check("lineup-check-2","verify cleared for takeoff 22 right %;still waiting in position 22R %",
  "cleared for takeoff 22R %;verify %;verify 22 right %;rolling 22 right %");
check("lineup-check-3","cleared for takeoff 22 right %","verify cleared for takeoff runway 22R %;line up and wait 22R %");
check("charlie-limit-1","stay outside class C %","standby %;remain outside bravo %;entering charlie %");
check("charlie-limit-2","westbound at or below 2500 %;westbound 2500 or below %",
  "westbound at or above 2500 %;westbound maintain 2500 %;eastbound at or below 2500 %;westbound at or below 3500 %");
check("traffic-vector-1","negative contact request vectors %;still looking can we get a heading %",
  "negative contact %;traffic in sight request vector %;request heading for traffic %");
check("traffic-vector-2","right turn heading 360 %","left heading 360 %;right to 060 %;one right 360 %");
check("traffic-vector-3","back on course %","maintaining heading %;negative on course %");
check("weather-turn-1","unable due to clouds request a left turn %",
  "turning left due to clouds %;unable request left turn %;unable right turn due weather %;unable left turn due to clouds %");
check("weather-turn-2","turn left heading 180 %","right heading 180 %;left heading 360 %");
check("weather-turn-3","resume own navigation %","unable resume own navigation %;maintaining heading %");
check("say-again-code-1","say again %;repeat the code please %;missed the squawk %",
  "squawk 4263 %;say again heading %;say again departure frequency %;squawk 1234 say again %");
check("say-again-code-2","125.2 squawk 4263 %","125.2 squawk 4264 %;125.3 squawk 4263 %;squawk 4263 %");
check("bravo-transition-0","International approach @ twenty miles northeast 4500 request class B transition southwestbound",
  "International approach @ 20 miles northeast 4500 cleared through Bravo southwestbound;International approach @ 20 miles northeast 4500 request eastbound bravo transition;International approach @ 20 miles northeast 4500 request southwestbound charlie transition");
check("bravo-transition-1","4263 @","squawk 4262 @;squawk 4263 entering Bravo @;4263 6621 @");
check("bravo-transition-2","remaining outside the bravo %","cleared into bravo %;remaining outside charlie %;entering the bravo %");
check("bravo-transition-3","cleared through the bravo 4500 %",
  "radar contact 4500 %;cleared through bravo 3500 %;cleared through charlie 4500 %;remain outside bravo 4500 %");
check("bravo-lower-0","@ request lower 3500 for weather","@ descending to 3500 for weather;@ request 3500;@ request 2500 due to weather");
check("bravo-lower-1","down to 3500 %","climbing to 3500 %;descending to 4500 %");
check("busy-overhead-1","8 miles southwest 2500 inbound to overfly midfield runway 30 full stop",
  "8 miles southeast 2500 inbound to overfly midfield 30 full stop;8 miles southwest 2500 inbound direct midfield 30 full stop;8 miles southwest 2500 overfly the field 30 touch and go");
check("busy-overhead-2","crossing midfield at 1500 will teardrop for right downwind runway 30;over midfield at 1500 teardrop to the 45 for right downwind runway 30",
  "will cross midfield at 1500 for the 45 for right downwind 30;over midfield at 1000 teardrop for right downwind 30;over midfield 1500 left downwind 30");
check("busy-overhead-3","on the 45 to join right downwind 30 full stop","on the 45 for left downwind 30 full stop;right downwind 30 full stop");
check("busy-overhead-4","midfield right downwind runway 30 full stop","on the 45 for midfield right downwind 30 full stop;midfield left downwind 30 full stop");
check("backtaxi-full-0","back taxi 24 from Alpha 3 to the end","back taxi 24 from alpha two for full length;taxi back for runway 24 from alpha three for full length;departing runway 24 from alpha three");
check("backtaxi-full-1","departing 24 straight out","back taxi runway 24;departing 24 left traffic");
check("intersection-ctaf-0","taking 30 at alpha three for right traffic","taking 30 at alpha two for right traffic;taking 30 at alpha three for left traffic;taking 30 at alpha three straight out");
check("intersection-ctaf-1","right crosswind 30 remaining in the pattern","left crosswind 30 remaining in the pattern;right downwind 30 remaining in the pattern");
check("opposite-final-1","holding short of 30 for traffic","holding short 12;departing runway 30;holding short 30 then taking runway 30");
check("opposite-final-3","departing 30 straight out","departing 12 straight out;holding short 30");
check("runway-alert-0","disabled at midfield runway 24;on 24 at midfield unable to clear",
  "clear of runway 24 at midfield;still on 24 at midfield;on 24 midfield runway not blocked;unable to exit 6 at midfield");
check("taxiway-limit-1","22 right via Bravo holding short Charlie %","22R via Bravo hold short of 22C %;22R via Bravo hold short of Foxtrot %;22R via Bravo %");
check("taxiway-limit-2","22R taxi via bravo mike %","22R taxi via bravo charlie %;22R taxi via bravo mike hold short Charlie %");
check("taxiway-limit-3","Tower 118.1 %","Tower 118.2 %");
check("west-ramp-0","International Ground @ west ramp request taxi to cargo ramp",
  "International Ground @ west ramp request taxi to terminal;International Ground @ at FBO taxi to Zulu ramp");
check("west-ramp-1","via Quebec Uniform holding short 22 center @",
  "via Quebec Uniform holding short 22 right @;via Uniform Quebec hold short 22C @;via Quebec Uniform @");
check("west-ramp-2","cross 22C at Uniform via Romeo Victor hold short 22L %",
  "cross 22C at Quebec via Romeo Victor hold short 22L %;cross 22C at Uniform via Victor Romeo hold short 22L %;cross 22C at Uniform via Romeo Victor cross 22L %");
check("west-ramp-3","cross 22L at Victor via Zulu hold short of 13R %","cross 22L at Romeo via Zulu hold short 13R %;cross 22L at Victor via Zulu hold short 13L %");
check("west-ramp-4","cross 13R at Zulu taxi via Zulu holding short 13L %","cross 13L at Zulu via Zulu hold short 13R %;cross 13R at Zulu via Zulu %");
check("west-ramp-5","cross runway 13 left at Zulu taxi to the ramp via Zulu %",
  "cross 13R at Zulu via Zulu %;cross 13L at Zulu ramp via Bravo %;cross 13L at Zulu west ramp via zulu %");
{
  const t=turns.get("where-on-downwind-2");
  const grade=(position,voice)=>evaluateTransmission(t.text.replace("abeam the numbers",position),t.spec,{...t.context,voice});
  for(const fragment of ["to beam","to be in","a beam"]){
    assert.equal(grade(fragment+" the numbers",true).score,100);
    assert.ok(!grade(fragment+" the numbers",false).passed);
    assert.ok(!grade(fragment+" the pattern",true).passed);
  }
}
checkExchanges(check);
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
