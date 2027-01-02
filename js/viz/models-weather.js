import { ink, dim, gold, blue, green, red, bg, rad, num, digits, deg, many, poly, line, path, box, dot, group, label, arrow, tick, choice, range, trial } from "./plot.js?v=c2f8d58401";
import { metal, steel, edge, shadow, aircraft, ridges, hangar, pine, compass } from "./drafting.js?v=c2f8d58401";
import { cumulus,layer,mist,sea,drop,snow } from "./weather-art.js?v=c2f8d58401";

// AWH 25.2.3.4.5. The station is at the foot of the shaft. The pennant
// goes at the far end. Leave a space before a lone half-barb.
function staff(dir,kt) {
  if (!kt) return dot(0,0,14,"none",metal,2)+dot(0,0,7,bg,ink,2);
  let y=-58;
  let flags=line(0,0,0,y,ink,2.5);
  if(kt>=50) {
    flags+=path(`M0 ${y}l20 -6 -20 17Z`,gold,1.4,gold);
    y+=17;
  }
  for(let i=0;i<Math.floor(kt%50/10);i++,y+=8)flags+=line(0,y,20,y-7,gold,2.5);
  if(kt%10===5) { if(kt===5)y+=8; flags+=line(0,y,10,y-3.5,gold,2.5); }
  return group(flags,0,0,dir)+dot(0,0,7,bg,ink,2);
}
function windPlot(dir,kt,explore=false) {
  const rose=compass(0,0,95,10,true)+line(-50,0,50,0,edge,1,"3 5")+line(0,-50,0,50,edge,1,"3 5");
  const flow=explore&&kt?group(arrow(0,11,0,56,blue,2.5,9),0,0,dir):"";
  const full=Math.floor(kt%50/10);
  const key=line(207,10,207,190,edge)+label(282,21,kt?"From "+deg(dir):"Calm",ink,"middle",16)+
    [50,10,5].map((k,i)=>{
      const y=49+i*38, count=[Number(kt>=50),full,Number(kt%10===5)][i];
      const c=count?gold:steel;
      return (count?box(214,y-17,140,34,"#352a1f","#7b6339",5):"")+
        line(224,y-11,224,y+12,metal,1.7)+(i?line(224,y-5,224+20/i,y-5-7/i,c,2.5):path(`M224 ${y-6}l20 -6 -20 16Z`,c,1,c))+
        label(346,y+5,(count?count+" × ":"")+k+" kt",count?gold:dim,"end",15);
    }).join("")+
    label(282,164,kt+" kt",ink,"middle",17)+
    (kt?label(282,189,"Drift "+deg(dir+180),blue,"middle",16):"");
  const marks=[kt>=50?"one pennant":"",full?full+" full barb"+(full===1?"":"s"):"",kt%10?"one half-barb":""].filter(Boolean);
  // Checks use the twelve large ticks. Describe the same angle without
  // giving a screen reader a precomputed bearing or wind speed.
  const bearing=explore?deg(dir):(dir/30||12)+" o’clock with north at 12";
  const markings=marks.length>1?marks.slice(0,-1).join(", ")+" and "+marks.at(-1):marks[0];
  return {art:group(rose+flow+staff(dir,kt),explore?101:180,100)+(explore?key:""),
    desc:kt?"The station’s wind shaft points toward "+bearing+". It has "+markings+"."+
      (explore?" Drift toward "+deg(dir+180)+" at "+kt+" kt.":""):"Two concentric circles with no shaft."};
}
function countWind(kt) {
  const marks=[kt>=50?50:0,...Array(Math.floor(kt%50/10)).fill(10),kt%10].filter(Boolean);
  return marks.length===1?`One ${kt===50?"pennant":kt===10?"full barb":"half-barb"} means ${kt} kt.`:marks.join(" + ")+" = "+kt+" kt.";
}
export const barb = {
  source:"Aviation Weather Handbook (AWH) 25 · Surface analysis. Bearings are true. Speeds are plotted to the nearest 5 kt.",
  controls:[{...range("dir","Wind from",0,350,10,90,deg),hide:v=>!v.kt},range("kt","Wind speed",0,85,5,25,v=>v+" kt")],
  scene({dir,kt}){
    return {...windPlot(dir,kt,true),title:kt?`From ${deg(dir)} at ${kt} kt`:"Calm wind",
      why:kt?`Follow the shaft out from the circle to find where the wind comes from. ${countWind(kt)} A balloon would drift the other way, toward ${deg(dir+180)}.`:
        "The outer circle marks calm. With no wind there’s no direction to report. Try 5 kt to see a single half-barb."};
  },
  check(n) {
    const d=(n*150)%360, k=[15,30,65,25,55,20,75,10,35,50,60,5,70][n%13];
    const {art,desc}=windPlot(d,k);
    const drift=(Math.floor(n/3)+Math.floor(n/12))%2, heading=d+(drift?180:0);
    const value=(x,v)=>(drift?"Toward ":"From ")+deg(x)+" at "+v+" kt";
    const speed=(k===5||n%2)?k+5:k-5;
    const reverse="That reverses the wind direction.", miscount="Check the length of each barb.";
    // Vary the omitted distractor so neither repeated value identifies the key.
    const wrong=[[value(heading+180,k),reverse],[value(heading,speed),miscount],
      [value(heading+180,speed),"Check both the shaft direction and the barb count."]];
    wrong.splice((n+Math.floor(n/12))%3,1);
    const ask=drift?"Which way and how fast would a balloon drift?":"What wind direction and speed does the plot show?";
    return trial(art,desc,`${desc} ${ask}`,
      value(heading,k),`The shaft points to ${deg(d)}. Wind from there carries a balloon toward ${deg(d+180)}. ${countWind(k)}`,...wrong);
  }
};

