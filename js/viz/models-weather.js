import { ink, dim, gold, blue, green, red, bg, rad, num, digits, deg, many, poly, line, path, box, dot, group, label, arrow, tick, choice, range, trial } from "./plot.js?v=c7741bf882";
import { metal, steel, edge, shadow, aircraft, ridges, hangar, pine, compass, badge } from "./drafting.js?v=c7741bf882";
import { cumulus,layer,strip,mist,sea,drop,snow } from "./weather-art.js?v=c7741bf882";

// Wind blows toward the station, i.e. opposite the direction of the shaft.
function staff(dir,kt) {
  if (!kt) return dot(101,100,12,"none",metal,2)+dot(101,100,6,bg,ink,1.7);
  let y=-57;
  let flags=line(0,0,0,y,ink,2.5);
  if(kt>=50) {
    flags+=path(`M0 ${y}l20 -6 -20 17Z`,gold,1.4,gold);
    y+=17;
  }
  for(let i=0;i<Math.floor(kt%50/10);i++,y+=8)flags+=line(0,y,20,y-7,gold,2.4);
  if (kt%10===5) { if(kt===5)y+=8; flags+=line(0,y,10,y-3.5,gold,2.4); }
  return group(flags,101,100,dir)+dot(101,100,7,bg,ink,2);
}
function windPlot(dir,kt) {
  const sym=kt ? `Stem toward ${deg(dir)}, ${Math.floor(kt/50)} pennant, ${Math.floor(kt%50/10)} long, ${Number(kt%10>0)} short strokes.` : "Two concentric circles with no stem.";
  return {art:compass(101,100,95,5,true)+line(53,100,149,100,edge,1,"3 5")+
    line(101,52,101,148,edge,1,"3 5")+staff(dir,kt)+line(207,20,207,180,edge)+
    label(281,30,"WIND KEY",dim)+[50,10,5].map((k,i)=>{
      const y=65+i*45;
      return line(236,y-12,236,y+15,metal,1.65)+(i?line(236,y-7,236+20/i,y-7-7/i,gold,2):path(`M236 ${y-10}l20 -6 -20 16Z`,gold,1,gold))+
        label(337,y+5,k+" kt",ink,"end");
    }).join(""),desc:sym};
}
export const barb = {
  source:"PHAK 12 & 13 · Station plot. Direction from true north, wind in knots.",
  controls:[range("dir","Wind from",0,315,45,90,deg),range("kt","Wind speed",0,85,5,25,v=>v+" kt")],
  scene({dir,kt}){
    const n=kt%50;
    return {...windPlot(dir,kt),title:kt?`From ${deg(dir)} at ${kt} kt`:"Calm wind",
      why:kt?`The shaft points into the wind. Add ${kt>=50?50:0} + ${Math.floor(n/10)*10} + ${n%10} kt. The air is moving toward ${deg(dir+180)}.`:"With no wind there’s no meaningful direction. A second circle replaces the shaft."};
  },
  check(n) {
    const d=(n*135)%360, k=[15,30,65,25,55,20,75][n%7];
    const {art,desc}=windPlot(d,k), value=(x,v)=>`From ${deg(x)} at ${v} kt`;
    return trial(art,desc,"What is the wind at this station?",value(d,k),
      `Read outward from the circle for direction. ${Math.floor(k/50)} × 50 + ${Math.floor(k%50/10)} × 10 + ${k%10} = ${k} kt.`,
      [value(d+180,k),"That’s where the air is going."],[value(d,k+(k%10===5?5:-5)),"Check the difference between a short stroke and a long one."]);
  }
};

