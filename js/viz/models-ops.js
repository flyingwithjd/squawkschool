import { dim, ink, gold, red, green, muted, num, digits, many, line, path, box, dot, group, label, arrow, tick, choice, range, trial } from "./plot.js?v=9342e66129";
import { metal, steel, edge, shadow, bracket, badge, aircraft, pine, ridges, hangar } from "./drafting.js?v=9342e66129";
import { cutback,nightTaxi,routeFork } from "./airport-art.js?v=9342e66129";

export const available = {
  source:"AIM 4-3-10 · Start offset measured from the near end. No other distance reductions assumed.",
  controls:[choice("start","Start",["Full","B +900","C +1,500"]),range("cut","Closed at far end",0,1500,500,1000,v=>num(v)+" ft")],
  scene({start,cut}) {
    const off=[0,900,1500][start], feet=5000-off-cut, minimum=3200;
    return {art:cutback(5000,off,cut,true,minimum),desc:`5,000 ft runway. ${num(off)} ft behind and ${num(cut)} ft closed ahead. ${num(feet)} ft left. ${num(minimum)} ft needed.`,
      title:`${num(feet)} ft · ${feet<minimum?"below your minimum":"meets your distance minimum"}`,
      why:`You need ${num(minimum)} ft. From 5,000 ft, subtract ${num(off)} ft behind you and ${num(cut)} ft closed ahead. ${feet<minimum?"Decline this departure.":"Check climb and obstacle clearance separately."} The controller can give you the distance to the runway end. Check airport notices (NOTAMs) and published takeoff distances before counting on all of it.`};
  },
  check(n) {
    const full=5000+(n%4)*300+50*(Math.floor(n/12)%10), off=n%2?900:1500, cut=[800,1000,1200][n%3];
    const remaining=full-off-cut;
    const value=q=>num(q)+" ft";
    const skippedStart=[value(full-cut),"That’s the length from the near end. Your takeoff starts farther down."];
    const skippedClosure=[value(full-off),"That reaches the original end. Part of that pavement is closed."];
    const repeatedStart=[value(remaining-off),"That subtracts the distance behind you twice."];
    const repeatedClosure=[value(remaining-cut),"That counts the far-end closure twice."];
    const errors=[[skippedStart,skippedClosure],[skippedStart,repeatedStart],[repeatedStart,repeatedClosure],[skippedClosure,repeatedClosure]];
    return trial(cutback(full,off,cut,false),`Runway 9 is ${value(full)} long. Start ${value(off)} from the near end. The last ${value(cut)} is closed.`,
      `Runway 9 is ${value(full)} long. Tower offers a start at ${off===900?"Bravo":"Charlie"}, ${value(off)} past the near end. The last ${value(cut)} is closed. How much runway is usable from that intersection?`,value(remaining),
      `${num(full)} − ${num(off)} − ${num(cut)} = ${value(remaining)}. Confirm the intersection distance with ATC. Check the closure and any shorter declared distances before accepting.`,
      ...errors[(n+Math.floor(n/4))%4]);
  }
};

