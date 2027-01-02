// Unscored retrieval practice, shared by the lesson and Tools. Keep the
// inputs explicit. No aircraft performance, progress or test state lives here.
import { runwayPair, runwayFields } from "./runway-math.js?v=c2f8d58401";

const num = x => x.toLocaleString("en-US",{maximumFractionDigits:2});
const feet = x => num(x)+" ft";
const pounds = x => num(x)+" lb";
const kt = x => num(x)+" kt";
const deg = n => String((n+360)%360||360).padStart(3,"0")+"°";
const time = m => String(Math.floor(m/60)%24).padStart(2,"0")+String(m%60).padStart(2,"0");
const route = (count,build) => ({count,at:i=>build(i%count)});
const cases = (rows,build) => route(rows.length,i=>build(...rows[i]));
// Some wrong values are useful intermediate results. In that case use
// one specific explanation in place of the regular rule after the check.
const enter = (question,answer,fields,rule,work,note,art,estimate=false,common={}) =>
  ({question,answer,fields,rule,work,note,art,estimate,common});
const calculate = (question,{answer,field},...details) => enter(question,answer,[field],...details);
// Units belong with the label, so a phone keypad only has to enter a number.
// Allow the rounded shortcut and a more precise calculation on estimates.
const measure = (value,label,unit="",settings={}) => ({
  answer:num(value)+(unit.startsWith("°")||!unit?"":" ")+unit,
  field:{value,label:unit?label+" ("+unit+")":label,
    ...(!settings.decimal&&(settings.range||settings.tolerance)?{decimal:true,grouped:true}:{}),...settings}
});
const clockEntry = (minutes,local=false) => ({
  answer:time(minutes)+(local?" local":"Z"),
  field:{label:local?"Local (HHMM)":"Zulu (HHMM)",time:true,local,value:Number(time(minutes)),error:local?"Enter local time from 0000 to 2359, without Z.":"Use 24-hour time from 0000 to 2359."}
});
const course = (value,label="Course (°)",name="a course") => [{
  label,value:(value+360)%360||360,north:true,min:1,max:360,digits:3,
  error:`Enter ${name} from 000° to 360°.`
}];
const direction = (label,value,choices) =>
  ({label,value,options:choices,error:"Choose "+choices.join(" or ")+"."});