const coverage=k=>k<3?"FEW":k<5?"SCT":k<8?"BKN":"OVC";
const code=n=>String(n/100).padStart(3,"0");
function decks(k,low,upper,field,model=true) {
  const first=coverage(k)+code(low);
  const met=first+(k===8?"":" OVC"+code(upper));
  const y=157-(low/upper)*92;
  const row=many(8,i=>box(76+26*i,10,21,9,[0,4,6,2,5,1,7,3][i]<k?blue:shadow,steel,2));
  return {art:(model?row:badge(180,21,met,ink))+
    (k===8?"":layer(0,67,270,29)+line(270,67,344,67,steel,1,"4 3")+label(344,59,"OVC"+code(upper),dim,"end"))+
    (k===8?layer(0,y,270,23,blue):many(8,i=>[0,4,6,2,5,1,7,3][i]<k?cumulus(20+i*33,y,.41+(i%3)*.055):""))+
    line(4,y,345,y,blue,1.25,"4 4")+label(344,y-7,first,blue,"end")+
    strip(158)+label(180,190,`Field  ${num(field)} ft MSL`,ink),
    desc:`Field elevation ${num(field)} ft MSL. ${k} eighths at ${num(low)} ft above field. ${k===8?"":"Overcast at "+num(upper)+" ft above field."}`};
}
export const cover = {
  source:"PHAK 12 & 13 · Eighths of sky, simplified view. METAR heights above the station.",
  controls:[range("amount","Lower cloud cover",1,8,1,4,v=>v+"/8"),range("low","Lower cloud base",1000,3500,500,2000,v=>num(v)+" ft AGL")],
  scene({amount,low}){
    const ceiling=amount<5?6000:low;
    return {...decks(amount,low,6000,1200),title:`${coverage(amount)} · ceiling ${num(ceiling)} ft AGL`,
      why:`${amount<5?"The lower layer still matters for cloud clearance. The overcast above it sets the ceiling.":"At five eighths or more the lower layer sets the ceiling."} Add 1,200 ft for a base at ${num(ceiling+1200)} ft MSL.`};
  },
  check(n) {
    const amount=[3,6,2,5,4,7][n%6], field=[700,1400,900,1800][n%4], low=1200+n%5*300, upper=5500+n%3*500;
    const {art,desc}=decks(amount,low,upper,field,false), base=amount<5?upper:low;
    const value=x=>num(x)+" ft MSL";
    return trial(art,desc,"At what indicated altitude is the base of the reported ceiling? Assume standard temperature and correct local setting.",value(base+field),
      `The lowest broken or overcast base is ${num(base)} ft AGL. Add ${num(field)} ft of field elevation to get ${value(base+field)}.`,
      [value(base),"The report gives height above the station."],[value((amount<5?low:upper)+field),"Start at the lowest BKN or OVC layer."]);
  }
};

// Source traits and surface modification, FAA-H-8083-28B §11.2.
// These are examples of incoming air, not temperature thresholds.
const sources=[
  ["cA","Continental Arctic","Very cold, dry",-25],
  ["cP","Continental polar","Cold, dry",-6],
  ["mP","Maritime polar","Cool, moist",7],
  ["cT","Continental tropical","Hot, dry",32],
  ["mT","Maritime tropical","Warm, moist",23]
];
const celsius=t=>(t<0?"−":"")+Math.abs(t)+" °C";
function surface(source,warm,delta,explore){
  const [code,name,trait,temp]=sources[source], other=temp+(warm?delta:-delta);
  const water=source!==0&&source!==3&&other>0;
  const moist=water||code.startsWith("m");
  const deck=water?"Water":"Land", hue=temp<10?blue:gold, hot=warm?gold:blue;
  const info=`${name} air at ${temp} °C moves over ${deck.toLowerCase()} at ${other} °C.`;
  const influx=many(3,i=>arrow(16,63+18*i,109-i*8,63+18*i,hue,1.8));
  const rising=many(4,i=>path(`M${126+i*57} 143q7 -15 0 -27t0 -27l-4 6m4 -6 2 8`,gold,1.5));
  const sky=warm ? rising+(moist?
    cumulus(154,87,.86)+cumulus(243,76,1.04)+cumulus(310,89,.7):
    many(4,i=>path(`M${126+i*57} 80q-6 -11 0 -21t0 -20`,gold,1.25)))
    : (moist?layer(111,104,249,18)+mist(118,145)+mist(228,145):"")+
      many(3,i=>arrow(132,57+i*9,331,57+i*9,steel,1.15,5));
  return {art:label(15,24,code+" air · "+celsius(temp),hue,"start")+
    label(345,24,deck+" · "+celsius(other),explore?hot:ink,"end")+
    ridges(162,44)+
    (water?sea(90,156,270):box(90,156,270,9,other<0?"#435872":"#253b38","none",0)+line(90,156,360,156,steel,1.6)+pine(305,156,.97)+pine(324,156,.8))+
    path("M0 142L24 139 51 142 65 139 81 145 93 155H110L103 167H0Z",edge,1,"#172d38")+
    pine(8,142,1.3)+pine(21,141,1.1)+pine(33,142,.8)+hangar(44,142,.75)+influx+
    (explore?sky:dot(226,83,24,bg,steel,1.2)+label(226,91,"?",gold,"middle",24))+
    label(180,190,explore?(warm?"Heating from below":"Cooling from below"):name,explore?hot:dim),
    desc:info+(explore?(warm?" Heating from below.":" Cooling from below."):""),
    title:name+" · "+trait.toLowerCase(),
    why:warm?"Heating the lowest air favors rising currents and bumps. "+(moist?
      "With enough moisture, cumulus and showers can develop. Check the far shore and downwind reports.":
      "Dry air can mix vigorously without forming visible clouds. Watch for turbulence even under a clear sky."):
      "Cooling the lowest air reduces mixing. "+(moist?
      "If the air reaches its dew point, watch for low layers or fog.":
      "The air may stay too dry for cloud, but smoke and haze can collect below the stable layer.")};
}
export const mass = {
  source:"AWH 11 · Compare the temperatures. The clouds illustrate one possible outcome.",
  controls:[choice("source","Air mass",sources.map(s=>s[0]),1),choice("warm","New surface",["Colder","Warmer"],1)],
  scene({source,warm}) {return surface(source,warm,9,true);},
  check(n) {
    const source=Math.floor(n/2)%sources.length, warm=n%2;
    const {art,desc}=surface(source,warm,4+(Math.floor(n/10)*7+source)%9,false);
    const why=warm?"The new surface is warmer. Heat from below increases buoyancy and helps the air mix.":"The new surface is colder. Cooling the lowest air makes it resist rising.";
    return trial(art,desc,"How should this surface change the stability of the lowest air?",
      warm?"Less stable, with more mixing":"More stable, with less mixing",why,
      [warm?"More stable, with less mixing":"Less stable, with more mixing","Compare the temperature of the air with the surface touching it."],
      ["Unchanged until a front arrives","An air mass can change as it travels over a new surface."]);
  }
};