const z=m=>digits(Math.floor((m+1440)/60)%24)+digits((m+1440)%60)+"Z";
const minute=m=>m<0?"22 "+z(m):"23 "+z(m);
function timeStrip(arr,pre,post,span,explore=false) {
  const x=m=>180+m*1.3;
  const first=Math.max(arr,-pre),last=Math.min(arr+span,post);
  const overlap=Math.max(0,last-first);
  const status=overlap?overlap+" min overlap":"No overlap";
  const bar=(a,b,y,fill,stroke)=>box(x(a),y,x(b)-x(a),17,fill,stroke,2);
  const times=(y,title,a,b,color)=>box(8,y,344,28,shadow,edge,4)+
    label(17,y+19,title,color,"start",15)+label(341,y+19,minute(a)+" – "+minute(b),ink,"end",16);
  // In the check, the student must apply a change to the original plan.
  // Only Explore gives a duration or connects the two bars visually.
  return {art:label(12,19,"RWY 9/27 CLSD",red,"start")+
    label(348,19,explore?status:"NOTAM · UTC",explore&&overlap?gold:dim,"end")+
    times(28,"Closed",-pre,post,red)+
    label(24,76,"Day 22",dim,"start")+label(336,76,"Day 23",dim,"end")+label(180,76,"Midnight",ink)+
    many(5,i=>line(x(i*60-120),81,x(i*60-120),139,i===2?metal:edge,1,"3 4")+
      label(x(i*60-120),158,["22Z","23Z","00Z","01Z","02Z"][i],i===2?ink:dim))+
    many(17,i=>line(x(-120+15*i),107,x(-120+15*i),i%2?111:114,steel,1))+
    line(x(-120),107,x(120),107,steel)+bar(-pre,post,85,"#532d2d",red)+
    many(Math.floor((pre+post)/10),i=>line(x(-pre+10*i+2),100,x(-pre+10*i+8),87,"#fc8768aa",1.4))+
    bar(arr,arr+span,119,"#b58835",gold)+
    (explore&&overlap?box(x(first),84,x(last)-x(first),53,"#ffc66d4d",ink,1):"")+
    times(168,explore?"Plan":"Original",arr,arr+span,gold),
    desc:`Closed from day ${minute(-pre)} through day ${minute(post)}. Expected use from day ${minute(arr)} to ${minute(arr+span)}.`+
      (explore?" "+status+".":""),overlap};
}
export const closure = {
  source:"AIM 5-1-3 · Simplified NOTAM. Times show the day of the month and UTC. Yellow marks the planned use.",
  controls:[range("arr","Start of runway use",-105,105,5,-45,minute)],
  scene({arr}) {
    const {art,desc,overlap:conflict}=timeStrip(arr,40,45,15,true);
    return {art,desc,title:conflict?"The closure overlaps your plan":"Outside the listed closure",
      why:`Runway 9/27 closes at 2320Z on the 22nd until 0045Z on the 23rd. You plan to use it from ${minute(arr)} to ${minute(arr+15)}. ${conflict?"Pick another runway or wait for confirmed reopening.":"All 15 minutes fit outside the listed closure. Allow for delays and verify runway status."}`};
  },
  check(n) {
    const pre=[20,40,60][n%3], post=25+(n%4)*10, span=15;
    const at=[-pre-5,post-10,-pre-35,post+15][n%4];
    // The diagram shows the original schedule. The pilot must reassess
    // the changed plan, including the other side of midnight.
    const shift=[-20,20,25,-20,-5,5,10,-10][n%8];
    const start=at+shift, end=start+span;
    const i=end<=-pre?1:start>=post?2:0;
    const {art,desc}=timeStrip(at,pre,post,span);
    const choices=[
      ["Part of the use falls during closure","Compare both ends of the revised window."],
      ["All use comes before the closure","Compare the revised end of use with the closure start."],
      ["All use comes after the closure","Compare the revised start of use with the scheduled reopening."]];
    return trial(art,desc,`A NOTAM closes Runway 9/27 from ${z(-pre)} on the 22nd to ${z(post)} on the 23rd. You need it for 15 minutes from ${z(at)} on the ${at<0?"22nd":"23rd"}. What if you start ${Math.abs(shift)} minutes ${shift>0?"later":"earlier"}?`,choices[i][0],
      `Your new window is ${minute(start)} to ${minute(end)}. The closure runs from ${minute(-pre)} to ${minute(post)}. ${!i?"Even a brief overlap calls for a new plan.":"Allow for delays and verify runway status."}`,
      ...choices.filter((_,j)=>i!==j));
  }
};

