// One conversational version and a meaningful error for each new turn.
// The same checks run on voice transcripts, typed answers and short IDs.
export function checkExchanges(check){
  check("bravo-sixteen-0","tower good evening @ holding short of 21 at bravo 16 ready to go;liberty tower @ at B16 holding short 21 ready",
    "liberty tower @ holding short 21 at bravo fifteen ready;liberty tower @ holding short 21 ready");
  check("bravo-sixteen-1","cleared for takeoff for 21 we'll be northbound for 172SP;21 at bravo sixteen cleared for takeoff northbound @",
    "cleared for takeoff runway 21 @;cleared for takeoff 21 southbound @;runway 21 at bravo 15 cleared for takeoff northbound @");
  check("bravo-sixteen-2","squawking 1200 %;squawk VFR @","squawk 1201 %;squawk VFR switching to departure %;ident %");

  check("first-circuit-0","midfield left downwind 24 full stop","midfield right downwind 24 full stop");
  for(const id of ["first-circuit-1","late-runway-traffic-0"])
    check(id,"turning left base 24 full stop","left base 24 touch and go");
  for(const id of ["first-circuit-2","bounce-go-0"])
    check(id,"short final 24 full stop","left base 24 full stop;cleared to land 24 full stop");
  check("first-circuit-3","off runway 24 at alpha two","still on runway 24 at alpha two;clear of runway 24 on A3");
  check("silent-arrival-0","holding short of 24 for landing traffic","taking runway 24 for traffic on final");
  for(const id of ["silent-arrival-1","leave-on-crosswind-0"])
    check(id,"departing 24 left traffic","departing 24 right traffic;departing 24 straight out");
  for(const id of ["silent-arrival-2","bounce-go-2"])
    check(id,"turning left crosswind 24","turning right crosswind 24");
  check("bounce-go-1","going around 24 staying in the pattern","going around 24 leaving the pattern");
  check("leave-on-crosswind-1","leaving on left crosswind runway 24 to the southeast","leaving on left crosswind runway 24 to the northwest");
  check("late-runway-traffic-1","going around 24 straight ahead","going around 24 remaining in the pattern");
  check("runup-to-ramp-0","taxi from parking to run up runway 24 via alpha","taxi from parking to run up runway 24 via bravo");
  check("runup-to-ramp-1","taxi back from run up to parking via alpha","taxi from run up to parking via charlie");
  for(const id of ["shared-frequency-1","radar-to-ctaf-3"])
    check(id,"on a forty five for right downwind runway 30 full stop","on the forty five for left downwind 30 full stop;midfield right downwind 30 full stop");
  check("shared-frequency-2","midfield right downwind 30 full stop","midfield right downwind 30 touch and go");
  for(const id of ["shared-frequency-3","training-to-stop-1","extend-for-final-3"])
    check(id,"turning right base 30 full stop","right base 30 touch and go;left base 30 full stop");
  check("extend-for-final-1","extending right downwind 30 behind the traffic","turning base runway 30 for traffic;extending left downwind 30 for traffic");
  check("extend-for-final-4","on a two mile final 30 full stop","one mile final 30 full stop");
  for(const id of ["reject-on-roll-0","second-in-line-2","ctaf-to-radar-0"])
    check(id,"departing runway three zero straight ahead","departing runway three zero right closed traffic");
  check("reject-on-roll-1","aborting takeoff runway 30;takeoff aborted still on 30","clear of runway 30;still on 30 exiting at alpha three");
  for(const id of ["reject-on-roll-2","continue-rollout-2"])
    check(id,"clear of runway 30 at A2","clear of runway 30 at A3");
  for(const id of ["continue-rollout-0","training-to-stop-2"])
    check(id,"on final runway 30 full stop","on final runway 30 touch and go");
  check("continue-rollout-1","rolling long runway 30 exiting at Alpha 2","clear of runway 30 at alpha 2");
  check("transit-only-0","8 miles southwest at 4500 transiting northeastbound","8 miles southwest at 3500 transiting northeastbound");
  check("transit-only-1","overhead at 4500 heading northeast","overhead at 4500 southwestbound");
  check("break-off-inbound-0","10 miles northeast at 4500 joining right downwind 30 full stop","10 miles northeast at 4500 joining left downwind 30 full stop");
  check("break-off-inbound-1","6 miles northeast at 4500 departing northeast","6 miles northeast at 4500 inbound full stop;6 miles northeast at 4500 departing southbound");
  check("training-to-stop-0","midfield right downwind 30 touch and go","midfield right downwind 30 full stop");
  check("second-in-line-1","holding short of runway 30 for traffic ahead","rolling runway 30 behind the departure");
  check("practice-conflict-1","6 miles northeast at 2500 leaving northeastbound","6 miles northeast at 3500 leaving northeastbound;6 miles northeast at 2500 leaving to the west");
  check("practice-conflict-2","8 miles northeast at 3000 outbound","6 miles northeast at 3000 outbound;8 miles northeast at 3000 outbound to the southwest");

  check("busy-ground-0","liberty ground @ at the ramp with $ ready to taxi for pattern work","liberty ground @ with $ ready to taxi for pattern work");
  for(const [id,rwy] of [["busy-ground-2","32"],["stop-on-bravo-2","28R"],["ask-distance-3","21"]])
    check(id,"runway "+rwy+" via bravo mike %","runway "+rwy+" via mike bravo %");
  for(const id of ["busy-ground-3","stop-on-bravo-3","field-not-visible-3","handoff-to-tower-1"])
    check(id,"over to tower 118.1 %","over to tower 118.2 %");
  check("ask-distance-1","how much runway is available at bravo sixteen %","how much runway is available at bravo one five %;how much runway is available %");
  check("ask-distance-2","negative request the full runway %","we can accept the intersection %");
  check("wait-for-runup-0","request runup @","ready to go @");
  check("wait-for-runup-1","via bravo will report ready %","via mike will report ready %");
  check("wait-for-runup-2","at run up ready %","still at run up not ready %");
  check("wait-for-runup-3","runway 32 via mike %","runway 32 via bravo %");
  check("return-runup-0","at runup request return to parking @","request taxi back to parking @");
  for(const id of ["return-runup-1","full-stop-exit-4"]){
    const tail=id==="full-stop-exit-4"?" @":" %";
    check(id,"FBO via bravo"+tail,"FBO via charlie"+tail);
  }
  check("stop-on-bravo-1","holding here %","holding short of mike %");
  check("missed-exit-ground-0","stopped on bravo before foxtrot confirm the turn @","stopped on bravo at delta confirm the turn @");
  check("missed-exit-ground-1","right foxtrot hold short 28 right %","right foxtrot cross 28 right %");

  check("ready-after-delay-1","we need a minute will call back %","ready for takeoff %");
  for(const [id,rwy] of [["ready-after-delay-2","32"],["follow-departure-1","28 right"]])
    check(id,"holding short "+rwy+" %","line up and wait "+rwy+" %");
  check("ready-after-delay-3","at mike holding short 32 ready to go %","not ready holding short 32 at mike %");
  check("ready-after-delay-4","cleared for takeoff 32 %","cleared for takeoff 23 %");
  check("follow-departure-2","cleared for takeoff runway 28 right runway heading %","cleared for takeoff 28 right %");
  check("depart-instead-0","request straight out northwestbound @","request straight out southwestbound @");
  check("depart-instead-1","straight out approved stay on tower %","straight out switching to departure %");
  check("depart-instead-2","changing frequency thanks %","squawk VFR %");
  check("return-departure-0","request to come back for a full stop @","request to come back for a touch and go @");
  check("return-departure-1","right traffic will call midfield downwind %","left traffic will report midfield downwind %");
  check("return-departure-2","midfield right downwind 28 right full stop %","midfield right downwind 28 left full stop %");
  for(const id of ["return-departure-3","continue-after-clearance-1","handoff-to-tower-3"]){
    const tail=id==="handoff-to-tower-3"?" @":" %";
    check(id,"cleared to land runway 28 right"+tail,"cleared to land runway 28 left"+tail);
  }
  check("call-my-base-1","extend downwind %","turning base %;extending downwind cleared to land %");
  check("call-my-base-2","turning base %","turning base cleared to land runway 32 %");
  for(const id of ["call-my-base-3","full-stop-exit-1","straight-in-check-3"])
    check(id,"cleared to land 32 %","continuing 32 %;cleared to land 23 %");
  check("request-base-0","can we turn base @","turning right base @");
  check("request-base-1","turning base cleared to land 28 right %","turning base 28 right %");
  check("option-full-stop-1","cleared for the option 32 %","cleared to land 32 %");
  check("option-full-stop-2","we'll make it a full stop %","touch and go %");
  check("traffic-goes-around-1","number 2 following %","number one following %");
  check("traffic-goes-around-2","number one cleared to land 28 right %","number two cleared to land 28 right %");
  check("continue-after-clearance-2","go around runway heading %","go around %;going around turn left %");
  check("continue-after-clearance-3","right crosswind %","left crosswind %");
  check("full-stop-exit-2","right foxtrot ground 121.7 %","left foxtrot ground 121.7 %");
  check("full-stop-exit-3","liberty ground @ clear 32 on foxtrot taxi to parking","liberty ground @ clear 32 on mike taxi to parking");
  check("line-up-release-1","line up and wait 28 right %","cleared for takeoff 28 right %");
  check("line-up-release-2","cleared for takeoff 28 right %","line up and wait 28 right %");
  check("straight-in-check-0","liberty tower @ 10 miles southeast 2500 with $ for landing","liberty tower @ 10 miles southeast 3500 with $ for landing");
  check("straight-in-check-1","straight in 32 will report 2 mile final @","straight in 32 will report 3 mile final @");
  check("straight-in-check-2","2 mile final 32 @","will report 2 mile final 32 @");

  check("radar-to-ctaf-1","squawking 1200 changing frequency %","squawking 1201 changing frequency %;squawk VFR staying with you %");
  check("radar-to-ctaf-2","10 miles northeast 2500 inbound right downwind 30 full stop","10 miles northeast 2500 inbound right downwind 30 touch and go");
  check("ctaf-to-radar-1","squawk approach @ 6 miles northwest of twin star 2500 request advisories to butler county","squawk approach @ 6 miles northeast of twin star 2500 request flight following to butler county");
  check("ctaf-to-radar-2","squawking 5142 @","squawk 5124 @");
  check("change-destination-0","diverting to butler county @","diverting to twin star @");
  check("change-destination-1","4500 %","3500 %");
  check("request-descent-0","request descent to 2500 @","request descent to 3500 @");
  check("request-descent-1","descending to 3500 %","maintain 2500 %");
  check("field-not-visible-1","still looking %","airport in sight %");
  check("field-not-visible-2","field in sight %","negative contact %;traffic in sight %");
  check("request-slower-1","say again code slower %","squawk four two six three %;roger %");
  check("request-slower-2","squawking 4263 %","squawk 4236 %");
  check("handoff-to-tower-2","squawk tower @ 5 mile final 28 right with $ full stop","squawk tower @ 5 mile final 28 left with $ full stop");

  // Two complete circuits and frequency changes. A similar-sounding position,
  // traffic direction, runway or intention must actually change the grade.
  check("county-solo-0","FBO ramp taxi to 24 via alpha","FBO ramp taxi to 24 via bravo");
  for(const id of ["county-solo-1","back-in-the-air-3"])
    check(id,"taking 24 left closed traffic","taking 24 right closed traffic;holding short 24;taking 6 left closed traffic;not taking 24 left closed traffic");
  for(const id of ["county-solo-2","back-in-the-air-4","practice-stop-1"])
    check(id,"turning left crosswind 24","turning left downwind 24;right crosswind 24");
  for(const id of ["county-solo-3","where-on-downwind-0","one-more-circuit-2","practice-stop-2"])
    check(id,"midfield left downwind two four full stop","midfield left downwind 24 touch and go;midfield right downwind 24 full stop");
  for(const id of ["county-solo-4","where-on-downwind-3","one-more-circuit-3","practice-stop-3"])
    check(id,"turning left base 24 full stop","turning right base 24 full stop;left base runway 24 low approach");
  for(const id of ["county-solo-5","where-on-downwind-4","one-more-circuit-4","practice-stop-4"])
    check(id,"on final two four full stop","on final 24 touch and go;on final 6 full stop");
  for(const id of ["county-solo-6","practice-stop-5"])
    check(id,"clear runway two four at alpha 2","clear 24 at alpha 3;clear of 6 on alpha two");
  for(const id of ["local-or-lakeside-2","waiting-backtaxi-1"])
    check(id,"holding short of three zero","departing 30 straight out;holding short runway 12");
  for(const id of ["local-or-lakeside-4","waiting-backtaxi-3"])
    check(id,"taking runway 30 straight out","holding short runway 30;departing runway 30 left closed traffic");
  check("where-on-downwind-2","abeam the numbers left downwind two four full stop","midfield left downwind 24 full stop;abeam the numbers right downwind 24 full stop");
  check("one-more-circuit-0","taking 24 straight out","taking 24 left closed traffic");
  check("one-more-circuit-1","left crosswind 24 full stop","right crosswind 24 full stop;left crosswind 24 touch and go");
  check("back-in-the-air-1","holding short of 24 for the traffic","taking runway 24 left closed traffic");
  for(const id of ["vacate-before-message-0","missed-approach-ahead-3"])
    check(id,"turning right base 30 full stop","left base 30 full stop;right base runway 30 touch and go");
  check("vacate-before-message-2","clear of three zero at alpha three","clear runway 30 at alpha 2");
  check("leave-practice-0","6 miles southeast 2500 inbound left downwind 24 touch and go","6 miles southwest 2500 inbound left downwind 24 touch and go;6 miles southeast 2500 inbound right downwind 24 touch and go");
  check("leave-practice-1","on a 45 for left downwind two four touch and go","midfield left downwind 24 touch and go;on the 45 for right downwind 24 touch and go");
  check("leave-practice-2","midfield left downwind two four touch and go","midfield left downwind 24 full stop");
  check("missed-approach-ahead-1","extending right downwind 30 for traffic","turning right base 30 for traffic;extending left downwind 30");
  check("missed-approach-ahead-4","on a two mile final three zero full stop","on a one mile final 30 full stop");
  check("practice-stop-0","final two four low approach staying in the pattern","final 24 full stop;final 24 low approach departing straight out");

  check("liberty-solo-0","liberty ground @ student pilot at the fbo with $ request taxi closed traffic","liberty ground @ at the fbo with $ request taxi closed traffic;liberty ground @ student pilot at the fbo with $ request taxi for a north departure");
  check("liberty-solo-1","taxi runway 32 via bravo mike @","taxi runway 32 via mike bravo @;runway 32 taxi via bravo @");
  check("liberty-solo-2","switching to tower 118.1 %","tower 118.7 %");
  check("liberty-solo-3","liberty tower @ at mike holding short 32 ready to go request right closed traffic","liberty tower @ at mike holding short 32 ready to go request left closed traffic");
  check("liberty-solo-4","32 cleared for takeoff right closed traffic will report midfield downwind @","32 cleared for takeoff left closed traffic will report midfield downwind @;32 cleared for takeoff @");
  check("liberty-solo-5","right downwind midfield three two full stop @","midfield left downwind 32 full stop @;midfield right downwind 32 touch and go @");
  for(const id of ["liberty-solo-6","short-accepted-2","full-stop-only-1","another-lap-1","first-solo-inbound-3"])
    check(id,"cleared to land three two %","32 cleared for the option %;cleared to land 23 %;cleared touch and go runway 32 %");
  check("liberty-solo-7","right on foxtrot ground 121.7 %","left on foxtrot ground 121.7 %;right at foxtrot ground 121.5 %");
  check("liberty-solo-8","liberty ground @ clear of 32 on foxtrot taxi to the fbo","liberty ground @ clear of 32 on mike taxi to the fbo");
  check("liberty-solo-9","FBO via bravo @","ramp via mike @");
  for(const id of ["tower-blocked-0","tower-blocked-1"])
    check(id,"liberty tower @ holding short of runway three two at mike ready to go","liberty tower @ holding short 23 at mike ready;roger @");
  check("tower-blocked-2","cleared for takeoff 32 %","line up and wait 32 %;32 cleared to land %");
  for(const id of ["report-hold-again-1","report-hold-again-2"])
    check(id,"holding short two eight right %","roger %;holding short 28 left %;cross 28 right %");
  check("report-hold-again-3","cleared for takeoff 28 right %","holding short 28 right %");
  check("short-accepted-1","making a short approach %","unable short approach %;extending downwind %");
  check("unable-parallel-1","unable request 28R %;negative request two eight right @;unable runway 28L request 28R @;can't accept 28 left request 28 right %",
    "unable runway 28R request 28L @;unable request 28L @;affirmative 28L @;unable 28R request 28R %;can't accept runway 28 right request 28 right %;request 28R %");
  check("unable-parallel-2","cleared to land 28 right %","cleared to land 28 left %");
  check("full-stop-only-0","midfield right downwind three two request a touch and go @","midfield right downwind 32 full stop @");
  check("another-lap-2","request a touch and go %","cleared touch and go %;request a full stop %");
  check("another-lap-3","32 cleared touch and go right closed traffic %","32 cleared to land right closed traffic %;32 cleared touch and go left closed traffic %");
  check("first-solo-inbound-0","liberty tower @ student pilot 10 miles southeast 2500 with $ inbound for a full stop","liberty tower @ student pilot 10 miles northeast 2500 with $ inbound for a full stop");
  check("first-solo-inbound-1","enter right downwind 32 report midfield @","enter left downwind 32 report midfield @");
  check("first-solo-inbound-2","midfield right downwind three two @","midfield left downwind 32 @;right base 32 @");
  for(const id of ["new-taxi-limit-1","new-taxi-limit-3"])
    check(id,"taxi 28 right via bravo mike %","taxi 28 right via mike bravo %;taxi 28 right via bravo %");
  check("new-taxi-limit-2","holding short of taxiway delta %;hold short delta %","hold short bravo %;cross delta %;hold short 28 right %");
  check("not-in-sight-1","still looking %;negative contact @","traffic in sight %");
  check("not-in-sight-2","extend downwind you'll call my base %","extending downwind I'll call my base %;turning base %");
  check("not-in-sight-3","turning base cleared to land two eight right %","cleared to land 28 right %;turning base cleared to land 28 left %");

  check("county-home-0","10 miles southeast at 2500 inbound left downwind 24 full stop","10 miles southwest at 2500 inbound left downwind 24 full stop;10 miles southeast at 3500 inbound left downwind 24 full stop");
  check("county-home-1","on the 45 for left downwind 24 full stop","on the 45 for right downwind 24 full stop;midfield left downwind 24 full stop");
  for(const id of ["county-home-2","room-on-upwind-4"])
    check(id,"midfield left downwind 24 full stop","midfield right downwind 24 full stop");
  for(const id of ["county-home-3","late-base-1"])
    check(id,"turning left base 24 full stop","left downwind 24 full stop;right base 24 full stop");
  for(const id of ["county-home-4","late-base-2","full-stop-return-0"])
    check(id,"on final two four full stop","final two four touch and go");
  for(const id of ["county-home-5","late-base-3","full-stop-return-1"])
    check(id,"clear two four at alpha two","clear of runway 24 at alpha three;not yet clear 24 at alpha 2");
  check("twin-overhead-0","eight miles southwest 2500 inbound for an overhead entry 30 full stop","8 miles southwest 2500 direct midfield 30 full stop;8 miles southwest 2500 inbound overfly 30 touch and go");
  check("twin-overhead-1","over midfield at 1500 teardrop to the 45 for right downwind 30","crossing midfield 1000 teardrop for right downwind 30;crossing midfield 1500 for direct right downwind 30");
  for(const id of ["twin-overhead-2","runway-undecided-3","ask-on-entry-4"])
    check(id,"on the 45 for right downwind 30 full stop","on a 45 for left downwind 30 full stop;on the 45 for right downwind 30 touch and go");
  for(const id of ["twin-overhead-3","runway-undecided-4","go-around-plan-3"])
    check(id,"midfield right downwind 30 full stop","midfield right downwind 30 low approach");
  for(const id of ["twin-overhead-4","go-around-plan-4"])
    check(id,"on right base 30 full stop","left base 30 full stop");
  for(const id of ["twin-overhead-5","go-around-plan-5"])
    check(id,"on final three zero full stop","on final one two full stop");
  for(const id of ["twin-overhead-6","go-around-plan-6"])
    check(id,"clear of 30 at alpha 2","clear of 30 on alpha 3");
  check("runway-undecided-0","ten miles northeast 2500 inbound to land;10 miles NE 2500 inbound full stop","10 miles northeast 2500 on final;10 miles northeast 2500 inbound to land runway 12;10 miles northeast 2500 inbound to land any traffic in the area please advise");
  check("runway-undecided-2","6 miles northeast 2500 right downwind 30 full stop","6 miles southwest 2500 inbound right downwind 30 full stop");
  check("ask-on-entry-1","6 miles northeast 2500 inbound runway 30 aircraft on the 45 how far out","6 miles northeast 2500 inbound for 30;6 miles northeast 2500 inbound 30 aircraft on final how far out");
  check("ask-on-entry-3","traffic in sight will follow on right downwind 30 full stop","traffic not in sight following right downwind 30 full stop;traffic in sight following left downwind 30 full stop");
  check("touch-and-depart-1","turning right base 30 touch and go then straight out","right base 30 touch and go staying in the pattern;right base 30 full stop");
  for(const id of ["touch-and-depart-2","go-around-plan-0"])
    check(id,"on final 30 touch and go","on final 30 full stop");
  check("touch-and-depart-3","departing runway 30 straight out","on the go 30 closed traffic;going around runway 30 straight out");
  check("room-on-upwind-1","extending the upwind runway 24","extending left downwind 24;departing straight out 24");
  check("room-on-upwind-3","left crosswind 24 full stop","left crosswind 24 touch and go");
  check("full-stop-return-2","taxi back to runway two four via alpha","back taxi on runway 24;taxi back to 24 via bravo");
  check("full-stop-return-3","taking runway 24 straight out","taking runway 24 left closed traffic");
  check("go-around-plan-1","go around runway 30","cleared to land 30;going around runway 12");
  check("go-around-plan-2","right crosswind 30 full stop","right crosswind 30 touch and go;left crosswind 30 full stop");
  check("occupied-warning-1","traffic still on runway 30;runway 30 occupied;aircraft on runway three zero","runway 30 clear;clear of runway 30;traffic still on runway 12;runway 30 not occupied");
  check("occupied-warning-3","hold short 30","rolling 30 straight out;hold short 12");

  for(const [id,distance] of [["liberty-home-0",10],["outside-for-now-0",12]]){
    check(id,"Liberty Tower @ "+distance+" miles southeast 2500 with $ inbound for a full stop",
      "Liberty Tower @ "+distance+" miles southwest 2500 with $ inbound full stop;Liberty Tower @ "+distance+" miles southeast 3500 with $ inbound full stop");
  }
  for(const id of ["liberty-home-1","outside-for-now-2"]){
    check(id,"enter right downwind 32 report midfield @",
      "enter left downwind runway 32 report midfield @;right downwind runway 32 report base @");
  }
  for(const id of ["liberty-home-2","outside-for-now-3"]){
    check(id,"@ midfield right downwind 32 for the full stop",
      "right downwind runway 32 will report midfield full stop @;midfield left downwind 32 full stop @");
  }
  for(const id of ["liberty-home-5","outside-for-now-4"])
    check(id,"cleared to land 32 %","cleared to land 23 %;cleared for the option runway 32 %");
  check("liberty-home-3","will report a one mile final %;continuing report one mile final %",
    "report two mile final %;cleared to land will report one mile final %");
  check("liberty-home-4","% one mile final 32","will report one mile final runway 32 %;two mile final 32 %");
  check("liberty-home-6","right on foxtrot ground 121.7 %","left on foxtrot ground 121.7 %;right at foxtrot ground 121.8 %");
  check("liberty-home-7","Liberty Ground @ clear 32 at Foxtrot request taxi to parking",
    "Liberty Ground @ clear 32 at mike taxi to the ramp;Liberty Ground @ still on runway 32 at Foxtrot taxi to the ramp");
  check("liberty-home-8","parking via bravo @","ramp via mike @;ramp via bravo crossing runway 32 @");
  check("liberty-away-0","Liberty Ground @ at the ramp with $ ready to taxi for a northwest departure",
    "Liberty Ground @ at the ramp with $ taxi for a southeast departure;Liberty Ground @ at the ramp with $ taxi for closed traffic");
  check("liberty-away-1","taxi via bravo mike runway 32 @","runway 32 taxi via mike bravo @;32 via bravo @");
  check("liberty-away-2","contact tower on 118.1 %","monitor tower 118.1 %;tower 118.2 %");
  check("liberty-away-3","Liberty tower @ at Mike ready to go 32","Liberty tower @ holding short 32 at Foxtrot ready to go;Liberty tower @ at Mike ready to go 23");
  check("liberty-away-4","cleared for takeoff runway 32 straight out @",
    "cleared for takeoff runway 32 turning right @;runway 32 straight out line up and wait @");
  check("liberty-away-5","frequency change %","squawk VFR frequency change %;staying with you %");
  check("outside-for-now-1","will remain outside class delta @;staying clear of the Delta @",
    "entering the Delta @;remain outside the Bravo @");
  check("lineup-departure-1","line up and wait 28 right %","cleared for takeoff 28 right %;line up and wait 28 left %");
  check("lineup-departure-2","cleared for takeoff runway 28 right runway heading %",
    "runway 28 right line up and wait %;runway 28 right cleared for takeoff right turn %");
  check("lineup-departure-3","over to departure 125.2 %","departure 125.1 %;ground 125.2 %");
  check("lineup-departure-4","Squawk Departure @ 1200 for 3000",
    "Squawk Departure @ 2200 for 3000;Squawk Departure @ passing 1200 for 4000");
  check("decline-short-landing-1","unable %;student pilot unable to accept LAHSO request full length %",
    "will hold short of runway 22 center %;cleared to land 13 left hold short of 22 center %");
  check("decline-short-landing-2","runway heading going around %","turning right going around %;cleared to land runway heading %");

  check("cross-after-landing-1","turning right on Foxtrot holding short of 28 right %",
    "right at foxtrot hold short of 28 left %;right at foxtrot crossing runway 28 right %;right at charlie hold short of 28 right %");
  check("cross-after-landing-2","crossing 28 right at foxtrot contact ground 121.7 %",
    "crossing runway 28 left at Foxtrot ground 121.7 %;crossing 28 right at Charlie ground 121.7 %;cross 28 right at Foxtrot Ground 121.8 %");
  check("cross-after-landing-3","squawk ground @ off runway 28 right at foxtrot taxi to the ramp",
    "squawk ground @ clear of runway 28 left at foxtrot taxi to the ramp;squawk ground @ clear of runway 28 right at charlie taxi to parking");
  for(const id of ["cross-after-landing-4","hold-on-foxtrot-4"])
    check(id,"taxi to the FBO via bravo @","taxi to the ramp via charlie @;taxi to the ramp via bravo crossing 28 right @");
  check("hold-on-foxtrot-1","right on Foxtrot holding short of taxiway Bravo %",
    "right on Foxtrot hold short of Charlie %;left at Foxtrot holding short of Bravo %");
  check("hold-on-foxtrot-2","monitoring Ground 121.7 %","contact Ground 121.7 %;monitoring Ground 121.2 %");
  check("traffic-acquired-1","negative contact %;still looking %","traffic in sight %;following the traffic %");
  check("traffic-acquired-2","have the traffic in sight %","negative contact %;traffic no longer in sight %");
  check("traffic-acquired-3","following traffic number two %","following number one %;number two following traffic cleared to land %");
  check("traffic-acquired-4","cleared to land 28 right %","cleared to land 28 left %;cleared for the option 28 right %");
  check("say-course-first-0","Liberty tower @ ready 32 at mike","Liberty tower @ ready 32 at charlie;Liberty tower @ ready at mike runway 23");
  check("say-course-first-1","we'll be northwestbound @","we'll be southbound @;northwestbound cleared for takeoff @");
  check("say-course-first-2","cleared for takeoff 32 straight ahead %","runway 32 right turnout cleared for takeoff %;straight out 32 line up and wait %");

  check("missed-handoff-1","over to departure 125.2 %","departure 125.1 %;over to ground 125.2 %");
  for(const [id,h] of [["missed-handoff-2",1200],["missed-handoff-3",1700]]){
    check(id,"Squawk Departure @ "+h+" for 3000",
      "Squawk Departure @ 2200 for 3000;Squawk Departure @ passing "+h+" for 4000;Squawk Tower @ passing "+h+" for 3000");
  }
  check("missed-handoff-4","Squawk Tower @ unable to reach Departure confirm the frequency;Tower @ no answer from departure verify frequency",
    "Departure @ unable contact departure verify frequency;Tower @ verify frequency;Tower @ no answer from departure");
  check("missed-handoff-5","back to departure one two five point two @","to approach 125.2 @;departure 125.3 @");
  check("missed-handoff-6","Squawk Departure @ at 3000","Squawk Tower @ level 3000;Squawk Departure @ climbing to 3000;Departure @ 3500");
  check("verify-crossing-0","@ holding short 28 right on foxtrot confirm crossing;@ on foxtrot holding short of 28 right can we cross",
    "holding short 28 right at Charlie verify crossing @;crossing 28 right at Foxtrot @;holding short 28 left at Foxtrot verify crossing @;holding short 28 right at Foxtrot @");
  check("verify-crossing-1","holding short 28 right %","crossing 28 right %;hold short 28 left %");
  check("verify-crossing-2","at foxtrot cross 28 right hold short of taxiway bravo %",
    "cross 28 right at Foxtrot %;at Foxtrot cross 28 left hold short of Bravo %;cross 28 right at Foxtrot hold short of Charlie %;hold short of bravo then cross 28 right at foxtrot %;cross 28 right at foxtrot via mike hold short of bravo %");
  check("stay-with-tower-0","@ requesting frequency change","switching now @;frequency change approved @");
  check("stay-with-tower-1","will stay with you %;wilco %","frequency change approved %;switching now %");
  check("stay-with-tower-2","changing frequency %","staying with you %;squawk vfr frequency change %");
  check("resume-altitudes-1","westbound maintaining 3500 %",
    "eastbound maintain 3500 %;westbound maintain 4500 %;westbound maintain at or below 3500 %");
  check("resume-altitudes-2","climbing 4500 %","climbing 3500 %;descending to 4500 %;resuming own navigation %");
  check("off-for-atis-0","@ request frequency change to get the ATIS;@ request off for atis",
    "cancel flight following @;switching now for ATIS @");
  check("off-for-atis-1","we'll call you back %;wilco %","squawk VFR %;switching to tower %");
  check("off-for-atis-3","Squawk approach @ back with $;Squawk Approach @ we have information $",
    "Squawk approach @ back with information hotel;Squawk approach @ back with you;Tower @ back with $");

  check("closed-tower-taxi-0","taxiing from the ramp runway 32 via Bravo Mike;FBO taxiing via bravo mike to runway 32",
    "FBO request taxi to 32 via bravo mike;FBO taxi runway 32 via mike bravo;FBO taxi runway 32 via bravo charlie");
  for(const id of ["closed-tower-taxi-1","closed-tower-gap-3"])
    check(id,"taking off runway 32 straight ahead","cleared for takeoff runway 32 straight out;departing 23 straight out;departing 32 right closed traffic");
  check("closed-tower-taxi-2","six miles northwest leaving the area northwestbound",
    "six miles northeast outbound northwest;six miles northwest returning for landing");
  check("closed-tower-inbound-0","10 miles north 2500 inbound right downwind 32 full stop",
    "ten miles south 2500 right downwind 32 full stop;10 miles north 2500 inbound left downwind 32 full stop");
  check("closed-tower-inbound-1","on a 45 for right downwind runway 32 full stop",
    "on a 45 for left downwind runway 32 full stop;midfield right downwind 32 full stop");
  for(const name of ["closed-tower-inbound","closed-tower-lap"]){
    check(name+"-2","midfield right downwind 32 for the full stop","midfield left downwind 32 full stop;midfield right downwind 32 touch and go");
    check(name+"-3","turning right base 32 full stop","left base 32 full stop;right downwind 32 full stop");
    check(name+"-4","short final 32 full stop","cleared to land 32 full stop;final 32 touch and go");
    check(name+"-5","clear 32 on foxtrot","clear of runway 32 at mike;not yet clear 32 at Foxtrot");
  }
  check("closed-tower-gap-1","at Mike holding short 32 for the arrival","holding short 32 at foxtrot;at mike taking 32 for departure");
  check("closed-tower-lap-0","taking runway 32 right closed traffic","taking runway 32 left traffic;departing 32 straight out");
  check("closed-tower-lap-1","turning right crosswind 32","left crosswind 32;right downwind 32");
}