function profile(warm,base,explain) {
  const ids=["Rain","Freezing rain","Ice pellets"];
  const end=warm?ids[base]:"Snow";
  const temp=warm?[[112,32],[142,64],[196,94],...(base===0?[[181,130],[206,164]]:base===1?[[179,138],[130,164]]:[[141,111],[103,137],[82,164]])]:
    [[75,32],[95,68],[128,91],[95,141],[117,164]];
  return {art:box(12,29,143,136,"#142f49",edge,1)+box(155,29,86,136,"#3b2b23","#654a35",1)+
    label(18,20,"Colder",blue,"start")+label(155,20,"0°C",ink)+label(237,20,"Warm",gold,"end")+
    line(155,29,155,165,ink,1.4,"3 3")+many(4,i=>line(13,56+i*27,238,56+i*27,dim+"44",.8,"3 3"))+
    path(poly(temp),ink,2.35)+temp.map(([x,y])=>dot(x,y,3,ink,bg,1)).join("")+
    line(254,29,254,165,edge)+cumulus(299,49,.89)+snow(282,64,1.35)+snow(305,72)+snow(325,60,1.2)+
    many(7,i=>warm?drop(274+i%4*17+(i%2)*3,87+i*5):snow(274+i%4*17,86+i*5))+
    (explain?many(7,i=>{
      const x=274+(i*23)%63, y=129+i*5;
      return !warm?snow(x,y):base===2?dot(x,y,2.5,blue,metal):drop(x,y);
    }):label(300,146,"?",gold,"middle",26))+
    line(12,166,348,166,steel,2)+(explain&&warm&&base===1?path("M267 163Q285 157 299 161T339 161",blue,2.8):"")+
    label(17,190,"Temperature profile",dim,"start")+label(340,190,"Surface",dim,"end"),
    desc:(!warm?"Below 0°C at all levels.":`Snow melts completely aloft. ${["Air stays above freezing to the surface.","A shallow layer is below freezing near the surface.","A deep cold layer extends to the ground."][base]}`)+(explain?" Surface type "+end+".":"")};
}
export const freezing = {
  source:"PHAK 12 · Example paths for snow falling from aloft. Actual precipitation can be mixed.",
  controls:[choice("warm","Layer aloft",["Cold throughout","Melts snow"],1),{...choice("base","After melting",["Warm","Thin cold","Deep cold"],1),hide:v=>!v.warm}],
  scene({warm,base}){
    const desc=[["Rain","The melted drops stay liquid in warm air to the ground."],
      ["Freezing rain","Drops can remain liquid below freezing, then freeze on contact with a cold surface. Avoid this serious icing hazard."],
      ["Ice pellets","The drops have time to freeze before reaching the surface. Liquid water and dangerous icing may still be present above."]];
    const [title,why]=warm?desc[base]:["Snow","There is no warm layer here to melt the snow. Change the layer aloft to see how the air below it matters."];
    return {...profile(warm,base,true),title,why};
  },
  check(n) {
    const base=n%3;
    const {art,desc}=profile(1,base,false);
    const conditions=[["Rain","The melted snow stays in above-freezing air."],["Freezing rain","A shallow cold layer can leave drops supercooled until they strike a cold surface."],["Ice pellets","The deep cold layer allows melted drops to freeze in flight."]];
    return trial(art,desc,"Snow melts completely aloft. Which outcome best fits this temperature profile?",conditions[base][0],
      conditions[base][1]+" Don’t assume conditions at the airplane match the surface.",
      ...conditions.filter((_,i)=>i!==base).map(([name],i)=>[name,i?"Look at the depth of cold air below the melting layer.":"Follow the drops all the way to the surface."]));
  }
};


