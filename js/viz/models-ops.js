import { dim, ink, gold, red, green, muted, num, digits, many, line, path, box, dot, group, label, arrow, tick, choice, range, trial } from "./plot.js?v=9607af86fd";
import { metal, steel, edge, shadow, bracket, badge, aircraft, pine, ridges, hangar } from "./drafting.js?v=9607af86fd";
import { cutback,nightTaxi,routeFork } from "./airport-art.js?v=9607af86fd";

export const available = {
  source:"AIM 4-3 · Training diagram. Start offsets measured from the runway end. No other distance reductions assumed.",
  controls:[choice("start","Start",["Full","B +900","C +1,500"]),range("cut","Closed at far end",0,1500,500,1000,v=>num(v)+" ft")],
  scene({start,cut}) {
    const off=[0,900,1500][start], feet=5000-off-cut;
    return {art:cutback(5000,off,cut),desc:`5,000 ft runway. ${num(off)} ft behind and ${num(cut)} ft closed ahead.`,
      title:`${num(feet)} ft · ${feet<3200?"below your minimum":"meets your distance minimum"}`,
      why:`Your prebriefed minimum is 3,200 ft. Subtract both losses from 5,000 ft. Verify the current NOTAM, declared distances and intersection length with ATC. ${feet<3200?"Decline this departure.":"Check climb and obstacle clearance separately."}`};
  },
  check(n) {
    const full=5000+(n%4)*300, off=n%2?900:1500, cut=[800,1000,1200][n%3];
    const value=q=>num(q)+" ft";
    return trial(cutback(full,off,cut,false),`Runway ${value(full)}, start ${value(off)} from the near end. Last ${value(cut)} closed.`,
      "The tower offers this intersection on Runway 9 shortened. How much pavement remains for takeoff?",value(full-off-cut),
      `${num(full)} − ${num(cut)} − ${num(off)} = ${num(full-cut-off)} ft. Get clarification if your calculation disagrees with ATC.`,
      [value(full-off),"Include the closure ahead."],[value(full-cut),"Account for the pavement already behind you."]);
  }
};

const z=m=>digits(Math.floor((m+1440)/60)%24)+digits((m+1440)%60)+"Z";
const minute=m=>m<0?"22 "+z(m):"23 "+z(m);
function timeStrip(arr,pre,post,span) {
  const x=m=>180+m*1.12;
  return {art:label(13,21,"NOTAM   •   UTC",dim,"start")+label(347,21,"RWY 9/27 CLSD",red,"end")+
    box(10,32,340,37,shadow,edge,5)+label(180,56,`${minute(-pre)}  —  ${minute(post)}`,ink)+
    label(14,98,"22",dim,"start")+label(347,98,"23",dim,"end")+
    line(180,77,180,167,steel,1.5,"3 4")+label(180,94,"00Z",ink)+
    many(17,i=>line(x(-120+15*i),137,x(-120+15*i),i%2?142:149,steel,1))+
    line(x(-120),137,x(120),137,steel)+
    box(x(-pre),108,1.12*(pre+post),22,"#432324",red,2)+
    many(Math.floor((pre+post)/10),i=>line(x(-pre)+4+i*11.2,128,x(-pre)+10+i*11.2,110,"#fc8768aa",1.35))+
    box(x(arr),146,1.12*span,10,gold,gold,2)+line(x(arr),103,x(arr),162,gold,1.65)+
    label(180,187,`Use  ${minute(arr)}–${minute(arr+span)}`,gold),
    desc:`Closed from day ${minute(-pre)} through day ${minute(post)}. Expected use from day ${minute(arr)} to ${minute(arr+span)}.`};
}
export const closure = {
  source:"PHAK 14 · Fictional runway closure, day of month and UTC. Confirm actual status before use.",
  controls:[range("arr","Start of runway use",-105,105,5,-45,minute)],
  scene({arr}) {
    const conflict=arr+15>-40&&arr<45;
    return {...timeStrip(arr,40,45,15),title:conflict?"The closure overlaps your plan":"Outside the listed closure",
      why:conflict?"The runway closes at 2320Z and stays closed past midnight. Don’t plan any use during the closure. Pick another runway or wait for confirmed reopening.":"The full 15 minutes fit outside the listed closure. Allow for delays and verify updates. A scheduled ending time alone doesn’t prove the work is finished."};
  },
  check(n) {
    const pre=[20,40,60][n%3], post=25+(n%4)*10, span=15;
    const at=[-pre-5,post-10,-pre-35,post+15][n%4];
    const i=n%4<2?0:n%4-1;
    const {art,desc}=timeStrip(at,pre,post,span);
    const choices=[["Part of the operation overlaps","Look for any time shared by the two intervals."],["All use is before closure","Compare the end of use with the beginning of the closure."],["All use is after the listed end","Check whether your start is past the end time on day 23."]];
    return trial(art,desc,"Which statement fits the whole 15-minute operation?",choices[i][0],
      `The closure runs across midnight. Compare ${minute(at)}–${minute(at+15)} with ${minute(-pre)}–${minute(post)}. Any overlap calls for a different plan.`,
      ...choices.filter((_,j)=>i!==j));
  }
};

