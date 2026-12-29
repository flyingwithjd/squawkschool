// Close-ups for the checklist, not a continuous aircraft simulation.
// Each line is an independent example. Indication colors and labels follow
// 172SIM rev 5 and 172SPHBUS-04 §§2, 4, 7 and the Garmin Cessna Nav III
// Pilot's Guide 190-00498-08. Crops leave unrelated indications out.
import {box,dot,path,line,group,many,label,ink,gold,green} from "./plot.js?v=f818a7bc6f";
import {edge,steel,metal,shadow,halo,bearing} from "./drafting.js?v=f818a7bc6f";

const face="#18293c", light="#7392b0", red="#ff6966", pink="#ff83f7", cyan="#75deff";
const tag=(x,y,t,c=metal,size=14)=>label(x,y,t,c,"middle",size);
const rivet=(x,y)=>dot(x,y,3.4,shadow,steel)+line(x-1.8,y+1.8,x+1.8,y-1.8,light);
const plate=(x=10,y=9,w=260,h=142)=>box(x,y,w,h,face,steel,9)+
  line(x+8,y+2,x+w-8,y+2,edge)+[x+9,x+w-9].map(a=>rivet(a,y+9)+rivet(a,y+h-9)).join("");
const screen=(x,y,w,h)=>box(x,y,w,h,"#060d16",edge,4);
const dial=(x,y,r=23)=>dot(x,y,r+4,shadow,edge,1.5)+dot(x,y,r,face,metal,1.6)+
  many(12,i=>line(...bearing(x,y,i*30,r-1),...bearing(x,y,i*30,r-5),steel,1.4))+
  dot(x,y,r*.62,shadow,edge)+path(`M${x} ${y-r+2}v${r*.42}`,gold,2.5);

const lampDot=(x,y,c,on)=>(on?halo(x,y,19,c):"")+dot(x,y,8,shadow,steel)+dot(x,y,5,on?c:"#263949");

// 172SIM S4-5 and ARTEX ME406 manual 570-1600 Fig 3. On this ME406
// remote, Test/Reset is printed below a two-position rocker.
export function eltRemote(glass,on){
  const y=on?65:glass?74:69;
  const label=glass?"ME406":"Pointer";
  return plate(25,5,230,150)+tag(140,29,label+" ELT · Simulated",ink,15)+
    box(120,55,66,70,shadow,steel)+box(126,y,54,41,"#26394f",metal)+
    path("M132 "+(on?73:glass?107:89)+"h42",gold,2.6)+
    (glass?lampDot(153,43,red,on)+tag(89,75,"ON",on?gold:metal,16)+
      tag(89,115,"ARM",on?metal:gold,16)+tag(153,145,"Test/Reset",metal):
      lampDot(153,90,red,on)+tag(153,50,"ON",on?gold:metal,15)+
      tag(87,96,"AUTO",on?metal:gold,15)+tag(153,145,"RESET",metal,15));
}

// The three-position standby switch is distinct from the split master.
// TEST is momentary. The green lamp is a test indication, not an ARM light.
export function standbySwitch(id,seen,checked,value,testing){
  const names=["ARM","OFF","TEST"];
  const n=testing?(checked?0:seen?2:1):id==="arm"?(checked?0:1):value==="Off"?1:0;
  const y=54+n*36;
  return plate(33,6,214,148)+tag(140,29,"STBY BATT",ink,15)+
    path("M49 37H231M97 46V134",edge,1.5)+
    box(65,43,18,94,shadow,steel,8)+dot(74,90,14,face,metal,1.3)+
    path("M74 90V"+y,steel,12)+path("M72 90V"+y,metal,3)+
    dot(74,y,10,"#66532b",gold,2)+dot(74,y,6,"#44391f",gold)+
    names.map((t,i)=>line(92,54+i*36,104,54+i*36,i===n?gold:steel,1.5)+
      label(111,59+i*36,t,i===n?gold:metal,"start",15)).join("")+
    lampDot(219,89,green,n===2);
}
export function breakers(id,glass,read,bad){
  const avionics=id==="avbreakers", field=id==="field"||id==="breakers"&&bad;
  const breaker=(x,y,tripped,focus)=>{
    const c=focus?gold:steel;
    return dot(x,y,17,shadow,c,1.4)+dot(x,y,13,tripped?ink:"#202f42",metal,1.2)+
      group(dot(0,0,11,"#0a1421",tripped?gold:light)+path("M-7 -4Q0 -10 7 -4",light,1.2)+
        line(-4,1,4,1,steel,1.3),x,y+(tripped?8:0));
  };
  const tagText=avionics?"AVIONICS":field?(glass?"ALT FIELD":"ALT FLD"):"CIRCUIT BREAKERS";
  return plate()+tag(140,32,tagText,ink)+
    many(5,i=>breaker(44+i*48,65,i===2&&bad,i===2&&field)+breaker(44+i*48,113,false,false))+
    (field?path("M140 38V45m-4-4 4 4 4-4",gold,2):read?path("M36 139H244",gold,1.8):"");
}