// Approximate height relative to the antenna. Effective Earth radius 4/3
// (standard refraction), one-degree beam about a half-degree elevation.
export function rayHeight(nm,angle) {
  const r=6371000*4/3, d=nm*1852;
  return (Math.sqrt(r*r+d*d+2*r*d*Math.sin(rad(angle)))-r)/.3048;
}
const rounded=h=>Math.round(h/100)*100;
function radar(nm,top) {
  const x=d=>27+d*2.42, y=h=>146-h*.0052;
  const trace=a=>Array.from({length:49},(_,i)=>[x(i*2.5),+y(rayHeight(i*2.5,a)).toFixed(1)]);
  const lo=rayHeight(nm,0), hi=rayHeight(nm,1);
  const station=path("M18 174L21 152 33 152 36 174M21 154L34 169 19 169 32 154",metal,1.1)+
    dot(27,146,10,"#1f354e",metal)+path("M17 146L22 141H32L37 146 31 151H22ZM22 141L27 146 31 141 M22 151L27 146 31 151",steel,.7);
  return {art:label(13,21,"0.5° scan",blue,"start")+label(348,21,`Top  ${num(top)} ft`,ink,"end")+
    ridges(175,31)+line(4,175,356,175,steel,1.3)+
    path(poly([...trace(1),...trace(0).reverse()])+"Z",blue,1,"#7ecaff28")+
    path(poly(trace(.5)),blue,1.2)+station+
    many(6,i=>line(x(20*i+20),172,x(20*i+20),178,steel,1.2))+
    line(x(nm),34,x(nm),171,dim,1,"3 4")+
    many(9,i=>line(x(nm)-14+i*3,y(top)+12+i%3,x(nm)-16+i*3,169,steel,.9))+
    cumulus(x(nm),y(top)+15,.42,true)+
    line(x(nm)-10,y(top),x(nm)+10,y(top),ink,1.2)+
    tick(x(nm),y(lo),3.7,blue)+tick(x(nm),y(hi),3.7,blue)+
    label(12,194,"Radar",dim,"start")+label(344,194,`${nm} NM away`,dim,"end"),
    desc:`At ${nm} NM, the lower edge of the sample is about ${num(rounded(lo))} ft above antenna height. Shower top ${num(top)} ft on that same scale.`};
}
export const beam = {
  source:"Aviation Weather Handbook · Approximate 1° beam, standard refraction, vertical scale exaggerated.",
  controls:[range("d","Range",20,120,5,90,v=>v+" NM"),range("top","Top above antenna",3000,12000,500,4000,v=>num(v)+" ft")],
  scene({d,top}) {
    const low=rayHeight(d,0);
    return {...radar(d,top),title:low>top?"The beam passes above the shower":"The beam samples part of the shower",
      why:`The lower edge is about ${num(rounded(low))} ft above antenna height here. The beam rises and spreads with distance. Compare surface reports and pilot observations before interpreting a gap.`};
  },
  check(n) {
    const d=[110,45,100,70][n%4],top=[4000,5000,6000,6500][n%4], bottom=rounded(rayHeight(d,0));
    const {art,desc}=radar(d,top), overlap=bottom<top;
    return trial(art,desc,`The bottom of this sample is roughly ${num(bottom)} ft above antenna height. What can you conclude about a blank return?`,
      overlap?"It overlaps the shower but cannot exclude a hazard":"The beam can overshoot the whole shower",
      `Compare ${num(bottom)} with the ${num(top)} ft top. ${overlap?"Some of the beam reaches the shower.":"The entire sample is higher."} A blank image alone cannot clear a route.`,
      [overlap?"The whole beam is above the shower":"The beam covers the base","Compare the two heights on the same datum."],["No echo means a safe passage","Radar measures returned energy and has limits."]);
  }
};

