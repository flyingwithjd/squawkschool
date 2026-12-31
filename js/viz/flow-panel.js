// Procedure artwork in the Skyhawk panel's logical coordinates. Both the
// texture and the accessible targets use this layout, even without WebGL.
import {station,airspeedFace} from "./flightdeck.js?v=9342e66129";
import {tapeY,tapeMarks,climbPointerY} from "./dial-scales.js?v=9342e66129";
import {parked,readings,heading,frequency,pressure} from "../core/skyhawk.js?v=9342e66129";

export const controls={
  asi:"asi",att:"ai",alt:"alt",hdg:"dg",tc:"tc",vsi:"vsi",tach:"rpm",oil:"oil",fuelq:"fuel",amm:"vac",
  key:"ignition",malt:"alternator",mbat:"master",avn:"avionics",pump:"pump",bcn:"beacon",land:"landing",
  taxi:"taxi",nav:"nav",strb:"strobe",pitot:"pitot",brk:"brake",thr:"throttle",mix:"mixture",flp:"flaps",trim:"trim"
};
export const glassSwitches=[
  ["stby","standbyOn","STBY"],["bus1","avionics","BUS 1"],["bus2","bus2","BUS 2"],["pump","pump","PUMP"],
  ["bcn","beacon","BCN"],["land","landing","LAND"],["taxi","taxi","TAXI"],
  ["nav","nav","NAV"],["strb","strobe","STRB"],["pitot","pitot","PITOT"]
];
const shared={
  brk:[145,540,181,50],
  cb:[340,541,260,44],ap:[1174,453,263,92]
};
const analog={ann:[504,18,303,44],rad:[838,14,264,403]};
const glass={
  ann:[350,16,272,40],asi:[76,96,78,219],att:[156,96,290,143],hdg:[156,241,290,128],
  alt:[448,96,82,219],vsi:[532,96,70,219],tach:[873,70,124,70],oil:[873,141,124,70],
  fuelq:[873,212,124,70],amm:[873,283,124,92],mfd:[998,70,421,309],
  stbyAlt:[698,288,100,100],trim:[705,439,69,146]
};
// The NAV III puts engine information on the PFD during start (172S
// NAV III POH sections 4 and 7). Use the same transform for art and taps.
const eisWidth=125, compactScale=(526-eisWidth)/526;
export function pfdRect([x,y,w,h],single){
  return single?[76+eisWidth+(x-76)*compactScale,y,w*compactScale,h]:[x,y,w,h];
}
export function panelTargets(isGlass,single=false){
  const rects={...shared,...(isGlass?glass:analog)};
  if(isGlass&&single){
    for(const id of ["asi","att","hdg","alt","vsi"]){
      rects[id]=pfdRect(glass[id],true);
    }
    for(const id of ["tach","oil","fuelq","amm"])rects[id]=[76,...glass[id].slice(1)];
  }
  if(isGlass)glassSwitches.forEach(([id],i)=>{
    rects[id]=[246+i*46,439,44,94];
  });
  for(const [id,key] of Object.entries(controls)){
    if(rects[id]||isGlass&&["tc","avn"].includes(id))continue;
    const {x,y,w,h}=station(key);
    const height=["fuel","oil","vac"].includes(key)?112:h;
    rects[id]=[x-w/2,y-height/2,w,height];
  }
  return rects;
}

