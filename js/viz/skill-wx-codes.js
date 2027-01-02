// METAR and TAF code explorer. Meanings from AWH 24.4 and 27.4.
import { choice, range, trial, label, line, box, ink, dim, gold, blue, green, red, bg } from "./plot.js?v=026efb1c50";

const hues=[gold,blue,green,red];
// [parts [[code, role, meaning]], title, why]
const book=[
  ["Weather",[
    [[["-","Intensity","Light"],["SH","Descriptor","Showers"],["RA","Precipitation","Rain"]],"Light rain showers","Read left to right: intensity, descriptor, then the weather itself."],
    [[["+","Intensity","Heavy"],["TS","Descriptor","Thunderstorm"],["RA","Precipitation","Rain"]],"Thunderstorm with heavy rain","The plus sign rates the rain. It says nothing about how severe the storm is."],
    [[["FZ","Descriptor","Freezing"],["DZ","Precipitation","Drizzle"]],"Moderate freezing drizzle","No sign in front means moderate. Freezing drizzle can ice an airplane below the cloud base."],
    [[["VC","Proximity","5–10 SM away"],["TS","Descriptor","Thunderstorm"]],"Thunderstorm in the vicinity","The storm is 5 to 10 statute miles from the station. VC never carries an intensity sign."],
    [[["BL","Descriptor","Blowing"],["SN","Precipitation","Snow"]],"Blowing snow","Wind is lifting loose snow. DR, low drifting, is used when it stays below 6 ft."],
    [[["BC","Descriptor","Patches"],["FG","Obscuration","Fog"]],"Patches of fog","BC, MI (shallow) and PR (partial) appear only with fog."],
    [[["BR","Obscuration","Mist"]],"Mist","BR covers visibility from 5/8 to 6 SM. Below 5/8 SM the code is FG."],
    [[["PL","Precipitation","Ice pellets"]],"Ice pellets","Pellets at the surface warn of freezing rain somewhere above."],
  ]],
  ["Sky & wind",[
    [[["BKN","Cover","5/8 to 7/8"],["025","Height","2,500 ft AGL"]],"Broken ceiling at 2,500 ft","Multiply the digits by 100. Broken is the least cover that makes a ceiling."],
    [[["SCT","Cover","3/8 to 4/8"],["040","Height","4,000 ft AGL"],["TCU","Cloud type","Towering cumulus"]],"Scattered towering cumulus","TCU warns of building convection. Only observers at manual stations add it."],
    [[["VV","Obscured sky","Vertical visibility"],["004","Height","400 ft"]],"Indefinite ceiling 400 ft","The sky is hidden. 400 ft is how far up you can see into the obscuration."],
    [[["CLR","Clear","No layers to 12,000 ft"]],"Clear below 12,000 ft","An automated station reports CLR. An observer reports SKC for a clear sky."],
    [[["VRB","Direction","Variable"],["04","Speed","4 kt"],["KT","Units","Knots"]],"Variable wind at 4 kt","In a METAR, VRB is used for variable wind of 6 kt or less."],
    [[["310","From","310° true"],["V","Varies","Clockwise to"],["020","To","020° true"]],"Wind varying 310° to 020°","This group follows a wind over 6 kt whose direction swings 60° or more."],
    [[["00000","Calm","No wind"],["KT","Units","Knots"]],"Calm wind","All zeros means the station detected no wind."],
    [[["M","Less than","Below"],["1/4","Distance","Quarter"],["SM","Units","Statute miles"]],"Visibility under 1/4 mile","Before visibility, M means less than. Before a temperature it means minus."],
  ]],
  ["Remarks",[
    [[["PK WND","Remark","Peak wind"],["28032","Wind","280° at 32 kt"],["/41","Time","41 min past"]],"Peak wind 32 kt","The strongest gust since the last METAR, with the minute it happened."],
    [[["WSHFT","Remark","Wind shift"],["30","Time","30 min past"],["FROPA","Cause","Frontal passage"]],"Wind shift from a front","FROPA is added when a frontal passage likely caused the shift."],
    [[["RA","Weather","Rain"],["B05","Began","5 min past"],["E30","Ended","30 min past"]],"Rain began at :05, ended :30","B marks the beginning and E the end. Four digits appear when the hour differs."],
    [[["TS","Weather","Thunderstorm"],["SE","Location","Southeast"],["MOV NE","Movement","Toward northeast"]],"Storm southeast, moving northeast","MOV gives the direction the weather is moving toward."],
    [[["LTG","Weather","Lightning"],["DSNT","Distance","Beyond 10 SM"],["W","Location","West"]],"Distant lightning to the west","Weather beyond 10 SM appears only in remarks."],
    [[["CIG","Remark","Ceiling"],["005V010","Range","500 to 1,000 ft"]],"Variable ceiling","The ceiling is fluctuating between these heights."],
    [[["PRESFR","Remark","Pressure falling rapidly"]],"Pressure falling rapidly","PRESRR is the opposite, pressure rising rapidly."],
    [[["SLP","Remark","Sea-level pressure"],["132","Value","1,013.2 mb"]],"Sea-level pressure 1,013.2 mb","Add a decimal before the last digit and supply the leading 9 or 10."],
  ]],
  ["TAF",[
    [[["FM","Change","From"],["14","Day","14th"],["1830","Time","1830 UTC"]],"New forecast from 1830Z","Everything after an FM group replaces the earlier conditions."],
    [[["TEMPO","Change","Temporary"],["1418","Start","14th, 18Z"],["/1422","End","14th, 22Z"]],"Temporary changes 18–22Z","Each spell lasts an hour or less, and together they fill less than half the window."],
    [[["PROB30","Chance","30 percent"],["1502/1506","Window","15th, 02–06Z"]],"30% chance, 02–06Z","A probability for thunderstorms or precipitation in that window."],
    [[["P6","More than","Over 6"],["SM","Units","Statute miles"]],"Visibility over 6 SM","TAFs don’t give exact visibility above 6 SM."],
    [[["WS","Group","Wind shear"],["010","Top","1,000 ft AGL"],["/24040KT","Wind","240° at 40 kt"]],"Wind shear up to 1,000 ft","Nonconvective shear between the surface and the stated height."],
    [[["NSW","Weather","No significant weather"]],"Weather expected to end","Used in a TEMPO group when earlier weather is expected to stop."],
    [[["VC","Proximity","5–10 SM away"],["SH","Descriptor","Showers"]],"Showers in the vicinity","TAFs use VC only in prevailing conditions, with fog, showers or thunderstorms."],
    [[["OVC","Cover","8/8"],["030","Height","3,000 ft AGL"],["CB","Cloud type","Cumulonimbus"]],"Overcast cumulonimbus","CB is the only cloud type a TAF names."],
  ]],
];