const coverage=k=>k<3?"FEW":k<5?"SCT":k<8?"BKN":"OVC";
const code=n=>String(n/100).padStart(3,"0");
const msl=n=>num(n)+" ft MSL";
// Keep the skyline clear of the lowest cloud base and the floor marker.
const fieldView=ridges(158,13)+pine(14,158,.6)+pine(24,158,.45)+hangar(51,158,.7)+hangar(77,158,.5)+
  line(109,158,109,146,metal,1.3)+path("M109 146l11 3v2l-11 -1Z",red,.7,red)+
  pine(321,158,.55)+pine(334,158,.65)+pine(345,158,.43)+
  box(0,158,360,6,"#182638",edge,0)+line(126,158,294,158,steel,2)+
  many(16,i=>dot(132+10.4*i,158,1.05,i===0||i===15?green:dim));
// AWH tables 24-4 and 24-5. Stop at the first overcast. Keep the raw
// sky groups readable in both modes. Decode only in the teaching view.
function decks(k,low,upper,field,explore=false) {
  const met=coverage(k)+code(low)+(k===8?"":" OVC"+code(upper));
  const y=158-(low/upper)*94, filled=i=>[0,4,6,2,5,1,7,3][i]<k;
  const key=many(8,i=>box(207+18*i,11,14,11,filled(i)?blue:shadow,steel,2));
  const level=(h,base,selected)=>{
    const c=explore&&selected?gold:steel;
    return line(3,base,350,base,c,explore&&selected?2:1,"5 3")+
      (explore&&selected?label(350,base-27,"Ceiling",gold,"end",14):"")+
      (explore?label(350,base-6,num(h)+" ft AGL",selected?gold:ink,"end",16):"");
  };
  const width=explore?222:356, cell=width/8;
  const clouds=k===8?layer(2,y,width,21,blue):many(8,i=>filled(i)?cumulus(2+(i+.5)*cell,y,cell/93):"");
  return {art:(explore?label(8,23,met,ink,"start",17)+key:label(180,25,met,ink,"middle",20))+
    fieldView+
    (k<8?layer(2,64,width,24)+level(upper,64,k<5):"")+clouds+level(low,y,k>=5)+
    label(180,190,"Field "+msl(field),ink,"middle",16),
    desc:"Field elevation "+msl(field)+". METAR "+met+"."+(explore?` Lower layer covers ${k} eighths at ${num(low)} ft above the field.`:"")};
}
export const cover = {
  source:"AWH 24 · METAR cloud groups over one station. The sketch shows a side view of the layers.",
  controls:[range("amount","Lower cloud cover",1,8,1,4,v=>v+"/8"),range("low","Lower cloud base",1000,3500,500,2000,v=>num(v)+" ft AGL")],
  scene({amount,low}){
    const ceiling=amount<5?6000:low;
    const rule=amount<5?`At ${num(low)} ft AGL, the ${coverage(amount)} layer still needs clearance. The overcast at 6,000 ft sets the ceiling.`:
      amount===8?"The lower layer is overcast. The report stops there.":`At ${amount}/8 coverage, the lower layer is broken. It sets the ceiling even with overcast at 6,000 ft.`;
    return {...decks(amount,low,6000,1200,true),title:`${coverage(amount)} · ceiling ${num(ceiling)} ft AGL`,
      why:`${rule} Add the field elevation of 1,200 ft. ${num(ceiling)} + 1,200 = ${msl(ceiling+1200)} over the station.`};
  },
  check(n) {
    const amount=[3,6,2,5,4,7][n%6], field=[700,1400,900,1800,1100][n%5];
    const low=1200+Math.floor(n/5)%5*300, upper=5500+Math.floor(n/25)%3*500;
    const {art,desc}=decks(amount,low,upper,field), base=amount<5?upper:low;
    const wrong=[[msl(base),"That height is above the field."],
      [msl((amount<5?low:upper)+field),"Check which layer first qualifies as a ceiling."],
      [msl(low+upper+field),"Both heights start at the field. Adding them counts the lower height twice."]];
    // Rotate the common errors so the correct altitude is just as often
    // smallest or largest as it is the middle choice.
    const omitOther=(Math.floor(n/2)+Math.floor(n/6))%3===0;
    wrong.splice(omitOther?1:amount<5?2:0,1);
    return trial(art,desc,`${desc} What’s the ceiling altitude in feet MSL?`,msl(base+field),
      `The first broken or overcast layer is ${coverage(amount<5?8:amount)}${code(base)}. That’s ${num(base)} ft above the field. Add ${num(field)} ft of elevation for ${msl(base+field)}.`,...wrong);
  }
};