function timeCard(last,interval,now,duration,mark) {
  const time=h=>h.toLocaleString("en-US",{minimumFractionDigits:1,maximumFractionDigits:1});
  const end=now+duration,due=last+interval;
  // One half-hour per interval. The departure and due marks stay put
  // as the learner changes the duration of this flight.
  const x=t=>26+(t-now)*61.6;
  const excess=end>due, status=excess?red:gold;
  const margin=end===due?"Due on return":time(Math.abs(end-due))+(excess?" h over":" h left");
  return {art:label(12,21,"RECURRING AD",dim,"start")+label(347,21,`Every ${interval} h`,gold,"end")+
    box(10,33,340,69,"#132236",edge,4)+line(10,67,350,67,edge)+line(189,33,189,102,edge)+
    label(22,56,"Last action",dim,"start")+label(337,56,time(last)+" h",ink,"end")+
    label(22,90,"Time in service",dim,"start")+label(337,90,time(now)+" h",ink,"end")+
    (mark?label(26,126,"Now",dim)+label(x(due),126,"Due "+time(due),red)+
      line(26,149,334,149,steel)+many(11,i=>line(x(now+i*.5),149,x(now+i*.5),i%2?156:161,steel))+
      line(x(now),149,x(Math.min(due,end)),149,gold,6)+
      (excess?line(x(due),149,x(end),149,red,6):"")+
      line(x(due),132,x(due),162,red,2)+tick(x(now),149,4)+tick(x(end),149,6,status)+
      label(12,188,"Return "+time(end)+" h",ink,"start",16)+label(348,188,margin,status,"end",16):
      bracket(14,120,332,32,7,steel)+label(180,142,"Next due                ?",dim)+
      label(180,186,`Planned  +${duration.toFixed(1)} h`,gold)),
    desc:`Repeat every ${interval} hours in service. Last ${time(last)}. Current ${time(now)}. Flight adds ${duration.toFixed(1)}.`+
      (mark?" Due at "+time(due)+". Return at "+time(end)+". "+margin+".":"")};
}
export const directive = {
  source:"14 CFR 39.7 and 91.417 · Fictional directive on an affected part. No extension in this example.",
  controls:[range("duration","Planned time in service",.5,5,.5,3,v=>v.toFixed(1)+" h")],
  scene({duration}) {
    const spare=2.5-duration;
    return {...timeCard(1405,50,1452.5,duration,true),title:spare>0?spare.toFixed(1)+" h left after flight":spare===0?"Exactly due on return":"Would exceed the AD limit",
      why:`This AD requires inspection every 50 hours. The next one is due at 1,405 + 50 = 1,455 hours. At 1,452.5 hours you have 2.5 hours left for your ${duration.toFixed(1)}-hour flight. ${spare<=0?"Plan maintenance before committing to this trip. There’s no allowance here for extra flying.":"Allow for a delay or diversion. Verify applicability and the actual compliance method in the records."}`};
  },
  check(n) {
    const last=1040+n%11*19+.3, interval=[25,50,100][n%3];
    // Even and odd tenths avoid a rounded zero margin. Explore includes
    // the distinct case of coming exactly due at landing.
    const remaining=(12+2*(n%18))/10, dur=(17+2*((n*7)%13))/10;
    const now=last+interval-remaining;
    const {art,desc}=timeCard(last,interval,now,dur,false);
    const r=h=>Math.abs(h).toFixed(1)+" h "+(h<0?"overdue":"left");
    const spare=remaining-dur;
    const before=[r(remaining),"That’s your margin before departure."];
    const twice=[r(spare-dur),"That uses the planned time twice."];
    const borrow="Check the whole hours as you add or subtract tenths.";
    const errors=[[before,twice],[before,[r(spare+1),borrow]],[twice,[r(spare-1),borrow]]];
    return trial(art,desc,`An AD inspection repeats every ${interval} hours in service. It was last done at ${num(last)} hours. You’re at ${num(now)} and plan ${dur} hours in the air. Where would the inspection stand at landing?`,r(spare),
      `Due at ${num(last+interval)} hours. Planned time is ${num(now)} + ${dur} = ${num(now+dur)} hours. ${spare<0?"This trip would exceed the limit. Resolve that before departure.":"Check that you have enough margin for a delay or diversion."}`,
      ...errors[n%3]);
  }
};