function timeCard(last,interval,now,duration,mark) {
  const time=h=>h.toLocaleString("en-US",{minimumFractionDigits:1,maximumFractionDigits:1});
  const end=now+duration,due=last+interval;
  const x=t=>252+(t-due)*30;
  return {art:label(12,21,"RECURRING AD",dim,"start")+label(347,21,`Every ${interval} h`,gold,"end")+
    box(10,33,340,69,"#132236",edge,4)+line(10,67,350,67,edge)+line(189,33,189,102,edge)+
    label(22,56,"Last action",dim,"start")+label(337,56,time(last)+" h",ink,"end")+
    label(22,90,"Time in service",dim,"start")+label(337,90,time(now)+" h",ink,"end")+
    (mark?line(14,149,345,149,steel)+many(22,i=>line(27+15*i,149,27+15*i,i%2?155:152,steel))+
      line(x(now),149,x(end),149,gold,4)+tick(x(now),149,4)+tick(x(end),149,5)+
      label(252,127,"Due "+time(due),red)+line(252,132,252,161,red,2):
      bracket(14,120,332,32,7,steel)+label(180,142,"Next due                ?",dim))+
    label(180,186,`Planned  +${duration.toFixed(1)} h`,gold),
    desc:`Repeat every ${interval} hours in service. Last ${time(last)}. Current ${time(now)}. Flight adds ${duration.toFixed(1)}.`};
}
export const directive = {
  source:"14 CFR 39.7 and 91.417 · Fictional directive on an affected part. No extension in this example.",
  controls:[range("duration","Planned time in service",.5,5,.5,3,v=>v.toFixed(1)+" h")],
  scene({duration}) {
    const spare=2.5-duration;
    return {...timeCard(1405,50,1452.5,duration,true),title:spare>0?spare.toFixed(1)+" h left after flight":spare===0?"Exactly due on return":"Would exceed the AD limit",
      why:`1,405 + 50 = 1,455 hours. You have 2.5 hours left. ${spare<=0?"Plan maintenance before committing to this trip. There’s no allowance here for extra flying.":"Allow for a delay or diversion. Verify applicability and the actual compliance method in the records."}`};
  },
  check(n) {
    const last=1040+n%11*19+.3,interval=[25,50,100][n%3],remaining=[1.2,2.7,3.8,4.4][n%4];
    const now=last+interval-remaining, dur=n%2?2.4:3.2;
    const {art,desc}=timeCard(last,interval,now,dur,false);
    const r=h=>Math.abs(h).toFixed(1)+" h "+(h<0?"overdue":"left");
    return trial(art,desc,"At the planned landing, where would this inspection stand?",r(remaining-dur),
      `Due at ${num(last+interval)} hours. Planned time is ${num(now)} + ${dur} = ${num(now+dur)} hours. ${remaining<dur?"Resolve the conflict before departure.":"Budget for contingencies too."}`,
      [r(remaining),"That’s your margin before departure."],[r(remaining+dur),"Flight time uses up the remaining interval."]);
  }
};

