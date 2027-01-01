import {speakRunway} from "../js/callsign.js?v=d0f191212a";
import {diamond,twin as twinStar} from "./traffic.js?v=d0f191212a";

export function runwayNumber(value, fallback) {
  return Number.isInteger(value) && value>=1 && value<=36 ? value : fallback;
}
export const reciprocal=n=>(n+17)%36+1;
export const courseRunways={KSQA:24,KSQT:30,KSQF:30,KSQM:32,KSQR:28,KSQI:22};
const directions=["north","northeast","east","southeast","south","southwest","west","northwest"];
const fixed=new Set(["id","nodeId","startNode","trafficId","routeHint","path","ref"]);
const matchCase=(model,value)=>model===model.toUpperCase()?value.toUpperCase():
  /^[A-Z]/.test(model)?value[0].toUpperCase()+value.slice(1):value.toLowerCase();

// Flight paths use stable node IDs in a local frame. Only rotate the display,
// instructions and scored values, never internal routing or checkpoint keys.
export function runwayPlan(id, selection={}) {
  const county=id==="KSQA",twin=id==="KSQT",field=county || twin || id==="KSQF";
  const municipal=id==="KSQM",international=id==="KSQI";
  const base=field?30:28;
  const number=runwayNumber(selection[field?"field":"tower"],courseRunways[id]??base);
  const other=reciprocal(number);
  const cross=(number+26)%36+1; // 90 degrees counterclockwise from the main arrival
  const designator={10:other,28:number,...(international?{19:cross,1:reciprocal(cross)}:{})};
  const delta=(number-base)*10;
  const heading=String(number*10).padStart(3,"0");
  function direction(word,cardinal,suffix) {
    const i=directions.indexOf(cardinal.toLowerCase());
    // Bearings of entry, departure and taxi routes at the source fields.
    // Mirror the flight path, not the apron, for standard left traffic.
    let bearing=field?([345,32,90,120,180,212,270,300][i]):i*45+10;
    if(county && i!==3)bearing=600-bearing;
    const name=directions[(Math.round((bearing+delta)/45)+16)%8]+(suffix||"").toLowerCase();
    return matchCase(word,name);
  }
  function station(s){
    if(county)return s.replace(/\bSquawk Field\b/gi,word=>matchCase(word,"Butler County"))
      .replace(/\bKSQF\b/g,"KSQA").replace(/\b122\.8\b/g,"122.7");
    // Change the visitor's ID before naming the field. Leave airport
    // bookends and references to Twin Star as a destination alone.
    if(twin)return s.replaceAll(twinStar.call,diamond.call).replaceAll(twinStar.spoken,diamond.spoken)
      .replaceAll(twinStar.displaySpoken,diamond.displaySpoken)
      .replace(/\bSquawk Field\b/gi,word=>matchCase(word,"Twin Star")).replace(/\bKSQF\b/g,"KSQT");
    if(!municipal&&!international)return s;
    const name=municipal?"Liberty":"International";
    return s.replace(/\bSquawk (?:Regional|Municipal)\b/gi,word=>matchCase(word,municipal?"Liberty Municipal":"Squawk International"))
      .replace(/\bSquawk(?= (?:ground|tower|approach|departure|ATIS)\b)/gi,word=>matchCase(word,name))
      .replace(/\bKSQR\b/g,id);
  }
  // A source call can contain an altitude, callsign, pressure and a runway.
  // Match designators and runway contexts rather than substituting all digits.
  function text(s,geometry=false) {
    if(!delta && !county && !twin && !municipal && !international)return s;
    s=station(s).replace(/\b(?:280|300)°/g,heading+"°")
      .replace(/\b(northeast|northwest|southeast|southwest|north|south|east|west)(bound)?\b(?! ramp\b)/gi,direction);
    if (!field) {
      if(municipal)s=s
        // ATIS starts in Liberty’s normal frame. Return just the operations
        // sentence to the common frame so the alternate runway rotates too.
        .replace(/(landing and departing runway )32\b/i,(_,lead)=>lead+"28 Right")
        .replace(/(landing and departing runway )three two\b/i,"$1two eight right")
        .replace(/runways (?:28 right and 28 left|two eight right and two eight left)/gi,m=>
          m.includes("28")?"runway 28 Right":"runway two eight right")
        .replace(/with the parallel designator/gi,"including the runway number")
        .replace(/\bClass C\b/g,"Class D");
      if(international)s=s.replace(/\bClass C\b/g,"Class B");
      // Rotate every designator in one pass. Otherwise a new 10 or 28
      // on the perpendicular pair could be translated a second time.
      return s.replace(/\b(10|28|19|1)([LRC]| (?:left|right|center))\b/gi,(match,n,side)=>
        designator[n] ? String(designator[n])+(municipal?"":side) : match)
        .replace(/\btwo eight (left|right|center)\b/gi,(_,side)=>speakRunway(number)+(municipal?"":" "+side));
    }
    if(county)s=s
      .replace(/ to stay clear of the helicopter training area to the [a-z]+!/i,".")
      .replace(/\bright(?=(?:[- ]hand)?[- ](?:closed|pattern|traffic|turn|crosswind|downwind|base|circuit|onto downwind|45|forty five|forty-five)\b)/gi,
        m=>matchCase(m,"left"));
    if (geometry) return s.replace(/\b(12|30)\b/g,n=>String(n==="12"?other:number));
    return s.replace(/\b(runway|rwy|downwind|pattern|base|final|numbers|on|clear|crosswind|traffic|short|taking|departing) (30|12)\b/gi,(_,prefix,n)=>prefix+" "+(n==="30"?number:other))
      .replace(/\b(runway|numbers) three zero\b/gi,(_,prefix)=>prefix+" "+speakRunway(number))
      .replace(/^30$/,String(number));
  }
  function scenario(value,key="") {
    if ((!delta&&!county&&!twin&&!municipal&&!international) || fixed.has(key)) return value;
    if(twin && key==="trafficType" && value===twinStar.short)return diamond.short;
    if(county && (key==="turn" || key==="exitSide") && value==="right")return "left";
    // Mirror the contrary direction too. A forbidden left turn at the
    // right-traffic field is a forbidden right turn at Butler County.
    if(county && key==="forbid" && typeof value==="string" && /^left (?:closed )?traffic$/.test(value))return value.replace("left","right");
    if (typeof value==="string")return text(value);
    if (Array.isArray(value))return value.map(v=>scenario(v,key));
    if (!value || typeof value!=="object")return value;
    return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,scenario(v,k)]));
  }
  return {number,other,delta,heading,text,scenario};
}