// Representative snapshots for a locator exercise. Derive them from completed
// actions rather than a mutable simulation so Going Back always restores the view.
export function panelState(flow,isGlass,completed){
  const s={...parked(),procedure:true,glass:isGlass,baro:3002,dg:280,ias:0,vsi:0,altitude:0};
  const setup=flow==="bstart"||flow==="start";
  s.standbyOn=isGlass&&!setup;
  const airborne={
    climb:[78,700,1500,2500],cruise:[110,0,4000,2350],descent:[100,-500,3000,1900],
    preland:[85,0,1000,1800],landing:[70,-500,500,1500],goaround:[65,-400,300,1500]
  }[flow];
  if(airborne){
    [s.ias,s.vsi,s.altitude,s.throttle]=airborne;
    s.brake=false;
  }
  if(setup)Object.assign(s,{starting:true,throttle:0,master:false,alternator:false,ignition:"OFF",avionics:false,beacon:false,nav:false,flaps:30});
  // In this NAV III example we taxied in with the taxi light on.
  if(flow==="secure"&&isGlass)s.taxi=true;
  if(flow==="cruise")s.baro=2992;
  if(flow==="afterland"||flow==="takeoff")s.brake=false;
  if(flow==="goaround"||flow==="afterland")s.flaps=30;
  for(const {c,p,action} of completed){
    const id=Array.isArray(c)?c[0]:c;
    if(setup){
      // Throttle is an idle power target, independent of indicated RPM.
      // Opening it moves the knob even with the ignition still off.
      if(id==="thr")s.throttle=1000;
      if(id==="malt")s.master=s.alternator=true;
      if(id==="stby")s.standbyOn=true;
      if(id==="bcn")s.beacon=true;
      if(id==="pump")s.pump=!s.pump;
      if(id==="mix")s.mixture=s.ignition==="OFF"?0:100;
      if(id==="key")s.ignition="BOTH";
      if(id==="avn"||id==="bus1")s.avionics=s.master;
      if(id==="nav")s.nav=true;
      if(id==="flp")s.flaps=0;
    }else if(flow==="secure"){
      if(action==="taxiOff")s.taxi=false;
      if(action==="idle")s.throttle=800;
      if(id==="bcn")s.beacon=s.landing=s.taxi=s.nav=s.strobe=s.pitot=false;
      if(id==="avn"||id==="bus1")s.avionics=false;
      if(id==="mix")s.throttle=s.mixture=0;
      if(id==="key")s.ignition="OFF";
      if(id==="malt")s.master=s.alternator=false;
      if(id==="stby")s.standbyOn=false;
    }else if(flow==="runup"){
      if(id==="brk")s.brake=p===0;
      if(id==="thr"){s.throttle=s.ranUp?1000:1800;s.ranUp=true}
      if(id==="strb")s.strobe=true;
      if(id==="flp")s.flaps=10;
    }else if(flow==="takeoff"){
      if(id==="flp")s.flaps=p===0?10:0;
      if(id==="thr"){s.brake=false;s.throttle=2500}
      if(id==="mix")s.ias=55;
      if(id==="yoke"){s.ias=75;s.vsi=600}
    }else if(flow==="cruise"&&action==="cruise"){
      s.throttle=2400;
    }else if(flow==="goaround"){
      if(id==="thr")s.throttle=2500;
      if(id==="flp"){
        s.flaps=action==="flaps10"?10:p===0?20:0;
        // Snapshot at the next cue. Never show 65 KIAS during the
        // 60 KIAS check or imply that the cleanup cue is speed alone.
        if(s.flaps===20){s.ias=60;s.vsi=350}
        else {s.ias=s.flaps?65:74;s.altitude=s.flaps?850:1000}
      }
      if(id==="asi"){s.ias=60;s.vsi=500;s.altitude=450}
    }else if(flow==="landing"){
      // The NAV III speed check assumes full flaps. Preserve this when
      // jumping directly to touchdown without using the flap control.
      if(id==="flp"){s.flaps=isGlass?30:20;s.ias=65}
      if(id==="yoke"){s.altitude=0;s.vsi=0;s.ias=p===1?45:20;s.throttle=800}
    }else if(flow==="afterland"&&id==="flp")s.flaps=0;
    else if(flow==="preland"&&id==="land")s.landing=s.taxi=true;
  }
  s.bus2=s.avionics;
  s.single=isGlass&&!readings(s).mfd;
  return s;
}