// Compare labeled fields in the lesson. In a check, read the entry
// as written, without a highlighted blank naming what was omitted.
function book(i,job,day,check=false) {
  const signature=path("M0 6Q18 -23 15 -15L12 5M1 -1L18 -4M24 2v-2 M34 4L39 -14M34 4L50 -6M47 3L53 -17M56 1Q62 -8 65 -1L65 2Q71 -12 73 -15L68 0Q65 5 77 -2T76 2Q85 1 90 -2",metal,1.4);
  const signed=i!==1, dated=i!==2, certified=i!==3;
  const date=`12 APR 20${day}`, cert="A&P 1234567";
  const blank="—";
  const fields=[
    ["DATE",dated?date:blank],
    ["WORK",job],
    ["SIGNATURE",signed?"A. Hale":blank],
    ["CERTIFICATE",certified?cert:blank]
  ];
  const record=box(19,13,329,174,"#142337",steel,5)+
    many(6,j=>dot(26,28+j*28,4,shadow,steel)+line(12,28+j*28,26,28+j*28,metal,2))+
    line(40,13,40,186,muted,.9)+label(51,38,"MAINTENANCE RECORD",gold,"start",15)+
    label(334,38,"N72SS",metal,"end")+
    many(4,j=>line(40,48+32*j,347,48+32*j,edge,.95));
  if(check){
    const order=`Work order ${1400+day}`;
    return {art:record+label(51,70,order,dim,"start",14)+
      (dated?label(333,70,date,ink,"end",14):"")+
      label(51,102,job,ink,"start")+
      label(51,134,"Mechanic  A. Hale",ink,"start")+
      (certified?label(333,134,cert,ink,"end",14):"")+
      (signed?group(`<g class="mx-signature">${signature}</g>`,52,170):""),
      desc:[order,dated&&date,job,"Mechanic A. Hale (printed)",certified&&cert,signed&&"Signed A. Hale"].filter(Boolean).join(". ")+"."};
  }
  return {art:record+fields.map(([field,v],j)=>{
      const y=70+32*j;
      return (v===blank?box(45,y-19,297,26,"#35291d",gold,4):"")+
        label(51,y,field,v===blank?gold:dim,"start",15)+
        (j===2&&signed?group(signature,238,y):label(333,y,v===blank?"Missing":v,v===blank?gold:ink,"end",15));
    }).join(""),
    desc:`Maintenance entry on N72SS. ${fields.map(([k,v])=>k+" "+(v===blank?"blank":v)).join(". ")}.`};
}
const jobs=["Replaced nose tire","Replaced oil filter","Changed engine oil","Replaced taxi lamp"];
export const logbook = {
  source:"14 CFR 43.7, 43.9 and 91.407 · Simplified paper log. One authorized mechanic did the work and is making the entry.",
  controls:[choice("rec","Compare entries",["Entry 1","Entry 2","Entry 3"])],
  scene({rec}) {
    return {...book([1,3,0][rec],jobs[rec],25),
      title:["Where’s the signature?","Certificate details are missing","Entry fields present"][rec],
      why:["The entry for the new nose tire lists a certificate number, but the mechanic hasn’t signed. Resolve that before flying.",
        "The mechanic signed the oil filter entry. You still need the signer’s certificate number and type.",
        "This signed entry approves the oil change. You still have to verify the other records, inspections and condition of the airplane."][rec]};
  },
  check(n) {
    const k=1+n%3, {art,desc}=book(k,jobs[n%4],22+n%4,true);
    const opts=[["The mechanic’s signature","Look for a signature separate from the printed name."],
      ["The date work was completed","Look for the date the mechanic finished the job."],
      ["Certificate type and number","Check the approving mechanic’s certificate details."]];
    return trial(art,desc,`Maintenance entry. ${desc} What must the mechanic add before approving the work?`,opts[k-1][0],
      ["A printed name identifies the mechanic. The signature approves the work performed.",
        "The signature identifies who approved the work. You still need the date of completion.",
        "A work order number tracks the job. You also need the signer’s certificate type and number."][k-1],
      ...opts.filter((_,i)=>i!==k-1));
  }
};