// Source traits and surface modification, AWH 11.2 and 13.4.
// Temperatures are examples, not thresholds for naming air masses.
const sources=[
  ["cA","Continental Arctic","Very cold, dry",-25],
  ["cP","Continental polar","Cold, dry",-6],
  ["mP","Maritime polar","Cool, moist",7],
  ["cT","Continental tropical","Hot, dry",32],
  ["mT","Maritime tropical","Warm, moist",23]
];
const celsius=t=>(t<0?"−":"")+Math.abs(t)+" °C";
function surface(source,temp,other,water,explore=false){
  const [code,name,trait]=sources[source];
  const warm=other>temp, same=other===temp, moist=water||code.startsWith("m");
  const lake=water&&source===1;
  const deck=lake?"Lake":water?"Water":"Land", hue=explore?(temp<10?blue:gold):ink, hot=same?ink:warm?gold:blue;
  const info=`${name} air at ${temp} °C moves over ${lake?"a lake":deck.toLowerCase()} at ${other} °C.`;
  const influx=many(3,i=>arrow(16,63+18*i,103-i*8,63+18*i,hue,1.8));
  const rising=many(4,i=>path(`M${126+i*57} 143q7 -15 0 -27t0 -27l-4 6m4 -6 2 8`,gold,1.7));
  const flow=many(3,i=>arrow(130,54+i*(same?20:10),334,54+i*(same?20:10),metal,1.35,6));
  const sky=same?flow:warm?rising+(moist?
    cumulus(154,87,.86)+cumulus(243,76,1.04)+cumulus(310,89,.7)+
    (lake?snow(256,87,1.28)+snow(272,101,1.28)+snow(264,119,1.28)+snow(322,109,1.28)+snow(337,125,1.28):""):
    many(4,i=>path(`M${126+i*57} 80q-6 -11 0 -21t0 -20`,gold,1.25)))
    :flow+(moist?layer(111,104,249,18)+mist(118,145)+mist(228,145):"")+
      many(2,i=>arrow(128,114+i*10,309,114+i*10,blue,1.4,6));
  const legend=same?"Air and land at the same temperature":warm?"Heating from below":"Cooling from below";
  const why=lake?"Cold air picks up heat and moisture from the lake. As the warmed air rises and cools, snow showers can form downwind. Compare reports on both shores.":
    same?"With no temperature difference, the ground neither heats nor cools the air. Wind and terrain can still stir it.":
    warm?"Warming the lowest air makes it more buoyant. "+(moist?
      (water?"The water also supplies moisture. ":"")+"Rising air can cool to saturation and form cumulus or showers. Check downwind reports.":
      "Even without enough moisture for clouds, rising currents can make the ride rough."):
    "Cooling the lowest air makes it denser and slows vertical mixing. "+(moist?
      "If it cools to its dew point, low clouds or fog can form. Check visibility downwind.":
      "Smoke and haze can collect near the ground even when the air is too dry for fog.");
  return {art:label(12,24,code+" air · "+celsius(temp),hue,"start",16)+
    label(348,24,deck+" · "+celsius(other),explore?hot:ink,"end",16)+
    ridges(162,44)+
    (water?sea(90,156,270):box(90,156,270,9,explore&&other<0?"#435872":"#253b38","none",0)+line(90,156,360,156,steel,1.6)+pine(315,156,.97)+pine(331,156,.8))+
    path("M0 142L24 139 51 142 65 139 81 145 93 155H110L103 167H0Z",edge,1,"#172d38")+
    pine(8,142,1.3)+pine(21,141,1.1)+pine(33,142,.8)+hangar(44,142,.75)+influx+
    (explore?sky:dot(226,83,24,bg,steel,1.2)+label(226,91,"?",gold,"middle",24))+
    label(180,190,explore?legend:name,explore?hot:dim),
    desc:info+(explore?" "+legend+".":""),
    title:name+" · "+trait.toLowerCase(),why:info+" "+why};
}
export const mass = {
  source:"AWH 11 and 13 · Consider only heat transfer at the surface. The clouds show one possible outcome.",
  controls:[choice("source","Air mass",sources.map(s=>s[0]),1),choice("warm","New surface",["Colder","Warmer","Same temp"],1)],
  scene({source,warm}) {
    const temp=sources[source][3], other=temp+[-9,9,0][warm];
    return surface(source,temp,other,warm!==2&&[1,2,4].includes(source)&&other>0,true);
  },
  check(n) {
    // Rotate the source and heat transfer independently. The nature of
    // the ground and the air mass name alone cannot identify the answer.
    const source=n%5, set=Math.floor(n/5), kind=(set+source+Math.floor(set/3))%3;
    const temp=sources[source][3]+(Math.floor(set/3)%8)-3;
    const change=(kind-1)*(4+(set*7+source)%8), other=temp+change;
    const {art,desc}=surface(source,temp,other,false);
    const opts=[["More stable, with less mixing","That would take cooling from below."],
      ["Little change in stability","That fits a surface at the same temperature as the air."],
      ["Less stable, with more mixing","That would take heating from below."]];
    const why=change>0?"The land warms the lowest air. It becomes more buoyant and mixes upward more readily.":
      change<0?"The land cools the lowest air. The denser air resists lifting and can trap haze.":
      "Air and land are at the same temperature. The ground supplies no heating or cooling to change stability. Wind can still mix the air.";
    return trial(art,desc,`${desc} How will heat transfer affect the stability of the lowest air?`,
      opts[kind][0],why,...opts.filter((_,i)=>i!==kind));
  }
};