function book(i,job,day) {
  const signed = i!==1;
  const rows=["DATE","WORK","SIGNATURE","CERTIFICATE"];
  const dates=[i===2?"—":`12 APR 20${day}`,job,signed?"A. Hale":"—",i===3?"—":"A&P  1234567"];
  return {art:box(19,13,329,174,"#142337",steel,5)+
    many(6,j=>dot(26,28+j*28,4,shadow,steel)+line(12,28+j*28,26,28+j*28,metal,2))+
    line(40,13,40,186,muted,.9)+label(51,38,"MAINTENANCE RECORD",gold,"start",15)+
    label(334,38,"N72SS",metal,"end")+
    rows.map((row,j)=>{
      const y=65+32*j;
      return line(40,y-17,347,y-17,edge,.95)+label(51,y+5,row,dim,"start",13)+
        (j===2&&signed?group(path("M0 6Q18 -23 15 -15L12 5M1 -1L18 -4M24 2v-2 M34 4L39 -14M34 -4L50 -6M47 3L53 -17M56 1Q62 -8 65 -1L65 2Q71 -12 73 -15L68 0Q65 5 77 -2T76 2Q85 1 90 -2",metal,1.4),238,y+5):
         label(333,y+5,dates[j],dates[j]==="—"?gold:ink,"end",14));
    }).join(""),
    desc:`Maintenance entry on N72SS. ${rows.map((k,j)=>k+" "+(dates[j]==="—"?"blank":dates[j])).join(". ")}.`};
}
const jobs=["Replaced tire","Replaced plug","Changed oil","Replaced lamp"];
export const logbook = {
  source:"14 CFR 43.7 and 43.9 · Simplified routine maintenance entry, same mechanic performed and approved the work.",
  controls:[choice("rec","Compare entries",["Entry 1","Entry 2","Entry 3"])],
  scene({rec}) {
    return {...book([1,3,0][rec],jobs[rec],25),
      title:["Where’s the signature?","Certificate details are missing","Entry fields present"][rec],
      why:["A work description and a certificate number don’t replace an authorized signature. Get the entry resolved before flying.",
        "Check for the signer’s certificate number and kind. A signature by itself is incomplete.",
        "The signature approves only the work performed. You still have to verify the applicable records, inspections and condition of the airplane."][rec]};
  },
  check(n) {
    const k=1+n%3, {art,desc}=book(k,jobs[n%4],22+n%4);
    const opts=[["Approving signature","Inspect the signature line."],["Completion date","Check the date field."],["Certificate kind and number","Check the approving person’s certificate details."]];
    return trial(art,desc,"The same authorized mechanic did and approved the work. What’s missing from this entry?",opts[k-1][0],
      "Check the work description or reference, completion date, and approving signature with certificate number and kind. Identify a different performer if applicable.",
      ...opts.filter((_,i)=>i!==k-1));
  }
};


