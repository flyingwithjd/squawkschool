// A change of frequency can also change who the pilot is talking to.
// Keep each side of the transfer in one flight, with the same registration.
import {towerAtis} from "./regional.js?v=b195fa0acb";
import {practice,position,item,runway,land} from "./practice-kit.js?v=b195fa0acb";

const ref="AIM 4-1-15 · 4-1-17 · 4-2-3";
const radar=(cfg,script)=>practice({station:"approach",topic:"Radar",airportId:"KSQR",start:"radar_east",
  ref,established:true,levels:["medium","hard"],...cfg},script);
const ask=item("Request","request|requesting|would like|could we|can we|can i|may we|we d like|i d like");
const following=item("VFR advisories","flight following|traffic advisories|radar advisories|vfr advisories|radar service|request advisories|requesting advisories");
const butler=item("Destination","butler county|butler|kilo sierra quebec alfa|ksqa");
const contact=item("Contact","airport in sight|field in sight|airport is in sight|field is in sight|have the airport|have the field|airport in view|field in view");
const full=item("Full stop","full stop|for landing|to land");
const switchOK=item("Change frequency","frequency change|change approved|switching|changing frequency|over to|changing to");
const vfr=item("VFR code","squawk vfr|squawk v f r|squawk 1200");
const noChange=["switching","changing frequency","frequency change approved","squawk vfr","ident"];
const release="radar service terminated, squawk VFR, frequency change approved";
const sight=["negative","not in sight","no contact","looking","searching"];
const local={airportId:"KSQT",runways:{advisories:true},ref:"AIM 4-1-9 · 4-1-15 · 4-1-20"};
const code=digits=>item("Squawk "+digits,"squawk "+digits+"|"+digits);
export const serviceExchanges=[
  radar({...local,id:"radar-to-ctaf",title:"From Approach to CTAF",start:"inbound_ne",topic:"Arrivals",
    find:"non towered arrival flight following radar service terminated squawk VFR frequency change switch advisory common traffic CTAF",
    why:"Finish the exchange with Approach. Change to the published CTAF, listen, then address pilots at the airport. They need your position and plan. In this U.S. exercise, squawk VFR means 1200 with altitude reporting on."},
    ({hear,reply,tune,call,run})=>{
      run.altitudeOverride.inbound_ne=2500;
      run.altitudeOverride.approaching_45=1000;
      hear("You’ve reported the airport in sight ten miles out. Listen to Approach before switching.",release);
      reply("Acknowledge the code and the frequency change. Stay on Approach until you’ve answered.",
        "squawk VFR, frequency change approved",{keywords:[vfr,switchOK],forbid:["ident","standby","remaining with you","staying"]},{
          study:["Leaving radar","1200 · change"],goal:"Return to VFR and change to CTAF.",also:"squawk one two zero zero, switching to advisory"});
      tune("ctaf");
      call("Switch to CTAF and listen. You’re ten miles northeast at 2,500 feet. Announce a full-stop arrival for right downwind.",
        "ten miles northeast, two thousand five hundred, inbound for right downwind Runway 30, full stop",
        {altitude:2500,keywords:[position(10,"northeast"),item("Right downwind","right downwind"),full],forbid:["cleared","squawk","touch and go","straight in","tower"]},{
          study:["Local traffic","10 NM northeast"],goal:"10 miles northeast at 2,500. Right downwind, full stop.",path:["practice_back","outer_45","approaching_45"]});
      call("Traffic is clear and you’re level at pattern altitude. Announce your 45° entry and the full stop.",
        "on the forty-five for right downwind Runway 30, full stop",
        {patternEntry:"diagonal",keywords:[item("Right downwind","right downwind"),full],forbid:["touch and go","cleared","straight in","midfield downwind"]},{
          study:["Join the pattern","45° entry"],path:["entry_45","dw_30"],goal:"Join right downwind on the 45°. Full stop."});
    }),
  radar({...local,id:"ctaf-to-radar",title:"Pick up advisories after departure",station:"ctaf",established:false,start:"hs_30",topic:"Departures",
    find:"depart non towered CTAF airborne VFR request flight following squawk code radio switch approach advisories",
    why:"Listen and self-announce locally while you depart. Once clear of local traffic, call the serving Approach facility by name and give your full callsign. Keep listening for your code."},
    ({call,reply,tune})=>{
      call("The runway and approach are clear. Announce a straight-out departure.",
        "departing Runway 30, straight out",
        {keywords:[item("Departure","departing|taking off|taking runway|taking the runway|rolling"),item("Straight out","straight out|straight ahead")],forbid:["cleared","holding short","closed traffic","request"]},{
          study:["On CTAF","Straight out"],goal:"Depart straight out.",path:["rwy_30_lu","rwy_30_mid","rwy_30_rot","upwind_30","dep_axis","dep_straight"]});
      tune("approach");
      call("Clear of the pattern, call Squawk Approach. You’re six miles northwest of Squawk Field at 2,500 feet. Ask for flight following to Butler County.",
        "six miles northwest of Squawk Field, two thousand five hundred, request flight following to Butler County",
        {altitude:2500,keywords:[position(6,"northwest"),item("Reference airport","squawk field"),following,butler],forbid:["cancel","terminate",...noChange]},{
          study:["Call Approach","6 NM northwest"],goal:"6 miles northwest of Squawk Field at 2,500. Advisories to Butler County.",
          answer:"Squawk Approach, squawk five one four two"});
      reply("Read back the assigned transponder code.",
        "squawk five one four two",{keywords:[code("5142")],forbid:noChange},{
          study:["On Approach","Assigned code"],goal:"Copy the assigned code.",answer:"radar contact, six miles northwest of Squawk Field"});
    }),
  radar({id:"change-destination",title:"Change your destination en route",
    find:"flight following divert new destination amend route VFR weather Butler County keep current code",
    why:"Approach is providing traffic advisories. Tell the controller when the destination changes so the service follows your actual route. Here you’re staying on the same code and frequency."},
    ({update,reply})=>{
      update("You’re receiving flight following and have chosen to divert to Butler County. Tell Approach about the new destination.",
        "request change of destination to Butler County",{keywords:[butler,item("Change of plan","changing destination|change destination|change of destination|new destination|diverting|divert to|diversion|now going to|now direct|changing our destination|change our destination|rerouting|new destination is")],
          forbid:[...noChange,"cancel","terminate","returning"]},{
          study:["New destination","Butler County"],goal:"Advise Approach you are diverting to Butler County.",answer:"roger, remain on present beacon code, say altitude"});
      reply("You’re level at 4,500 feet. Answer the question and leave the transponder alone.",
        "level four thousand five hundred",{altitude:4500,forbid:[...noChange,"climbing","descending","cancel"]},{
          study:["Level flight","Keep your code"],goal:"Report your present altitude. Level at 4,500 feet.",path:["radar_fix"]});
    }),
  radar({id:"request-descent",title:"Ask to leave an assigned altitude",start:"radar_fix",
    find:"VFR altitude restriction maintain request descent lower altitude class charlie approach descend at pilot discretion",
    why:"Approach assigned 4,500 feet for traffic. Ask before leaving it. Listen for the new restriction and compare it with the altitude you originally requested."},
    ({update,reply,run})=>{
      run.altitudeOverride.outside=3500;
      update("Approach told you to maintain 4,500. You’d like to start down to 2,500 for your arrival. Ask before descending.",
        "request descent to two thousand five hundred",{altitude:2500,keywords:[ask,item("Descent","descent|lower|to descend|down to|descend to")],forbid:["leaving","descending now","starting down",...noChange]},{
          study:["Level at 4,500","Request 2,500"],goal:"Request descent to 2,500 feet.",answer:"maintain three thousand five hundred for traffic"});
      reply("The controller has assigned an intermediate altitude. Read back the altitude you actually received.",
        "maintain three thousand five hundred",{altitude:3500,keywords:[item("New restriction","maintain|maintaining|descending to|down to|leaving for|level at")],forbid:["at or below","at or above","climbing","request","two thousand five hundred",...noChange]},{
          study:["Different limit","Assigned 3,500"],goal:"Copy the assigned altitude.",path:["outside"]});
    }),
  radar({id:"field-not-visible",title:"You can’t see the airport yet",start:"inbound_10mi",topic:"Arrivals",levels:["easy","medium"],
    find:"negative contact airport not in sight looking haze airport in sight field approach tower frequency handoff contact",
    why:"The airport symbol on a screen is different from seeing the airport outside. Give an honest answer, update Approach when the field comes into view and copy the handoff."},
    ({hear,reply,update,run})=>{
      run.altitudeOverride.inbound_10mi=2500;
      run.altitudeOverride.straight_5mi=2000;
      hear("You’re ten miles out. Haze makes it hard to pick out the airport.","airport twelve o’clock, one zero miles, report airport in sight");
      reply("You can’t identify the airport yet. Tell Approach you’re still looking.",
        "negative contact, looking",{keywords:[item("Still looking","negative contact|not in sight|looking|searching|don t have the field|no joy|don t see|not yet")],forbid:["airport in sight","field in sight","have the airport in sight","have the field in sight","have it in sight"]},{
          study:["In the haze","Still looking"],goal:"No visual contact with the airport.",path:["straight_5mi"]});
      update("Now you can positively identify the airport. Update Approach.",
        "airport in sight",{keywords:[contact],forbid:[...sight,"traffic in sight"]},{
          study:["Field identified","Airport in sight"],goal:"Report the airport in sight.",answer:"contact Squawk Tower one one eight point one"});
      reply("Acknowledge whom you’ll call and on what frequency.",
        "Tower one one eight point one",{freq:"118.1",freqCritical:true,keywords:[item("Tower","tower")],forbid:["ground","monitor","squawk"]},{
          study:["Handoff","Tower 118.1"],goal:"Copy the transfer to Tower."});
    }),
  radar({id:"request-slower",title:"Ask Approach to slow down",topic:"Help",levels:["easy","medium"],
    find:"student pilot request slower speak slowly say again squawk code altitude controller talking fast request repeat",
    why:"You may identify yourself as a student pilot and ask for a slower repeat. Say which part you missed. Copy the digits you actually hear before changing the code."},
    ({hear,reply})=>{
      hear("You’ve asked for advisories. The controller speaks too quickly to copy the code.","squawk four two six three").broadcast.pace=1.24;
      const again=reply("You missed the code. Ask Approach to repeat it more slowly.",
        "student pilot, say again squawk code, slow please",{requestRepeat:true,keywords:[item("Repeat","say again|repeat|say the|read the|speak"),item("Squawk","squawk|code|transponder"),item("Slower","slowly|slower|slow down|slow please|please slow")],forbid:["ident","roger","wilco"]},{
          study:["Too fast","Ask for the code"],goal:"Request a slower repeat of the squawk code.",answer:"squawk four two six three"});
      again.atcReply.pace=.78;
      reply("Now that you have all four digits, read the code back.",
        "squawk four two six three",{keywords:[code("4263")],forbid:noChange},{
          study:["Copy the repeat","Four digits"],goal:"Read back the assigned code."});
    }),
  radar({id:"handoff-to-tower",title:"From Approach to a landing",topic:"Arrivals",start:"straight_5mi",levels:["hard"],
    find:"class charlie approach tower contact handoff frequency ATIS landing clearance straight in five miles final",
    why:"Finish with Approach, then identify yourself in full on Tower. A runway or position assignment on Approach is separate from Tower’s landing clearance. If the runway changes, ask before guessing."},
    ({hear,reply,tune,call,weather})=>{
      hear("The field is in sight. You’re five miles straight in for the right runway.","contact Squawk Tower one one eight point one");
      reply("Acknowledge the handoff.",
        "Tower one one eight point one",{freq:"118.1",freqCritical:true,keywords:[item("Tower","tower")],forbid:["ground","monitor","squawk"]},{
          study:["Still on Approach","Tower 118.1"],goal:"Copy the Tower handoff."});
      tune("tower");
      call("You’re on a five-mile final for Runway 28R, full stop, with "+weather.atisWord+". Check in with Tower.",
        "five mile final Runway 28R, information "+weather.atisWord+", full stop",{...runway,reportFinal:5,atis:true,keywords:[full],forbid:["cleared","touch and go","downwind","base"]},{
          study:["First Tower call","5 NM final"],goal:"Five-mile final, Runway 28R, full stop with "+weather.atisWord+".",answer:"Squawk Tower, Runway 28R, cleared to land"});
      reply("Read back the landing clearance including the parallel runway designator.",
        "Runway 28R, cleared to land",{...runway,keywords:[land],forbid:["option","touch and go","go around"]},{
          study:["Clearance received","Right runway"],goal:"Land on the assigned runway.",path:["final_2mi","final_28r","short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"]});
    }),
  radar({id:"resume-altitudes",title:"Resume VFR altitudes",start:"outside",ref:"JO 7110.65 7-8-5 · AIM 3-2-4 · 14 CFR 91.159",
    find:"class C Charlie transition maintain exact assigned VFR altitude then resume appropriate altitudes westbound",
    why:"An exact assigned altitude differs from a ceiling. Stay at it until ATC changes it. Here Approach returns altitude selection to you. In this example 4,500 feet suits the westbound magnetic course and conditions. Stay on frequency."},
    ({run,hear,reply})=>{
      for(const node of ["outside","charlie_in","charlie_over"])run.altitudeOverride[node]=3500;
      hear("Approach has identified you for a westbound transition. You’re at 3,500 feet.",
        "proceed westbound through Charlie airspace, maintain three thousand five hundred");
      reply("Confirm the direction and exact assigned altitude.",
        "westbound, maintain three thousand five hundred",
        {altitude:3500,keywords:[item("Direction","westbound|to the west|west"),item("Altitude assignment","maintain|maintaining|level at|holding")],
          forbid:["at or above","at or below","climbing","descending","eastbound","unable","negative"]},{
          study:["Across Class C","Hold 3,500"],goal:"Westbound. Remain at the assigned altitude.",path:["charlie_in","charlie_over","charlie_west"],
          answer:"resume appropriate VFR altitudes"});
      reply("Your magnetic course is 270°. You’ve checked cloud clearance and terrain. Acknowledge with your planned climb to 4,500 feet.",
        "climbing to four thousand five hundred",
        {altitude:4500,keywords:[item("Climb","climb|climbing|going up|up to|going to|we ll take")],forbid:[...noChange,"descending","unable","own navigation"]},{
          study:["Your choice again","Climb to 4,500"],goal:"Climb to 4,500. Stay on Approach.",path:["departing_west"]});
    }),
  radar({id:"off-for-atis",title:"Ask to leave frequency for ATIS",topic:"Arrivals",levels:["hard"],
    ref:"AIM 4-1-13 · 4-2-3 · JO 7110.65 2-1-18",
    find:"one radio ATIS listen off frequency approach request return report information weather check in",
    why:"On flight following with one radio, arrange a brief absence before leaving the frequency. Return as agreed and report the letter you actually copied. For this arrival you’re still outside the Charlie until you’re back with Approach."},
    ({run,update,reply,weather,call,tune})=>{
      update("Twenty miles east on flight following. You have one radio and need the arrival ATIS. Ask for a brief frequency change.",
        "request frequency change for ATIS",
        {keywords:[ask,item("ATIS","atis|airport information|the weather|arrival weather"),item("Brief change","off frequency|off the frequency|frequency change|leave the frequency|change frequency|switch|off for|off to|off with|pick up|copy|listen to")],
          forbid:["squawk vfr","switching now","cancel flight following"]},{
          study:["One radio","Request ATIS"],goal:"Ask to leave briefly for ATIS.",answer:"frequency change approved, report back on this frequency"});
      reply("Acknowledge that you’ll come back. Then tune ATIS on 127.4.",
        "will report back",{keywords:[item("Report back","report back|call you back|back with you|check back|come back|back on this frequency|back on frequency|will return|returning|wilco")],
          forbid:["squawk vfr","cancel","ident","tower","terminate"]},{
          study:["Before switching","Report back"],goal:"Agree to check back on 124.6.",path:["radar_scan"]});
      run.steps.push(towerAtis(weather));
      tune("approach");
      call("You’ve copied information "+weather.atisWord+". Return to Approach on 124.6 and report the letter.",
        "back with information "+weather.atisWord,{atis:true,forbid:["leaving","switching","squawk vfr","changing frequency"]},{
          study:["Back on Approach","With "+weather.atisWord],goal:"Back on Approach. You have "+weather.atisWord+".",path:["radar_fix"],
          answer:"Squawk Approach, roger"});
    })
];