function chips(parts,y,colored){
  const size=20, cw=12.2, gap=6;
  const w=parts.map(([c])=>Math.max(30,c.length*cw+16));
  let x=(360-(w.reduce((a,b)=>a+b,0)+gap*(parts.length-1)))/2;
  return parts.map(([c],i)=>{
    const h=colored?hues[i]:ink;
    const g=box(x,y,w[i],38,h+"1f",h,6)+label(x+w[i]/2,y+26,c,h,"middle",size);
    x+=w[i]+gap; return g;
  }).join("");
}

const drills=[
  ["+SHSN","Heavy snow showers","+ is heavy, SH is showers and SN is snow.",["Heavy blowing snow","Blowing is BL. SH means showers."],["Moderate snow showers","Moderate has no sign. + means heavy."]],
  ["-FZRA","Light freezing rain","- is light, FZ is freezing and RA is rain.",["Light freezing drizzle","Drizzle is DZ. RA is rain."],["Freezing fog and rain","FZ is the freezing descriptor. Fog is FG."]],
  ["VCFG","Fog 5 to 10 SM away","VC places the weather in the vicinity of the station.",["Patches of fog at the field","Patches of fog is BCFG."],["Fog more than 10 SM away","Weather beyond 10 SM goes in remarks as DSNT."]],
  ["FU","Smoke","FU is smoke.",["Fog","Fog is FG."],["Haze","Haze is HZ."]],
  ["TSRA","Thunderstorm, moderate rain","With no sign, the rain is moderate.",["Severe thunderstorm","The code rates rain intensity. It doesn’t rate the storm."],["Thunderstorm, light rain","Light rain would start with a minus sign."]],
  ["SCT018","Scattered at 1,800 ft","SCT is 3/8 to 4/8 cover and 018 is 18 hundred feet.",["Scattered at 18,000 ft","Multiply by 100: 18 × 100 = 1,800."],["Broken at 1,800 ft","Broken is BKN."]],
  ["VV002","See 200 ft up into obscuration","VV is vertical visibility into a hidden sky.",["Cloud tops at 200 ft","VV says nothing about the top."],["Few clouds at 2,000 ft","Few is FEW, and 002 is 200 ft."]],
  ["SNB12E40","Snow from :12 to :40","B is began and E is ended.",["Snow from 1200Z for 40 min","Two digits are minutes past the hour."],["Showers ended at :12","SN is snow and B means began."]],
  ["TS NW MOV E","Storm northwest, moving east","The first direction locates the storm. MOV gives where it’s heading.",["Storm east, moving northwest","Read location first, then movement."],["Storm northwest, from the east","MOV E means moving toward the east."]],
  ["PK WND 31038/22","Peak 38 kt from 310° at :22","Direction, speed, then the minute after the slash.",["Peak 22 kt from 310° at :38","The speed follows the direction. The time follows the slash."],["Wind shifted at :22","A wind shift remark is WSHFT."]],
  ["SLP982","998.2 mb","Supply the leading 9 and put the decimal before the last digit.",["1,098.2 mb","That is far outside normal sea-level pressure."],["982 mb","The leading digit is left off in this remark."]],
  ["FM091500","From 1500Z on the 9th","FM is followed by day, hour and minute.",["From 0915Z","The first two digits are the day."],["For 9 hours from 1500Z","FM marks a start time and gives no duration."]],
];