const utc=m=>digits(Math.floor(m/60)%24)+digits(m%60)+"Z";
function taf(t,day,from,low,mark) {
  const start=(from-3)*60, change=from*60;
  const x=m=>20+(m-start)*320/300;
  const fm=`FM${digits(day)}${digits(from)}00 27010KT P6SM SCT040`;
  const temp=`TEMPO ${digits(day)}${digits(from-2)}/${digits(day)}${digits(from)} 2SM RA BKN${code(low)}`;
  const forecast=["24008KT P6SM BKN035",temp,fm];
  // During TEMPO, elements that are not replaced (wind in this sample)
  // still come from the underlying prevailing group.
  const colors=[blue,gold,green];
  const on=i=>mark&&[t<change,t>=start+60&&t<change,t>=change][i];
  const bar=(i,a,b,y)=>box(x(a),y,x(b)-x(a),11,colors[i]+(on(i)?"6e":"25"),colors[i],1.5);
  return {art:label(12,18,`TAF   ·   DAY ${day}`,dim,"start")+label(347,18,`ETA ${utc(t)}`,gold,"end")+
    forecast.map((row,i)=>{
      const y=27+i*29;
      return box(10,y,340,24,on(i)?colors[i]+"19":"#101c2b",on(i)?colors[i]:edge,4)+
        line(17,y+5,17,y+19,colors[i],on(i)?4:2)+label(26,y+17,row,on(i)?colors[i]:ink,"start",14);
    }).join("")+
    many(6,i=>line(x(start+i*60),129,x(start+i*60),174,edge,1)+
      label(x(start+i*60),193,digits(from-3+i),dim))+
    bar(0,start,change,151)+bar(2,change,start+300,151)+bar(1,start+60,change,134)+
    group(line(0,6,0,44,shadow,4)+line(0,5,0,44,ink,1.8)+path("M-5 44l5 6 5 -6Z",shadow,1,ink)+
      aircraft(0,0,36),x(t),122),
    desc:`Day ${day}, arrival ${utc(t)}. Excerpt. ${forecast.join(". ")}.`};
}
export const timing = {
  source:"Aviation Weather Handbook · Simplified TAF excerpt, all times UTC. Check the complete forecast and updates.",
  controls:[range("t","Estimated arrival",900,1200,15,1035,utc)],
  scene({t}) {
    return {...taf(t,18,18,800,true),
      title:t<960?"Before the temporary window":t<1080?"Temporary deterioration possible":"A new prevailing forecast",
      why:t<960?"Expect a 3,500 ft ceiling. Slide the arrival to 16Z to see how even a short delay near that boundary changes the plan.":
        t<1080?"The blue group still gives the wind, 240° at 8 kt. From 16Z until 18Z, allow for spells of rain, 2 SM visibility and an 800 ft ceiling. Move to 18Z to check the next change.":
        "At 18Z the green group takes over. Expect wind from 270° at 10 kt and scattered clouds at 4,000 ft. No ceiling is forecast in that group. Check actual conditions before arrival."};
  },
  check(n) {
    const from=14+Math.floor(n/3)%6, day=10+n%17, low=600+n%4*100;
    const t=from*60+[-135,-30,30,-120,0,-175,-5,-150,45,-125,15,-90][n%12];
    const idx=t<from*60-120?0:t<from*60?1:2;
    const {art,desc}=taf(t,day,from,low,false);
    const opts=[["8 kt with BKN035 alone","Use that combination only before the temporary window here. At FM the wind also changes."],
      [`8 kt with possible 2 SM and BKN${code(low)}`,"Check both ends of the temporary window."],
      ["10 kt with SCT040","The new prevailing group applies from its stated time."]];
    return trial(art,desc,"What wind and cloud conditions should you plan for at arrival? Include any temporary change.",opts[idx][0],
      `Arrival is ${utc(t)} on day ${day}. ${[
        `That’s before ${from-2}Z. The first group gives 240° at 8 kt and a 3,500 ft ceiling. Check again if you’re delayed.`,
        `From ${from-2}Z until ${from}Z, wind stays 240° at 8 kt, but temporary rain can bring visibility down to 2 SM and a ${low} ft ceiling.`,
        `The FM group takes effect at ${from}Z. It replaces the earlier forecast with 270° at 10 kt and scattered clouds at 4,000 ft.`
      ][idx]}`,...opts.filter((_,i)=>i!==idx));
  }
};