function lamp(x,y,w,name,lit,c){
  return box(x,y,w,33,lit?(c===red?"#491f22":"#493319"):shadow,lit?c:edge,4)+
    tag(x+w/2,y+22,name,lit?c:light,15);
}
export function alerts(id,glass,seen,read,bad){
  const check=id==="lights", volts=id==="lowvolts"||id==="result"&&!read||bad;
  if(!glass){
    const engineOff=id==="lamps", test=engineOff&&seen===1;
    const title=engineOff?["ANNUNCIATORS","TEST HELD","TEST RELEASED","ENGINE STOPPED"][seen]:
      check&&!read?"SCAN PANEL":"ANNUNCIATORS";
    return plate(6,16,268,128)+tag(140,41,title,test?gold:metal)+
      lamp(16,53,140,"L LOW FUEL R",test,gold)+lamp(161,53,103,"L VAC R",engineOff,gold)+
      lamp(16,91,140,"OIL PRESS",engineOff,red)+lamp(161,91,103,"VOLTS",engineOff||volts,red);
  }
  // A cleared annunciation disappears. Never paint a fictional CLEAR light.
  const off=id==="alerts"||id==="lowvolts";
  const rows=[off&&["OIL PRESSURE",red],volts&&["LOW VOLTS",red],off&&["LOW VACUUM",gold]].filter(Boolean);
  const empty=check&&!read?"Scan this area":"No annunciations";
  return plate(29,6,222,148)+tag(140,30,rows.length?"PFD · RIGHT SIDE":empty,metal)+
    box(45,41,190,98,"#294d72",steel,3)+box(45,88,190,51,"#5d402a","none",2)+line(45,88,235,88,metal)+
    (rows.length?screen(60,51,160,78)+rows.map(([t,c],i)=>tag(140,71+24*i,t,c,16)).join(""):
      path("M59 68V53H75M208 53H221V68M59 111V126H75M208 126H221V111",read?metal:gold,1.6));
}

// EIS fields are paired across the screen, not in a vertical list.
// Values here are sample snapshots. Branch "check" is a persistent fault.
export function electrical(id,read,bad){
  const standby=id==="bus",low=id==="check"||id==="charge"&&bad;
  const values=standby?["0.0",bad?"21.0":"24.5","0","−2"]:
    low?["24.0","24.0","−8","0"]:["28.0","27.9","+2",id==="electric"?"0":"+1"];
  const row=(y,i,name,units,second)=>{
    const amps=i===2;
    const colors=amps?[low?gold:ink,standby?gold:ink]:
      [standby||low?red:ink,low||standby&&bad?red:ink];
    const color=read&&colors.includes(red)?red:metal;
    return tag(60,y,"M",metal)+tag(140,y,name,metal)+tag(220,y,second,metal)+
      tag(140,y+24,units,color)+
      [60,220].map((x,j)=>tag(x,y+24,read?values[i+j]:"—",read?colors[j]:steel,19)).join("");
  };
  return plate(15,4,250,152)+screen(28,11,224,108)+row(30,0,"BUS","VOLTS","E")+
    line(38,64,242,64,edge)+row(84,2,"BATT","AMPS","S")+
    (read&&(standby||low)?box(77,124,126,25,shadow,edge)+tag(140,142,standby?"STBY BATT":"LOW VOLTS",standby?gold:red,15):
      tag(140,142,"ELECTRICAL",steel));
}