// Schematic vertical soundings after AWH 14.4. Snow starts at the top.
// Where a segment crosses the freezing line its height must agree with
// the phase sketch alongside it. Some snow can melt only partway.
const precip=[
  ["Rain","The snow melts, then the drops stay in air above freezing all the way to the field.",
    "For plain rain here, the drops would reach a warm surface."],
  ["Freezing rain","The snow melts. A shallow cold layer can leave the drops liquid but supercooled. They freeze on contact with a cold surface. Avoid this serious icing hazard.",
    "Look for a melting layer over a shallow layer of subfreezing air."],
  ["Ice pellets","Partly melted flakes can refreeze in a deep cold layer. Ice pellets on the ramp warn of icing aloft, where liquid drops can still freeze on a wing.",
    "Pellets need melting followed by enough cooling to refreeze before landing."],
  ["Snow","The air stays below freezing all the way down. There’s no warm layer here to melt the flakes.",
    "Check whether the flakes pass through a melting layer."]
];
function profile(kind,explore=false,n=0) {
  const pellets=kind===2, cold=kind===3, rain=kind===0;
  const zero=121, top=32, ground=165;
  const melt=65+(n%5-2)*4;
  const freeze=pellets?melt+27:147+Math.floor(n/5)%5-2;
  const shapes=cold?[[52,top],[77,melt-10],[93,melt+16],[64,137],[76,ground]]:
    [[52,top],[zero,melt],...(rain?[[188,melt+27],[171,135],[208,ground]]:
      [[pellets?151:199,(melt+freeze)/2],[zero,freeze],[pellets?48:88,ground]])];
  const air=(a,b,warm)=>box(251,a,99,b-a,warm?"#3b2b23":"#142f49","none",1);
  const band=(a,b)=>line(10,a,348,a,dim,1.1,"4 4")+dot(zero,a,4,bg,ink,1.6)+
    (b?line(10,b,348,b,dim,1.1,"4 4")+dot(zero,b,4,bg,ink,1.6):"");
  const flakes=y=>snow(278,y,1.35)+snow(301,y-4,1.3)+snow(324,y,1.35);
  const drops=y=>drop(278,y,1.3)+drop(300,y-4,1.3)+drop(324,y,1.3);
  const phase=cold?air(top,ground,false)+flakes(83)+flakes(115)+flakes(146):
    air(top,melt,false)+air(melt,rain?ground:freeze,true)+
    (!rain?air(freeze,ground,false):"")+
    label(300,melt+19,pellets?"Melting":"Melts",gold)+
    (pellets?drops(freeze+14)+label(300,132,"Deep cold",blue)+
      many(7,i=>dot(269+(i*23)%66,143+i*2.8,3.5,metal,ink,.8)):
      drops(melt+39)+drops(125)+drops(141)+drops(156)+
      (rain?"":path("M264 162Q287 157 301 161T339 161",blue,3.2)));
  const desc=["The air warms above 0 °C high over the field and stays above freezing down to the surface.",
    "A deep layer above 0 °C ends just above the field. Only a shallow layer near the ground is below 0 °C.",
    "A shallow layer above 0 °C lies over a deep layer below 0 °C that extends down to the ground.",
    "The temperature stays below 0 °C at every height."][kind];
  return {art:box(10,top,zero-10,ground-top,"#142f49",edge,1)+box(zero,top,111,ground-top,"#3b2b23","#654a35",1)+
    label(13,21,"Colder",blue,"start",16)+label(zero,21,"0 °C",ink,"middle",16)+label(230,21,"Warmer",gold,"end",16)+
    label(300,21,"Falling",dim)+line(zero,top,zero,ground,ink,1.45,"4 3")+
    many(4,i=>line(11,58+i*27,231,58+i*27,dim+"44",.8,"3 3"))+
    path(poly(shapes),ink,2.65)+shapes.map(([x,y])=>dot(x,y,3,ink,bg,1)).join("")+
    (explore?phase:box(251,top,99,ground-top,shadow,edge,3)+arrow(300,73,300,116,dim,1.8,7)+label(300,148,"?",gold,"middle",26))+
    flakes(48)+(!cold&&explore?band(melt,rain?0:freeze):"")+
    line(10,ground,350,ground,steel,2)+
    (explore?arrow(195,185,211,185,gold,1.8,6):"")+
    label(12,191,explore?["Stays liquid","Freezes on contact","Refreezes aloft","Never melts"][kind]:"Air temperature",dim,"start",16)+
    label(349,191,explore?precip[kind][0]:"Surface",explore?gold:dim,"end",16),
    desc:"Snow starts aloft. "+desc+(explore?" At the surface, "+precip[kind][0].toLowerCase()+".":"")};
}
export const freezing = {
  source:"AWH 14 and 20 · Follow the temperature line from the top down. These are typical profiles. Precipitation can be mixed.",
  controls:[choice("warm","Temperature profile",["Cold throughout","Warm layer"],1),
    {...choice("base","Below the warm layer",["Warm","Shallow cold","Deep cold"],1),hide:v=>!v.warm}],
  scene({warm,base}){
    const kind=warm?base:3, [title,why]=precip[kind];
    return {...profile(kind,true,2),title,why};
  },
  check(n) {
    const kind=[1,3,2,0,2,1,0,3][n%8];
    const {art,desc}=profile(kind,false,n);
    const opts=precip.filter((_,i)=>i!==kind);
    opts.splice(Math.floor(n/4)%3,1);
    return trial(art,desc,`${desc} What’s most likely to reach the surface?`,precip[kind][0],
      precip[kind][1]+(kind===0||kind===3?" Check conditions at flight altitude separately.":""),
      ...opts.map(([name,,hint])=>[name,hint]));
  }
};