export default {
  name:"Weather code explorer",
  source:"AWH 24.4, 27.4 · Example groups.",
  height:230,
  controls:[choice("set","Group",book.map(b=>b[0])),range("i","Code",1,8,1,1,v=>v+" of 8")],
  scene({set,i}){
    const [parts,title,why]=book[set][1][i-1];
    const code=parts.map(p=>p[0]).join(set===2&&parts.some(p=>p[0].includes(" ")||["WSHFT","CIG","LTG","TS"].includes(parts[0][0]))?" ":"");
    let art=label(180,20,book[set][0].toUpperCase(),dim,"middle",13)+chips(parts,32,true);
    parts.forEach(([,role,mean],k)=>{
      const y=104+k*42;
      art+=box(14,y-18,6,26,hues[k],"none",2)+label(30,y,role,hues[k],"start",14)+label(346,y,mean,ink,"end",14)+line(14,y+18,346,y+18,"#263b50");
    });
    return {art,desc:`${code}: `+parts.map(p=>`${p[0]} means ${p[2]}`).join(", ")+".",title,why};
  },
  check(n){
    const [code,a,why,...wrong]=drills[n%drills.length];
    const art=box(20,50,320,110,bg,"#405e7e",10)+label(180,82,"DECODE",dim,"middle",13)+label(180,126,code,ink,"middle",26)+label(180,196,"?",gold,"middle",24);
    return trial(art,"The code "+code+".",`What does ${code} mean?`,a,why,...wrong);
  },
};