// AIM 2-3-3, 4-3-6. PHAK 8 and 16. Numbers on US pavement omit leading zeroes.
const suffix = ["","L","C","R"];
const flip = {"":"",L:"R",R:"L",C:"C"};
export const drills = {
  runway:route(36*4,i=>{
    const n=1+Math.floor(i/4), s=suffix[i%4], a=flip[s];
    const {other,math}=runwayPair(n);
    const rule=n===19?"Add 2 first to make room to subtract 20.":n<=18?
      "Think +2 / −2. Add 20 and take 2 back.":"Think −2 / +2. Subtract 20 and add 2.";
    const cue=s==="C"?"Center stays center.":s?"Left and right swap when you turn around.":"The same strip points the other way.";
    return enter(`What’s the other end of Runway ${n}${s}?`,
      other+a,runwayFields(other+a),
      rule,
      math+(a?"   →   "+other+a:""),
      ((n<=18&&n%10<2)||(n>19&&n%10>=8)?"Use the whole number when a digit needs a carry or a borrow. ":"")+cue+" Check the actual pair on the airport diagram.",
      ["runway","Approach",n+s,"Other end",other+a,n],false,{
        [n]:"That’s the end you started from. Half a turn is 180°, so the numbers must be 18 apart.",
        ...(n<=16?{[n+20]:"Twenty is two too many. Take 2 back to make a difference of 18."}:
          n>=21?{[n-20]:"Subtracting 20 goes two too far. Add 2 back for a difference of 18."}:{})
      });
  }),
  inbound:cases([[40],[230],[270],[5],[180],[360],[195],[315],[90],[170]],n=>{
    const end=n<=180?n+180:n-180;
    return enter(`You’re on the ${deg(n)} radial. Which course goes straight back to the VOR?`,
      deg(end),course(end),"A radial points away. Turn it halfway around to get the inbound course.",
      deg(n)+(n<=180?" + 200° − 20°":n<200?" + 20° − 200°":" − 200° + 20°")+" = "+deg(end),
      "That gives your course to the station. If there’s a crosswind, your heading will differ from your course.",
      ["radial","From VOR",deg(n),"To VOR",deg(end),n,(n+180)%360],false,{
        [n]:"That course takes you away from the station. To follow the same line back, change direction by 180°."
      });
  }),
  north:cases([
    [350,20],[10,340],[330,30],[15,350],
    [345,30],[35,340],[315,20],[20,320],
    [355,10],[25,340],[338,10],[8,350]
  ],(nose,from)=>{
    const a=Math.min(nose,360-nose),b=Math.min(from,360-from);
    const side=nose>180?"right":"left";
    return enter(`You face ${deg(nose)} magnetic. Tower reports wind from ${deg(from)}. How far off the nose is it?`,
      `${a+b}° ${side}`,[{label:"Angle (°)",value:a+b,max:180,error:"Enter an angle from 0° to 180°."},direction("Side",side,["left","right"])],
      "Count to north, then keep counting from zero.",
      `${a}° + ${b}° = ${a+b}° ${side}`,
      "Read the short arc from your nose toward the wind source. Both directions use magnetic north.",
      ["rose","Facing",deg(nose),"From",deg(from),nose,from],false,{
        [Math.abs(a-b)]:"North is between these two directions. Trace both short arcs to north and add their lengths.",
        [a]:"That gets you to north. Keep counting until you reach the wind direction."
      });
  }),
  variation:cases([[90,8],[170,-5],[5,10],[355,-12],[258,14],[93,-7],[360,8],[172,-3]],(truth,v)=>{
    const name=Math.abs(v)+"°"+(v>0?"E":"W");
    return enter(`Your true course is ${deg(truth)} and variation is ${name}. What’s the magnetic course?`,
      deg(truth-v),course(truth-v),"From true to magnetic, subtract east and add west.",
      deg(truth)+(v>0?" − ":" + ")+Math.abs(v)+"° = "+deg(truth-v),
      "Wrap through 360° if needed. For magnetic to true, reverse the sign. Use the variation for your location.",
      ["variation","True",deg(truth),"Variation",name,truth,v],false,{
        [(truth+v+360)%360||360]:`Going from true to magnetic, ${v>0?"east comes off":"west goes on"}. Reverse that when going back to true.`
      });
  }),
  turn:cases([[90],[180],[45],[120],[30],[60],[270],[150]],angle=>calculate(
    `At a steady standard rate, how long does a ${angle}° heading change take?`,
    measure(angle/3,"Time","s"),"Standard rate is 3° per second. Divide the angle by three.",
    `${angle}° ÷ 3° per second = ${angle/3} s`,
    "That’s the time at a steady turn rate. Rolling in and out takes time, and the wind moves your ground track.",
    ["turn","Turn",angle+"°","Rate","3°/s",angle],false,{
      [angle]:"That’s the number of degrees to turn. At standard rate each second takes care of three degrees.",
      [angle*3]:"Three degrees take one second. Your time in seconds should be smaller than the number of degrees."
    })),

  // Components use the smaller angle from the runway axis. The correction
  // approximation below is restricted to crosswind / TAS ≤ 0.2.
  cross:cases([[30,16],[60,20],[45,20],[30,12],[45,10],[60,16],[30,20],[60,10]],(angle,v)=>{
    const factor={30:.5,45:.71,60:.87}[angle];
    const answer=Math.round(v*Math.sin(angle*Math.PI/180));
    return calculate(`Wind is ${angle}° off the runway at ${v} kt. About how much blows across it?`,
      measure(answer,"Crosswind","kt",{decimal:true,tolerance:angle===30||(angle===60&&v===10) ? .5 : 1}),
      "Across the runway, think half at 30°, about seven tenths at 45° and nearly nine tenths at 60°.",
      angle===30?`${v} ÷ 2 = ${answer} kt`:`${v} × ${factor} ≈ ${answer} kt`,
      "For a real decision, use a wind chart or calculator with the actual runway heading. Check gusts and limits.",
      ["wind","Wind",kt(v),"Off runway",angle+"°",angle,"across"],true,{
        [v]:"That would put the wind squarely across the runway. Here some of it also acts along the runway.",
        ...(angle===45?{}:{[Math.round(v*Math.cos(angle*Math.PI/180))]:"That’s about the component along the runway. Picture the wind arrow crossing the centerline. The sideways part grows as the angle approaches 90°."})
      });
  }),
  along:cases([[60,14],[120,18],[60,20],[120,12],[60,10],[120,16]],(angle,v)=>{
    const side=angle<90?"head":"tail";
    return enter(`You’re lined up on the centerline. Wind is from ${angle}° to your right at ${v} kt. What’s the component along the runway?`,
      v/2+" kt "+side+"wind",[{label:"Speed (kt)",value:v/2},direction("Component",side+"wind",["headwind","tailwind"])],
      "At 60° from the nose or tail, half the wind acts along the runway.",
      `${v} ÷ 2 = ${v/2} kt of ${side}wind`,
      (angle<90?"The wind comes from ahead.":"120° from the nose is 60° from the tail.")+" The rest of the triangle gives a sizable crosswind.",
      ["wind","Wind",kt(v),"Off runway",angle+"°",angle,"along"],false,{
        [v]:"You’d get the full speed along the runway with a direct headwind or tailwind. At this angle only half acts along it.",
        [Math.round(v*.87)]:"That’s about the sideways component. Take half the wind speed to find the part along the runway."
      });
  }),
  crab:cases([[100,10,1],[120,10,-1],[90,15,1],[120,16,1],[90,9,-1],[100,15,-1],[120,20,1]],(speed,c,sign)=>{
    const angle=Math.round(60*c/speed),side=sign>0?"right":"left";
    return calculate(`True airspeed is ${speed} kt. Wind blows straight across your course from the ${side} at ${c} kt. About how far should you point into it?`,
      measure(angle,"Correction","°",{decimal:true,tolerance:.6}),
      "For a small angle, multiply crosswind by 60 and divide by true airspeed.",
      `60 × ${c} ÷ ${speed} ≈ ${angle}° ${side}`,
      "Use this as a first estimate for a modest crosswind. Check the wind triangle and adjust for the track you actually fly.",
      ["crab","True speed",kt(speed),"From "+side,kt(c),sign,angle],true,{
        [c]:"That number is in knots. The same sideways push calls for a smaller angle in a faster airplane. Scale the crosswind by your true airspeed."
      });
  }),
  ground:cases([[110,-20],[95,15],[120,-15],[100,20],[115,-25],[105,10],[90,-15],[95,25]],(v,w)=>{
    const name=w>0?"tailwind":"headwind";
    return calculate(`Your true airspeed is ${v} kt and you have a direct ${kt(Math.abs(w))} ${name}. What’s your groundspeed?`,
      measure(v+w,"Groundspeed","kt"),"Add a direct tailwind. Subtract a direct headwind.",
      v+(w>0?" + ":" − ")+Math.abs(w)+" = "+kt(v+w),
      "Use groundspeed to time the leg. If you change course, work out the new wind component.",
      ["ground","True speed",kt(v),w>0?"Tailwind":"Headwind",kt(Math.abs(w)),w,v],false,{
        [v-w]:`With a direct ${name}, you cover ${w>0?"more":"less"} ground each minute. Expect a groundspeed ${w>0?"above":"below"} ${kt(v)}.`
      });
  }),
  code:cases([[27,115],[25,20],[18,140],[7,5],[12,108],[36,26],[30,124],[13,10],
              [21,132],[19,12],[8,110],[1,22],[36,120],[28,95],[22,100]],(d,v)=>{
    const fast=v>=100;
    const code=String((fast?50:0)+d).padStart(2,"0")+String(v%100).padStart(2,"0");
    return enter(`The first four digits in a legacy U.S. winds aloft group are ${code}. Which wind do they encode?`,
      deg(d*10)+" / "+v+" kt",[{label:"From (° true)",value:d*10,north:true,digits:3,min:1,max:360,error:"Enter a direction from 000° to 360°."},{label:"Speed (kt)",value:v}],
      "The first pair is tens of degrees true and the second is knots. If the first pair is 51–86, subtract 50 from it and add 100 to the speed.",
      fast?`(${50+d} − 50) × 10 = ${deg(d*10)}\n${code.slice(2)} + 100 = ${v} kt`:
        `${code.slice(0,2)} × 10 = ${deg(d*10)}   ·   ${code.slice(2)} = ${v} kt`,
      "9900 is a special case. It means light and variable.",
      ["code","Wind group",code,"Reference","True",fast],false,{
        [d]:`${d} is in tens of degrees. Multiply it by 10 for the wind direction.`
      });
  }),

  // PHAK 16. Times are clock times and all distances here are nautical.
  six:cases([[9],[12],[8],[11],[10],[13],[7],[14]],nm=>calculate(
    `You cross two checkpoints ${nm} NM apart in six minutes. What was your average groundspeed?`,
    measure(nm*10,"Groundspeed","kt"),"Six minutes is a tenth of an hour. Multiply miles covered by ten.",
    `${nm} NM × 10 = ${nm*10} kt`,
    "Use two fixes you can identify. A turn or a change in wind can give the next leg a different groundspeed.",
    ["route","Distance",nm+" NM","Time","6 min",6],false,{
      [nm]:"That distance took six minutes. Ten legs of the same length and time would fill an hour.",
      [nm*6]:"Try counting six-minute legs in one hour. There are ten, each covering the same distance."
    })),
  minute:cases([[90,10],[120,7],[60,12],[150,8],[90,6],[45,8],[120,5],[75,12]],(speed,min)=>{
    const per=speed/60;
    return calculate(`At ${speed} kt over the ground, how far will you go in ${min} minutes?`,
      measure(per*min,"Distance","NM",{decimal:true}),
      "Divide knots by 60. At 60 kt you cover a mile a minute, at 90 a mile and a half, at 120 two.",
      `${num(per)} NM/min × ${min} min = ${num(per*min)} NM`,
      "Use groundspeed for distance along the ground. An airspeed only tells you how fast you move through the air.",
      ["route","Groundspeed",kt(speed),"Time",min+" min",min],false,{
        [per]:"That’s one minute’s travel. Multiply by the number of minutes in the leg.",
        [speed*min]:"Knots give nautical miles per hour. Divide by 60 to get miles per minute before multiplying."
      });
  }),
  eta:cases([[14,48,25],[23,45,40],[8,55,18],[15,35,45],[17,42,30],[22,46,27],[23,52,18]],(h,m,mins)=>{
    const start=h*60+m,finish=start+mins,left=60-m;
    return calculate(`It’s ${time(start)}Z. You expect another ${mins} minutes en route. What’s your arrival time?`,
      clockEntry(finish),
      "Count up to the next hour, then add the minutes you have left.",
      `${mins} − ${left} = ${mins-left} min past ${time(start+left)}Z`,
      `That’s ${time(finish)}Z${finish>=1440?" on the next UTC date. Check the date on the forecast.":". If your groundspeed changes, update the estimate."}`,
      ["clock","Now",time(start)+"Z","Add",mins+" min",m,mins],false,{
        [h*100+mins-left]:"Those are the minutes left after you cross the hour. Move the hour hand forward too.",
        [Number(time(start+left))]:"You made it to the next hour. Subtract the minutes spent getting there and add the rest."
      });
  }),
  latitude:cases([[15,33],[42,54],[52,68],[8,38],[47,72],[53,65],[24,45]],(a,b)=>{
    const lat=m=>(34+Math.floor(m/60))+"°"+String(m%60).padStart(2,"0")+"′N";
    return calculate(`Two fixes on one meridian are at ${lat(a)} and ${lat(b)}. About how far apart are they?`,
      measure(b-a,"Distance","NM",{decimal:true,tolerance:.5}),
      "One minute of latitude spans about one nautical mile. A whole degree has 60 minutes.",
      (b>=60?`${60-a}′ + ${b-60}′`:`${b}′ − ${a}′`)+` = ${b-a}′ ≈ ${b-a} NM`,
      "Use the latitude marks on the side of a chart. Longitude lines draw closer together as you move toward the poles.",
      ["latitude","From",lat(a),"To",lat(b),a,b],true,{
        ...(b>=60?{[100+b-60-a]:"A degree contains 60 minutes. Count from the first fix to the next whole degree, then add the remaining minutes."}:
          {[b]:"That measures from the whole degree. Both points are north of it, so subtract the starting minutes."}),
        [Math.round((b-a)/60*100)/100]:"That’s about the separation in degrees. One degree of latitude covers about 60 nautical miles."
      });
  }),
  track:cases([
    [30,2],[60,3],[20,1],[40,2],
    [30,1],[15,1],[60,5],[60,1],
    [20,2],[30,4],[60,7],[20,3]
  ],(miles,error)=>{
    const angle=60*error/miles;
    return calculate(`You’ve flown ${miles} NM in a straight line since a fix on course. You’re ${error} NM right of course. About how far off was your track?`,
      measure(angle,"Track error","°",{decimal:true,tolerance:.5}),
      "One degree puts you about a mile off after 60 NM. Halve the distance and the same miss means twice the angle.",
      `${error} × 60 ÷ ${miles} ≈ ${angle}° right`,
      "That estimates a small track error. Removing it alone would put you parallel to the course. Rejoining takes an intercept.",
      ["track","Flown",miles+" NM","Right of line",error+" NM",angle],true,{
        [angle*2]:"That’s twice the angle you flew off course. A turn back to the line would need an intercept too. Here we just want the original track error.",
        ...(miles===60?{}:{[error]:"One mile off equals about one degree after 60 miles. Compare that with the distance you actually flew."})
      });
  }),
  clock:cases([[14,30,4],[20,15,5],[16,45,7],[9,0,6],[23,15,8],[20,50,4],[10,20,5],[6,35,7]],(h,m,off)=>{
    const local=60*h+m, utc=local+60*off;
    return calculate(`The local offset today is UTC−${off}. It’s ${time(local)} local. What’s the Zulu time?`,
      clockEntry(utc),
      "If local time is behind UTC, add those hours to get Zulu.",
      `${time(local)} + ${off} h = ${time(utc)}Z`,
      (utc>=1440?"That’s the next UTC day. ":"The UTC date is the same here. ")+"Confirm the offset for that date, including daylight saving time.",
      ["zulu","Local",time(local),"Offset","UTC−"+off,local,off],false,{
        [Number(time(local-60*off+1440))]:"UTC is ahead of this local clock. Read the negative offset as how far behind Zulu the local time sits.",
        [Number(time(local))]:"That’s the local clock. Move it forward by the offset to get Zulu time."
      });
  }),
  decimal:cases([[42],[18],[72],[54],[24],[84],[48],[36]],min=>calculate(
    `The leg took ${min} minutes. How many hours is that in decimal form?`,
    measure(min/60,"Time","h",{decimal:true}),
    "Every six minutes is a tenth of an hour.",
    `${min} ÷ 6 = ${min/6} tenths = ${num(min/60)} h`,
    "The clock has 60 minutes to the hour. Writing the minutes after a decimal point treats the hour as if it had 100.",
    ["clock","Leg",min+" min","One tenth","6 min",0,min],false,{
      [min/100]:"Writing the minutes straight after a decimal splits an hour into 100 minutes. Count six-minute chunks instead.",
      [min/6]:"That’s the number of tenths. Divide it by ten to write the answer in hours."
    })),

  // PHAK 10, 16 and 14 CFR 91.151(a). Reserve is kept separate from trip fuel.
  quarters:cases([[8,15],[10,30],[8,45],[12,15],[12,45],[9,30],[10,45],[16,15]],(g,m)=>calculate(
    `At a steady ${g} US gallons per hour, how much fuel will ${m} minutes of cruise use?`,
    measure(g*m/60,"Fuel","gal",{decimal:true}),
    "Fifteen minutes uses one quarter of the hourly burn. Stack quarters for longer legs.",
    `${g} ÷ 4 × ${m/15} = ${num(g*m/60)} gal`,
    "That covers this cruise segment alone. Budget the other phases of flight and reserve separately.",
    ["quarters","Per hour",g+" gal","Cruise",m+" min",m/15],false,{
      [g]:"That buys an hour of cruise. Split the hourly burn into four equal 15-minute portions.",
      [g*m/100]:"A 15-minute block is 25% of the hour. Count the quarter-hours before multiplying by the hourly burn."
    })),
  reserve:cases([[8,45],[10,30],[12,45],[8,30],[10,45],[12,30],[9,30],[16,45]],(g,m)=>calculate(
    `You’re planning a U.S. VFR ${m===45?"night":"day"} flight in an airplane burning ${g} gal/h at normal cruise. How much fuel does the minimum reserve add beyond your first intended landing point?`,
    measure(g*m/60,"Reserve","gal",{decimal:true}),
    "For day VFR, 30 minutes takes half the hourly burn at normal cruise. At night, 45 minutes takes three quarters.",
    `${m} min at ${g} gal/h = ${num(g*m/60)} gal`,
    "For VFR airplanes, 14 CFR 91.151 requires planning for wind and forecast weather. These are minimums. Leave extra fuel for uncertainty.",
    ["quarters","Normal cruise",g+" gal/h","VFR",m===45?"Night":"Day",m/15],false,{
      [g*(m===45?.5:.75)]:m===45?"That’s 30 minutes of fuel. The airplane’s VFR night minimum adds another 15 minutes at normal cruise.":"That gives you 45 minutes, the VFR night minimum for an airplane. In daylight the rule calls for at least 30. You can always plan more.",
      [m]:"That number describes the time in minutes. Turn the reserve into a fraction of an hour and multiply by gallons per hour."
    })),
  margin:cases([[75,45],[95,45],[100,60],[80,50],[105,45],[115,60]],(end,keep)=>calculate(
    `You have ${end} minutes of usable fuel at this power setting. Your plan protects ${keep} minutes. How much time is left for travel and delays?`,
    measure(end-keep,"Time","min"),
    "Set the reserve aside first. Only the time above it is available to spend.",
    `${end} − ${keep} = ${end-keep} min`,
    "Delay uses the same fuel as the flight. Verify remaining fuel and burn rate, then decide early while you have choices.",
    ["reserve","Endurance",end+" min","Protect",keep+" min",keep/end],false,{
      [end]:"That uses all the fuel at this power setting. Set aside the protected minutes before you budget for the flight.",
      [keep]:"Those are the minutes to keep in the tanks. Subtract them from the endurance to see what you can spend."
    })),
  // Fixed burn keeps the units in minutes. Students must also decide
  // which side of the limit they are on. No negative sign on a phone.
  delayBudget:cases([[84,31,45],[86,30,60],[72,33,45],[94,29,60],[110,38,60],
                      [93,50,45],[82,22,50],[74,29,50],[88,36,45],[91,34,60]],(end,leg,keep)=>{
    const budget=end-keep,landing=end-leg,delta=budget-leg,ok=delta>0;
    return enter(`You have ${end} minutes of usable fuel. The field is ${leg} minutes away. You want ${keep} minutes left at landing. At this steady burn, how many minutes can you spare for delay, or how far short are you?`,
      `${Math.abs(delta)} min ${ok?"to spare":"short"}`,
      [{label:"Difference (min)",value:Math.abs(delta)},direction("Result",ok?"Spare":"Short",["Spare","Short"])],
      "Set your fuel cushion aside. Compare the time left with the time to the runway.",
      `${end} − ${keep} = ${budget} min\n${budget} − ${leg} = ${ok?"":"−"}${Math.abs(delta)} min`,
      ok?`You’d arrive with ${landing} minutes of fuel. Slower groundspeed or a go-around could eat into those ${delta} extra minutes. Decide early.`:
        `Even a direct run would leave just ${landing} minutes at landing. Look for a closer suitable field while you have options.`,
      ["delay-budget","Usable",end+" min","To field",leg+" min",end,leg,keep],false,{
        [landing]:`You found the fuel left at landing. Compare it with your ${keep}-minute target.`,
        [budget]:"That covers both flying and delays. Allow for the flight to the field too."
      });
  }),
  // 14 CFR 91.151(a). A higher personal figure changes the decision,
  // even if the plan would meet the day or night VFR requirement.
  reserveGoal:cases([[30,40,60],[45,63,55],[45,50,65],[30,59,45],[30,27,45],
                     [45,39,60],[30,68,60],[45,51,55],[45,72,60],[30,60,50]],(min,left,goal)=>{
    const day=min===30,delta=left-goal,legal=left-min,ok=delta>0;
    return enter(`You plan a U.S. ${day?"day":"night"} VFR airplane flight. After allowing for wind and weather, you’d land with ${left} minutes at normal cruise. How far above or below your personal ${goal}-minute reserve is that?`,
      `${Math.abs(delta)} min ${ok?"above":"below"} target`,
      [{label:"Difference (min)",value:Math.abs(delta)},direction("Result",ok?"Above":"Below",["Above","Below"])],
      "Compare the fuel left at your first planned landing with your personal target. Check the legal minimum separately.",
      `Goal ${left} − ${goal} = ${ok?"":"−"}${Math.abs(delta)} min\nRule ${left} − ${min} = ${legal>0?"":"−"}${Math.abs(legal)} min`,
      `The ${day?"day":"night"} VFR minimum is ${min} minutes at normal cruise under 14 CFR 91.151. `+
        (legal<0?"This plan misses both limits. Revise it before departure.":ok?"The plan clears both figures. Recheck as the flight progresses.":"You’d meet that minimum and still miss your own target. Revise the plan before departure."),
      ["reserve-goal","At landing",left+" min","Target",goal+" min",left,goal,min],false,{
        [Math.abs(legal)]:`That’s the gap from the ${min}-minute VFR minimum. Check against your own ${goal}-minute goal.`
      });
  }),
  usable:cases([[14,1],[25,1.5],[20,2],[24,1],[18,1.5],[15,2]],(g,u)=>calculate(
    `Two identical tanks each hold ${g} US gal right now. The handbook lists ${u} gal unusable per tank. How much can you plan to use in total?`,
    measure(2*(g-u),"Usable fuel","gal",{decimal:true}),
    "Take unusable fuel out of each tank’s total, then add the usable amounts.",
    `2 × (${g} − ${u}) = ${num(2*(g-u))} gal`,
    "Check how your gauge or dipstick is marked. If it already shows usable gallons, don’t subtract unusable fuel again.",
    ["tanks","Each tank",g+" gal","Unusable",u+" gal",u/g],false,{
      [g-u]:"That’s usable fuel in one tank. Add the same amount for the other tank.",
      [2*g-u]:`Each tank contains ${u} gal of unusable fuel. That’s ${u*2} gallons across both tanks.`,
      [2*g]:"That’s everything in the tanks. Set aside the unusable portion in each tank."
    })),
  avgas:cases([[24],[18],[35],[16],[40],[12],[25],[32]],g=>calculate(
    `Your loading chart uses 6 lb per US gallon of avgas. How much weight does ${g} gallons add?`,
    measure(6*g,"Weight","lb"),
    "To multiply by six, take five lots and add one more. Five is half of ten.",
    `${g*10} ÷ 2 + ${g} = ${g*6} lb`,
    "Use the weight your airplane’s loading information specifies. This example uses avgas in US gallons.",
    ["fuel","Add",g+" gal","Chart","6 lb/gal",g],false,{
      [g]:"The fuel quantity is in gallons. Count six pounds for every gallon on this chart.",
      [g*8]:"Eight pounds per gallon would make this load a third heavier. The loading chart in this problem uses six."
    })),
  moment:cases([[120,80],[40,95],[80,70],[60,85],[180,40],[120,45],[150,60]],(weight,arm)=>{
    const value=weight*arm;
    return calculate(`The load is ${weight} lb at an arm of ${arm} inches. What goes in the moment ÷ 1,000 column?`,
      measure(value/1000,"Moment ÷ 1,000","",{decimal:true}),
      "Multiply weight by arm for the moment. On a thousands scale, shift the decimal three places left.",
      `${weight} × ${arm} = ${num(value)}   →   ${num(value/1000)}`,
      "Read the scale heading before adding anything. Keep every entry on the same scale, including the empty airplane.",
      ["arm","Load",weight+" lb","Arm",arm+" in",arm],false,{
        [value]:`${num(value)} lb-in is the moment. The column asks for thousands of lb-in. Move the decimal three places left.`
      });
  }),
  shift:cases([
    [100,2000,40,"aft"],[120,2400,30,"forward"],[60,2400,40,"aft"],[110,2200,50,"forward"],
    [50,2000,60,"forward"],[80,2000,50,"aft"],[50,2000,20,"forward"],[80,2400,36,"aft"],
    [100,2200,66,"forward"],[75,2400,24,"aft"],[100,2000,35,"aft"],[40,2000,40,"forward"]
  ],(w,total,move,dir)=>{
    const d=w*move/total;
    return enter(`A ${num(total)} lb airplane includes ${w} lb of baggage. You move it ${move} inches ${dir}. How far does the CG move?`,
      num(d)+" in "+dir,[{label:"Shift (in)",value:d,decimal:true},direction("Direction",dir,["forward","aft"])],
      "Find the bag’s share of total weight. The CG moves that same fraction of the distance in the same direction.",
      `${w} lb is 1/${total/w} of the total. ${move} ÷ ${total/w} = ${num(d)} in.`,
      "This works for moving weight already aboard. Check station limits, security and the full envelope before flying.",
      ["shift","Bag",w+" lb","Move",move+" in",dir==="aft"?1:-1],false,{
        [move]:`The bag moves ${move} inches, but it’s only 1/${total/w} of the airplane’s weight. The CG moves 1/${total/w} as far.`
      });
  }),

  // AIM 4-3, PHAK 5, 8, 11. Planning checks are approximations, not
  // guidance or performance limits. Use height to lose, not cruise altitude.
  pattern:cases([[850,1000],[1240,800],[3960,1000],[450,800],[1775,1000],[320,900]],(field,pattern)=>calculate(
    `Field elevation is ${feet(field)} MSL. The published pattern is ${feet(pattern)} above the field. What’s pattern altitude in MSL?`,
    measure(field+pattern,"Altitude MSL","ft"),
    "Start at field elevation. Add the height above the field.",
    `${num(field)} + ${num(pattern)} = ${feet(field+pattern)} MSL`,
    "Check whether the published figure already gives MSL. Adding field elevation twice puts you too high.",
    ["field","Field MSL",feet(field),"Above field",feet(pattern),field,pattern],false,{
      [pattern]:`${feet(pattern)} is the height above the airport. The pavement itself is already ${feet(field)} above sea level.`
    })),
  descent:cases([[5500,2500],[6500,2500],[4500,2500],[8000,3000],[5600,2100],[5500,3000]],(now,target)=>{
    const drop=(now-target)/1000;
    // A 3° line takes 3.14 NM per thousand feet. Allow whole-mile
    // rounding of both the 3:1 shortcut and the geometric distance.
    const upper=Math.max(drop*3+.5,drop*3.15,Math.round(drop*3.14));
    return calculate(`You want to descend from ${feet(now)} to ${feet(target)} MSL. Roughly how many nautical miles will a 3° descent take?`,
      measure(drop*3,"Distance","NM",{decimal:true,range:[drop*3-.5,upper]}),
      "Subtract the target altitude first. Allow roughly three nautical miles for each thousand feet to lose.",
      `${num(drop*1000)} ft to lose   →   ${num(drop)} × 3 ≈ ${num(drop*3)} NM`,
      "This is a rough planning check. Allow extra room for slowing and leveling off. Check terrain, obstacles and airspace separately.",
      ["down","From",feet(now),"Target",feet(target),drop],true,{
        [now*3/1000]:"That would take the descent all the way to sea level. Keep the target altitude when you find the height to lose.",
        [drop]:"You found the drop in thousands of feet. Allow roughly three nautical miles for each thousand."
      });
  }),
  slope:cases([[90],[70],[100],[80],[120],[110],[60]],speed=>calculate(
    `You’re established on a 3° path at ${speed} kt groundspeed. Roughly how many feet per minute down would you expect?`,
    measure(5*speed,"Descent rate","fpm",{range:[5*speed-10,Math.ceil(5.31*speed/10)*10]}),
    "Multiply groundspeed by five. An easy way is to add a zero, then halve it.",
    `${speed} × 10 ÷ 2 = ${5*speed} fpm`,
    `A 3° path is closer to ${Math.round(5.307*speed)} fpm here. Use the actual path guidance and adjust as groundspeed changes.`,
    ["down","Groundspeed",kt(speed),"Path","3°",3],true,{
      [speed*3]:"Three miles per thousand helps with distance. For feet per minute down a 3° path, multiply your groundspeed by about five.",
      [speed*10]:"At 60 kt you’d descend about 320 ft each minute on a 3° path. Scaling from that gives a little over five times your groundspeed."
    })),
  climb:cases([
    [90,600],[120,700],[60,500],[90,450],
    [120,600],[90,750],[120,500],[90,900],
    [60,450],[120,400],[90,525],[60,650]
  ],(gs,rate)=>{
    const per=gs/60;
    return calculate(`You’re climbing at ${rate} ft/min with a groundspeed of ${gs} kt. How much height do you gain per nautical mile?`,
      measure(rate/per,"Climb gradient","ft/NM",{decimal:true}),
      "Find miles per minute first. Divide the climb rate by that number.",
      `${gs} ÷ 60 = ${per} NM/min. ${rate} ÷ ${per} = ${rate/per} ft/NM.`,
      "A tailwind can spread the same climb over more ground. Check the entire departure path against actual performance and obstacles.",
      ["up","Groundspeed",kt(gs),"Climb",rate+" fpm",per],false,{
        ...(per===1?{[rate*60]:"That’s the gain in an hour. At 60 kt one nautical mile takes exactly a minute."}:
          {[rate]:"That’s the gain in one minute. At this groundspeed you cover more than a mile in that minute.",
           [per*rate]:"Covering more miles each minute spreads the same climb over more ground. The gain per mile will be smaller than the gain per minute."})
      });
  }),
  timeDown:cases([
    [1500,500],[2000,500],[1800,600],[1200,400],
    [1500,300],[3600,600],[1000,500],[2500,400],
    [3000,400],[3000,300],[2800,400],[900,600]
  ],(drop,rate)=>calculate(
    `At ${rate} ft/min down, how long will it take to lose ${feet(drop)}?`,
    measure(drop/rate,"Time","min",{decimal:true}),
    "Divide the altitude to lose by the rate per minute.",
    `${num(drop)} ft ÷ ${rate} ft/min = ${drop/rate} min`+
      (drop%rate?`\n${Math.trunc(drop/rate)} min + ${(drop%rate)/rate} × 60 sec = ${Math.trunc(drop/rate)} min ${(drop%rate)/rate*60} sec`:""),
    "This assumes a steady rate. Leave room for the level-off and check the altimeter while the vertical speed indication catches up.",
    ["down","To lose",feet(drop),"Rate",rate+" fpm",drop/1000],false,{
      [drop/rate*60]:"That’s the time in seconds. Keep the rate in feet per minute and your answer comes out in minutes.",
      ...(drop%rate?{[Math.trunc(drop/rate)]:"That covers the whole minutes. Divide the remaining feet by the rate to find the fraction of a minute."}:{})
    })),
  between:cases([[1200,1400,25],[1500,1700,22.5],[1600,2000,25],[1450,1650,27.5],[1600,1800,25],[1200,1600,22.5]],(lo,hi,t)=>{
    const part=(t-20)/10;
    return calculate(`A practice table gives ${feet(lo)} at 20°C and ${feet(hi)} at 30°C. It permits linear interpolation. What would you read at ${t}°C?`,
      measure(lo+(hi-lo)*part,"Distance","ft"),
      "Start at the lower row and add the same fraction of the distance change as the temperature change.",
      `${num(lo)} + ${num(hi-lo)} × ${{.25:"¼",.5:"½",.75:"¾"}[part]} = ${feet(lo+(hi-lo)*part)}`,
      "Hold the other chart inputs constant. Follow the manual’s instructions and stay inside the published range.",
      ["interpolate","At 20°C",feet(lo),"At 30°C",feet(hi),part],false,{
        [lo]:"That entry is for 20°C. Move part of the way to the 30°C value.",
        [hi]:"That entry is for 30°C. The requested temperature falls between the two rows.",
        [(hi-lo)*part]:"That is how much to add to the lower distance. Start at the 20°C entry."
      });
  }),
  percent:cases([[1600,20],[1400,10],[1800,25],[2400,15],[2200,20],[1200,25]],(ft,p)=>{
    const add=ft*p/100;
    return calculate(`After all chart corrections, a practice problem adds ${p}% to ${feet(ft)}. What total distance does that give?`,
      measure(ft+add,"Total","ft"),
      ({10:"For 10%, move the decimal one place left.",15:"For 15%, find 10% and add half of that.",20:"For 20%, double the 10% amount.",25:"For 25%, take a quarter."})[p],
      `${num(ft)} + ${num(add)} = ${feet(ft+add)}`,
      "That percentage belongs to this problem. Actual margins depend on conditions, performance data and the pilot’s plan.",
      ["buffer","Distance",feet(ft),"Add",p+"%",p],false,{
        [add]:`${feet(add)} is the extra margin. Add it to the distance the airplane already needs.`
      });
  }),
  bank:cases([[48,60],[50,45],[45,60],[55,45],[52,60],[40,45]],(vs,bank)=>{
    const factor=bank===60?1.4:1.2;
    const answer=Math.round(vs/Math.sqrt(Math.cos(bank*Math.PI/180)));
    return calculate(`The 1 G stall speed is ${vs} KCAS. In a steady coordinated ${bank}° bank at constant altitude, about where is the stall now? Same weight and configuration.`,
      measure(answer,"Stall speed","KCAS",{decimal:true,tolerance:1.5}),
      "In a level coordinated turn, think about 20% higher at 45° and 40% higher at 60°.",
      `${vs} × ${factor} ≈ ${num(vs*factor)} KCAS`,
      `Holding altitude adds load. Taking the square root of the load factor gives a speed multiplier. That puts the stall near ${answer} KCAS here.`,
      ["bank","1 G stall",vs+" KCAS","Bank",bank+"°",bank],true,{
        [vs]:"That’s the 1 G speed. To hold altitude, the wing must lift harder, so it reaches its critical angle of attack at a higher speed.",
        [Math.round(vs/Math.cos(bank*Math.PI/180))]:bank===60?
          "At 60° in a level turn, load doubles. Stall speed rises by the square root of two, about 1.4 times.":
          "Load increases about 41% here. Stall speed increases by about 19% because it follows the square root of the load factor."
      });
  }),

  // PHAK 8, 11–13. Use the current altimeter setting and real observations
  // in flight. Standard-atmosphere and rising-parcel estimates are distinct.
  isa:cases([[3000],[6000],[8000],[5000],[4000],[10000],[2000],[7000]],h=>calculate(
    `What’s the approximate standard temperature at ${feet(h)} pressure altitude?`,
    measure(15-2*h/1000,"Temperature","°C",{decimal:true,signed:true,tolerance:.5}),
    "Start at 15°C at sea level. Take off about 2°C per thousand feet in the lower atmosphere.",
    `15 − (2 × ${h/1000}) = ${15-2*h/1000}°C`,
    "That’s a standard atmosphere reference for comparison. Use the actual outside temperature for performance.",
    ["temp","Sea level","15°C","Altitude",feet(h),15,15-2*h/1000],true,{
      [15+2*h/1000]:"Standard temperature drops as you climb through these altitudes. Start at 15°C and subtract the change.",
      [2*h/1000]:"That’s the size of the temperature drop. Take it away from the 15°C sea-level value."
    })),
  pressure:cases([[3000,2972],[1500,3012],[800,2982],[5000,2952],[2500,3022],[3500,2997]],(field,hg)=>{
    const delta=(2992-hg)*10;
    return calculate(`The field is at ${feet(field)} MSL. The altimeter setting is ${(hg/100).toFixed(2)} inHg. About what’s pressure altitude?`,
      measure(field+delta,"Pressure altitude","ft",{tolerance:Math.ceil(Math.abs(delta)*.1)}),
      "Below 29.92, add about 10 feet per hundredth to field elevation. Above 29.92, subtract it.",
      `${num(field)} ${delta>0?"+":"−"} ${Math.abs(delta)} ≈ ${feet(field+delta)}`,
      "Lower pressure makes the field act higher. Use the proper chart or calculator for performance planning.",
      ["pressure","Field MSL",feet(field),"Setting",(hg/100).toFixed(2),delta],true,{
        [field-delta]:`Imagine turning the setting ${delta>0?"up":"down"} to 29.92. The indicated altitude goes ${delta>0?"up":"down"} too.`
      });
  }),
  density:cases([[3000,10],[4000,15],[2000,5],[5000,10],[2500,20],[3500,15]],(h,c)=>calculate(
    `Pressure altitude is ${feet(h)} and the air is ${c}°C warmer than standard at that level. Estimate density altitude in dry air.`,
    // At ISA+20 the dry-air calculation in the lesson gives 4,770 ft,
    // a little below the 4,900 ft shortcut. Allow either method.
    measure(h+120*c,"Density altitude","ft",{range:[h+120*c-(c===20?150:100),h+120*c+100]}),
    "Start at pressure altitude. For each degree Celsius above standard, add about 120 ft.",
    `${num(h)} + ${num(120*c)} ≈ ${feet(h+120*c)}`,
    "This dry-air estimate is for a quick check. Humidity also reduces density. Use the inputs and limits specified by the aircraft manual.",
    ["pressure","Pressure alt",feet(h),"Above ISA","+"+c+"°C",c],true,{
      [120*c]:"You found how much the warm air adds. Begin with the pressure altitude, then add that correction.",
      [h]:"That’s the pressure altitude. Warmer-than-standard air is less dense, so expect the density altitude to be higher."
    })),
  setting:cases([[2992,3012],[3010,2980],[2982,2992],[3002,2987],[3032,2992],[2980,3005]],(a,b)=>{
    const delta=(b-a)*10;
    const inches=n=>(n/100).toFixed(2);
    return enter(`Parked at the same spot, you change the altimeter setting from ${inches(a)} to ${inches(b)} inHg. Use 10 ft per 0.01 inHg. How does the indication change?`,
      feet(Math.abs(delta))+(delta>0?" up":" down"),[{label:"Change (ft)",value:Math.abs(delta)},direction("Direction",delta>0?"up":"down",["up","down"])],
      "Turn the setting up and the indication goes up. Each 0.01 inHg changes the indication by about 10 ft.",
      `${inches(Math.abs(b-a))} × 1,000 ≈ ${feet(Math.abs(delta))}`,
      "The airplane hasn’t moved. You changed the pressure reference. Set and verify the correct local value.",
      ["setting","Before",inches(a),"After",inches(b),delta],true,{
        [Math.abs(b-a)]:"That’s the count of hundredths on the setting scale. Each one moves the indication about ten feet.",
        [0]:"The airplane stayed still, but the setting changes the reference pressure. Watch the indicated altitude move with the setting."
      });
  }),
  base:cases([[24,16],[22,17],[30,20],[18,15],[27,21],[19,15],[16,9]],(t,dew)=>{
    const d=t-dew;
    return calculate(`Surface temperature is ${t}°C and dew point is ${dew}°C. If fair-weather cumulus develops in rising air, about how high might its base be above the ground?`,
      measure(d*400,"Cloud base AGL","ft",{tolerance:100}),
      "Multiply the surface temperature spread in Celsius by about 400 ft.",
      `(${t} − ${dew}) × 400 ≈ ${feet(d*400)} AGL`,
      "In rising unsaturated air the gap closes by about 2.5°C per thousand feet. This cannot tell you the reported ceiling or whether a route is clear.",
      ["base","Air",t+"°C","Dew point",dew+"°C",d],true,{
        [d]:"That’s the spread in degrees Celsius. For an estimate of the height in feet, allow about 400 feet for each degree of spread.",
        [t*400]:"It’s the gap between temperature and dew point that matters. Rising air needs to cool until it reaches saturation."
      });
  }),
  layer:cases([[8,20,750],[12,30,900],[6,18,1250],[15,35,550],[4,12,1800],[10,25,800]],(first,ceiling,field)=>{
    const code=n=>String(n).padStart(3,"0"), layers="SCT"+code(first)+" BKN"+code(ceiling);
    return calculate(`The METAR shows ${layers}. The field is ${feet(field)} MSL. What’s the elevation of the reported ceiling in MSL?`,
      measure(ceiling*100+field,"Ceiling MSL","ft"),
      "Find the lowest broken or overcast layer in this report. Multiply its code by 100 for AGL, then add field elevation.",
      `${num(ceiling*100)} + ${num(field)} = ${feet(ceiling*100+field)} MSL`,
      "Scattered clouds are still there, even though they don’t set the ceiling. Conditions can change beyond the station.",
      ["layer","Clouds","SCT"+code(first),"Above","BKN"+code(ceiling),first/ceiling],false,{
        [first*100]:"SCT is scattered. Find the broken layer, then add field elevation for MSL.",
        [first*100+field]:"That’s the scattered layer in MSL. The higher, broken layer sets this ceiling.",
        [ceiling*100]:`${feet(ceiling*100)} is the ceiling above the airport. Add field elevation to reference sea level.`
      });
  }),
  temp:cases([[20],[10],[-5],[30],[15],[-10],[25],[5]],c=>calculate(
    `The weather report gives ${c}°C. What’s that in Fahrenheit?`,
    measure(c*9/5+32,"Temperature","°F",{signed:true}),
    "For each 5°C step from freezing, move 9°F from 32°F in the same direction.",
    `32 ${c>0?"+":"−"} (${Math.abs(c/5)} × 9) = ${32+c*9/5}°F`,
    "The scales share a useful landmark. Water freezes at 0°C or 32°F under standard conditions.",
    ["conversion","Celsius",c+"°C","Reference","32°F",c,0],false,{
      [c*9/5]:"That’s the change in Fahrenheit degrees from freezing. Start at 32°F and apply that change.",
      [c+32]:"You shifted the zero point. Now account for the scale too. A change of 5°C spans 9°F."
    })),

  // AFH 8 and AIM 4-3. The sketch uses a windless, rectangular pattern.
  leg:cases([[27,"left","crosswind"],[9,"left","base"],[36,"right","crosswind"],[18,"right","base"],
             [31,"left","base"],[4,"left","crosswind"],[22,"right","crosswind"],[7,"right","base"],
             [27,"left","base"],[9,"left","crosswind"],[2,"right","crosswind"],[34,"right","base"]],(n,side,leg)=>{
    const change=(side==="right"?1:-1)*(leg==="crosswind"?90:-90);
    const track=n*10+change;
    return enter(`Runway ${n}, ${side} traffic. In a rectangular pattern, what’s the approximate magnetic course on ${leg}?`,
      deg(track),course(track),
      "Start with the runway direction. Turn a quarter circle toward the pattern for crosswind. Base runs the opposite way.",
      `${deg(n*10)} ${change>0?"+":"−"} 90° = ${deg(track)}`,
      "Count nine runway numbers for a quarter turn and eighteen for a half turn. Check the published pattern and correct for drift.",
      ["leg","Runway",String(n),side==="left"?"Left traffic":"Right traffic",leg,n*10,side==="left"?-1:1],false,{
        [(track+180)%360||360]:leg==="base"?"That’s the crosswind leg. On base you fly parallel to it in the opposite direction.":
          "That’s the base leg. Crosswind is the first turn after takeoff, 180° opposite base."
      });
  }),
  // AIM 4-1, radar traffic calls are relative to the observed track.
  traffic:cases([[360,2],[90,11],[180,10],[270,1],[230,3],[40,9],[170,4],[340,8],[100,12],[300,5]],(track,hour)=>{
    const turn=(hour>6?hour-12:hour)*30;
    return enter(`Your ground track is ${deg(track)} magnetic. ATC calls traffic at ${hour} o’clock. About what magnetic bearing is that?`,
      deg(track+turn),course(track+turn,"Bearing (°)","a bearing"),
      "Put twelve o’clock on your track. Each hour is 30°. Count clockwise to add or counterclockwise to subtract.",
      `${deg(track)} ${turn<0?"−":"+"} ${Math.abs(turn)}° = ${deg(track+turn)}`,
      "ATC sees your track. If you’re crabbing into a wind, your nose points somewhere else. Look across a sector and keep scanning.",
      ["traffic","Track",deg(track),"Traffic",hour+" o’clock",track,hour],false,{
        ...(turn?{
          [(track-turn+360)%360||360]:"That puts the traffic on the other side of your track. Face along the track and count the clock positions toward the traffic.",
          [track]:"That would put the traffic at twelve o’clock. Each hour from there moves the line of sight 30°."
        }:{[360]:"Twelve o’clock points along your ground track. Put the top of the clock on that track before you look for traffic."})
      });
  }),
  // 14 CFR 91.159.
  level:cases([[179,5400],[180,5200],[20,6000],[234,5900],[315,7000],[0,4400],[125,7400],[359,4100]],(course,above)=>{
    const odd=course<180,magnetic=String(course).padStart(3,"0")+"°";
    const start=Math.floor((above-500)/1000)+1;
    const target=(start+(start%2===Number(odd)?0:1))*1000+500;
    return calculate(`You’ll cruise VFR over flat terrain at sea level on a magnetic course of ${magnetic}. What’s the first standard cruising altitude above ${feet(above)} MSL?`,
      measure(target,"Altitude MSL","ft"),
      "For magnetic courses 000° through 179°, use odd thousands plus 500. From 180° through 359°, use even thousands plus 500.",
      `${odd?"Odd":"Even"} thousands   ·   ${num(target-500)} + 500 = ${feet(target)} MSL`,
      "The rule here applies to level VFR cruise more than 3,000 ft above the surface, below 18,000 ft MSL. Check terrain, weather, airspace and ATC instructions separately.",
      ["level","Course",magnetic,"Above",feet(above),course,target],false,{
        [target-500]:"That’s a whole thousand. Add the 500 feet in the VFR cruising rule.",
        [target+1000]:`Check which side of 180° your magnetic course falls on. Use ${odd?"odd":"even"} thousands before adding the 500 feet.`,
        [target+2000]:"That fits the direction, but there’s another standard altitude 2,000 feet lower that still clears the requested height."
      });
  }),
  gust:cases([[10,18],[12,22],[8,14],[9,16],[14,20],[7,12],[11,24],[6,10]],(steady,peak)=>calculate(
    `Wind is 30° off the runway at ${steady} kt gusting to ${peak}. If the direction holds, how much crosswind comes with the peak gust?`,
    measure(peak/2,"Peak crosswind","kt",{decimal:true}),
    "For the peak, use the whole gust speed. At 30° the crosswind is half the wind.",
    `${peak} ÷ 2 = ${peak/2} kt   ·   steady ${steady/2} kt`,
    "The gust report already gives the peak. Don’t add it to the steady speed. A direction change can also increase the crosswind.",
    ["gust","Steady",kt(steady),"Peak at 30°",kt(peak),steady,peak],false,{
      [steady/2]:"That’s the steady crosswind. Use the same half-wind shortcut on the peak instead.",
      [(peak+steady)/2]:`The wind peaks at ${kt(peak)}. Don’t add the steady speed to it. Take half the peak.`,
      [peak]:"That’s the full gust. At 30° only half of it blows across the runway."
    })),
  // PHAK 8. Deliberately keep the 2% check low and near standard conditions.
  tas:cases([[100,3000],[100,5000],[90,4000],[120,5000],[100,6000],[110,2000],[80,5000]],(cas,h)=>{
    const percent=2*h/1000,extra=cas*percent/100;
    return calculate(`On a standard day at ${feet(h)} pressure altitude, calibrated airspeed is ${cas} kt. About what’s your true airspeed?`,
      measure(Math.round(cas+extra),"True airspeed","kt",{decimal:true,tolerance:Math.ceil(.005*h/1000*cas)}),
      "Near standard conditions, add about 2% of calibrated airspeed for each thousand feet above sea level.",
      `${percent}% of ${cas} is ${num(extra)}   ·   about ${kt(Math.round(cas+extra))} true`,
      "This rough check can run high. Use pressure altitude and actual air temperature with a flight computer for planning. Wind enters when you find groundspeed.",
      ["tas","Calibrated",kt(cas),"Pressure alt",feet(h),h,percent],true,{
        [cas]:"That’s the calibrated speed. At altitude the air is less dense, so true airspeed is higher for the same reading.",
        [extra]:"That’s the estimated gain in knots. Add it to the calibrated airspeed."
      });
  }),
  // PHAK 16. One knot is 1 NM/h or roughly 1.15 mph.
  mph:cases([[80],[100],[120],[60],[90],[110],[140],[70]],v=>calculate(
    `You’re covering ground at ${v} kt. Roughly how fast is that in statute miles per hour?`,
    measure(v*115/100,"Speed","mph",{decimal:true,tolerance:.6}),
    "Add 15%. Find a tenth of the number and then half of that tenth.",
    `${v} + ${v/10} + ${v/20} = ${num(v*1.15)} mph`,
    "A nautical mile is longer than a statute mile, so the same speed reads higher in mph.",
    ["mph","Groundspeed",kt(v),"Compare","mph",v],true,{
      [v]:"A nautical mile is longer than a statute mile. Expect a larger number in miles per hour for the same speed.",
      [v*.15]:"That’s the extra 15 percent. Add it to the speed in knots for a quick estimate in miles per hour."
    })),
  fixTime:cases([[12,90],[18,120],[24,90],[15,60],[27,90],[20,120],[25,150],[9,90]],(d,v)=>calculate(
    `There are ${d} NM to the next checkpoint. At ${kt(v)} groundspeed, how many minutes away is it?`,
    measure(d*60/v,"Time","min"),
    "At 60 kt, one mile takes a minute. At 90 kt, three miles take two minutes. Otherwise divide knots by 60 for miles per minute.",
    `${v} ÷ 60 = ${num(v/60)} NM/min   ·   ${d} ÷ ${num(v/60)} = ${d*60/v} min`,
    "Use a groundspeed from this leg. A new wind or course can change the answer.",
    ["route","Distance",d+" NM","Groundspeed",kt(v),0],false,{
      ...(v===60?{[d*60]:"At 60 knots each mile takes a minute. That answer would be the time in seconds."}:
        {[d]:"A minute per mile would work at 60 knots. At this groundspeed each mile takes less time."}),
      [v]:"That’s your groundspeed. Convert it to miles per minute, then divide the remaining distance by that rate."
    })),
  closing:cases([
    [30,1,30,1],[30,2,60,-1],[60,2,30,1],[20,1,30,-1],
    [60,3,45,-1],[40,2,60,1],[60,2,60,-1],[60,1,60,1],
    [30,1,60,-1],[30,2,30,1],[30,3,60,1],[45,3,30,-1]
  ],(flown,off,left,sign)=>{
    const error=60*off/flown,close=60*off/left,total=error+close;
    const side=sign>0?"left":"right";
    return enter(`After ${flown} NM straight from a fix you’re ${off} NM ${sign>0?"right":"left"} of course. The destination is ${left} NM ahead along the planned line. In still air, what turn from your current track points directly to the destination?`,
      `${total}° ${side}`,[{label:"Change (°)",value:total,decimal:true,max:180,tolerance:.5},direction("Turn",side,["left","right"])],
      "Work the one-in-60 rule twice. First remove the drift away from the line. Then add a closing angle toward the destination.",
      `60 × ${off} ÷ ${flown} = ${error}°   ·   60 × ${off} ÷ ${left} = ${close}°\n${error}° + ${close}° = ${total}° ${side}`,
      "Stopping after the first correction leaves you parallel to the route. This small-angle estimate assumes a reliable fix and a safe, clear direct path.",
      ["closing","Flown",flown+" NM","Remaining",left+" NM",off*sign,error,close],true,{
        [error]:"That takes out the angle that put you off course. You’d still be flying parallel to your planned line. Add the angle that brings you back.",
        ...(error===close?{}:{[close]:"That’s the angle from the planned line to the destination. Your current track also points away from the line. Include both angles."})
      });
  }),
  // AIM 1-1-7. Vertical separation matters, including the elevation of the site.
  dme:cases([
    [7500,1500],[9500,500],[5500,2500],[8500,2500],
    [13500,1500],[6500,3500],[8500,1000],[11500,1000],
    [3500,2000],[5500,1000],[8300,3500],[8500,1300]
  ],(h,site)=>{
    const gap=h-site;
    return calculate(`You’re at ${feet(h)} MSL, directly over a DME antenna at ${feet(site)} MSL. Roughly what distance does the equipment measure?`,
      measure(gap/6000,"Slant range","NM",{decimal:true,tolerance:.1}),
      "Overhead, subtract antenna elevation first. About 6,000 feet of vertical separation makes one nautical mile.",
      `${num(h)} − ${num(site)} = ${feet(gap)}   ·   ${num(gap)} ÷ 6,000 ≈ ${gap/6000} NM`,
      "DME measures the straight line between the antennas. Farther away, that line gets closer to the horizontal map distance.",
      ["dme","Aircraft",feet(h),"Antenna",feet(site),site,h],true,{
        [0]:"Your horizontal distance is zero. The radio signal still has to travel between the airplane and the antenna below.",
        [gap]:"That’s the separation in feet. Convert to nautical miles using about 6,000 feet per mile."
      });
  }),

  // PHAK 10 and 16. Keep the reserve separate from usable quantity.
  endurance:cases([
    [20,8,45],[24,12,30],[25,10,60],[12,8,45],
    [15,10,30],[27,12,45],[18,8,60],[21,12,45],
    [16,8,45],[28,8,60],[22,8,45],[36,12,45]
  ],(g,rate,keep)=>{
    const total=60*g/rate;
    return calculate(`You have ${g} usable gallons and burn ${rate} gal/h. Your plan protects the last ${keep} minutes. How many minutes are available before that reserve?`,
      measure(total-keep,"Available time","min"),
      "Find how many hours the fuel buys at this rate. Convert to minutes, then protect the reserve.",
      `${g} ÷ ${rate} = ${num(g/rate)} h = ${total} min   ·   ${total} − ${keep} = ${total-keep} min`,
      "This assumes a steady burn. Check the actual fuel, the time to a suitable airport and the reserve you need before committing.",
      ["endurance","Usable",g+" gal","Burn",rate+" gal/h",total,keep],false,{
        [total]:`${total} minutes would use every usable gallon. Protect the last ${keep} minutes before deciding how long you can fly.`
      });
  }),
  weightLeft:cases([[2550,2430],[2550,2484],[2400,2292],[2300,2110],[2550,2510],[2450,2315]],(limit,now)=>calculate(
    `Your takeoff weight limit is ${pounds(limit)}. With planned fuel and people you’re at ${pounds(now)}. How many pounds below the limit are you?`,
    measure(limit-now,"Weight left","lb"),
    "Count up from the planned weight to the limit. Break the gap at a round number if that helps.",
    `${num(limit)} − ${num(now)} = ${pounds(limit-now)}`,
    "That difference is only a weight check. The baggage area, CG, landing weight or runway can set a tighter limit.",
    ["capacity","Limit",pounds(limit),"Loaded",pounds(now),now,limit],false,{
      [now]:"That’s what the airplane already weighs. Look for the gap between it and the takeoff limit.",
      [limit]:"That’s the takeoff limit. Subtract what’s already on board, including the airplane itself."
    })),
  landingWeight:cases([[2500,8,90],[2460,10,60],[2420,12,45],[2250,8,45],[2520,10,90],[2380,9,40]],(lb,flow,minutes)=>{
    const fuel=flow*minutes/60;
    return calculate(`The airplane weighs ${pounds(lb)} now. At ${flow} gal/h for the next ${minutes} minutes, what will it weigh at landing? Use 6 lb per gallon and a steady burn.`,
      measure(lb-fuel*6,"Landing weight","lb"),
      "Work out the gallons burned on this leg. Multiply them by six and take those pounds off the current weight.",
      `${num(fuel)} gal × 6 = ${6*fuel} lb   ·   ${num(lb)} − ${6*fuel} = ${pounds(lb-6*fuel)}`,
      "Fuel in the tanks still weighs something, including unusable fuel. Recheck the landing CG because the fuel moment changes too.",
      ["weightBurn","Now",pounds(lb),"Burn",flow+" gal/h",minutes,fuel],false,{
        [fuel]:"You found the gallons used. Convert them to pounds before subtracting the weight from the airplane.",
        [6*fuel]:"That’s the weight of fuel burned. Take that many pounds off the starting weight.",
        [lb-fuel]:"That treats each gallon as one pound. This problem uses six pounds per gallon."
      });
  }),

  // Geometric checks, with explicit assumptions. Keep performance decisions
  // in the aircraft manual and published airport data.
  glide:cases([
    [4500,1500],[3000,1000],[6500,2500],[8000,2000],
    [4200,2200],[5500,2500],[3000,2000],[6000,1000],
    [5000,1500],[3500,2000],[5500,3000],[7000,2500]
  ],(now,arrive)=>{
    const drop=now-arrive;
    return calculate(`A practice airplane glides 9 to 1 in still air. From ${feet(now)} MSL, about how far can it travel in a straight glide before reaching ${feet(arrive)} MSL?`,
      measure(drop*.0015,"Distance","NM",{decimal:true,tolerance:.2}),
      "Keep the arrival height. Each thousand feet you can spend buys 9,000 ft horizontally, about 1½ NM.",
      `${num(now)} − ${num(arrive)} = ${feet(drop)}   ·   ${drop/1000} × 1.5 ≈ ${drop*.0015} NM`,
      "This is an ideal glide for the stated ratio. A headwind, turns, drag and time to establish the glide all cost range. Leave room to maneuver.",
      ["glide","From",feet(now),"To",feet(arrive),drop],true,{
        [now*.0015]:"That glide would use all your height down to sea level. First set aside the altitude you need on arrival.",
        [drop*9]:"That’s the horizontal distance in feet. About 6,000 of those feet make one nautical mile."
      });
  }),
  float:cases([[60,4],[60,6],[48,5],[54,3],[60,5],[66,4],[72,3],[54,5]],(v,sec)=>{
    const speed=v*100/60;
    return calculate(`The wheels stay off the runway for ${sec} seconds at an average groundspeed of ${v} kt. Roughly how much pavement passes underneath?`,
      measure(speed*sec,"Distance","ft",{tolerance:Math.max(10,speed*sec*.05)}),
      "At 60 kt, the airplane covers about 100 feet each second. Each 6 kt changes that by about 10 feet per second.",
      `${v} kt ≈ ${speed} ft/s   ·   ${speed} × ${sec} ≈ ${feet(speed*sec)}`,
      "A float uses up runway before braking can begin. Revisit your touchdown limit before the approach. If the landing is in doubt, go around.",
      ["float","Groundspeed",kt(v),"Float",sec+" s",sec,v],true,{
        [speed]:"That accounts for only one second of float. Multiply by the seconds before the wheels touch.",
        [v*sec]:"The groundspeed is in knots. First put it in feet per second so it matches the clock."
      });
  }),
  three:cases([[1],[2],[3],[4],[5],[6]],nm=>calculate(
    `A straight 3° practice path crosses a level runway’s threshold 50 ft above it. At ${nm} NM from the threshold, about how high is that line above runway elevation?`,
    measure(300*nm+50,"Height","ft",{range:[300*nm+45,Math.ceil((318.5*nm+50)/10)*10]}),
    "A quick mental picture is about 300 feet per nautical mile. Include the height of the line at the threshold.",
    `${nm} × 300 + 50 ≈ ${feet(nm*300+50)}`,
    `The geometry is closer to 318 ft per NM, or ${feet(Math.round(Math.tan(Math.PI/60)*6076.1*nm+50))} here. Use actual path guidance. This estimate says nothing about obstacle clearance.`,
    ["three","To threshold",nm+" NM","Crossing","50 ft",nm],true,{
      [300*nm]:"That’s the rise along the path. It already crosses the threshold 50 feet above the runway. Include those 50 feet.",
      [50]:"That’s the height at the threshold. Follow the path back toward your airplane, adding about 300 feet per mile."
    })),
  // AIM 4-3-6. Planning margins in these examples are personal minima,
  // distinct from the published declared distances for each runway end.
  lda:cases([[2800,2400,20],[3200,2400,25],[2900,2600,10],[2200,1800,25],
             [3100,2700,20],[2600,2200,10],[2400,2000,25],[3000,2400,20]],(lda,need,pct)=>{
    const extra=need*pct/100,total=need+extra,diff=lda-total;
    const side=diff>0?"Spare":"Short",amount=Math.abs(diff);
    const step=pct===10?"Move the decimal one place left for 10%.":pct===20?
      "Double a tenth to get 20%.":"One quarter gives 25%.";
    return enter(`The published landing distance available (LDA) is ${feet(lda)}. Your landing takes ${feet(need)} on paper. Add ${pct}% to that requirement. How many feet do you have to spare, or how far short are you?`,
      `${feet(amount)} ${diff>0?"to spare":"short"}`,[{label:"Difference (ft)",value:amount},direction("Result",side,["Spare","Short"])],
      step+" Add that margin to the landing distance you need. Compare the total with LDA.",
      `${num(need)} + ${num(extra)} = ${feet(total)}\n${num(lda)} − ${num(total)} = ${diff<0?"−":""}${feet(amount)}`,
      "Use the LDA for the runway end you’ll land on. This example uses a personal margin. Wind, surface and other conditions still matter.",
      ["lda","LDA",feet(lda),"Required",feet(need),lda,need,pct],false,{
        [lda-need]:`That’s the gap before adding your margin. First increase the requirement by ${pct}%.`,
        [extra]:"That’s the extra allowance. Add it to the required distance before checking what’s left.",
        [total]:"That’s your planned total. Compare it with the published LDA to find the difference."
      });
  }),
  threshold:cases([[4000,600],[3600,500],[2500,300],[4500,750],[5800,900],[3200,400]],(runway,disp)=>calculate(
    `The near landing threshold is displaced ${feet(disp)} on a ${feet(runway)} runway. How much pavement lies from that threshold to the far runway end?`,
    measure(runway-disp,"Pavement","ft"),
    "Start at the landing threshold. The piece behind it doesn’t count in this direction.",
    `${num(runway)} − ${num(disp)} = ${feet(runway-disp)}`,
    "This measures pavement. Use the published landing distance available and check NOTAMs before counting on it. A white-arrow area can still be usable for takeoff.",
    ["displaced","Runway",feet(runway),"Displaced",feet(disp),disp,runway],false,{
      [runway]:`That’s the full length. The first ${feet(disp)} lie before the landing threshold in this direction.`
    })),
  fahr:cases([[77],[41],[32],[14],[59],[86],[23],[5],[68]],f=>calculate(
    `An airport thermometer reads ${f}°F. What’s the same temperature in Celsius?`,
    measure((f-32)*5/9,"Temperature","°C",{signed:true}),
    "Start at 32°F, where water freezes. Each 9°F step away from freezing moves you 5°C in the same direction.",
    `(${f} − 32) ÷ 9 × 5 = ${(f-32)*5/9}°C`,
    "Check the sign first. Below freezing in Fahrenheit means a negative Celsius temperature.",
    ["fahrenheit","Reading",f+"°F","Freezing","32°F",f],false,{
      [f]:"The scales share a freezing point at 32°F and 0°C. Subtract 32 before converting the size of each degree.",
      ...(f===32?{}:{[f-32]:"That’s the difference from freezing in Fahrenheit degrees. Every nine of them span five Celsius degrees."})
    })),

  // 14 CFR 61.57(b), 91.211(a) and 91.409(b).
  window:cases([[18,24,1],[6,48,-1],[19,7,1],[5,24,-1],[20,38,1],[7,16,-1],[17,55,1]],(h,m,dir)=>{
    const start=h*60+m,night=dir>0;
    return calculate(`${night?"Sunset":"Sunrise"} is at ${time(start)} local. When does the special night passenger currency window ${night?"begin this evening":"end this morning"}?`,
      clockEntry(start+dir*60,true),
      "Bring the clock one hour into the dark at each end. Add an hour to sunset or subtract an hour from sunrise.",
      `${time(start)} ${night?"+":"−"} 1 hour = ${time(start+dir*60)} local`,
      "That window applies to recent experience for carrying passengers. Logging night uses civil twilight. Position lights normally run from sunset to sunrise.",
      ["window",night?"Sunset":"Sunrise",time(start),"Find",night?"Start":"End",h,m,dir],false,{
        [Number(time(start))]:"That’s the solar event. Move one hour toward the dark for the passenger currency window.",
        [Number(time(start-dir*60))]:night?"That’s on the daylight side of sunset. For passenger currency, add an hour after the sun sets.":"That’s on the daylight side of sunrise. The passenger currency window ends one hour before sunrise."
      });
  }),
  oxygen:cases([
    [13000,45],[12500,40],[14000,55],[13500,25],
    [14500,25],[12500,60],[13500,50],[12500,20],
    [14500,40],[14000,35],[14500,50],[13000,60],
    [13200,40]
  ],(h,t)=>{
    const mins=h>14000?t:h>12500?Math.max(0,t-30):0;
    const work=h>14000?`${t} minutes above 14,000 ft   →   all ${t} min`:h===12500?"Exactly 12,500 ft   →   0 min required":t<=30?`${t} minutes is within 30   →   0 min required`:`${t} − 30 = ${mins} min`;
    return calculate(`A U.S.-registered civil airplane spends ${t} minutes at ${feet(h)} cabin pressure altitude and the rest of the flight below 12,500 ft. Under 14 CFR 91.211, for how many minutes must the required crew use oxygen?`,
      measure(mins,"Required use","min"),
      "Above 12,500 through 14,000 feet, count the minutes beyond 30. Above 14,000 feet, count them all.",
      work,
      "Use cabin pressure altitude. The regulatory minimum can leave you exposed to hypoxia, especially at night. Plan oxygen early.",
      ["oxygen","Cabin",feet(h),"Time",t+" min",h,t],false,{
        ...(h>14000?
          {[Math.max(0,t-30)]:"The 30-minute allowance stops at 14,000 feet. Above it, count the whole time at that cabin pressure altitude."}:
          {[t]:h===12500?"The time threshold applies only above 12,500 feet. This problem stays exactly on that boundary.":"Through 14,000 feet the first 30 minutes in this band do not count toward the required use time.",
           ...(h===12500&&t>30?{[t-30]:"Check the lower boundary. Exactly 12,500 feet is outside the band where the 30-minute clock runs."}:{})})
      });
  }),
  inspection:cases([[3],[8],[1],[5],[7],[10]],extra=>calculate(
    `A required 100-hour inspection was completed ${extra} ${extra===1?"hour":"hours"} late using the permitted flight to the inspection shop. How many more hours in service until the next 100-hour limit?`,
    measure(100-extra,"Time in service","h"),
    "Count from the old due time. Every extra hour used getting to the inspection comes out of the next hundred.",
    `100 − ${extra} = ${100-extra} hours`,
    "The allowance is up to 10 hours en route to where the inspection can be done. It doesn’t extend a teaching schedule or an annual inspection.",
    ["inspection","Interval","100 h","Over",extra+" h",extra],false,{
      [100]:"The trip to the shop already used part of the next 100 hours. Count forward from the previous due time."
    })),
  // AFH 18, figure 18-2. Compare the horizontal component at the same mass.
  energy:cases([[50,60],[60,90],[50,40],[60,30],[50,55],[40,80],[50,45],[40,60]],(a,b)=>{
    const up=b>a, delta=up?"more":"less";
    const speed=Math.round(100*Math.abs(b-a)/a),percent=Math.round(100*b*b/(a*a));
    const answer=Math.abs(percent-100);
    return enter(`Two airplanes of equal mass touch down at ${a} kt and ${b} kt groundspeed. What percent ${delta} horizontal energy does the second one carry?`,
      answer+"% "+delta,[{label:"Percent "+delta,value:answer}],
      "Square the speed ratio. Compare that result with 100% of the original energy.",
      `(${b} ÷ ${a})² = ${percent/100}   →   ${percent}% of the original   →   ${answer}% ${delta}`,
      "Use the prescribed flying speed. A change of wind can change groundspeed and impact energy even at the same indicated airspeed.",
      ["energy","First",kt(a),"Second",kt(b),a,b],false,{
        [speed]:`That’s the ${speed}% change in speed. Energy follows the square of the ratio.`,
        ...(percent!==answer?{[percent]:"That’s the energy as a percent of the original. Find its difference from 100%."}:{})
      });
  }),
  // AIM 7-1. Use a previous or current UTC day within the same month.
  age:cases([[11,1353,14,8],[19,2352,0,12],[4,1556,16,21],[3,1051,11,5],
             [13,2357,0,6],[20,1153,11,58],[26,1952,20,30],[2,53,1,2]],(day,stamp,h,m)=>{
    const start=Math.trunc(stamp/100)*60+stamp%100,end=60*h+m;
    const midnight=end<start, elapsed=(end-start+1440)%1440;
    const obs=String(day).padStart(2,"0")+time(start)+"Z",now=time(end)+"Z";
    const first=60-start%60;
    return calculate(`A METAR starts with the station ID and ${obs}. It’s ${now} on day ${day+Number(midnight)} of the same month. How old is that observation?`,
      measure(elapsed,"Age","min"),"The first two digits give the UTC day. Count to the next hour if you cross it, then add the remaining minutes.",
      elapsed<first?`${m} − ${start%60} = ${elapsed} min`:`${first} min to ${time(start+first)}Z + ${m} min = ${elapsed} min`,
      (midnight?"At midnight Zulu the day advances by one. ":"")+"A fresh download can contain an older observation. Check for a newer report and changes since then.",
      ["report-age","METAR",obs,"Now",now,start%60,m,elapsed],false,{
        ...(elapsed>first?{[first]:"That gets you to the top of the hour. Include the minutes that have passed since then, even if the date has changed."}:
          {[m]:"That counts from the top of the hour. Start instead at the observation minute."}),
        [stamp%100]:"That’s the observation minute on the Zulu clock. Count forward from there to the current time."
      });
  }),
  // FAA Chart Users' Guide. An MEF is a chart figure, never a clearance altitude.
  mef:cases([[47,1300],[52,2800],[39,600],[61,2100],[73,3200],[115,5200],[86,1700],[97,5300]],(mark,field)=>{
    const thousands=Math.trunc(mark/10),small=mark%10;
    const figure=thousands+"⁰¹²³⁴⁵⁶⁷⁸⁹"[small],difference=mark*100-field;
    return calculate(`The sectional’s maximum elevation figure has a large ${thousands} and a small ${small}. How far above a ${feet(field)} MSL airport in that quadrant is the figure?`,
      measure(difference,"Difference","ft"),"Read the big digits as thousands and the little one as hundreds. Subtract the airport elevation.",
      `${figure} = ${feet(mark*100)} MSL   →   ${num(mark*100)} − ${num(field)} = ${feet(difference)}`,
      "The figure accounts for the highest known terrain or obstacle in that quadrant. Choose a safe flight altitude separately.",
      ["mef","Chart",figure,"Airport",feet(field),mark,field],false,{
        [mark*100]:"You read the figure in feet MSL. Subtract the field elevation to get the difference."
      });
  }),
  shelf:cases([[40,3200],[30,3700],[55,4400],[45,4800],[70,6500],[60,6900],[25,1800],[50,6200]],(base,h)=>{
    const distance=Math.abs(base*100-h),side=h<base*100?"Below":"Above";
    return enter(`A Class B shelf is marked 100 over ${base}. At ${feet(h)} MSL, how many feet are you above or below its floor?`,
      feet(distance)+" "+side.toLowerCase(),[{label:"Difference (ft)",value:distance},direction("Position",side,["Above","Below"])],
      "Use the lower number for the floor. Both numbers are hundreds of feet MSL.",
      `${base} × 100 = ${feet(base*100)} MSL   →   ${feet(distance)} ${side.toLowerCase()} the floor`,
      (side==="Above"?"That altitude is inside the shelf’s vertical limits. ":"You’re below this shelf. Nearby floors can step down. ")+"Get an ATC clearance before entering Class B.",
      ["shelf","Shelf","100/"+base,"Altitude",feet(h),base,h],false,{
        [base*100]:"That’s the floor in feet MSL. Compare it with your altitude.",
        [10000-h]:"You measured to the ceiling. Use the number below the line for the floor."
      });
  }),
  // 14 CFR 91.113(e). The calculation illustrates how little time there is.
  closure:cases([
    [80,100,3],[90,90,2],[110,130,4],[120,120,3],
    [90,110,5],[60,60,2],[100,140,2],[130,170,5],
    [110,130,5],[85,95,4],[100,100,2],[90,90,1],
    [80,120,4],[130,170,2]
  ],(a,b,miles)=>{
    const rate=a+b,per=3600/rate,seconds=per*miles;
    return calculate(`Two airplanes ${miles} NM apart are flying directly toward each other at ${kt(a)} and ${kt(b)} groundspeed, at the same altitude. If nothing changes, how many seconds until they meet?`,
      measure(seconds,"Time","sec"),"Add both speeds. At a combined 180 kt, the gap closes by 3 NM each minute.",
      `${a} + ${b} = ${rate} kt   →   ${per} sec per NM × ${miles} = ${seconds} sec`,
      "A short gap disappears fast. In a head-on encounter, each pilot must turn right. Act promptly without waiting to do the math.",
      ["closure","You",kt(a),"Traffic",kt(b),a,b,miles],false,{
        [rate]:"That’s the closing speed in knots. Divide 3,600 by that speed for seconds per mile."
      });
  }),
  // PHAK 10. Use a weight in thousands to cancel the moment index's scale.
  cgIndex:cases([[2000,43],[2200,40],[2400,45],[2500,42],[2000,41.5],[2200,45],[2400,42.5],[2500,44]],(w,cg)=>{
    const index=w*cg/1000;
    return calculate(`Total weight is ${pounds(w)}. The worksheet gives a total moment index of ${num(index)} (lb-in ÷ 1,000). How many inches aft of the datum is the CG?`,
      measure(cg,"CG","in",{decimal:true}),"The index is already in thousands. Divide by the weight in thousands of pounds to cancel the scale.",
      `${num(w)} ÷ 1,000 = ${w/1000}   →   ${num(index)} ÷ ${w/1000} = ${cg} in`,
      "Check the index divisor on your worksheet. Compare both CG and weight with the approved envelope for your airplane.",
      ["cg-index","Weight",pounds(w),"Index",num(index),w,index,cg],false,{
        [index]:"You’ve got the scaled moment. You still need to divide by the weight in thousands of pounds."
      });
  }),
  fuelRate:cases([[30,4.5],[15,2],[20,3.5],[45,6],[10,1.5],[30,5.5],[20,4],[15,2.5]],(mins,gallons)=>{
    const rate=60*gallons/mins;
    const step=mins===45?"Find what one 15-minute block used. An hour has four blocks.":
      `There are ${60/mins} blocks of ${mins} minutes in one hour. Scale up from one block.`;
    return calculate(`You used ${gallons} gallons in ${mins} minutes of steady cruise. What was the average fuel burn in gallons per hour?`,
      measure(rate,"Burn","gal/h",{decimal:true}),step,
      (mins===45?`${gallons} ÷ 3 × 4`:`${gallons} × ${60/mins}`)+` = ${rate} gal/h`,
      "Use this as a check against the plan. Recalculate remaining time with usable fuel and protect your reserve.",
      ["burn-rate","Time",mins+" min","Used",gallons+" gal",mins,gallons],false,{
        [gallons]:"That’s fuel used so far. Scale the elapsed minutes up to a full hour."
      });
  }),
  // A U.S. coded METAR uses true north. Convert to the same reference
  // as the runway bearing before comparing angles.
  metarWind:cases([[250,10],[320,-12],[360,8],[10,15],[80,-10],[350,-15],[140,6],[210,-8]],(from,variation)=>{
    const east=variation>0,v=Math.abs(variation),dir=east?"E":"W";
    const code=deg(from).slice(0,3)+"12KT",raw=from-variation,wind=(raw+360)%360||360;
    const wrap=raw<=0?" + 360°":raw>360?" − 360°":"";
    return enter(`A U.S. METAR shows ${code}. Local variation is ${v}° ${east?"east":"west"}. What magnetic direction is the wind from?`,
      deg(wind)+" magnetic",course(wind,"Wind from (°M)","a wind direction"),
      "Going from true to magnetic, subtract east variation and add west variation. Wrap through north as needed.",
      `${deg(from)} true ${east?"−":"+"} ${v}°${wrap} = ${deg(wind)} magnetic`,
      "Now you can compare with the magnetic runway bearing. Only the north reference has changed.",
      ["metar-wind","METAR",code,"Variation",v+"°"+dir,from,variation],false,{
        [from]:"That’s the true direction in the report. Apply local variation once.",
        [(from+variation+360)%360||360]:"You went from magnetic to true. For this direction of conversion, subtract east or add west."
      });
  }),
  // 14 CFR 61.113(c) and AC 61-142. Each example stipulates that the trip
  // qualifies, and includes only rental and airport expenses.
  share:cases([[2,240,30],[1,182,18],[3,320,28],[2,285,15],[1,160,20],[3,360,36],[2,210,18],[1,250,30]],(passengers,rent,fee)=>{
    const total=rent+fee,aboard=passengers+1;
    return calculate(`A private pilot and ${passengers} ${passengers===1?"passenger":"passengers"} qualify to share costs for this common-purpose flight. Rental is $${rent} and the landing fee is $${fee}. What’s the least the pilot can pay?`,
      measure(total/aboard,"Pilot pays","dollars"),"Add the eligible expenses. Count everyone aboard, including the pilot.",
      `($${rent} + $${fee}) ÷ ${aboard} = $${total/aboard}`,
      "The pilot can pay more. Eligible categories are fuel, oil, airport expenses and rental fees. The split alone doesn’t make a flight eligible.",
      ["share","Rental","$"+rent,"Landing","$"+fee,passengers,rent,fee],false,{
        [total/passengers]:"You divided among the passengers. Include the pilot in the head count.",
        [rent/aboard]:"The landing fee is an airport expense. Include it before dividing."
      });
  }),
  bothWays:cases([[30,90,120],[40,80,120],[60,90,120],[20,80,120],
                  [45,90,135],[60,80,120],[30,60,120],[36,90,120]],(nm,out,back)=>{
    const first=60*nm/out,second=60*nm/back,wrong=Math.round(240*nm/(out+back));
    return calculate(`With steady wind and constant true airspeed, you fly ${nm} NM each way. Groundspeed is ${kt(out)} into the wind and ${kt(back)} coming back. How many minutes in all?`,
      measure(first+second,"Total","min"),
      "Work each leg separately. Divide each groundspeed by 60 to get nautical miles per minute. Divide the distance by that rate.",
      `${nm} × 60 ÷ ${out} = ${first} min out. ${nm} × 60 ÷ ${back} = ${second} min back. Total ${first+second} min.`,
      "You spend more time at the slower speed. The tailwind coming home can’t give back every minute you lost going out.",
      ["both-ways","Out",kt(out),"Back",kt(back),nm,out,back],false,wrong===first+second?{}:{
        [wrong]:"A simple average gives each speed equal time. Here each speed covers equal distance. Add the two flight times."
      });
  }),
  // AIM 2-3-3. One strip, well away from the tie case. Keep 36 at north.
  nameEnd:cases([[183],[87],[2],[357],[316],[124],[39],[14],[352],[6],[238],[204]],heading=>{
    const number=Math.round(heading/10)||36;
    return enter(`A single U.S. runway points ${deg(heading)} magnetic as you land. What runway number would you expect?`,
      String(number),runwayFields(String(number)),
      "Round the magnetic direction to the nearest ten degrees, then drop the last zero. Use 36 for north.",
      `${deg(heading)} → ${deg(number*10)} → Runway ${number}`,
      "Use the direction you’re facing on approach. Check the published number because magnetic variation changes and parallel runways can have adjusted numbers.",
      ["name-end","Direction",deg(heading)+" M","Runways","One",heading,number],false,{
        [runwayPair(number).other]:"That’s the opposite end. The number at your threshold describes the direction you’re about to fly."
      });
  }),
  // AFH 3. Half the bank leads the target. The pilot must account for roll rate.
  rollout:cases([[90,30],[270,-30],[10,40],[350,-40],[185,20],[85,-20],[100,50],[225,-50],[15,30],[345,-30]],(target,bank)=>{
    const right=bank>0,lead=Math.abs(bank)/2,begin=target-bank/2;
    return enter(`In a ${right?"right":"left"} turn at ${Math.abs(bank)}° of bank, you want to finish on ${deg(target)}. With a half-bank lead, near what heading would you start rolling out?`,
      deg(begin),course(begin,"Start rollout (°)","a rollout heading"),
      "As you level the wings, the airplane keeps turning. Start half the bank angle short of the target. Count back against the turn.",
      `${Math.abs(bank)}° ÷ 2 = ${lead}°. ${deg(target)} ${right?"−":"+"} ${lead}° = ${deg(begin)}.`,
      "Use this as a starting point. How fast you roll the wings level changes how much lead you need.",
      ["roll-lead","Turn",(right?"R ":"L ")+Math.abs(bank)+"°","Finish",deg(target),target,bank],true,{
        [target]:"That’s the finish heading. Start rolling out early enough to be wings level there.",
        [(target+bank/2+360)%360||360]:"That heading is past the target. Count back against the direction of the turn."
      });
  }),
  // PHAK 16. A signed correction applied in the same reference frame.
  steer:cases([[170,6],[360,-8],[5,-12],[355,9],[53,-7],[103,14],[247,11],[241,-11],[350,10],[12,-12]],(courseT,wca)=>{
    const right=wca>0,amount=Math.abs(wca),hdg=courseT+wca;
    return enter(`You need to track ${deg(courseT)} true. Wind correction is ${amount}° to the ${right?"right":"left"}. What true heading should you fly?`,
      deg(hdg),course(hdg,"Heading (°T)","a heading"),
      "Start at the course you want over the ground. Add a right correction or subtract a left one. Count through north if needed.",
      `${deg(courseT)} ${right?"+":"−"} ${amount}° = ${deg(hdg)} true`,
      "Your nose points into the crosswind. Check the track over the ground to see whether the correction worked.",
      ["steer","Course",deg(courseT)+" T","Correction",amount+"° "+(right?"R":"L"),courseT,wca],false,{
        [courseT]:"That’s where the airplane needs to go. Point the nose into the crosswind to stay on that track.",
        [(courseT-wca+360)%360||360]:"That would steer away from the correction. Headings increase when you turn right."
      });
  }),
  levelOff:cases([[3500,500],[3500,-800],[2400,700],[5500,-500],[7500,600],[2200,-1000],[4500,900],[6300,-600]],(target,fpm)=>{
    const up=fpm>0,rate=Math.abs(fpm),lead=rate/10,start=target-fpm/10;
    return calculate(`You’re ${up?"climbing":"descending"} at ${rate} ft/min. You want to level at ${feet(target)} MSL. Using the 10% lead, at about what altitude would you begin?`,
      measure(start,"Start level-off","ft MSL"),
      "Drop one zero from the rate to estimate the lead in feet. Start below the target in a climb and above it in a descent.",
      `${rate} ÷ 10 = ${feet(lead)}. ${num(target)} ${up?"−":"+"} ${lead} = ${feet(start)}.`,
      "You keep changing altitude as you ease into level flight. Refine the lead for your airplane and how quickly the flight path changes.",
      ["level-off",up?"Climb":"Descent",rate+" fpm","Target",feet(target),target,fpm],true,{
        [lead]:"You found the lead in feet. Apply it to the target altitude to find the altimeter reading.",
        [target+fpm/10]:"You’re on the far side of the target. Start while you’re still approaching it."
      });
  }),
  // PHAK 16. Use original-scale paper only. The layer on a zoomable screen has no fixed inches.
  paper:cases([[1,0],[1,1],[.5,0],[.5,1],[2,1],[3,0],[1.5,1],[2,0]],(inches,tac)=>{
    const miles=tac?3.43:6.86,dist=Math.round(inches*miles*10)/10,name=tac?"terminal area chart":"sectional";
    return calculate(`On a full-size printed ${name}, two points are ${inches} ${inches===1?"inch":"inches"} apart. Using ${miles} NM per inch, about how far is that to the nearest tenth?`,
      measure(dist,"Distance","NM",{decimal:true,tolerance:.05}),
      "Use whole inches first. A half inch adds half the one-inch distance. Round only at the end.",
      `${inches} × ${miles} ≈ ${dist} NM`,
      "The same route takes twice as many inches on a terminal area chart. On a resized chart, use its scale or a suitable distance tool.",
      ["paper","Chart",tac?"TAC":"Sectional","On paper",inches+" in",inches,tac],true,{
        [Math.round(inches*(tac?6.86:3.43)*10)/10]:"That fits the other chart. An inch on the terminal area chart covers half as much ground."
      });
  }),
  speedCheck:cases([[24,16],[24,18],[15,12],[22,12],[36,24],[30,15],[17,10],[32,15],[35,20],[42,30]],(miles,minutes)=>{
    const speed=60*miles/minutes;
    const divisor=[10,6,5,4,3,2].find(d=>minutes%d===0&&miles%d===0)??1;
    const step=minutes/divisor,leg=miles/divisor;
    return calculate(`The last two checkpoints are ${miles} NM apart. You covered that leg in ${minutes} minutes. What was your average groundspeed?`,
      measure(speed,"Groundspeed","kt"),
      "Scale the distance and time together. Look for a smaller chunk of minutes that’s easy to stretch to one hour.",
      `${leg} NM in ${step} min → ${leg} × 60 ÷ ${step} = ${kt(speed)}`,
      "Compare that number with the plan. If the new speed holds, update the arrival time and how much fuel you expect to have left.",
      ["check-speed","Distance",miles+" NM","Elapsed",minutes+" min",miles,minutes],false,{
        [miles]:"That’s what you covered on this leg. Scale the distance to an entire hour to get knots.",
        [miles*minutes]:"A longer time over the same distance means a lower speed. Divide by the travel time, then convert from minutes to hours."
      });
  }),
  travelDown:cases([[2000,500,120],[3000,500,90],[1800,600,100],[2400,600,105],[2500,500,96],[3200,800,75],[2100,700,140],[1200,600,90]],(loss,rate,gs)=>{
    const mins=loss/rate,travel=mins*gs/60;
    return calculate(`You need to lose ${feet(loss)} at ${rate} ft/min. At a steady ${kt(gs)} groundspeed, how far will you travel during the descent itself?`,
      measure(travel,"Distance","NM"),
      "Divide feet to lose by feet per minute. Multiply that time by the nautical miles you cover each minute.",
      `${num(loss)} ÷ ${rate} = ${mins} min. ${mins} × ${gs} ÷ 60 = ${travel} NM.`,
      "This covers the steady descent only. Plan separately for slowing down, leveling off, terrain and changing winds.",
      ["travel-down","To lose",feet(loss),"Ground",kt(gs),loss,rate,gs],false,{
        [mins]:"That’s the number of minutes. Multiply by your groundspeed in nautical miles per minute to find the distance."
      });
  }),
  glideWind:cases([[3200,800,-12],[2400,800,18],[4000,800,-24],[1600,800,9],[3200,800,-3],[2400,800,6],[4000,800,-18],[2400,800,-24]],(height,sink,change)=>{
    const gs=72+change,minutes=height/sink,nm=minutes*gs/60,head=change<0;
    return calculate(`In a straight glide you have ${feet(height)} to lose. Sink is ${sink} ft/min and horizontal airspeed is 72 kt. With a steady ${kt(Math.abs(change))} ${head?"headwind":"tailwind"}, how far over the ground can this model glide?`,
      measure(nm,"Distance","NM",{decimal:true}),
      "Find minutes aloft from height and sink rate. Subtract a headwind or add a tailwind to get groundspeed. Convert that speed to miles per minute.",
      `${num(height)} ÷ ${sink} = ${minutes} min. 72 ${head?"−":"+"} ${Math.abs(change)} = ${kt(gs)}. ${minutes} × ${gs} ÷ 60 = ${nm} NM.`,
      "Same sink, same time aloft. The wind changes your reach. In the airplane, allow for turns, terrain, changing wind and room to set up the landing.",
      ["glide-wind","Height",feet(height),head?"Headwind":"Tailwind",kt(Math.abs(change)),height,sink,change],false,{
        [minutes*72/60]:"That’s the still-air reach. Keep the same time aloft and adjust for the wind."
      });
  }),
  mileage:cases([[108,-20,8],[105,15,10],[112,-32,8],[120,-30,9],[95,10,7],[110,-10,8],[108,-40,8],[113,7,8]],(tas,change,gph)=>{
    const gs=tas+change,head=change<0;
    return calculate(`At ${tas} kt true airspeed the fuel flow is ${gph} gal/h. With a direct ${kt(Math.abs(change))} ${head?"headwind":"tailwind"}, how many nautical miles over the ground does one gallon buy?`,
      measure(gs/gph,"Distance","NM/gal",{decimal:true}),
      "Find groundspeed first. Divide the nautical miles you fly in an hour by the gallons you burn in that hour.",
      `${tas} ${head?"−":"+"} ${Math.abs(change)} = ${kt(gs)}. ${gs} ÷ ${gph} = ${gs/gph} NM/gal.`,
      "A headwind can shrink the distance you cover on a tank even when fuel flow stays exactly the same.",
      ["mileage","True speed",kt(tas),"Fuel flow",gph+" gal/h",tas,change,gph],false,{
        [tas/gph]:"That uses airspeed. Adjust for the wind before working out how much ground you cover."
      });
  }),
  // PHAK 10. Moving existing weight, solving the inverse and adding new
  // weight use different denominators. Keep all the arms aft of the datum.
  momentMove:cases([[15,40,100],[25,40,88],[15,110,90],[40,85,40],[20,55,85],[12,110,60],[10,38,88],[20,110,65]],(lb,from,to)=>{
    const travel=to-from,delta=lb*travel;
    return calculate(`You move the same ${pounds(lb)} bag from an arm of ${from} in to ${to} in aft of the datum. What’s the change in total moment? Use a minus sign for a decrease.`,
      measure(delta,"Change","lb-in",{signed:true}),
      "Use only the distance the bag moved. Subtract the old arm from the new arm, then multiply by the bag’s weight.",
      `${to} − ${from} = ${travel} in. ${lb} × ${travel<0?"("+travel+")":travel} = ${num(delta)} lb-in.`,
      "Same bag, same weight. The moment "+(travel>0?"increased as you moved it farther from the datum.":"decreased as you moved it toward the datum."),
      ["moment-move","Old arm",from+" in","New arm",to+" in",lb,from,to],false,{
        [lb*to]:"That’s the bag’s new moment. Subtract its old moment to get the change.",
        [-delta]:"Check the sign. A larger arm adds moment here. A smaller arm takes it away."
      });
  }),
  shiftLoad:cases([[2400,1,60],[2000,.5,50],[2100,1,70],[1800,1,45],[2200,.5,55],[2400,1.5,60],[2000,1,40],[2400,.5,40]],(total,cg,inches)=>{
    const moment=total*cg,amount=moment/inches;
    return calculate(`A ${pounds(total)} airplane needs its CG ${cg} in farther forward. Two approved stations are ${inches} in apart. How many pounds must move from the rear station to the front?`,
      measure(amount,"Weight to move","lb"),
      "Find the moment you need to remove. Each pound moved removes as many pound-inches as the distance between stations.",
      `${num(total)} × ${cg} = ${num(moment)} lb-in. ${num(moment)} ÷ ${inches} = ${pounds(amount)}.`,
      "The farther you can move a load, the less weight it takes. Check station limits and the full loading envelope before using the plan.",
      ["shift-load","Weight",pounds(total),"CG shift",cg+" in",total,cg,inches],false,{
        [moment]:"That’s the moment change in pound-inches. Divide by how far each pound moves."
      });
  }),
  addLoad:cases([
    [1900,40,100,80],[2100,42,100,86],[1980,41,20,91],[2350,43,50,91],
    [2100,46,100,24],[1800,45,200,35],[2200,42,200,36],[1900,45,100,105],
    [2100,40,100,51],[2000,45,100,24],[1980,42,20,92],[2300,41,100,89]
  ],(total,old,lb,arm)=>{
    const after=total+lb,share=after/lb,newCG=old+(arm-old)/share;
    return calculate(`The airplane weighs ${pounds(total)} with its CG at ${old} in. You add ${pounds(lb)} at station ${arm} in. Where is the new CG, in inches aft of the datum?`,
      measure(newCG,"New CG","in",{decimal:true}),
      "Use the new total weight. Find the fraction the new load contributes. Move the CG that fraction of the way toward the new load.",
      `${lb} ÷ ${num(after)} = 1/${share}. ${old} ${arm>old?"+":"−"} (${Math.abs(arm-old)} ÷ ${share}) = ${newCG} in.`,
      "The new CG must be between the old CG and the added load. Check the final weight and balance against the airplane’s limits.",
      ["add-load","Old CG",old+" in","New load",pounds(lb),total,old,[lb,arm]],false,{
        [Math.abs(arm-old)/share]:"That’s how far the CG moves. Apply the change to its original arm.",
        [old]:"The CG moves toward the added load unless you place the load exactly at the original CG."
      });
  }),
  // 172S short-field takeoff chart notes. The given distances are practice
  // inputs, not performance predictions for an airplane or a field.
  grass:cases([[800,1500],[900,1650],[1200,2000],[700,1320],[1000,1850],[760,1380],[840,1620],[920,1690]],(roll,total)=>{
    const extra=roll*15/100;
    return calculate(`Practice with the 172S takeoff note for dry grass. Paved ground roll is ${feet(roll)}, total to clear 50 ft is ${feet(total)}. Add 15% of ground roll. What’s the new total?`,
      measure(total+extra,"Total distance","ft"),
      "Take 10% of the ground roll, then add half that amount. Add this same extra distance to the published total.",
      `${roll/10} + ${roll/20} = ${feet(extra)}. ${num(total)} + ${extra} = ${feet(total+extra)}.`,
      "The extra distance is on the ground. These sample numbers isolate one correction. Use the applicable chart and conditions for a real flight.",
      ["grass","Roll",feet(roll),"Total",feet(total),roll,total],false,{
        [Math.ceil(total*115/100)]:"You applied the grass correction to the entire distance. Only the ground roll grows by 15%.",
        [roll+extra]:"That’s the new ground roll. The total also includes the distance in the air to clear 50 feet.",
        [extra]:"That’s the extra distance on grass. Add it to the starting total."
      });
  }),
  windRoll:cases([[1600,9],[1500,-6],[1800,-2],[2000,18],[1900,-4],[1200,-10],[1550,9],[1400,-8]],(calm,head)=>{
    const h=head>0,step=h?9:2,w=Math.abs(head),part=w/step,change=calm*part/10,dist=calm+(h?-change:change);
    return calculate(`Use the example 172S short-field takeoff note. Calm distance is ${feet(calm)}. With ${kt(w)} of ${h?"headwind":"tailwind"} along the runway, what’s the adjusted distance?`,
      measure(dist,"Distance","ft"),
      "For this chart, take off 10% per 9 kt of headwind. Add 10% per 2 kt of tailwind, up to the chart’s 10 kt tailwind limit.",
      `${w} ÷ ${step} = ${part}. Apply ${part*10}% ${h?"less":"more"}. ${num(calm)} ${h?"−":"+"} ${change} = ${feet(dist)}.`,
      "Use the wind component along the runway. These figures are for practice. Check the airplane’s chart and keep a margin for actual conditions.",
      ["wind-roll","Calm",feet(calm),h?"Headwind":"Tailwind",kt(w),calm,head],false,{
        [calm+(h?change:-change)]:"Check the direction. A headwind shortens the takeoff distance. A tailwind lengthens it.",
        [change]:"That’s the correction in feet. Apply it to the calm distance."
      });
  }),
  // AIM 2-1, caution zone, and 2-3, runway distance remaining signs.
  caution:cases([
    [3000],[4700],[6000],[2800],
    [4300],[4000],[3500],[2200],
    [2500],[3800],[3600],[3200]
  ],length=>{
    const half=length/2,end=Math.min(2000,half);
    return calculate(`At night you land on a ${num(length)} ft instrument runway with standard edge lighting. How many feet at the far end have yellow edge lights facing you?`,
      measure(end,"Yellow zone","ft"),
      "Compare half the runway with 2,000 ft. Use the shorter distance.",
      `${num(length)} ÷ 2 = ${feet(half)}. ${half===2000?"The two limits agree.":"The last "+feet(end)+" are yellow."}`,
      "The yellow edge lights mark a caution zone. Centerline lights have a different color pattern.",
      ["caution","Runway",feet(length),"Lights","Edge",length],false,half===2000?{
        [length]:"Both limits describe the same stretch at the far end. Count it once."
      }:{
        [Math.max(2000,half)]:half>2000?"Half this runway is longer than the 2,000 ft cap.":"The 2,000 ft limit would cover more than half of this runway."
      });
  }),
  distanceSign:cases([[4,200],[3,100],[1,300],[2,400],[5,500],[6,900],[7,600],[8,700]],(sign,passed)=>{
    const ft=sign*1000;
    return calculate(`On rollout you pass a black sign with a white ${sign}. About ${feet(passed)} farther along, roughly how much runway remains?`,
      measure(ft-passed,"Remaining","ft"),
      "Read a runway distance remaining sign in thousands of feet. Subtract what you’ve used since passing the sign.",
      `${sign} × 1,000 = ${feet(ft)}. ${num(ft)} − ${passed} ≈ ${feet(ft-passed)}.`,
      "Treat signs as position cues. Placement can vary, so don’t plan a stop right at the limit.",
      ["remaining","Sign",String(sign),"Past it",feet(passed),sign,passed],true,{
        [ft]:"That’s the estimate at the sign. You’ve used more runway since then.",
        [ft+passed]:"The sign shows how much is left. The number gets smaller as you roll."
      });
  }),
  // PHAK 11. An approximate dynamic hydroplaning speed, never a threshold of safety.
  hydro:cases([[36],[25],[49],[64],[35],[48],[24],[63]],psi=>{
    const speed=Math.round(9*Math.sqrt(psi));
    return calculate(`A wet-runway example gives ${psi} psi for the main tires. Using 9 × √pressure, about what speed in knots do you get for dynamic hydroplaning?`,
      measure(speed,"Speed","kt",{decimal:true,tolerance:1}),
      "Look for a nearby square. For example, 6 × 6 is 36. Multiply the square root of the pressure by 9.",
      `9 × √${psi} ≈ ${kt(speed)}`,
      "This is a rough warning, never a safe-speed target. Braking can be poor below this speed, and hydroplaning can persist as you slow.",
      ["hydro","Pressure",psi+" psi","Surface","Wet",psi],true,{
        [Math.round(Math.sqrt(psi))]:"That’s the square root. Multiply it by 9 to estimate the speed in knots."
      });
  }),
  // 14 CFR 91.409(b). No prior extension. An annual counts toward the 100-hour requirement.
  service:cases([[84],[93],[75],[99],[100],[83],[66],[91]],hours=>calculate(
    `A school supplies both the airplane and paid instructor. It’s been ${hours} hours in service since the last annual reset the inspection clock. How many hours of instruction remain before the 100-hour limit?`,
    measure(100-hours,"Hours left","h"),
    "An annual can satisfy the required 100-hour inspection. Take the time in service since that inspection away from 100.",
    `100 − ${hours} = ${100-hours} h`,
    "The extra time allowed to reach an inspection facility isn’t teaching time. A routine 100-hour inspection doesn’t reset the annual deadline.",
    ["service","Since annual",hours+" h","Interval","100 h",hours],false,{
      [110-hours]:"The ten-hour allowance is for getting to an inspection facility. Don’t add it to the lesson schedule."
    })),
  // 14 CFR 91.155, Class E below 10,000 ft MSL. Actual clearance at the
  // airplane, not a remote station's reported height above its own surface.
  beneath:cases([[6900,6500],[3100,2500],[5200,4500],[5800,5500],[9450,9000],[2900,2000],[8650,8500],[4250,3500]],(base,alt)=>{
    const diff=base-alt-500,amount=Math.abs(diff),result=diff>0?"Extra":"Short";
    return enter(`In Class E below 10,000 ft MSL under basic VFR, you’re directly beneath a flat cloud base at ${feet(base)} MSL. You’re at ${feet(alt)} MSL. Compared with the required clearance below, how many feet extra or short are you?`,
      feet(amount)+" "+result.toLowerCase(),[measure(amount,"Difference","ft").field,direction("Margin",result,["Extra","Short"])],
      "Subtract the altitude of the airplane from the local cloud base to find your gap. Compare that gap with 500 feet.",
      `${num(base)} − ${num(alt)} = ${feet(base-alt)}. That’s ${feet(amount)} ${result.toLowerCase()}.`,
      "That checks only the gap above you. Verify visibility, other clouds, terrain and obstacles too. Give changing bases plenty of room.",
      ["beneath","Cloud",feet(base),"Altitude",feet(alt),base,alt],false,{
        [base-alt]:"That’s the actual gap. How does it compare with 500 feet?"
      });
  }),
  // FAA Chart Users' Guide, VFR Terms and Symbols, obstacles.
  obstacle:cases([[2049,1105],[1810,320],[1540,490],[2320,1290],[776,245],[4040,950],[920,450],[7520,475]],(top,height)=>calculate(
    `A sectional marks an obstacle ${top} (${height}). About what’s the ground elevation at its base, in feet MSL?`,
    measure(top-height,"Ground","ft MSL"),
    "The top number is the elevation of the top above sea level. Take away the structure’s height above the ground in parentheses.",
    `${num(top)} − ${num(height)} = ${feet(top-height)} MSL`,
    "Think of two rulers, one starting at the ground and one at sea level. Use the top elevation for obstacle planning, and allow for guy wires.",
    ["obstacle","Top MSL",feet(top),"Height AGL",feet(height),top,height],false,{
      [top]:"That’s where the top sits above sea level. Work down the height of the structure.",
      [height]:"The number in parentheses is measured up from the ground. Subtract it from the elevation of the top."
    })),
  // PHAK 5. Separate the loads of a level turn from stall speed and bank.
  liftNeed:cases([[2100,60],[2000,45],[2000,30],[1800,60],[1500,45],[2400,30],[2350,60],[2500,45],[1800,30]],(weight,bank)=>{
    const pct=bank===60?100:bank===45?40:15;
    const extra=weight*pct/100,amount=weight+extra;
    const ideal=weight/Math.cos(bank*Math.PI/180);
    return calculate(`A ${pounds(weight)} airplane holds altitude in a steady, coordinated ${bank}° bank. ${bank===60?"How":"About how"} much lift does it need?`,
      measure(amount,"Total lift","lb",{decimal:true,grouped:true,range:bank===60?[amount,amount]:[amount-10,Math.round(ideal)+10]}),
      "A level turn takes about 15% extra lift at 30°, 40% extra at 45° and twice the lift at 60°.",
      bank===60?`2 × ${num(weight)} = ${pounds(amount)}`:
        `${pct}% of ${num(weight)} ≈ ${pounds(extra)}\n${num(weight)} + ${num(extra)} ≈ ${pounds(amount)}`,
      `Only part of the tilted lift acts straight up. ${bank===60?"At 60° exactly half does.":`Weight divided by the cosine of the bank gives about ${pounds(Math.round(ideal))} here.`} If you let the airplane unload, this level-turn shortcut no longer applies.`,
      ["lift-need","Weight",pounds(weight),"Bank",bank+"°",weight,bank,amount],bank!==60,{
        [weight]:"That much lift balances the weight with wings level. In a bank, some lift goes into the turn. Increase total lift to hold altitude.",
        ...(bank!==60?{[extra]:"That’s the extra lift. Add it to the wings-level requirement."}:{})
      });
  }),
  // Use angles to the horizon in a side view with no wind.
  attack:cases([[4,-3],[7,2],[-2,-5],[5,0],[6,-4],[1,-6],[4,3],[-1,-4],[8,4],[0,-3]],(chord,track)=>{
    const say=a=>a?`${Math.abs(a)}° ${a>0?"above":"below"} the horizon`:"on the horizon";
    const angle=chord-track;
    return calculate(`In still air the wing’s chord points ${say(chord)}. The airplane’s path points ${say(track)}. What’s the angle of attack in this side view?`,
      measure(angle,"Angle of attack","°"),
      "Compare the chord with the flight path. If they’re on opposite sides of the horizon, add the angles. On the same side, take the difference.",
      `${chord}° − ${track<0?"("+track+"°)":track+"°"} = ${angle}°`,
      "Relative wind flows opposite your path through the air. A wing can meet the air at a positive angle even as the airplane descends nose low.",
      ["attack","Chord",chord+"°","Path",track+"°",chord,track],false,{
        ...(track?{[Math.abs(chord)]:"That measures the chord against the horizon. Use the flight path as your reference instead."}:
          {0:"The airplane is flying level. The chord is tilted above that path, so the angle between the two lines is still positive."}),
        ...(chord&&track&&Math.abs(chord+track)!==angle?{[Math.abs(chord+track)]:chord*track<0?
          "The horizon lies between the two lines. Count the degrees on both sides.":
          "Both lines are on the same side of the horizon. Measure the gap between them."}:{})
      });
  }),
  // NASA Glenn wing geometry, using projected planform area.
  aspect:cases([[32,128],[30,150],[36,144],[35,175],[24,96],[28,112],[40,160],[42,210]],(span,area)=>{
    const chord=area/span,value=span/chord;
    return calculate(`A wing spans ${feet(span)} from tip to tip and covers ${area} square feet in plan view. What’s its aspect ratio?`,
      measure(value,"Aspect ratio","",{decimal:true}),
      "Divide area by span first. That gives the width of an equal-area rectangular wing. Count how many of those widths fit across the span.",
      `${area} ÷ ${span} = ${feet(chord)}\n${span} ÷ ${chord} = ${value}`,
      "This is the same as span squared divided by area. For the same area, a longer, narrower wing has a higher aspect ratio. The units cancel.",
      ["aspect","Span",feet(span),"Area",area+" ft²",span,chord],false,{
        [chord]:"You found the average chord in feet. Now divide the span by that chord to get the ratio.",
        [span*span]:"That’s the span squared. Divide it by the wing area."
      });
  }),
  // Moments about the CG in the pitch plane. Only the balance of moments is modeled.
  balance:cases([
    [240,12,1],[180,15,-1],[450,15,1],[320,16,-1],
    [400,20,-1],[210,14,1],[180,12,1],[360,12,-1],
    [375,15,1],[216,12,-1],[384,16,1],[120,12,-1]
  ],(moment,arm,sign)=>{
    const down=sign>0,size=moment/arm,dir=down?"Down":"Up";
    return enter(`A model airplane has a ${moment} lb-ft nose-${down?"down":"up"} moment. The tail acts straight up or down, ${arm} ft behind the CG. What tail force would balance it?`,
      `${size} lb ${dir.toLowerCase()}`,
      [{label:"Tail force (lb)",value:size},direction("Direction",dir,["Up","Down"])],
      "Picture a seesaw. The tail and nose move opposite ways. Divide the moment by the tail’s lever arm to find the force.",
      `${moment} lb-ft ÷ ${arm} ft = ${size} lb`,
      `Push the tail ${dir.toLowerCase()} and the nose tends to go ${down?"up":"down"}. The two moments now cancel. A longer lever does the same job with less force.`,
      ["balance","Moment",moment+" lb-ft","Arm",arm+" ft",sign,arm,size],false,{
        [moment]:"A moment includes the lever arm. Divide out the feet to find the pounds of force.",
        [moment*arm]:"The moment already includes the arm. Work backward from force times distance."
      });
  }),

  // PHAK 10. A minus sign describes which side of the datum the load sits on.
  signedLoad:cases([[20,15,25,40],[40,30,20,20],[15,20,12,50],[50,10,10,40],
                    [30,20,15,20],[20,25,30,30],[40,15,10,30],[25,20,20,50]],(front,f,aft,r)=>{
    const minus=front*f,plus=aft*r,moment=plus-minus;
    return calculate(`Two loads sit on opposite sides of the datum. Put ${front} lb at station −${f} in and ${aft} lb at +${r} in. What moment do they add together? Keep the sign.`,
      measure(moment,"Net moment","lb-in",{signed:true}),
      "Multiply each weight by its own arm. Opposite signs mean the moments work against each other. Keep the sign of the larger one.",
      `${front} × (−${f}) = −${num(minus)}\n${aft} × ${r} = ${num(plus)}\n${num(plus)} − ${num(minus)} = ${num(moment)} lb-in`,
      "Both bags add weight. A negative arm changes the sign of that bag’s moment, even though you’re loading it aboard.",
      ["signed-load","Forward",front+" lb","Aft",aft+" lb",f,r],false,{
        [plus+minus]:"The forward bag has a negative arm. Its moment cancels part of the positive moment.",
        [-moment]:"The negative station is forward of the datum. Check which bag produces the larger turning effect."
      });
  }),
  // Choose ratios which leave a simple fraction of the final weight.
  fuelCg:cases([[2200,40,200,48],[2100,42,100,52],[2100,43,100,33],[1980,40,180,50],
                [2310,44,110,34],[2400,41,200,52],[1860,42,60,57],[2100,44,100,24]],(weight,cg,burn,arm)=>{
    const after=weight-burn,fraction=after/burn,distance=Math.abs(cg-arm),forward=arm>cg;
    const newCG=cg+(cg-arm)/fraction;
    return calculate(`Takeoff weight is ${pounds(weight)} with the CG at ${cg} in. You burn ${pounds(burn)} of fuel from station ${arm} in. Where is the landing CG? All arms are aft of the datum.`,
      measure(newCG,"CG at landing","in",{decimal:true}),
      "Move the CG away from the fuel you used. Divide the fuel burned by the landing weight and move that fraction of the gap between tank and old CG.",
      `${num(weight)} − ${burn} = ${pounds(after)}\n${burn} ÷ ${num(after)} = 1/${fraction}\n${cg} ${forward?"−":"+"} (${distance} ÷ ${fraction}) = ${newCG} in`,
      `The fuel was ${forward?"behind":"ahead of"} the CG, so the CG moved ${forward?"forward":"aft"}. Check the weight and CG envelope throughout the flight.`,
      ["fuel-cg","Old CG",cg+" in","Fuel arm",arm+" in",cg,arm,newCG],false,{
        [cg]:"Think about where the fuel came from. A tank offset from the CG changes the balance as it empties.",
        [Number((2*cg-newCG).toFixed(1))]:"That moves the CG toward the tank. Removing fuel shifts the CG away from that tank.",
        [distance/fraction]:"That’s the amount of CG travel. Apply it to the original CG, away from the fuel you burned."
      });
  }),
  // C172S normal category, ramp and takeoff weights are different limits.
  taxi:cases([
    [2558,4],[2554,8],[2557,5],[2550,8],
    [2553,7],[2556,3],[2548,6],[2558,7],
    [2558,3],[2548,5],[2556,5],[2545,4]
  ],(ramp,burn)=>{
    const takeoff=ramp-burn,limit=2550,diff=takeoff-limit,over=diff>0;
    return enter(`Your example 172S weighs ${pounds(ramp)} on the ramp. Start and taxi use ${burn} lb. At takeoff, how far over or under the normal-category ${pounds(limit)} limit would you be?`,
      `${Math.abs(diff)} lb ${over?"over":"under"}`,
      [{label:"Difference (lb)",value:Math.abs(diff)},direction("Result",over?"Over":"Under",["Over","Under"])],
      "Subtract fuel actually used before takeoff. Compare the resulting weight with the takeoff limit.",
      `${num(ramp)} − ${burn} = ${pounds(takeoff)}\n${num(takeoff)} − ${num(limit)} = ${diff} lb`,
      `The ${pounds(2558)} ramp limit doesn’t change the takeoff limit. Use actual fuel burned. ${over?"Fix the loading before takeoff.":"Being under the takeoff limit still leaves the CG, landing weight and runway to check."}`,
      ["taxi-weight","Ramp",pounds(ramp),"Used",pounds(burn),ramp,burn,limit],false,{
        [takeoff]:"You found the takeoff weight. How far is it from the limit?",
        ...(Math.abs(ramp-limit)!==Math.abs(diff)?{[Math.abs(ramp-limit)]:"That compares ramp weight with the takeoff limit. First subtract what you burned."}:{})
      });
  }),
  // C172S short-field landing table. The takeoff correction uses a different percentage.
  grassLanding:cases([[500,1200],[600,1500],[520,1260],[480,1180],[640,1560],[560,1380],[400,1160],[540,1340]],(roll,total)=>{
    const extra=roll*45/100;
    return calculate(`Practice with the 172S short-field landing note for dry grass. Paved roll is ${feet(roll)}, total from 50 ft is ${feet(total)}. Add 45% of the roll. What’s the new total?`,
      measure(total+extra,"Total distance","ft"),
      "Take half the roll and subtract one tenth of that half. That gives 45% of the roll. Add it to the total.",
      `${roll/2} − ${roll/20} = ${feet(extra)}\n${num(total)} + ${extra} = ${feet(total+extra)}`,
      "The grass affects the ground segment. Use the applicable landing chart, including its conditions. These rounded distances are for practice.",
      ["grass-landing","Roll",feet(roll),"Total",feet(total),roll,total],false,{
        [total+total*45/100]:"You applied the percentage to the whole distance, including the part in the air. Use the ground roll.",
        [total+roll*15/100]:"That’s the 15% takeoff correction. This example uses the landing chart’s 45% of ground roll.",
        [roll+extra]:"That’s the corrected roll. Include the distance from 50 feet to touchdown too.",
        [extra]:"You found the extra feet. Add them to the original total from 50 feet."
      });
  }),
  isaOffset:cases([[4000,18],[3000,2],[6000,17],[5000,-2],[8000,8],[7000,-3],[2000,13],[10000,-11]],(h,oat)=>{
    const standard=15-2*h/1000,diff=oat-standard;
    return enter(`At ${feet(h)} pressure altitude the outside air is ${oat}°C. About how many degrees warmer or cooler is that than the standard atmosphere?`,
      `${Math.abs(diff)}°C ${diff>0?"warmer":"cooler"}`,
      [{label:"Difference (°C)",value:Math.abs(diff),decimal:true,tolerance:.55},direction("Result",diff>0?"Warmer":"Cooler",["Warmer","Cooler"])],
      "Find standard first. Start at 15°C and take off about 2°C per thousand feet. Compare the thermometer with that number.",
      `15 − ${2*h/1000} = ${standard}°C\n${oat} − ${standard<0?"("+standard+")":standard} = ${diff}°C`,
      `At the same pressure, ${diff>0?"warmer air is less dense, so density altitude is higher":"cooler air is denser, so density altitude is lower"}. Compare conditions with the airplane’s performance charts.`,
      ["isa-offset","Pressure alt.",feet(h),"Outside",oat+"°C",oat,standard],true,{
        ...(Math.abs(standard)!==Math.abs(diff)?{[Math.abs(standard)]:`Standard temperature here is about ${standard}°C. How far is ${oat}°C from that value?`}:{})
      });
  }),
  localTime:cases([[2,0,7],[15,0,6],[4,45,5],[0,15,8],[5,30,4],[7,15,7],[22,10,5],[3,20,4]],(h,m,off)=>{
    const utc=60*h+m,local=utc-60*off,mins=local+1440,day=local<0?"Friday":"Saturday";
    return enter(`A forecast period starts at ${time(utc)}Z Saturday. The airport uses UTC−${off} on this date. What local time and day does it start?`,
      time(mins)+" "+day,[clockEntry(mins,true).field,direction("Local day",day,["Friday","Saturday"])],
      "With a negative offset, subtract hours from Zulu to get local time. Count back into the previous day if you cross midnight.",
      `${time(utc)}Z − ${off} h = ${time(mins)} local, ${day}`,
      "Check the offset at the airport on the date in question. Daylight saving time can change it.",
      ["local-time","Saturday",time(utc)+"Z","Offset","UTC−"+off,utc,off],false,{
        [Number(time(utc+60*off))]:"That adds hours. A negative offset puts the local clock behind Zulu."
      });
  }),
};