function taxiData(rwy,call) {
  const other=rwy+18;
  const action=[`Hold short of Runway ${rwy}`,`Cross Runway ${rwy} at Bravo`,"Continue taxi via Bravo",`Cross Runway ${rwy===18?17:rwy+1} at Bravo`,`Cross Runway ${rwy} at Alpha`];
  return {art:nightTaxi(rwy),desc:`Tower open, facing two solid then two dashed yellow lines on Bravo. Sign ${rwy}–${other}.`,tx:action[call]};
}
export const taxi = {
  source:"AIM 2-3-5 and 4-3-18 · You’re on Bravo. These abbreviated calls from Ground are for you.",
  controls:[choice("call","Ground transmission",["Hold","Cross","Continue"])],
  scene({call}) {
    const pic=taxiData(9,call);
    const guidance=call===1?arrow(180,164,180,51,green,3.2):path("M109 156V148H137M251 156V148H223",red,2.65);
    return {...pic,art:pic.art+guidance+badge(180,189,["Stop short","Check, then cross","Stop and clarify"][call],call===1?green:red,167),title:"“"+pic.tx+".”",
      why:["Read back the hold and runway number. Keep the entire airplane on this side of the solid lines. Flashing yellow lights draw attention to the holding position.",
        "Read back the crossing. Check both directions and final, and resolve any conflict first. Cross until the whole airplane is beyond the far holding position marking.",
        "Stop on Bravo before the solid lines at Runway 9. “Continue taxi” doesn’t authorize a runway crossing. Ask Ground to clarify."][call]};
  },
  check(n) {
    const rwy=[9,16,4,12,7][n%5], call=[3,1,0,2,1,4,0][n%7];
    const {art,desc,tx}=taxiData(rwy,call);
    const opts=[["Stay short and ask for clarification","The clearance must match the pavement and instruction."],
      ["Read back, check traffic and cross","You need a crossing clearance for this runway."],
      ["Read back the hold and stop short","Check for an explicit hold instruction."]];
    const key=[2,1,0,0,0][call];
    return trial(art,desc,`On Bravo you face the solid side of the hold lines at Runway ${rwy}/${rwy+18}. Ground says, “${tx}.” The runway looks clear. What should you do?`,opts[key][0],
      ["Read back the hold with the runway number. Stop before any part of the airplane crosses the first solid line.",
        "Both the runway and the taxiway match. Read back the crossing, look both ways and check final. If clear, cross until the entire airplane is beyond the far hold line.",
        "“Continue taxi” gives no runway crossing authority. Hold on the solid side and ask Ground.",
        "The crossing instruction names a different runway. Stop, state your location and resolve the mismatch.",
        "The instruction is for Alpha. You’re on Bravo. Stop on the solid side and ask Ground for clarification."][call],
      ...opts.filter((_,j)=>j!==key));
  }
};