// Height relative to the antenna. Effective Earth radius 4/3 (standard
// refraction). Approximate the main beam as 1° wide, centered at 0.5°.
// NWS Radar Applications Course, Radar Principles, "Beam Height Calcs".
export function rayHeight(nm,angle) {
  const r=6371000*4/3, d=nm*1852;
  return (Math.sqrt(r*r+d*d+2*r*d*Math.sin(rad(angle)))-r)/.3048;
}
const rounded=h=>Math.round(h/100)*100;
const sample=d=>[rayHeight(d,0),rayHeight(d,1)];
const nearBeamEdge=(lo,hi,top)=>Math.min(Math.abs(top-lo),Math.abs(top-hi))<100;
const x=d=>25+d*2.55, y=h=>150-h*.0052;
const trace=a=>Array.from({length:49},(_,i)=>[x(i*2.5),+y(rayHeight(i*2.5,a)).toFixed(1)]);
const sweep=path(poly([...trace(1),...trace(0).reverse()])+"Z",blue,1.3,"#7ecaff28")+
  path(poly(trace(.5)),blue,1.1);
const station=path("M16 171L19 156 31 156 34 171M19 158L32 169 17 169 30 158",metal,1.1)+
  dot(25,150,10,"#1f354e",metal)+path("M15 150L20 145H30L35 150 29 155H20ZM20 145L25 150 29 145 M20 155L25 150 29 155",steel,.8);