// Engine gauge cutouts. The round-panel meter has a pointer and red lines.
// The G1000 ENGINE page uses horizontal bands. The 30 s snapshot here is
// the warm-weather example in the card, not a second operating limit.
const arc=(x,y,r,start,end,c,w)=>path("M"+bearing(x,y,start,r).join(" ")+"A"+r+" "+r+" 0 "+(end-start>180?1:0)+" 1 "+bearing(x,y,end,r).join(" "),c,w);
const tick=(x,y,r,a,h,c=metal,w=1.3)=>line(...bearing(x,y,a,r),...bearing(x,y,a,r-h),c,w);
const pointer=(x,y,r,a,c=ink)=>group(path("M-2 7L0 -"+r+"L2 7Z",c,1.3,c)+dot(0,0,5,face,metal,1.6),x,y,a);
// Leave the printed numbers legible even with a needle directly over one.
const dialNeedle=(x,y,a,c)=>group(
  path("M-2 7L-1 -32H1L2 7Z M-1 -53L0 -59L1 -53Z",c,1,c)+
  line(0,-32,0,-53,c+"66",1.4)+dot(0,0,5,face,metal,1.6),x,y,a);
export function engineGauge(id,glass,read,bad){
  const vac=id==="vac", check=id==="oil";
  const title=vac?"VAC":glass?"OIL PRES":"OIL PRESS";
  const shown=!check||read, c=bad?red:ink;
  const info=vac?"4.5–5.5 in Hg":check?(shown?"At 30 s":"After start"):"50–90 PSI";
  if(glass){
    const x=v=>32+v*1.8;
    const band=(a,b,col)=>box(x(a),84,x(b)-x(a),10,col,"none",0);
    const p=vac?140:x(bad?0:70);
    return plate(12,15,256,130)+screen(23,26,234,84)+tag(140,51,title,c,17)+
      (vac?band(46,74,"#58bd84"):band(0,20,red)+band(50,90,"#58bd84")+band(115,120,red))+
      path("M32 78V94H248V78",metal,1.2)+
      (shown?group(path("M-6 -24H6V-6L0 0L-6 -6Z",c,1,c),p,93):"")+
      tag(140,133,info,metal,15);
  }
  const angle=v=>vac?(v-5)*30:v*1.75-105;
  const limits=vac?[4.5,5.5]:[50,90], ticks=vac?[3,4,5,6,7]:[0,20,50,90,115];
  return dot(91,81,73,face,steel)+dot(91,81,68,shadow,metal)+
    arc(91,81,60,angle(limits[0]),angle(limits[1]),green,5)+
    ticks.map(v=>{
      const a=angle(v),[x,y]=bearing(91,81,a,45),high=!vac&&(v===20||v===115);
      return tick(91,81,63,a,high?11:7,high?red:metal,high?3:1.5)+tag(x,y+5,v,metal,13);
    }).join("")+
    (shown?pointer(91,81,bad?34:54,angle(vac?5.25:bad?0:70)):"")+
    tag(91,125,vac?"in Hg":"PSI",metal,14)+tag(220,64,title,ink,15)+
    tag(220,88,vac?"4.5–5.5":info,metal,14)+(vac?tag(220,108,"in Hg",metal):"");
}
export function ammeter(id,read){
  const check=id==="check",negative=check&&!read;
  return plate(22,9,236,142)+screen(33,20,214,117)+
    tag(75,42,"AMPS",ink,15)+arc(140,126,64,-66,66,steel,1.5)+
    many(13,i=>tick(140,126,64,(i-6)*11,i%3?5:11,metal,i%3?1.2:2))+
    tag(56,106,"−",metal,21)+tag(224,106,"+",metal,21)+tag(140,58,"0",metal,13)+
    pointer(140,126,59,negative?-36:9)+
    (check?group(lamp(0,0,98,"VOLTS",negative,red),146,24,0,.82):"");
}

