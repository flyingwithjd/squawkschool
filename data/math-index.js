// Short labels are all the reader and search index need. The practice
// engine and its illustrations load on demand. Order sets the first drill
// offered on a reading page, followed by other techniques on that page.
export const mathGroups = ["Runways & headings", "Wind", "Time & distance", "Fuel & loading", "Height & performance", "Weather", "Rules & timing"];
export const mathIndex = [
  ["runway",0,"The other runway end","ap1/num ap1/par","reciprocal runway numbers opposite ends parallel plus two minus two +2 / −2"],
  ["inbound",0,"Inbound on a VOR radial","gl14/vor","reciprocal course VOR radial back to the station"],
  ["north",0,"Angles across north","gl1/wind gl14/wind","wind angle through 360 degrees"],
  ["variation",0,"True to magnetic","mn1/nav gl14/wind","east west magnetic variation"],
  ["turn",0,"Seconds in a standard-rate turn","gl13/turn fl11/t180","timed turn three degrees per second"],

  ["cross",1,"Crosswind at 30°, 45° or 60°","wx1/comp fl8/xwind gl5/runway","crosswind component half the wind"],
  ["along",1,"Headwind or tailwind?","wx1/perf wx1/comp","wind along runway component"],
  ["crab",1,"A first guess at a crab angle","wx2/wca gl14/wind","wind correction angle estimate"],
  ["ground",1,"Wind straight along the route","gl8/fbcalc gl14/plan gl8/fb","groundspeed headwind tailwind true airspeed"],
  ["code",1,"Decoding legacy winds aloft","gl8/fb","reading winds aloft legacy FB fast winds aloft forecast decode add 100 subtract 50"],

  ["six",2,"The six-minute speed check","gl14/plan gl14/calc","groundspeed checkpoints six minute rule"],
  ["minute",2,"Nautical miles per minute","gl14/calc em1/fly","knots to miles per minute"],
  ["eta",2,"Arrival past the hour","gl14/fp gl14/plan","add minutes ETA UTC midnight"],
  ["latitude",2,"Distance from latitude","gl14/latlong","nautical miles latitude arc minutes"],
  ["track",2,"The one-in-60 rule","gl14/lost gl14/plan","1 in 60 1:60 track error off course"],
  ["clock",2,"Local time to Zulu","gl8/taf gl14/fp","UTC time zone Zulu local date"],
  ["decimal",2,"Minutes to tenths of an hour","gl14/calc","decimal hours tenths six minutes"],

  ["quarters",3,"Fuel in quarter hours","gl5/cruise rg3/fuel","fuel burn gallons per hour"],
  ["reserve",3,"VFR reserve in gallons","rg3/fuel gl14/calc","30 minutes day 45 minutes night fuel reserve"],
  ["margin",3,"Time left before reserve","ad2/sbt ad2/dec gl14/lost","fuel endurance diversion reserve"],
  ["delayBudget",3,"How much delay can you afford?","ad2/sbt gl19/what gl14/lost","fuel endurance time left short spare delay diversion personal minimum"],
  ["reserveGoal",3,"Fuel target or legal minimum?","rg3/fuel gl19/what","personal fuel reserve margin VFR day night minimum"],
  ["usable",3,"Usable fuel in both tanks","gl2/fuellim","unusable gallons per tank"],
  ["avgas",3,"Gallons of avgas to pounds","gl2/refuel gl5/terms","6 pounds per gallon fuel weight"],
  ["moment",3,"From pounds to moment","gl5/calc gl5/wbgraph","weight arm moment index divide by 1000"],
  ["shift",3,"How far will the CG move?","gl5/shift","weight shift distance center of gravity"],

  ["pattern",4,"Pattern altitude on the altimeter","gl4/entry gl4/legs","MSL AGL field elevation traffic pattern"],
  ["descent",4,"Where to start down","fl2/climb gl14/xc","top of descent three to one 3:1 planning"],
  ["slope",4,"Descent rate on a 3° path","fl8/stab ap5/papi","3 degree glidepath groundspeed times five"],
  ["lda",4,"Landing margin from the LDA","gl5/perf ap2/disp gl5/runway","declared distances chart supplement landing distance available runway percent increase safety margin spare short"],
  ["climb",4,"Climb per nautical mile","gl3/climb gl5/perf","gradient rate of climb feet per mile"],
  ["timeDown",4,"Minutes to lose altitude","gl13/vsi fl2/climb","vertical speed time to descend"],
  ["between",4,"Between two chart rows","gl5/tochart gl5/cruise","interpolation midpoint quarter"],
  ["percent",4,"Add a percentage to a distance","gl5/runway","runway distance percent margin"],
  ["bank",4,"Stall speed in a level turn","gl3/load gl5/stallchart","load factor accelerated stall bank angle"],

  ["isa",5,"Standard temperature aloft","gl3/atmo wx4/da","ISA temperature lapse rate"],
  ["pressure",5,"Pressure altitude on the ground","wx4/da gl5/da","29.92 pressure altitude estimate"],
  ["density",5,"Hot-day density altitude","gl5/da wx4/eff","120 feet per degree ISA density altitude"],
  ["setting",5,"After an altimeter change","gl13/alt","altimeter setting change hundredth inches"],
  ["base",5,"Fair-weather cumulus bases","gl7/moist","temperature dew point spread cloud base"],
  ["layer",5,"METAR ceiling to MSL","gl8/metar gl8/catgame","broken overcast AGL ceiling MSL"],
  ["temp",5,"Celsius to Fahrenheit","gl7/moist gl8/metar","convert temperature degrees C F"],
  ["leg",0,"Crosswind leg or base?","gl4/legs gl4/dir ap7/entry","pattern quarter turn 90 degrees plus nine minus nine left right"],
  ["traffic",0,"Traffic by clock position","gl4/radar gl4/see","clock bearing ground track radar two o'clock"],
  ["level",6,"VFR cruising altitude","gl10/rules gl14/xc","magnetic course odd even plus five hundred 91.159"],
  ["gust",1,"Crosswind in a gust","fl8/xwind wx1/comp","peak gusty winds half"],
  ["tas",1,"True airspeed at altitude","gl13/asi gl14/wind","TAS CAS 2 percent standard day"],
  ["mph",2,"Knots to miles per hour","gl14/calc gl14/latlong","MPH statute 15 percent"],
  ["fixTime",2,"Minutes to a checkpoint","gl14/plan gl14/xc","time en route ETE leg ETA knots 90"],
  ["closing",2,"Closing the gap to your course","gl14/lost","one in 60 1 in 60 drift correction closing angle 1:60"],
  ["dme",2,"DME over the station","gl14/gps","distance slant range overhead nautical mile vertical"],
  ["endurance",3,"Endurance before reserve","gl5/cruise rg3/fuel","fuel remaining time diversion burn gph"],
  ["weightLeft",3,"Weight still available","gl5/calc gl5/wbgraph gl6/what","load passenger remaining payload useful weight balance"],
  ["landingWeight",3,"Weight after burning fuel","gl5/calc gl5/effects","weight balance gallons pounds landing CG"],
  ["glide",4,"Distance in a glide","gl3/drag fl6/emer em1/fly em1/forced","engine out power loss forced landing altitude 9:1 glide ratio range"],
  ["float",4,"Runway used during a float","fl8/normal fl8/stab gl5/runway","pavement seconds 100 feet per second landing knots"],
  ["three",4,"Height on a 3° path","fl8/stab ap5/papi","glidepath glide slope glideslope threshold 300 feet per nautical mile"],
  ["threshold",4,"Pavement after the threshold","ap2/disp ap1/prep","landing runway length displaced threshold pavement"],
  ["fahr",5,"Fahrenheit to Celsius","gl7/moist gl13/oat","weather temperature convert degrees F C"],
  ["window",6,"Night passenger currency","gl15/def gl11/current","61.57 sunrise sunset one hour night recency"],
  ["oxygen",6,"Crew oxygen time","gl2/oxygen gl17/hyp","supplemental 91.211 hypoxia 30 minutes pressure altitude"],
  ["inspection",6,"Hours to the next inspection","gl11/maint rg2/insp","maintenance 100 hour overflight annual 91.409 extension"],
  ["energy",4,"Speed and impact energy","gl9/safety fl8/stab","kinetic energy stop distance speed squared percent"],
  ["age",5,"Age of a METAR","gl8/metar gl8/brief gl8/sources","observed weather report time Zulu UTC day midnight"],
  ["mef",4,"Maximum elevation on a sectional","gl14/charts","MEF terrain height field elevation quadrant thousands hundreds"],
  ["shelf",4,"Distance from a Bravo shelf","gl10/chart gl10/overview","airspace Class B ceiling floor altitude MSL hundreds"],
  ["closure",2,"Head-on closing time","gl4/see gl4/row","traffic conflict closure speed see and avoid seconds"],
  ["cgIndex",3,"CG from a moment index","gl5/wbgraph gl5/calc gl5/terms","weight and balance center of gravity arm 1000"],
  ["fuelRate",3,"Fuel burn per hour","gl5/cruise gl14/plan","fuel rate gallons gallons per hour gph elapsed minutes checkpoint"],
  ["metarWind",1,"METAR wind to magnetic","wx1/comp gl8/metar gl14/wind","true wind direction runway variation crosswind"],
  ["share",6,"Sharing flight expenses","gl11/priv","pro rata pilot share common purpose rental fee cost passengers 61.113"],
  ["bothWays",2,"Out and back in a headwind","gl14/xc gl8/fbcalc","time both ways round trip groundspeed headwind tailwind average"],
  ["nameEnd",0,"Magnetic heading to runway number","ap1/num ap1/prep","magnetic direction runway round naming designation"],
  ["rollout",0,"When to roll out of a turn","fl2/turn fl9/fly","half bank rollout lead heading steep turn"],
  ["steer",1,"Wind correction to heading","gl14/wind wx2/wca","true course right left correction wind correction angle WCA"],
  ["levelOff",4,"When to start a level-off","fl2/climb gl13/vsi","10 percent climb descent rate vertical speed altitude lead"],
  ["paper",2,"Inches on a printed chart","gl14/charts","nautical miles scale sectional terminal area chart TAC"],
  ["speedCheck",2,"Speed between checkpoints","gl14/calc gl14/plan gl18/what","groundspeed knots time distance miles elapsed"],
  ["travelDown",4,"Distance during a steady descent","gl14/xc fl2/climb","descent rate ft min nautical miles altitude groundspeed"],
  ["glideWind",1,"Glide range with wind","fl6/emer em1/fly","headwind tailwind horizontal airspeed sink glide distance engine failure"],
  ["mileage",3,"Miles per gallon over the ground","gl5/cruise gl14/plan","fuel range economy headwind tailwind nautical miles gallons GPH"],
  ["momentMove",3,"Change in moment when a bag moves","gl5/shift gl5/terms gl6/what","arm change station shift weight moment"],
  ["shiftLoad",3,"How much weight to move","gl5/shift gl5/calc","load baggage center of gravity CG weight shift"],
  ["addLoad",3,"CG after adding a load","gl5/shift gl5/calc","center of gravity new weight added baggage arm moment"],
  ["grass",4,"Takeoff on dry grass","gl5/perf gl5/tochart","Cessna 172S short field correction runway grass ground roll 15 percent"],
  ["windRoll",1,"Takeoff distance with wind","gl5/tochart wx1/perf gl5/runway","Cessna 172S headwind tailwind percent runway takeoff correction"],
  ["caution",0,"Yellow runway edge lights","ap5/rwy","runway end caution zone lighting half distance instrument night"],
  ["distanceSign",0,"Runway remaining after a sign","ap4/learn ap4/drill","black distance remaining sign feet landing rollout"],
  ["hydro",4,"Tire pressure and hydroplaning","gl5/runway","dynamic hydroplaning speed wet runway tire pressure PSI"],
  ["service",6,"Lesson time after an annual","gl1/papers rg2/insp gl11/maint","100 hour maintenance time in service inspection paid instruction"],
  ["beneath",6,"Margin below a cloud","gl10/wx","Class E VFR cloud clearance weather minimums below altitude"],
  ["obstacle",4,"The ground under a tower","gl14/charts","obstruction symbol height AGL MSL elevation altitude tower parentheses"],
  ["liftNeed",4,"Lift in a bank","gl3/load","level coordinated turn lift load factor G weight bank 30 45 60 degrees"],
  ["attack",4,"Angle of attack from two angles","gl3/lift","angle of attack AOA pitch chord line relative wind climb descent horizon"],
  ["aspect",4,"Wing aspect ratio","gl3/plan","span wing area chord wing planform aspect ratio"],
  ["balance",4,"Balancing a pitch moment","gl3/stab","trim horizontal tail torque moment arm force balance nose up nose down"],
  ["signedLoad",3,"Bags on either side of the datum","gl5/terms gl5/calc","weight and balance loading negative arm signed moments forward datum"],
  ["fuelCg",3,"CG after burning fuel","gl5/effects gl5/calc","center of gravity fuel burn removing loads weight balance landing"],
  ["taxi",3,"From ramp to takeoff weight","gl5/calc gl6/what","taxi fuel burn weight limits Cessna 172S ramp takeoff"],
  ["grassLanding",4,"Landing on dry grass","gl5/runway gl5/perf","Cessna 172S short field correction grass ground roll landing 45 percent"],
  ["isaOffset",5,"Warmer or cooler than standard?","gl3/atmo wx4/da","ISA deviation temperature lapse rate density altitude OAT"],
  ["localTime",2,"Zulu to local time","gl14/fp gl8/taf","UTC conversion forecast time zone GMT midnight previous day"]
].map(([id,group,title,pages,terms])=>({id,group,title,pages:pages.split(" "),terms}));