const hazard=["Ceiling falling near arrival","Initially 40 min to your daylight cutoff. Goal 55 min away, backup 20 min away","Pilot too tired before flight"];
function route(scene,k=-1) {
  const plan=["Wait one hour at the start","Consider the nearer airport","Defer the flight"][k]||"Compare the airports";
  return {art:routeFork(k,scene),desc:`${hazard[scene]}. ${plan}.${scene===1&&k===0?" Cutoff passed 20 minutes ago.":""}`};
}
export const chain = {
  source:"PHAK 2 & 17 · You’re still on the ramp. Your passenger is counting on arriving tonight.",
  controls:[choice("scene","New concern",["Weather","Daylight","Fatigue"]),choice("k","Your plan",["Wait 1 h","Shorten","Stop"],0)],
  scene({scene,k}){
    const options=[
      [["Set a decision time","The ceiling is falling near your destination. If you wait an hour, set a decision time and check fresh reports before committing to the flight."],
        ["A new destination","The ceiling is falling at your destination. A nearer airport may keep you clear of it. Recheck the whole route, fuel, trend and a way out."],
        ["Remove the deadline","The ceiling is falling near your destination. Arrange ground transport so the passenger’s deadline doesn’t pressure you into flying."]],
      [["The cutoff has passed","You started with 40 minutes to go. Waiting an hour put you 20 minutes past your daylight limit before takeoff. Defer this daylight flight."],
        ["Twenty minutes to spare","You have 40 minutes of daylight left. The original flight takes 55 minutes, the shorter one 20. Allow for taxi, delays and a go-around. Confirm fuel, weather, services and a ride before deciding."],
        ["Wait until tomorrow","Your 55-minute trip won’t fit in the 40 minutes before your cutoff. Waiting for daylight removes the pressure. Brief again before leaving."]],
      [["Still tired on the ramp","Waiting on the ramp for an hour doesn’t establish that you’re fit to fly. Get adequate rest and reassess."],
        ["A new route, the same tired pilot","A shorter leg still puts a fatigued pilot at the controls. Do not depart unfit."],
        ["Remove the hazard","You’re too tired to fly. Stay on the ground, get some rest and reassess your fitness before a fresh briefing."]]
    ];
    const [title,why]=options[scene][k];
    return {...route(scene,k),title,why};
  },
  check(n) {
    const i=n%3;
    const cases=[
      ["Clouds over the last mountain pass are lower than your minimum ceiling for crossing it. The destination is clear. What would justify reconsidering this route?",
        "New reports and forecasts meet your limits through the pass",
        "Check the full route again before deciding. The pass can be obscured while both airports are clear.",
        ["The destination reports improving visibility on final","The approach report tells you little about the pass."],
        ["ATC confirms flight following is available for the trip","Radar service can’t provide a visual route through cloud."]],
      ["Your daylight landing cutoff is in 40 minutes. Taxi takes 8 minutes, then the flight to your backup airport takes 20 minutes. How much time would you have left at landing?",
        "12 minutes in hand",
        "The 20-minute flight plus 8 minutes on the ground takes 28 minutes. That leaves 12 of the original 40 minutes. Recheck your margins, weather and fuel before accepting the change.",
        ["20 minutes in hand","Taxi uses daylight too."],["8 minutes in hand","That’s how long you expect to taxi."]],
      ["You’re fighting sleep on the ramp, but a passenger needs to arrive tonight. What should you do before flying as the only pilot?",
        "Get adequate rest and reassess your fitness",
        "Even a short flight calls for an alert pilot from engine start through landing.",
        ["Cut the flight time and arrange a ride","A route change leaves your fatigue untreated."],
        ["Use the autopilot to reduce the workload","Monitoring automation requires attention too."]],
      ["The ceiling at the destination has dropped below your limit. Your passenger suggests landing at the backup. What would make that a workable plan?",
        "A fresh briefing and fuel plan for the shorter route",
        "A shorter route may avoid the weather. Confirm the entire path, a safe way out and arrangements at the new airport.",
        ["A report of good visibility at the original destination","That doesn’t establish conditions on the revised route."],
        ["A fuel estimate for a nonstop trip to the original field","The shorter trip has its own weather, route and reserve requirements."]],
      ["Your daylight landing cutoff is in 40 minutes. The backup airport is 20 minutes away by air. To land 15 minutes before the cutoff, how soon must you take off?",
        "Within 5 minutes",
        "Allow 20 minutes of flight and 15 minutes of margin. That leaves 5 minutes for everything before takeoff. If there isn’t time, defer the flight.",
        ["Within 20 minutes","That would put you on the ground right at your cutoff."],
        ["Within 15 minutes","The 15 minutes are your arrival margin."]],
      ["You’re too tired to fly. Your passenger is also a pilot. Which arrangement would address that risk for tonight’s trip?",
        "A rested, qualified and current pilot takes the flight",
        "You can stay on the ground or travel as a passenger. The pilot taking over must be fit, authorized and prepared for the whole flight.",
        ["The passenger handles radio calls while you fly","Sharing the radio work still leaves you flying while fatigued."],
        ["The passenger handles cruise while you fly both ends","Takeoff and landing need your full attention."]]
    ];
    const [q,a,why,...wrong]=cases[n%cases.length],{art,desc}=route(i);
    return trial(art,desc,q,a,why,...wrong);
  }
};