// Section 2, Figures 2-2 and 2-3. The initial airspeed view is a reference
// scale, with no suggested speed or centered answer until a selection.
export function airspeed(glass,value,selectable){
  const chosen=!!value;
  const read=tag(216,56,"AIRSPEED",metal,15)+
    tag(216,92,chosen?value:selectable?"Choose":"65–75",gold,chosen?29:19)+tag(216,118,"KIAS",ink,16);
  if(!glass){
    const angle=n=>2*n-40;
    return dot(84,80,75,face,steel)+dot(84,80,70,shadow,metal)+
      arc(84,80,64,angle(48),angle(129),green,4)+arc(84,80,64,angle(129),angle(163),gold,4)+
      arc(84,80,59,angle(40),angle(85),ink,4)+tick(84,80,68,angle(163),11,red,3)+
      many(30,i=>{
        const n=20+5*i,a=angle(n),[x,y]=bearing(84,80,a,43);
        return tick(84,80,57,a,i%4?3:6,metal,i%4?1:1.8)+(i%4?"":tag(x,y+4,n,ink,13));
      })+(chosen?dialNeedle(84,80,angle(+value),gold):dot(84,80,5,shadow,steel))+read;
  }
  // Garmin Fig 2-3. The strip is on the right. A 60-knot window moves
  // past a stationary black pointer. Keep covered numbers out of the DOM.
  const center=chosen?+value:75;
  const y=v=>80+(center-v)*2.4;
  const band=(x,lo,hi,c)=>{
    const top=Math.max(y(hi),8),bot=Math.min(y(lo),152);
    return top<bot?box(x,top,7,bot-top,c,"none",0):"";
  };
  const now=path("M31 66H113V72L126 80 113 88V94H31Z",ink,1.2,"#02070b")+
    tag(75,88,value,ink,22);
  return screen(36,5,104,150)+band(129,20,40,red)+band(129,48,129,green)+band(121,40,85,ink)+
    band(129,129,163,gold)+
    many(30,i=>{
      const v=20+i*5,b=y(v);
      if(b<15||b>146)return "";
      const hidden=chosen&&Math.abs(b-80)<23;
      return line(120,b,i%2?113:105,b,metal,1.4)+(i%2||hidden?"":tag(79,b+5,v,ink,15));
    })+(chosen?now+tag(210,71,"AIRSPEED",metal,15)+tag(210,98,"KIAS",gold,17):read);
}

export function tachometer(glass,value,higher){
  const rpm=Number(value.replaceAll(",","")),c=rpm>=2780?red:ink;
  const angle=v=>-115+230*v/3000;
  // Use the low altitude markings in §2 Fig 2-3. The mechanical dial
  // counts hundreds of RPM. The larger reading is a separate study cue.
  if(!glass){
    const reading=higher==null?value:higher?"HIGHER":"IDLE";
    return dot(85,80,74,face,steel)+dot(85,80,69,shadow,metal)+
      arc(85,80,63,angle(2100),angle(2500),green,5)+
      many(31,i=>{
        const a=angle(100*i),[x,y]=bearing(85,80,a,43);
        return tick(85,80,61,a,i%5?5:9,i%5?steel:metal,1.6)+(i%5?"":tag(x,y+5,i,ink,14));
      })+tick(85,80,66,angle(2700),13,red,3.5)+dialNeedle(85,80,angle(rpm),ink)+
      tag(85,123,"×100",metal,14)+tag(217,67,"RPM",metal,15)+tag(217,100,reading,rpm>2700?red:gold,21);
  }
  const x=140,y=92;
  return plate(52,4,176,152)+screen(64,11,152,138)+
    arc(x,y,67,-115,115,metal,1.7)+arc(x,y,67,angle(2100),angle(2500),green,5)+
    arc(x,y,67,angle(2700),115,red,5)+
    many(31,i=>tick(x,y,63,angle(100*i),i%5?4:9,i%5?steel:metal,1.5))+
    pointer(x,y,62,angle(rpm),c)+
    tag(x,115,"RPM",c,13)+tag(x,140,value,c,21);
}