function taxiData(rwy,call) {
  const other=rwy+18;
  const action=[`Hold short of Runway ${rwy}`,`Cross Runway ${rwy} at Bravo`,"Continue taxi via Bravo",`Cross Runway ${rwy===18?17:rwy+1} at Bravo`];
  return {art:nightTaxi(rwy),desc:`Tower open, facing two solid then two dashed yellow lines on Bravo. Sign ${rwy}–${other}.`,tx:action[call]};
}
export const taxi = {
  source:"AIM 2-3 and 4-3 · Taxiway Bravo at a towered airport. Simplified ATC excerpts for the same aircraft.",
  controls:[choice("call","Ground transmission",["Hold","Cross","Continue"])],
  scene({call}) {
    const pic=taxiData(9,call);
    const guidance=call===1?arrow(180,164,180,51,green,3.2):path("M109 156V148H137M251 156V148H223",red,2.65);
    return {...pic,art:pic.art+guidance+badge(180,189,["Stop short","Check, then cross","Stop and clarify"][call],call===1?green:red,167),title:"“"+pic.tx+".”",
      why:["Read back the hold and runway number. Keep the entire airplane on this side of the solid lines. Flashing yellow lights draw attention to the holding position.",
        "Read back the crossing. Check both directions and final, and resolve any conflict first. Cross until the whole airplane is beyond the far holding position marking.",
        "Stop on the solid side. A taxi instruction by itself doesn’t authorize a runway crossing. Ask ground to clarify."][call]};
  },
  check(n) {
    const rwy=[9,16,4,12,7][n%5], call=[3,1,0,2][n%4];
    const {art,desc,tx}=taxiData(rwy,call);
    const opts=[["Stay short and clarify the clearance","The clearance must match the pavement and instruction."],
      ["Read back, check traffic and cross","You need a crossing clearance for this runway."],
      ["Read back the hold and stay short","Check for an explicit hold instruction."]];
    const key=[2,1,0,0][call];
    return trial(art,desc,`Ground tells you, “${tx}.” The pavement is clear. What next?`,opts[key][0],
      ["Read back the runway number and hold short on the solid side.","Your clearance names the correct runway and crossing. Check both directions.",
       "“Continue taxi” gives no runway crossing authority.","That is a different runway. Stop, state your location and resolve the mismatch."][call],
      ...opts.filter((_,j)=>j!==key));
  }
};