function radar(d,top,explore=false) {
  const [lo,hi]=sample(d);
  const a=x(d), h=y(top);
  const band=`${num(rounded(lo))}–${num(rounded(hi))} ft`;
  // Point to the vertical interval between the near beam edge and the
  // top of the sampled rain. Keep the leader out of the moving column.
  const low=y(lo), high=y(hi), last=Math.max(h,high);
  const gap=top<lo, whole=top>hi;
  const near=nearBeamEdge(lo,hi,top);
  const c=near?ink:gap?gold:green;
  const note=near?"Near an edge":gap?"Gap "+num(rounded(lo)-top)+" ft":whole?"Full overlap":"Partly in rain";
  const side=a<152?1:-1, mx=a+side*20, tx=side>0?187:87;
  const markY=near?(Math.abs(top-hi)<100?high:low):(last+low)/2;
  const sampleMark=(gap||near?"":box(a-12,last,24,low-last,"#7cefbe6b","none",0))+
    (near?dot(a,markY,6,"none",ink,1.5):
      line(mx,low,mx,last,c,2)+line(mx-4,low,mx+4,low,c,1.6)+line(mx-4,last,mx+4,last,c,1.6))+
    line(near?a+side*7:mx,markY,mx+side*9,markY,c,1.6)+
    line(mx+side*9,markY,tx,62,c,1.2)+
    box(tx-70,35,140,28,shadow,c,5)+label(tx,54,note,c,"middle",15);
  const shaft=box(a-13,h,26,170-h,"#ffcd6933","none",0)+
    many(8,i=>line(a-10+i*3,h+2+(i%3),a-12+i*3,169,gold,1,"3 3"))+
    line(a-14,h,a+14,h,gold,2.5);
  const mark=line(a,32,a,170,dim,1.2,"3 4")+line(a,171,a,177,ink,1.8);
  return {art:ridges(171,17)+line(4,171,356,171,steel,1.3)+
    line(36,150,356,150,edge,1,"4 4")+
    many(6,i=>line(x(20*i+20),171,x(20*i+20),177,steel,1.2))+
    (explore?shaft:"")+sweep+station+mark+
    tick(a,low,3.4,blue)+tick(a,high,3.4,blue)+(explore?sampleMark:"")+
    label(12,21,"Beam  "+band,blue,"start",16)+
    label(349,21,"0.5° scan",dim,"end",16)+
    label(12,195,"Rain top  "+num(top)+" ft",gold,"start",16)+label(348,195,d+" NM",ink,"end",16),
    desc:`At ${d} NM the beam spans about ${num(rounded(lo))} to ${num(rounded(hi))} ft above the antenna. The rain reaches from the ground to ${num(top)} ft above the antenna.`+
      (explore?" "+note+".":"")};
}
const overlaps=[
  ["The beam passes above the rain","The lower edge is higher than the rain top.","Overshooting requires even the lower edge to clear the rain."],
  ["Rain reaches partway up the beam","The rain top lies between the two edges.","A partial overlap puts the top between the two edges."],
  ["Rain spans the full beam depth","The rain extends above the upper edge.","Compare the rain top to the upper edge too."]
];
const overlap=(lo,hi,top)=>top<lo?0:top>hi?2:1;
// Build the checks from the same range and top controls. Sample all
// three outcomes evenly and keep the examples clear of rounding ties.
const beamCases=[[],[],[]];
for(let d=20;d<=120;d+=5){
  const [lo,hi]=sample(d);
  for(let top=3000;top<=12000;top+=500){
    if(Math.min(Math.abs(top-lo),Math.abs(top-hi))>200)beamCases[overlap(lo,hi,top)].push([d,top]);
  }
}
export const beam = {
  source:"AWH 15 · Heights above the antenna. Approximate 1° beam with standard refraction. Vertical scale exaggerated.",
  controls:[range("d","Range",20,120,5,90,v=>v+" NM"),range("top","Rain top above antenna",3000,12000,500,4000,v=>num(v)+" ft")],
  scene({d,top}) {
    const [lo,hi]=sample(d);
    const near=nearBeamEdge(lo,hi,top);
    const [title]=overlaps[overlap(lo,hi,top)];
    return {...radar(d,top,true),title:near?"The rain top is near a beam edge":title,
      why:`At ${d} NM, the beam spans about ${num(rounded(lo))} to ${num(rounded(hi))} ft above the antenna. Rain tops are at ${num(top)} ft above it. The beam spreads and rises with range. ${near?"Actual bending can change the overlap.":"Check other radar sites and surface reports before trusting a gap."}`};
  },
  check(n) {
    const cases=beamCases[[0,1,2,2,0,1,2,0,1,1,0,2][n%12]];
    const [d,top]=cases[Math.floor(n/3)*37%cases.length];
    const [lo,hi]=sample(d).map(rounded), idx=overlap(lo,hi,top);
    const {art,desc}=radar(d,top);
    return trial(art,desc,`${desc} How much of the radar beam passes through the rain?`,
      overlaps[idx][0],`${overlaps[idx][1]} Compare ${num(top)} ft with ${num(lo)} and ${num(hi)} ft. A blank return alone can’t rule out hazardous weather.`,
      ...overlaps.filter((_,i)=>i!==idx).map(([name,,hint])=>[name,hint]));
  }
};