// Figure 5-1, sheet 2. The analog chart converts alternate indicated
// to calibrated speed. The NAV III chart compares indicated speeds.
export function calibration(glass){
  const vals=glass?[60,73,82]:[62,68,76];
  return plate(8,7,264,146)+tag(140,31,"ALTERNATE STATIC",ink,15)+
    tag(140,52,"Flaps up · Fig 5-1",metal,14)+screen(17,61,246,78)+
    box(173,64,42,72,"#40331e",gold,3)+line(22,100,258,100,edge)+
    label(26,87,glass?"Normal KIAS":"Alt KIAS",metal,"start",14)+
    label(26,125,glass?"Alt KIAS":"KCAS",metal,"start",14)+
    [60,70,80].map((v,i)=>tag(149+i*45,87,v,i===1?gold:ink,17)+tag(149+i*45,126,vals[i],i===1?gold:ink,17)).join("");
}

// A magnified pressure window, so the cue is the local setting. This
// avoids a stationary altitude needle when the learner changes the knob.
export function barometer(glass,value,backup){
  const setting=value||(backup?"30.02":"29.92");
  const window=(x,y,c)=>box(x-47,y-24,94,38,shadow,edge,3)+tag(x,y+2,setting,c,21);
  const knob=group(dial(0,0,16),glass?203:84,111,Number(setting)*360%360);
  if(glass)return plate()+tag(78,39,"PFD",ink)+tag(202,39,"STANDBY",ink)+
    line(140,25,140,136,edge)+window(78,72,cyan)+window(202,72,ink)+knob+tag(78,114,"BARO",metal,15);
  return plate(19,12,242,136)+
    path("M28 115A148 148 0 0 1 93 28",steel,1.7)+
    many(8,i=>tick(170,145,138,-72+i*5,i%2?5:10,metal))+
    knob+tag(180,47,"BARO",ink,15)+window(180,85,ink)+tag(180,125,"in Hg",metal);
}

function heading(x,y,w,h){
  return box(x,y,w,h,"#305d8a",steel,3)+
    box(x,y+h/2,w,h/2,"#725236","none",1)+line(x,y+h/2,x+w,y+h/2,ink,1.6)+
    group(many(7,i=>i===3?"":line(i%2?-13:-7,10*(i-3),i%2?13:7,10*(i-3),metal))+
      path("M-52 0H-26L-15 7M52 0H26L15 7",shadow,5)+
      path("M-52 0H-26L-15 7M52 0H26L15 7",gold,2.6)+dot(0,0,3,gold,shadow),x+w/2,y+h/2);
}
export function flightDirector(id,on){
  // In this example the flight director stays on after an AP disconnect.
  const ap=id!=="fd"&&on,fd=ap||id==="ap"||id==="fd"&&on;
  return plate()+heading(79,46,171,91)+screen(79,20,171,27)+
    (fd?tag(108,39,"ROL",green,15)+tag(220,39,"PIT",green,15)+
      path("M107 101L164 80 221 101 208 101 164 88 120 101Z",pink,1,pink):"")+
    (ap?tag(164,39,"AP",green,16):"")+
    ["AP","FD"].map((t,i)=>{
      const c=(i?id==="fd":id!=="fd")?gold:metal;
      return box(24,44+43*i,41,32,shadow,c,4)+tag(44,65+43*i,t,c,16);
    }).join("");
}

