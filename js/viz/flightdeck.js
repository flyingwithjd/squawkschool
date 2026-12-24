// The panel is one texture shared by the three-dimensional deck and the 2D
// fallback. Hit targets and artwork use the same logical, top-left coordinates.
import {readings,pressure,heading,frequency,openings} from "../core/skyhawk.js?v=0307e35d86";
import {airspeedAngle, tachAngle} from "./dial-scales.js?v=0307e35d86";
export const W=1500,H=604;
export const bays={
  all:["Panel",750,225,1570,873],
  flight:["Flight",419,220,513,406],
  engine:["Engine",420,304,844,632],
  radio:["Radios",962,213,338,413],
  switches:["Switches",350,489,690,219],
  power:["Power",901,471,545,266]
};
const targets=[];
function item(key,name,bay,x,y,w,h=w){targets.push({key,name,bay,x,y,w,h})}
item("asi","Airspeed","flight",256,147,156);
item("ai","Attitude","flight",418,147,156);
item("alt","Altimeter","flight",580,147,156);
item("tc","Turn coordinator","flight",256,313,156);
item("dg","Heading indicator","flight",418,313,156);
item("vsi","Vertical speed","flight",580,313,156);
item("rpm","Tachometer","engine",744,147,156);
item("obs","Course selector","engine",744,313,156);
item("fuel","Fuel quantity","engine",103,130,114);
item("oil","Oil temperature & pressure","engine",103,243,114);
item("vac","Vacuum & ammeter","engine",103,356,114);
item("com","COM1 radio","radio",969,216,262,112);
item("ignition","Magneto switch","switches",90,506,109,130);
const toggles=[["alternator","Alternator","ALT"],["master","Battery master","BAT"],["avionics","Avionics master","AVN"],["pump","Fuel pump","PUMP"],["beacon","Beacon","BCN"],["landing","Landing light","LDG"],["taxi","Taxi light","TAXI"],["nav","Navigation lights","NAV"],["strobe","Strobes","STRB"],["pitot","Pitot heat","PITOT"]];
toggles.forEach(([key,name],i)=>item(key,name,"switches",176+i*46,489,45,98));
item("brake","Parking brake","switches",235,565,182,50);
item("trim","Elevator trim","power",704,510,112,149);
item("throttle","Throttle","power",831,504,108,150);
item("mixture","Mixture","power",965,504,106,150);
item("flaps","Wing flaps","power",1095,507,105,153);
item("yoke","Yoke","flight",418,405,196,36);
export const stations=targets;
export const station=key=>targets.find(t=>t.key===key);
export const atPoint=(x,y)=>targets.find(t=>Math.abs(t.x-x)<t.w/2&&Math.abs(t.y-y)<t.h/2)?.key;
const ice="#e4ebf3",muted="#99adbf",gold="#ffb64c",steel="#405366",dark="#080e16",line="#657789",green="#73cfac";
const pi=Math.PI,rad=d=>d*pi/180;
// Use the same 172S scale in the instrument lesson, the training panel
// and its standby gauge. Draw the graduations before the needle.
export function airspeedFace(c,x,y,r,speed) {
  c.save();
  c.translate(x,y);
  c.scale(r/64,r/64);
  const arc=(v,u,radius,color,width)=>{
    c.beginPath();
    c.arc(0,0,radius,rad(airspeedAngle(v)-90),rad(airspeedAngle(u)-90));
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  };
  const mark=(v,lo,hi,color,w)=>{
    c.save();c.rotate(rad(airspeedAngle(v)));
    c.beginPath();c.moveTo(0,-lo);c.lineTo(0,-hi);c.lineWidth=w;c.strokeStyle=color;c.stroke();
    c.restore();
  };
  c.textBaseline="middle";c.textAlign="center";
  c.fillStyle=ice;c.font="600 10.5px IBM Plex Mono, monospace";
  for(let v=30;v<=180;v+=5){
    const major=v%20===0,a=rad(airspeedAngle(v));
    mark(v,major?55:59,63,major?ice:muted,major?1.8:1);
    if(major)c.fillText(v,Math.sin(a)*39,-Math.cos(a)*39);
  }
  arc(40,85,47,ice,3.5);
  arc(48,129,52,green,3.5);
  arc(129,163,52,gold,3.5);
  mark(163,47,63,"#fe6b5a",2.4);
  c.fillStyle=muted;c.font="600 10px IBM Plex Mono, monospace";
  c.fillText("KNOTS",0,speed<35?-18:19);
  c.rotate(rad(airspeedAngle(speed)));
  c.beginPath();c.moveTo(-2,11);c.lineTo(-1.5,-46);c.lineTo(0,-60);c.lineTo(1.5,-46);c.lineTo(2,11);c.closePath();
  c.fillStyle=ice;c.fill();c.lineWidth=.6;c.strokeStyle=dark;c.stroke();
  c.beginPath();c.arc(0,0,4.5,0,pi*2);c.fillStyle=dark;c.fill();c.lineWidth=1.5;c.strokeStyle=ice;c.stroke();
  c.restore();
}
export function paintPanel(c,s){
  const r=readings(s);
  function box(x,y,w,h,fill,outline,corner=4){
    c.beginPath();c.roundRect(x,y,w,h,corner);c.fillStyle=fill;c.fill();
    if(outline){c.strokeStyle=outline;c.lineWidth=1.4;c.stroke()}
  }
  function circle(x,y,r,fill,outline,lw=1){
    c.beginPath();c.arc(x,y,r,0,2*pi);
    if(fill){c.fillStyle=fill;c.fill()}
    if(outline){c.strokeStyle=outline;c.lineWidth=lw;c.stroke()}
  }
  function path(points,color=ice,lw=1.5,fill){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    c.strokeStyle=color;c.lineWidth=lw;c.stroke();
  }
  function txt(text,x,y,size=11,color=ice,weight=600){
    c.font=weight+" "+size+"px "+(size>20?"Inter, sans-serif":"IBM Plex Mono, monospace");
    c.fillStyle=color;c.textAlign="center";c.textBaseline="middle";c.fillText(text,x,y);
  }
  function grad(top,bottom,y,h){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(1,bottom);return g}
  function screw(x,y){circle(x,y,3.6,dark,line);path([[x-1.8,y+1.8],[x+1.8,y-1.8]],line,1)}
  const xy=(deg,d)=>[Math.sin(rad(deg))*d,-Math.cos(rad(deg))*d];
  function arc(a,b,d,color,lw=3){
    c.beginPath();c.arc(0,0,d,rad(a-90),rad(b-90));c.strokeStyle=color;c.lineWidth=lw;c.stroke();
  }
  function ticks(start,stop,count,major,label){
    for(let i=0;i<=count;i++){
      const a=start+(stop-start)*i/count;
      const big=i%major===0;
      path([xy(a,big?52:57),xy(a,61)],big?ice:muted,big?2:1);
      if(big)txt(label(i),...xy(a,43),11);
    }
  }
  function needle(deg,len=56,col=ice){
    c.save();c.rotate(rad(deg));path([[-2,12],[-1.3,-len+6],[0,-len],[1.3,-len+6],[2,12]],col,.6,col);c.restore();
    circle(0,0,5,dark,muted,2);
  }
  function dial(key,draw){
    const {x,y}=station(key);
    c.save();c.translate(x,y);
    box(-77,-77,154,154,"#111b27","#415062",14);
    for(const i of [-66,66])for(const j of [-66,66])screw(i,j);
    circle(0,0,74,grad("#506075","#08101b",-72,144),"#0a1019",2);
    circle(0,0,68,dark,"#738699",1.1);circle(0,0,64,null,"#283645",1);
    draw();c.restore();
  }
  function card(bearing){
    for(let i=0;i<360;i+=5){
      const a=i-bearing;
      path([xy(a,i%10?56:52),xy(a,61)],ice,i%10?1:1.8);
      if(i%30===0){c.save();c.rotate(rad(a));txt(({0:"N",90:"E",180:"S",270:"W"})[i]||i/10,0,-43,13,i%90?ice:gold);c.restore()}
    }
    path([[-5,-65],[0,-56],[5,-65]],gold,1,gold);
  }
  c.clearRect(0,0,W,H);
  box(0,0,W,H,grad("#263649","#16212e",0,H),"#6f8296",26);
  box(13,16,816,407,"#202e3d",steel,18);
  box(24,431,1130,160,"#15212e",line,10);
  for(const x of [28,815,1469])for(const y of [32,407])screw(x,y);
  if(!s.glass){
    txt(s.tail||"N172SP",255,44,17,ice);
    box(349,26,138,32,dark,line);txt("MAG   "+heading(r.compass),418,42,15,ice);
    box(508,22,295,33,"#080e18",line);
    for(const [i,text] of ["FUEL","OIL PRESS","VAC","VOLTS"].entries()){
      const alert=r.powered&&[false,r.oil<20,r.vacuum<3,!r.charging][i];
      txt(text,545+72*i,40,11,alert?"#ff8267":"#637285");
    }
    txt("PILOT   •   172S",105,47,11,muted);
    dial("asi",()=>airspeedFace(c,0,0,64,s.ias??r.ias));
    dial("ai",()=>{
      c.save();c.beginPath();c.arc(0,0,61,0,2*pi);c.clip();
      box(-63,-65,126,66,grad("#153a61","#5788a4",-65,66),null,0);
      box(-63,0,126,65,grad("#78502a","#382817",0,65),null,0);
      path([[-63,0],[63,0]],ice,1.5);
      for(let i=-4;i<=4;i++)if(i)path([[-(i%2?9:16),i*9],[(i%2?9:16),i*9]],ice,1);
      for(const d of [-60,-30,-20,-10,0,10,20,30,60])path([xy(d,52),xy(d,61)],ice,2);
      path([[-4,-46],[0,-51],[4,-46]],gold,1,gold);
      c.translate(0,s.ref*1.8);path([[-41,0],[-18,0],[-11,5],[0,0],[11,5],[18,0],[41,0]],gold,3);c.restore();
    });
    dial("alt",()=>{
      ticks(0,360,50,5,i=>i/5%10);txt("ALT",0,-23,12);txt("FEET",0,24,9,muted);
      box(16,-8,43,16,"#162334",line);txt(pressure(s.baro),37,0,10,gold);
      const altitude=s.altitude??r.altitude;
      needle(altitude*.036,29,muted);needle(altitude*.36);
    });
    dial("tc",()=>{
      for(const d of [-110,-90,90,110])path([xy(d,50),xy(d,62)],ice,3);
      txt("TURN COORD",0,-28,10);txt("L",-44,18,13);txt("R",44,18,13);
      path([[-43,0],[43,0]],ice,3);path([[0,-15],[0,4]],ice,3);path([[-12,-10],[12,-10]],ice,2);
      c.save();c.translate(0,-45);arc(159,201,82,ice,10);c.restore();circle(0,37,5,dark,muted);
      txt(r.powered?"2 MIN":"OFF",0,-44,10,r.powered?muted:"#ff7357");
    });
    dial("dg",()=>{
      card(s.dg);
      path([[0,31],[0,-31]],ice,3);path([[-30,0],[0,-6],[30,0]],ice,3);path([[-12,20],[12,20]],ice,2);
    });
    dial("vsi",()=>{
      for(let i=-20;i<=20;i++){
        const a=-90+i*8;
        path([xy(a,i%5?56:50),xy(a,61)],ice,i%5?1:2);
        if(i%5===0)txt(Math.abs(i),...xy(a,42),11);
      }
      txt("VERTICAL",2,-22,9);txt("FT / MIN",0,17,9,muted);txt("× 100",0,28,10);needle(-90+(s.vsi??r.vsi)*.08);
    });
    dial("rpm",()=>{
      ticks(tachAngle(0),tachAngle(3500),35,5,i=>i);
      arc(tachAngle(2100),tachAngle(2500),62,green);
      arc(tachAngle(2500),tachAngle(2700),62,green,1.5);
      path([xy(tachAngle(2700),55),xy(tachAngle(2700),65)],"#fc6864",2.8);
      txt("RPM",0,18,10);txt("× 100",0,29,9,muted);needle(tachAngle(r.rpm));
    });
    dial("obs",()=>{
      card(s.obs);path([[0,-34],[0,34]],ice,2);path([[-34,0],[34,0]],ice,1);
      for(let i=-4;i<=4;i++)circle(i*8,0,1.7,ice);
      txt("OFF",18,-16,9,gold);
    });
    for(const [key,title,values,proportions] of [
      ["fuel","FUEL • GAL",[r.fuelL,r.fuelR],[r.fuelL/26.5,r.fuelR/26.5]],
      ["oil","°F      PSI",[r.temp,r.oil],[r.temp/245,r.oil/115]],
      ["vac","VAC      AMP",[r.vacuum.toFixed(1),r.amps],[r.vacuum/7,.5+r.amps/120]]
    ]){
      const t=station(key);c.save();c.translate(t.x,t.y);circle(0,0,54,"#0c141e",line,2);circle(0,0,50,null,"#28394d");
      txt(title,0,-27,10,muted);
      for(let i=0;i<2;i++){c.save();c.translate(i?22:-22,9);
        arc(-49,49,24,muted);arc(-16,27,24,green);
        path([[0,0],xy(-49+98*proportions[i],22)],ice,2);
        txt(values[i],0,14,12);c.restore()}
      c.restore();
    }
    // Radio rack. Active and standby values always come from the same model.
    box(840,15,258,401,dark,line,8);
    for(const y of [26,85,167,272,336])box(847,y,244,y===167?96:y===85?77:55,"#152131","#49596b",4);
    for(const [i,v] of ["COM 1","COM 2","NAV 1","NAV 2"].entries()){
      box(859+57*i,42,49,22,dark,steel);txt(v,884+57*i,53,10,r.com&&!i?gold:muted);
    }
    box(860,95,217,57,dark,steel);txt(r.com?"SQUAWK FIELD    KSQF":"",969,112,13,green);txt(r.com?"ELEV  0 FT    •   VFR":"",969,136,12,muted);
    box(858,174,222,50,dark);txt("COM 1",906,185,10,muted);txt("STBY",1031,185,10,muted);
    if(r.com){txt(frequency(s.active),913,207,19,gold);txt(frequency(s.standby),1026,207,19,gold)}
    for(const x of [872,1065]){circle(x,244,15,dark,line,2);circle(x,244,8,steel,muted)}
    box(936,231,65,24,"#28394c",line);txt("⇄",969,243,23);
    txt(r.com?"NAV  113.50    112.20":"NAV",969,300,16,r.com?gold:muted);
    txt(r.com?"XPDR   1200    STBY":"XPDR",969,365,16,r.com?gold:muted);
    box(1120,62,342,294,"#192533",line,18);box(1236,84,112,22,dark,steel);
    txt("CESSNA",1291,201,24,muted);txt("S K Y H A W K    S P",1291,231,13,muted);
    for(const x of [1140,1442])for(const y of [86,334])screw(x,y);
  }
  txt(s.procedure?"IGNITION":"MAGNETOS",90,450,11);
  circle(90,509,35,dark,line,2);
  for(const [i,k] of ["R","L","BOTH"].entries())txt(k,90+(i-1)*36,468+(i!==1?11:0),11,k===s.ignition?gold:muted);
  if(s.procedure)txt("OFF",46,511,10,s.ignition==="OFF"?gold:muted);
  if(s.starting)txt("START",138,511,9,s.ignition==="START"?gold:muted);
  c.save();c.translate(90,509);c.rotate(rad(({OFF:-90,R:-50,L:0,BOTH:50,START:90})[s.ignition]));
  box(-6,-30,12,45,steel,ice);box(-4,-27,8,10,gold);c.restore();
  toggles.forEach(([key,name,label],i)=>{
    if(s.glass&&i>=2)return;
    const {x,y}=station(key);
    txt(s.procedure&&key==="landing"?"LAND":label,x,y-43,11,s[key]?ice:muted);
    if(key==="pitot")txt("HEAT",x,528,10,r.pitotHeat?gold:muted);
    box(x-17,y-27,34,58,dark,steel);
    box(x-13,y+(s[key]?-23:-1),26,27,i<2?"#ac473c":s[key]?"#bacbdb":"#344659",line,3);
    path([[x-8,y+3],[x+8,y+3]],dark,2);
    circle(x,y-19,2.5,s[key]&&s.master?gold:"#4c5662");
  });
  txt("PARK BRAKE",219,562,14);box(283,549,36,26,s.brake?gold:steel);txt(s.brake?"SET":"OFF",301,562,12,dark);
  for(let i=0;i<7;i++)circle(355+i*38,563,11,dark,line);
  if(!s.glass){
    txt("TRIM",705,453,13);box(674,470,37,99,dark,line);for(let i=0;i<10;i++)path([[678,475+i*10],[708,475+i*10]],line,2);
    path([[716,519-s.trim*4],[734,519-s.trim*4]],gold,4);txt("TO",747,519,10);
  }
  for(const [key,label,l] of [["throttle","THROTTLE","T"],["mixture","MIXTURE","M"]]){
    const {x,y}=station(key);
    if(s.starting || (key==="mixture"&&s.showMixture)){
      const setting=key==="throttle"?openings[s.opening??(s.throttle?2:0)].toUpperCase():
        s.mixture===100?"RICH":s.mixture===0?"CUTOFF":s.mixture+"%";
      txt(label,x,y-61,12);txt(setting,x,y-43,14,gold);
    }else txt(label,x,y-50,14);
    circle(x,y+14,39,dark,line,3);circle(x,y+14,30,key==="mixture"?"#af4637":"#293341",muted);txt(l,x,y+14,23);
  }
  txt("FLAPS",1095,453,14);box(1072,470,14,103,dark,steel);
  [0,10,20,30].forEach((n,i)=>txt(n||"UP",1117,479+i*28,12,n===s.flaps?gold:muted));
  box(1059,472+s.flaps*2.8,41,14,ice,muted);
}

// Outline just the instrument, preserving the face, warnings and numbers.
export function panelWire(c,key,ink,rect=null,radius=null) {
  if(!rect){
    const target=station(key);
    if(!target||key==="yoke")return;
    const {x,y,w,h}=target;
    rect=[x-w/2,y-h/2,w,h];
    radius=w===h?w/2:8;
  }
  c.save();
  c.beginPath();
  c.roundRect(...rect,radius??5);
  c.strokeStyle=ink;
  c.lineWidth=3;
  c.stroke();
  c.restore();
}