const utc=m=>digits(Math.floor(m/60)%24)+digits(m%60)+"Z";
// Wind direction, speed and cloud base before and after the FM group.
const forecasts=[
  [[240,8,3500],[270,10,4000]],
  [[310,12,2500],[340,9,3500]],
  [[160,10,3000],[210,14,4500]],
  [[200,13,4000],[230,8,5000]],
  [[90,9,2500],[120,12,3000]]
];
const windCode=([dir,kt])=>String(dir).padStart(3,"0")+digits(kt)+"KT";
const windText=([dir,kt])=>deg(dir)+" at "+kt+" kt";
function taf(t,day,from,low,[before,after],explore=false) {
  const start=(from-3)*60, change=from*60;
  const x=m=>20+(m-start)*320/300;
  const valid=`${digits(day)}00/${digits(day)}24`;
  const fm=`FM${digits(day)}${digits(from)}00 ${windCode(after)} P6SM SCT${code(after[2])}`;
  const temp=`TEMPO ${digits(day)}${digits(from-2)}/${digits(day)}${digits(from)} 2SM RA BKN${code(low)}`;
  const forecast=[windCode(before)+" P6SM BKN"+code(before[2]),temp,fm];
  // During TEMPO, elements not replaced here (wind) still come from the
  // underlying prevailing group. Mark both rows in Explore only.
  const colors=[blue,gold,green];
  const on=i=>explore&&[t<change,t>=start+60&&t<change,t>=change][i];
  const bar=(i,a,b,y)=>box(x(a),y,x(b)-x(a),11,colors[i]+(on(i)?"6e":"25"),colors[i],1.5);
  const wind=windCode(t<change?before:after);
  const timeline=many(6,i=>line(x(start+i*60),129,x(start+i*60),174,edge,1)+
      label(x(start+i*60),193,digits(from-3+i)+"Z",dim))+
    bar(0,start,change,151)+bar(2,change,start+300,151)+bar(1,start+60,change,134)+
    label(x(t)<180?347:12,125,"Wind "+wind,t<change?blue:green,x(t)<180?"end":"start",15)+
    group(line(0,6,0,44,shadow,4)+line(0,5,0,44,ink,1.8)+path("M-5 44l5 6 5 -6Z",shadow,1,ink)+
      aircraft(0,0,36),x(t),122);
  return {art:label(12,explore?18:29,"TAF "+valid,dim,"start",16)+label(347,explore?18:29,`ETA ${utc(t)}`,gold,"end",16)+
    forecast.map((row,i)=>{
      const y=explore?27+i*29:49+i*46;
      return box(10,y,340,explore?24:37,on(i)?colors[i]+"19":"#101c2b",on(i)?colors[i]:edge,4)+
        (explore?line(17,y+5,17,y+19,colors[i],on(i)?4:2):"")+
        label(explore?26:20,y+(explore?18:24),row,on(i)?colors[i]:ink,"start",explore?16:17);
    }).join("")+(explore?timeline:""),
    desc:`Day ${day}, arrival ${utc(t)}. TAF excerpt. ${valid} ${forecast.join(". ")}.`+
      (explore?" Wind at arrival "+wind+".":"")};
}
export const timing = {
  source:"AWH 27 · U.S. TAF excerpt. All times UTC. Check the full forecast and any amendments.",
  controls:[range("t","Estimated arrival",900,1200,15,1035,utc)],
  scene({t}) {
    return {...taf(t,18,18,800,forecasts[0],true),
      title:utc(t)+" · "+(t<960?"Before TEMPO":t<1080?"Temporary changes possible":"A new prevailing forecast"),
      why:t<960?"Wind from 240° at 8 kt, visibility over 6 SM and a 3,500 ft ceiling. What could change if you’re delayed until 16Z?":
        t<1080?"From 16Z until 18Z, TEMPO allows for brief rain, 2 SM visibility and an 800 ft ceiling. Between spells, expect over 6 SM and a 3,500 ft ceiling. Wind stays at 240° at 8 kt.":
        "At 18Z, FM replaces the earlier groups. Wind from 270° at 10 kt, visibility over 6 SM and scattered clouds at 4,000 ft. No ceiling is forecast here. Check actual conditions before arrival."};
  },
  check(n) {
    const from=14+Math.floor(n/3)%6, day=10+n%17, low=600+(n+Math.floor(n/12))%4*100;
    const t=from*60+[-135,-30,30,-120,0,-175,-5,-150,45,-125,15,-90][n%12];
    const idx=t<from*60-120?0:t<from*60?1:2;
    const pair=forecasts[n%forecasts.length], [before,after]=pair;
    const {art,desc}=taf(t,day,from,low,pair);
    const conditions=[`over 6 SM · broken at ${num(before[2])} ft`,`2 SM · broken at ${low} ft`,`over 6 SM · scattered at ${num(after[2])} ft`];
    const value=(sky,wind)=>windText(wind)+" · "+conditions[sky];
    const opts=[
      [value(0,before),"The initial group alone applies only before TEMPO here."],
      [value(1,before),"Check when the temporary changes start and end."],
      [value(2,after),"The new prevailing forecast starts at the time after FM."],
      [value(1,after),"That pairs the temporary weather with the later wind."]
    ];
    const wrong=opts.filter((_,i)=>i!==idx);
    wrong.splice(Math.floor(n/12)%3,1);
    return trial(art,desc,`${desc} Which conditions could you meet at arrival, including temporary changes?`,opts[idx][0],
      `The ETA is ${utc(t)} on day ${day}. ${[
        `That’s before ${from-2}Z. The first group gives ${windText(before)} and a ${num(before[2])} ft ceiling. Check again if you’re delayed.`,
        `From ${from-2}Z until ${from}Z, TEMPO keeps the prevailing wind of ${windText(before)}. Rain can briefly bring 2 SM visibility and a ${low} ft ceiling.`,
        `At ${from}Z the FM group replaces the earlier forecast. Expect ${windText(after)} and scattered clouds at ${num(after[2])} ft.`
      ][idx]}`,...wrong);
  }
};