// Here the floor is the pilot's own prebriefed minimum altitude. The
// section depicts a cloud directly above, ordinary daytime VFR in Class E.
function gap(elev,base,floor) {
  const top=elev+base, height=Math.max(top,floor)+450, low=Math.min(elev,floor)-350;
  const y=h=>164-(h-low)*125/(height-low);
  const ceiling=y(top), limit=y(top-500), bottom=y(floor);
  return {art:label(12,20,`Field ${num(elev)} MSL`,ink,"start")+label(348,20,`BKN${code(base)}`,blue,"end")+
    strip(y(elev))+
    layer(8,ceiling,344,20)+box(9,ceiling,342,limit-ceiling,"#ee9b7033","none",0)+
    many(44,i=>line(10+i*7.5,limit,18+i*7.5,ceiling,"#ffb57d33",.85))+
    (bottom>limit?box(9,limit,342,bottom-limit,"#78edb519","none",0)+(bottom-limit>16?aircraft(174,(limit+bottom)/2,Math.min(104,3*(bottom-limit)),0):""):"")+
    line(9,limit,351,limit,red,1.4,"5 3")+line(9,bottom,351,bottom,gold,1.6)+

    arrow(53,ceiling,53,limit,red,1.35,5)+
    label(12,190,"500 ft below",red,"start")+label(348,190,`Floor ${num(floor)} MSL`,gold,"end"),
    desc:`BKN${code(base)}, field ${num(elev)} ft MSL. Personal minimum altitude ${num(floor)} ft MSL, directly below clouds.`};
}
export const margin = {
  source:"14 CFR 91.155 · Class E below 10,000 ft MSL. Example addresses vertical clearance only.",
  controls:[range("elev","Airport elevation",500,2000,250,1000,v=>num(v)+" ft MSL"),range("base","Broken base",1000,4000,100,3000,v=>num(v)+" ft AGL")],
  scene({elev,base}) {
    const max=elev+base-500, room=max-2700;
    return {...gap(elev,base,2700),title:room>0?num(room)+" ft between limits":room===0?"No margin between limits":"Below your personal minimum",
      why:`Cloud base ${num(elev+base)} ft MSL. Subtract 500 ft for a limit of ${num(max)} ft MSL. Your personal floor is 2,700 ft MSL. ${room<=300?"Don’t squeeze through a shrinking gap.":"Check visibility, horizontal clearance, terrain and the trend too."}`};
  },
  check(n){
    const elev=700+n%5*300,base=1700+n%4*400,max=elev+base-500, floor=max+[200,-600,-300][n%3];
    const {art,desc}=gap(elev,base,floor), v=m=>m<floor?"No overlap with your floor":num(m)+" ft MSL";
    return trial(art,desc,"Your personal floor is gold. What’s the highest altitude that fits both limits directly below these clouds?",
      v(max),`Convert AGL to MSL, then subtract 500 ft. ${num(elev)} + ${num(base)} − 500 = ${num(max)} ft MSL. A legal boundary is a poor target in changing weather.`,
      [v(max+500),"That puts you at the cloud base."],[num(max+1000)+" ft MSL","Stay below this layer. Adding height puts you in or above it."]);
  }
};