function cdi(){
  const x=89,y=87;
  return dot(x,y,67,face,steel)+dot(x,y,64,shadow,metal)+
    many(36,i=>tick(x,y,62,i*10,i%3?4:9,i%3?steel:metal))+
    ["E","S","W","N"].map((t,i)=>{
      const [u,v]=bearing(x,y,i*90,45);
      return tag(u,v+4,t,ink,13);
    }).join("")+
    dot(x,y,33,"none",edge)+[-28,-14,14,28].map(dx=>dot(x+dx,y,2.5,shadow,metal)).join("")+
    path("M89 139V114M89 60V35l-5 9h10l-5-9M83 58l6-6 6 6Z",pink,2.3)+
    line(97,63,97,110,pink,3.2)+path("M89 73V101M79 84H99M84 97H94",ink,2.4)+
    screen(61,4,56,22)+tag(89,20,"090°",ink,15)+
    tag(215,40,"SOURCE",metal)+tag(215,65,"GPS",pink,20)+tag(215,92,"CRS 090°",pink,15)+
    box(189,110,52,28,face,steel)+tag(215,130,"CDI",ink,15);
}
function route(){
  const marks=[[55,112,"USR01"],[133,58,"USR02"],[225,91,"USR03"]];
  return plate()+screen(23,20,234,118)+
    path("M24 94Q58 93 91 123T211 109Q237 102 256 125",edge,1.5)+
    path("M133 58L225 91",ink,2)+path("M55 112L133 58",pink,3)+
    marks.map(([x,y,t],i)=>dot(x,y,5,shadow,i===1?pink:ink,1.8)+tag(x,y+(i===1?-13:20),t,i===1?pink:ink,14)).join("")+
    group(path("M0 -8L8 4 0 0 -8 4Z",pink,1.3,pink),94,85,55)+
    label(35,44,"FPL",metal,"start",14);
}
function selectedAltitude(descent){
  const target=descent?"1,500":"3,500";
  return plate()+tag(68,48,"ALT SEL",ink)+dial(68,93,26)+
    screen(121,23,126,110)+tag(184,50,"Example",metal)+
    path("M139 61H228V92H139V84L145 77 139 70Z",cyan,1.6)+
    tag(187,84,target,cyan,21)+tag(184,118,"feet",metal);
}
function transponder(){
  return plate(11,10,258,140)+tag(140,37,"Example assignment",metal)+
    screen(27,50,226,48)+tag(63,80,"XPDR",metal,15)+tag(140,81,"2102",green,22)+tag(212,80,"ALT",green,18)+
    tag(140,128,"Altitude reporting",ink,15);
}
export function display(id,flow){
  if(id==="altselect")return selectedAltitude(flow==="descent");
  if(id==="code")return transponder();
  if(id==="cdi")return cdi();
  if(id==="fms")return route();
  const walk=id==="pfd";
  // After the engine indications appear and with the airplane stationary.
  return plate()+heading(23,23,234,113)+
    screen(24,29,49,95)+screen(206,29,50,95)+
    (walk?tag(48,49,"RPM",metal,14)+tag(48,70,"0",ink,16)+tag(48,94,"OIL",red,14)+
      path("M31 105V110H66V105",steel,1.2)+line(32,108,38,108,red,3)+line(46,108,58,108,green,3):
      tag(48,83,"– –",ink,16))+
    tag(231,83,"600",ink,16)+[0,1,2,3].map(i=>path(`M207 ${39+i*8}h7m-7 51h7`,metal,1)).join("")+
    screen(114,107,52,24)+tag(140,125,"090°",ink,15);
}

// The COM active frequency is on the left. In the G1000 NAV box the
// active frequency is on the right. Selecting audio is separate from CDI.
export function radios(id,flow,seen){
  if(id==="call")return plate(22,11,236,138)+tag(140,37,"CLASSROOM ONLY",gold,15)+
    screen(37,50,206,81)+tag(78,79,"COM",metal)+tag(172,80,"121.500",seen?ink:steel,20)+
    line(47,90,233,90,edge)+tag(78,116,"XPDR",metal)+tag(172,118,seen>1?"7700":"—",ink,20);
  if(flow==="lowvolts"||flow==="highcharge"){
    const audio=seen>=2;
    return plate()+screen(30,20,220,71)+
      ["COM1","NAV1"].map((t,i)=>tag(79,47+i*31,t,metal,15)+
        tag(181,48+i*31,seen?(i?"113.40":"121.900"):"—",audio&&!i?green:ink,18)).join("")+
      ["COM1 MIC","NAV1"].map((t,i)=>box(37+i*116,104,90,34,shadow,steel,4)+
        path(`M${76+116*i} 98h12l-6 6Z`,audio?ink:edge,1.2,audio?ink:edge)+tag(82+116*i,126,t,ink,14)).join("");
  }
  const nav=id==="nav";
  return plate(7,19,266,122)+tag(140,42,nav?"NAV 1":"COM 1",metal,15)+screen(18,53,244,70)+
    tag(75,77,nav?"STBY":"ACTIVE",metal)+tag(205,77,nav?"ACTIVE":"STBY",metal)+
    tag(75,105,nav?"116.40":"121.900",nav?ink:green,18)+tag(205,105,nav?"113.40":"118.100",ink,18)+
    path("M130 93H150l-5-4m5 11H130l5 4",cyan,1.8);
}