// Either mode can operate the controls. A phase jump in Learn uses the
// scenario's completed actions for any settings the student skipped.
export function practiceState(flow,s,settings,completed){
  const initial={tank:"Both",fuelOn:true,batteryMode:s.standbyOn?"Arm":"Off"};
  if(s.starting)initial.opening=s.throttle?2:0;
  if(["runup","secure","bstart"].includes(flow)&&!completed.has("brk"))initial.brake=false;
  if(flow==="runup"&&!completed.has("trim"))initial.trim=-2;
  if(flow==="descent"&&!completed.has("reduce"))initial.throttle=2350;
  if((flow==="descent"&&!completed.has("enrich"))||(flow==="preland"&&!completed.has("rich")))initial.mixture=75;
  const result={...s,...initial,...settings,practicing:true};
  result.single=result.glass&&!readings(result).mfd;
  return result;
}

const ink="#e0eaf3",muted="#9aaec0",dark="#080f18",edge="#506077",amber="#ffb344",green="#69dab5",aqua="#80d9fa";
export function finishPanel(c,s){
  const r=readings(s);
  function box(x,y,w,h,color,border=null,radius=5){
    c.beginPath();c.roundRect(x,y,w,h,radius);c.fillStyle=color;c.fill();
    if(border){c.lineWidth=1.5;c.strokeStyle=border;c.stroke()}
  }
  function text(str,x,y,size=12,color=ink){
    c.fillStyle=color;c.font="600 "+size+"px IBM Plex Mono,monospace";
    c.textAlign="center";c.textBaseline="middle";c.fillText(str,x,y);
  }
  function path(points,col=ink,lw=1){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=col;c.lineWidth=lw;c.stroke();
  }
  function circle(x,y,rad,col){
    c.beginPath();c.arc(x,y,rad,0,Math.PI*2);c.fillStyle=col;c.fill();
  }
  text("MASTER",199,528,10,muted);
  if(!s.glass)text("AVIONICS",268,528,9,muted);
  box(1174,453,263,92,dark,edge);
  text("AUTOPILOT",1304,473,13,muted);
  for(const [i,k] of ["AP","HDG","NAV","ALT","VS"].entries()){
    box(1186+i*49,490,41,34,"#213140",edge);
    text(k,1207+i*49,507,13);
  }
  if(s.glass){
    const ias=s.ias??r.ias, altitude=s.altitude??r.altitude, vsi=s.vsi??r.vsi;
    const lab=!s.procedure;
    // Two glass displays with speed and altitude tapes, attitude, heading,
    // engine strip and a schematic map. Same control shelf as the round deck.
    box(10,10,1480,414,"#202e3d",edge,20);
    text(s.tail||"N172SP",126,35,17);
    box(...glass.ann,dark,edge);
    const standby=s.standbyOn&&!s.master;
    text(standby?"STBY BATT":s.master&&!r.charging?"LOW VOLTS":"ANNUNCIATIONS",486,36,13,standby||s.master&&!r.charging?amber:muted);
    for(const x of [30,824]){
      box(x,60,642,342,"#0a111a","#667b92",13);
      for(const j of [x+23,x+618]){
        for(const y of [99,350]){
          circle(j,y,19,edge);circle(j,y,16,"#15202d");circle(j,y,10,edge);circle(j,y,8,dark);
          path([[j,y-16],[j,y-10]],ink,2);
        }
        for(let y=142;y<320;y+=29)box(j-11,y,22,18,"#203044",edge,3);
      }
      for(let i=0;i<12;i++)box(x+56+i*45,381,38,11,"#223240",edge,2);
    }
    if(lab){
      // COM transfer key, COM tuning, CRS/BARO and HDG controls.
      box(631,124,34,22,"#263847",edge);text("⇄",648,135,19,ink);
      for(const [x,y,caption] of [[648,177,"COM"],[648,234,"BARO"],[53,234,"HDG"]]){
        box(x-20,y-23,40,55,"#0a111a");
        circle(x,y,16,edge);circle(x,y,14,dark);circle(x,y,9,"#34475b");
        path([[x,y-13],[x,y-6]],ink,2);text(caption,x,y+23,10,muted);
      }
    }
    for(const [y,unit,v] of [[116,"STBY AIR",ias],[227,"ATT","—"],[338,"ALT",altitude]]){
      circle(748,y,50,edge);circle(748,y,47,dark);
      if(unit==="ATT"){
        c.save();c.beginPath();c.arc(748,y,40,0,Math.PI*2);c.clip();
        box(705,y-42,86,42,"#305e89");box(705,y,86,43,"#795330");path([[706,y],[790,y]],ink,2);
        path([[721,y],[741,y],[748,y+6],[755,y],[775,y]],amber,3);c.restore();
      }else if(unit==="STBY AIR"){
        airspeedFace(c,748,y,45,v);
      }else{text(unit,748,y-14,12,muted);text(v,748,y+9,19)}
    }
    if(r.pfd){
      c.save();
      if(s.single){c.translate(76+eisWidth,0);c.scale(compactScale,1);c.translate(-76,0)}
      box(76,70,526,304,"#112539",edge);
      text("NAV  113.50",149,83,13,aqua);text("HDG  "+heading(s.dg),289,83,13,lab?aqua:ink);
      if(lab){
        text("COM1",393,83,13,muted);
        text(frequency(s.active),459,83,16,green);
        box(508,73,87,20,"#152c3d",aqua,2);
        text(frequency(s.standby),551,83,16,aqua);
      }else text("COM  "+frequency(s.active),509,83,13,aqua);
      box(156,96,290,91,"#256493",null,0);box(156,187,290,98,"#805939",null,0);
      path([[156,187],[446,187]],ink,2);
      for(let i=-3;i<=3;i++)if(i)path([[301-(i%2?12:24),187+20*i],[301+(i%2?12:24),187+20*i]]);
      path([[209,187],[264,187],[275,195],[301,184],[327,195],[338,187],[393,187]],amber,4);
      circle(301,307,63,edge);circle(301,307,61,dark);
      const bearing=lab?r.compass:s.dg;
      for(let i=0;i<36;i++){
        c.save();c.translate(301,307);c.rotate((10*i-bearing)*Math.PI/180);path([[0,-58],[0,-52]]);
        if(i%3===0)text(i||36,0,-42,11);
        c.restore();
      }
      if(lab){
        text("CRS",405,287,11,muted);text(heading(s.obs),405,306,15,green);
        text(heading(bearing),301,230,15);
        c.save();c.translate(301,307);c.rotate((s.dg-bearing)*Math.PI/180);
        path([[-9,-62],[-9,-55],[0,-59],[9,-55],[9,-62],[-9,-62]],aqua,3);
        c.rotate((s.obs-s.dg)*Math.PI/180);
        path([[0,49],[0,-47],[-5,-37],[0,-47],[5,-37]],green,2);
        c.restore();
      }
      path([[301,266],[301,342],[301,301],[266,308],[301,301],[336,308]],ink,3);
      for(const [x,v,delta,title,unit] of [[114,ias,10,"KIAS","KT"],[488,altitude,100,"ALT",pressure(s.baro)]]){
        box(x-33,102,66,209,"#263847",edge);
        const speed=x===114, value=speed?Math.max(20,v):v;
        if(speed){
          // Match the speed ranges on the example airplane’s analog dial.
          for(const [lo,hi,col,dx] of [[40,85,ink,23],[48,129,green,29],[129,163,amber,29],[163,250,"#fd7770",29]]){
            const top=Math.max(129,tapeY(value,hi,10)),bottom=Math.min(308,tapeY(value,lo,10));
            if(top<bottom)path([[x+dx,top],[x+dx,bottom]],col,4);
          }
        }
        for(const {value:n,y,major} of tapeMarks(value,delta,speed?20:-Infinity)){
          const end=speed?19:30;
          path([[x+end-(major?7:3),y],[x+end,y]],ink,1.2);
          if(major&&Math.abs(y-204)>22)text(n,x-(speed?7:3),y,13,ink);
        }
        box(x-34,189,68,30,speed&&v>=163?"#a12927":dark,ink);
        text(speed&&v<20?"– –":Math.round(v),x,205,18);
        text(title,x,117,12,aqua);text(unit,x,331,14,aqua);
      }
      box(534,102,66,209,"#263847",edge);
      text("VSI",567,116,12,aqua);text("FPM",567,331,14,aqua);
      const arrowY=climbPointerY(vsi);
      for(let rate=-2000;rate<=2000;rate+=500){
        const y=climbPointerY(rate);
        path([[535,y],[rate%1000?541:546,y]],ink,1.3);
        if(rate&&rate%1000===0&&Math.abs(y-arrowY)>17)text(Math.abs(rate),569,y,13,muted);
      }
      const tip=Math.abs(vsi)>100?597:561;
      const pointer=[[534,arrowY],[545,arrowY-11],[tip,arrowY-11],[tip,arrowY+11],[545,arrowY+11],[534,arrowY]];
      c.beginPath();pointer.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      c.fillStyle=dark;c.fill();path(pointer,ink,1.5);
      if(Math.abs(vsi)>100)text(Math.abs(Math.round(vsi)),570,arrowY,14);
      c.restore();
      const x=s.single?138:935;
      box(x-62,70,124,305,"#0c1926",edge);
      const gauges=[["RPM",r.rpm,r.rpm/3000],["OIL PSI",lab&&!s.master?"–":r.oil,r.oil/115],["FUEL GAL",s.master?r.fuelL+"   "+r.fuelR:"–   –",r.fuelL/26.5]];
      for(const [i,[label,value,fraction]] of gauges.entries()){
        const y=76+71*i;
        text(label,x,y+12,13,muted);text(value,x,y+35,18,ink);
        box(x-46,y+51,92,4,edge);if(fraction)box(x-46,y+51,92*fraction,4,green);
      }
      // Example values for the electrical check, not live aircraft data.
      const volts=r.charging?"28.0":"24.5";
      text("BUS E   "+volts+" V",x,298,13,aqua);
      text("M BUS   "+(standby?" 0.0":volts)+" V",x,318,13,aqua);
      text("BATT S   "+(standby?"-4":r.charging?"+2":" 0")+" A",x,338,13,ink);
      text("M BATT   "+(r.amps>0?"+":"")+r.amps+" A",x,358,13,ink);
    }
    if(r.mfd){
      box(998,70,421,305,"#132638",edge);
      c.save();c.beginPath();c.rect(999,71,418,303);c.clip();
      const range=lab?s.mapRange:5;
      c.save();c.translate(1200,235);c.scale(5/range,5/range);c.translate(-1200,-235);
      for(let x=939;x<1450;x+=48)path([[x,71],[x+110,374]],"#1e3447");
      for(let y=20;y<460;y+=48)path([[999,y],[1418,y-115]],"#1e3447");
      for(let i=0;i<5;i++){
        const y=128+i*42;
        path(Array.from({length:83},(_,j)=>[998+j*5.3,y+28*Math.sin(j*.135+i*.4)+14*Math.cos(j*.28)]),"#365161",1.3);
      }
      c.restore();
      for(const radius of [65,118]){
        c.beginPath();c.arc(1200,235,radius,0,Math.PI*2);c.strokeStyle="#758b9e";c.stroke();
      }
      path([[1200,178],[1200,292]],"#99bad0",8);path([[1200,212],[1200,254],[1200,230],[1178,236],[1200,230],[1222,236]],ink,3);
      text("KSQF",1267,230,15,aqua);text("MAP   •   "+range+" NM",1085,92,14);c.restore();
    }
    box(245,435,462,101,"#15212e");
    for(const [i,[,key,label]] of glassSwitches.entries()){
      const x=268+i*46;
      const test=key==="standbyOn"&&s.batteryMode==="Test";
      text(label,x,446,11);box(x-17,462,34,57,dark,edge);box(x-13,test?477:s[key]?465:488,26,26,test?amber:s[key]?"#bacbdb":"#344659",edge);
      if(key==="pitot")text("HEAT",x,528,10,r.pitotHeat?amber:muted);
      if(test)text("TEST",x,490,9,dark);
    }
    text("AVIONICS",337,528,10,muted);
    box(705,439,66,142,"#15212e");
    text("TRIM",738,449,11);box(714,470,30,95,dark,edge);for(let i=0;i<9;i++)path([[717,476+10*i],[741,476+10*i]],edge,2);
    path([[747,518-s.trim*4],[766,518-s.trim*4]],amber,4);
  }
}