function fall(start,time,rate,show) {
  const remaining=start-time*rate/60;
  const ground=164,x0=59,dx=15,x=x0+time*dx;
  // Time runs left to right. The vertical scale stays fixed while either
  // glide control moves. Test questions give only the entry height.
  const px=Math.min(.258,102/start), y0=ground-start*px,y=ground-remaining*px;
  const last=show?x:x0, ht=show?y:y0;
  const slope=Math.atan2(rate*px/60,dx)*180/Math.PI;
  const terrain=ridges(ground,36)+
    many(23,i=>pine(5+i*16,ground,.25+(i*5%11)/22))+
    hangar(8,ground,.87)+hangar(35,ground,.63)+
    pine(135,ground,1.1)+pine(144,ground,.84)+pine(284,ground,.67)+
    line(0,ground,360,ground,metal,1.2);
  const axis=many(11,i=>line(x0+i*dx,ground,x0+i*dx,ground+(i%5?4:8),i<=time?gold:steel,1.4))+
    line(x0,ground,x,ground,gold,2.3)+dot(x,ground,3.7,gold,shadow,1.1)+
    label(x0,190,"0 s",dim)+label(x0+5*dx,190,"5 s",dim)+label(x0+10*dx,190,"10 s",dim)+
    label(348,190,"Time "+time+" s",gold,"end");
  // Keep the same 400 ft column as the airplane descends. The split
  // aligns with its height and the two sections always add to the start.
  const lost=(y0+ht)/2, left=(ht+ground)/2;
  const measure=show?
    line(x0,y0,258,y0,muted,1,"4 4")+
    line(last,ht,258,ht,steel,1.15,"4 4")+
    line(last,ht,last,ground-5,gold,1,"2 4")+
    line(x0,y0,x,y,gold,2.2,"7 3")+
    (time?dot(x0,y0,3.6,shadow,gold,1.8):"")+
    (time?box(257,y0,13,ht-y0,"#6b3634",red,1):"")+
    box(257,ht,13,ground-ht,"#634e2e",gold,1)+line(252,ht,275,ht,ink,2)+
    label(313,lost-6,(start-remaining)+" ft",time?red:dim,"middle",17)+label(313,lost+16,"lost",dim)+
    label(313,left-6,remaining+" ft",gold,"middle",17)+label(313,left+16,"left",ink):
    line(x0,y0,x0,ground-4,steel,1,"3 5")+
    arrow(130,y0,212,y0+82*rate*px/(60*dx),gold,1.8)+badge(294,104,"? ft",gold,62);
  return {art:terrain+axis+measure+
    (show?aircraft(last,ht,88,-slope*.45):aircraft(last,ht,116,-slope*.45).repeat(2))+
    label(12,21,num(start)+" ft AGL",ink,"start")+
    label(348,21,`${num(rate)} ft/min down`,dim,"end"),
    desc:`Starting at ${start} ft AGL, descending ${rate} feet per minute for ${time} seconds.`+
      (show?` ${start-remaining} ft used. ${remaining} ft left above the ground.`:"")};
}
export const escape = {
  source:"AFH 18 · Height versus time in a steady glide. This example can’t tell you when a turnback would be safe.",
  controls:[range("time","Time in a steady glide",0,10,1,6,v=>v+" s"),range("rate","Assumed descent rate",600,1500,60,900,v=>num(v)+" ft/min")],
  scene({time,rate}) {
    const loss=time*rate/60;
    return {...fall(400,time,rate,true),title:`${loss} ft lost · ${400-loss} ft left`,
      why:`Start at 400 ft AGL. At ${num(rate)} ft/min you lose ${rate/60} ft each second. ${time===0?"Try six seconds. How much height would you spend looking inside?":time===6?`Six seconds is a tenth of a minute. Divide ${num(rate)} by 10 to get ${loss} ft lost.`:`${time} × ${rate/60} = ${loss} ft used.`} After a power loss on climbout, lower the nose promptly to protect airspeed. Choose a reachable landing area. Troubleshoot only if time permits.`};
  },
  check(n) {
    const start=[420,570,480,360][n%4]+5*(Math.floor(n/12)%10);
    const rate=[900,1200,600][n%3], time=4+n%6, perSecond=rate/60;
    const loss=perSecond*time, left=start-loss;
    const {art,desc}=fall(start,time,rate,false);
    const lost=[loss+" ft","That’s the height used. Subtract it from the starting height."];
    const one=[(start-perSecond)+" ft","That accounts for only one second."];
    const extra=[(left-perSecond)+" ft","That includes one extra second of descent."];
    const early=[(left+perSecond)+" ft","That stops one second early."];
    const errors=[[lost,one],[early,extra],[lost,extra],[one,early]];
    return trial(art,desc,`After a power loss, you start a steady glide at ${num(start)} ft AGL over level ground. You descend at ${num(rate)} ft/min for ${time} seconds. How much height remains?`,left+" ft",
      `${rate} ÷ 60 = ${perSecond} ft per second. In ${time} seconds you lose ${loss} ft. ${start} − ${loss} = ${left} ft. A delay at climb pitch can also cost airspeed.`,
      ...errors[(n+Math.floor(n/4))%4]);
  }
};