export const mathByPage = new Map();
for (const item of mathIndex) for (const key of item.pages) {
  if (!mathByPage.has(key)) mathByPage.set(key, []);
  mathByPage.get(key).push(item);
}

// The picker and the course search share vocabulary. Strip punctuation in
// both directions so a phone keyboard's hyphen matches a printed minus.
const words=value=>value.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
export function mathMatches(query,topics=mathIndex){
  const text=words(query);
  const exact=text&&topics.find(item=>words(item.title)===text);
  if(exact)return [exact];
  const tokens=text.split(" ");
  return topics.filter(({group,title,terms})=>{
    const text=words(mathGroups[group]+" "+title+" "+terms);
    return tokens.every(t=>text.includes(t));
  });
}

// Offer a direct activity only for an explicit request to practice. Ordinary
// topic searches should still lead with the reading or a definition.
export function mathActivity(q){
  if(!/math|shortcut|arithmetic|practice|[+]/i.test(q))return;
  const query=words(q).replace(/^how (?:do i|can i|to) (?:do |use )?/,"");
  if(query==="shortcuts"||/^(?:(?:practice|quick|pilot|aviation|mental) )*(?:math|arithmetic)(?: practice| shortcuts?)?$/.test(query))
    return ["Mental math","/mental-math"];
  const reciprocal=/^\s*\+\s*2\s*\/?\s*[-−–]\s*2\s*$/.test(q);
  const explicit=reciprocal||/\b(?:math|shortcuts?|arithmetic)\b/.test(query);
  if(!explicit&&!query.startsWith("practice "))return;
  const find=reciprocal?"reciprocal runway":query.replace(/\b(?:pilot|mental|math|practice|shortcuts?|arithmetic)\b/g," ").replace(/ +/g," ").trim().replace(/^for /,"");
  if(find.length<2)return;
  const item=mathIndex.find(t=>words(t.title)===find)||
    (explicit||/^(?:reciprocal runway|(?:reciprocal )?runway (?:numbers?|ends?))$/.test(find)?mathMatches(find)[0]:null);
  if(item)return [item.title,"/mental-math?topic="+item.id];
}