const hazard=["Ceiling falling near arrival","Daylight cutoff in 40 min. Goal 55 min away, backup 20 min away","Pilot too tired before flight"];
function route(scene,k=-1) {
  const plan=["Wait one hour at the start","Consider the nearer airport","Defer the flight"][k]||"Compare the airports";
  return {art:routeFork(k,scene),desc:`${hazard[scene]}. ${plan}.${scene===1&&k===0?" Cutoff passed 20 minutes ago.":""}`};
}
export const chain = {
  source:"PHAK 2 & 17 · You’re still on the ramp. Your passenger is counting on arriving tonight.",
  controls:[choice("scene","New concern",["Weather","Daylight","Fatigue"]),choice("k","Your plan",["Wait 1 h","Shorten","Stop"],0)],
  scene({scene,k}){
    const options=[
      [["Set a decision time","A delay helps only if new observations support improvement. Set the point at which you’ll stop waiting."],
        ["A new destination","A nearer field can avoid deteriorating weather beyond it. Recheck the whole route, fuel, trend and a way out."],
        ["Remove the deadline","Arrange ground transport. Taking away the pressure can make it easier to decline the next marginal plan."]],
      [["The cutoff has passed","You started with 40 minutes to go. Waiting an hour put you 20 minutes past your daylight limit before takeoff. Defer this daylight flight."],
        ["Twenty minutes to spare","The original 55 minutes won’t fit. The closer field takes 20 minutes. Allow for taxi, delays and a go-around. Confirm fuel, weather, services and a ride before deciding."],
        ["Wait until tomorrow","A fresh departure in daylight removes the need to race the sunset. Brief again before leaving."]],
      [["Still tired on the ramp","An arbitrary hour on the ramp is a weak response to serious fatigue. Stop and get real rest before reassessing."],
        ["A new route, the same tired pilot","A shorter leg still puts a fatigued pilot at the controls. Do not depart unfit."],
        ["Remove the hazard","Stay on the ground, recover and reassess your fitness before a fresh briefing."]]
    ];
    const [title,why]=options[scene][k];
    return {...route(scene,k),title,why};
  },
  check(n) {
    const i=n%3;
    const cases=[
      ["The ceiling keeps dropping below your personal limit. A passenger insists the destination is clear. What breaks the chain?","Keep the airplane parked until the route meets your limits","A single clear destination can’t fix an unsafe route.",["Launch to see how far you get","Launching reduces your time and options."],["Follow a local pilot through","Someone else’s limits may be different."]],
      ["The trip needs 55 minutes and your daylight cutoff is in 40. The backup is 20 minutes away in good weather. How could you still fly partway?","Rebrief a flight to the backup with a ground ride","Recheck fuel, weather, available time and all other limits for the revised trip.",["Wait for the destination wind to ease","That costs daylight."],["Count on beating the estimated time","An optimistic ETA erodes the buffer."]],
      ["You’re fighting sleep before departure. Shortening the trip saves 20 minutes. What addresses the immediate threat?","Stop and get adequate rest","Changing the route leaves the same impaired pilot in charge.",["Replace the long leg with a shorter flight","Fatigue can impair takeoff too."],["Use the autopilot after takeoff","Automation still needs an alert pilot."]]
    ];
    const [q,a,why,...wrong]=cases[i],{art,desc}=route(i);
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
  const measure=show?
    line(x0,y0,335,y0,muted,1,"4 4")+
    line(last,ht,329,ht,steel,1.15,"4 4")+
    line(last,ht,last,ground-5,gold,1,"2 4")+
    line(x0,y0,x,y,gold,2.2,"7 3")+
    (time?dot(x0,y0,3.6,shadow,gold,1.8):"")+
    path(`M326 ${ht}h12m-6 0V${ground}m-6 0h12`,gold,1.55)+
    badge(311,(ht+ground)/2+5,remaining+" ft",gold,79):
    line(x0,y0,x0,ground-4,steel,1,"3 5")+
    arrow(130,y0,212,y0+82*rate*px/(60*dx),gold,1.8)+badge(294,104,"? ft",gold,62);
  return {art:terrain+axis+measure+
    aircraft(last,ht,116,-slope*.45).repeat(2)+
    label(12,21,num(start)+" ft AGL",ink,"start")+
    label(348,21,`${num(rate)} ft/min down`,dim,"end"),
    desc:`Starting at ${start} ft AGL, descending ${rate} feet per minute for ${time} seconds.`+
      (show?` ${start-remaining} ft used. ${remaining} ft left above the ground.`:"")};
}
export const escape = {
  source:"Airplane Flying Handbook 18 · Illustrative steady descent only. No turnback height can be inferred.",
  controls:[range("time","Time in a steady glide",0,10,1,6,v=>v+" s"),range("rate","Assumed descent rate",600,1500,60,900,v=>num(v)+" ft/min")],
  scene({time,rate}) {
    const loss=time*rate/60;
    return {...fall(400,time,rate,true),title:`${loss} ft lost · ${400-loss} ft left`,
      why:`${num(rate)} ft/min costs ${rate/60} ft each second. ${time===0?"Try six seconds. How much height would you spend looking inside?":time+" × "+rate/60+" = "+loss+" ft used."} After a power loss on climbout, lower the nose promptly as needed to protect airspeed and choose a reachable area. Troubleshoot only as time permits.`};
  },
  check(n) {
    const start=[420,570,480,360][n%4], rate=[900,1200,600][n%3], time=4+n%6, loss=rate*time/60;
    const {art,desc}=fall(start,time,rate,false);
    return trial(art,desc,"You’ve established a steady descent after a power loss. How much height would still be left above level ground at this point?",(start-loss)+" ft",
      `${rate} ÷ 60 × ${time} = ${loss} ft lost. Subtract that from ${start} ft. A delay at climb pitch can also cost crucial airspeed. Keep flying the airplane.`,
      [loss+" ft","That’s height used, not height remaining."],[(start-rate/60)+" ft","That accounts for only one second."]);
  }
};