// The floor is the pilot’s prebriefed minimum altitude. The cross section
// applies only directly beneath a cloud, inside Class E below 10,000 ft.
function gap(elev,base,floor,explore=false) {
  const scale=102/Math.max(base,explore?floor-elev:0);
  const ceiling=158-base*scale, limit=158-(base-500)*scale, bottom=158-(floor-elev)*scale;
  const field="Field "+msl(elev), minimum="Floor "+msl(floor);
  const clouds=explore?layer(94,ceiling,172,23):
    layer(6,ceiling,59,19)+layer(81,ceiling,189,23)+layer(287,ceiling,67,17);
  const room=elev+base-500-floor;
  // Put each altitude on its own side so both stay readable when the
  // floor and the upper limit meet, or even exchange places.
  const tag=(x,y,name,value,c)=>box(x-43,y-23,86,46,shadow,c,4)+
    label(x,y-5,name,c,"middle",14)+label(x,y+15,num(value)+" ft",ink,"middle",15);
  const band=box(95,ceiling,170,limit-ceiling,"#ee9b7033","none",0)+
    many(21,i=>line(96+i*7.8,limit,104+i*7.8,ceiling,"#ffb57d55",1))+
    (room>0?box(95,limit,170,bottom-limit,"#89cbf824","none",0):"")+
    (bottom-limit>17?aircraft(180,(limit+bottom)/2,Math.min(94,2.6*(bottom-limit))):"")+
    arrow(107,ceiling+1,107,limit-1,red,1.6,5)+
    line(95,bottom,273,bottom,shadow,4.5)+line(95,bottom,273,bottom,gold,room===0?3.5:1.8)+
    line(87,limit,265,limit,red,1.8,"5 3")+
    tag(48,limit,"Max MSL",elev+base-500,red)+tag(312,bottom,"Floor MSL",floor,gold);
  return {art:label(10,21,field,ink,"start",16)+label(350,21,"BKN"+code(base),blue,"end",16)+
    fieldView+clouds+(explore?band:dot(175,104,22,bg,steel,1.2)+label(175,112,"?",gold,"middle",24))+
    (explore?label(10,191,"500 ft below",red,"start")+
      label(350,191,room===0?"No margin":num(Math.abs(room))+(room>0?" ft of room":" ft short"),room>0?blue:gold,"end",16):
      label(180,191,minimum,gold,"middle",16)),
    desc:`BKN${code(base)}, field ${msl(elev)}. Personal minimum altitude ${msl(floor)}, directly below clouds.`+
      (explore?` The line 500 ft below the base is at ${msl(elev+base-500)}.`:"")};
}
export const margin = {
  source:"14 CFR 91.155 · Basic VFR in Class E below 10,000 ft MSL. Consider vertical cloud clearance only.",
  controls:[range("elev","Airport elevation",500,2000,250,1000,v=>msl(v)),range("base","Broken base",1000,4000,100,3000,v=>num(v)+" ft AGL")],
  scene({elev,base}) {
    const max=elev+base-500, room=max-2700;
    return {...gap(elev,base,2700,true),
      title:room>0?num(room)+" ft between limits":room===0?"The limits meet with no margin":num(-room)+" ft short of your floor",
      why:`Field elevation ${num(elev)} ft plus ${num(base)} ft AGL puts the base at ${msl(elev+base)}. Staying 500 ft below gives an upper limit of ${msl(max)}. Compare it with your ${msl(2700)} floor. ${room<=300?"Turn away while you have room.":"Check visibility, terrain, obstacles and the trend too."}`};
  },
  check(n){
    const elev=700+n%5*300, base=1800+Math.floor(n/5)%8*200;
    const max=elev+base-500, room=[-200,400,0,-300,200,0,500,-100,0,-500,100,0][n%12];
    const floor=max-room, idx=room<0?0:room===0?1:2;
    const {art,desc}=gap(elev,base,floor);
    const opts=[["No altitude meets both limits","That requires the upper limit to be below your floor."],
      ["Only the floor meets both limits","That requires the upper limit to equal your floor."],
      ["There’s room above your floor","Check for space above your floor after allowing for cloud clearance."]];
    const result=room===0?"That’s exactly your floor, with no safety margin.":
      `That’s ${num(Math.abs(room))} ft ${room<0?"below":"above"} your floor.`;
    return trial(art,desc,`In Class E below 10,000 ft MSL, a field at ${msl(elev)} reports BKN${code(base)}. Your minimum altitude is ${msl(floor)}. Directly below the clouds, how much room does basic VFR cloud clearance leave?`,
      opts[idx][0],`Add field elevation to the reported height, then subtract 500 ft. ${num(elev)} + ${num(base)} − 500 = ${msl(max)}. ${result} ${room<=0?"Plan another route or wait.":"Allow room for changes and check the rest of the route."}`,
      ...opts.filter((_,i)=>i!==idx));
  }
};
