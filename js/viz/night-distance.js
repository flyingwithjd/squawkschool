// One night training flight in a single-engine airplane. The two checks use
// the whole trip and the original departure, respectively. 14 CFR 61.109(a)(2)
// and §61.1(b), Cross-country time (ii). All stops are landings.
import {frame, chips, row} from "./base.js?v=826de2cfe4";
import {s} from "../core/util.js?v=826de2cfe4";
import {box, dot, group, label, line, path, ink, blue, dim, gold} from "./plot.js?v=826de2cfe4";
import {shadow, edge, bracket} from "./drafting.js?v=826de2cfe4";
import {hills, river, road, lake, town, runwayIcon, compassNorth} from "./map-ink.js?v=826de2cfe4";

// Use the exact distances given in the exercise. Display rounding must
// never turn an airport on the ring into a landing beyond it.
export function flights(finish){
  const home=finish==="Home";
  const plan=(via,stops,legs,farthest)=>{
    const total=legs.reduce((a,b)=>a+b,0);
    return {via,stops,legs,farthest,total,meets:total>100 && farthest>50};
  };
  return [
    plan("Pine",["Home","Lake","Pine",finish],[30,30,home?50:40],50),
    plan("Ridge",["Home","Ridge",finish],[55,home?55:45],55)
  ];
}

// All four itineraries use one scale. In NM east and north of Home,
// Pine is (-40,30) and Bend is (0,30). Lake lies on the perpendicular
// bisector of Home–Pine. Ridge is 55 from Home and 45 from Bend.
const scale=2.9,at=(east,north)=>[180+scale*east,157-scale*north];
const h=Math.sqrt(30**2-25**2),north=(55**2-45**2+30**2)/(2*30);
const fields={
  Home:at(0,0),Lake:at(-20-.6*h,15-.8*h),Pine:at(-40,30),
  Ridge:at(Math.sqrt(55**2-north**2),north),Bend:at(0,30)
};
const ground=box(0,0,360,318,"#102130","none",0)+
  hills(339,144,.94,21,"#344f50")+hills(18,258,.88,-30,"#344f50")+
  hills(85,-16,.72,13,"#344f50")+
  river("M207 -7Q214 21 198 38C178 64 222 75 205 99Q191 116 208 144T215 191Q213 216 173 231T163 322",4)+
  river("M-5 124Q30 121 56 156T118 179Q138 185 167 176T218 170",1.8)+
  lake(71,181,.82,8)+
  road("M-5 77L48 88 101 43 155 49 184 87 241 85 277 55 363 58",1)+
  road("M60 88L107 123 114 148 169 135 215 179 274 164 297 132 364 116",1.1)+
  road("M215 179L264 209 271 234 314 274 353 322",1)+
  town(48,88,.45,12)+town(169,135,.47,-11)+town(277,55,.53,6)+
  town(108,130,.34,17)+town(270,233,.67,-6)+compassNorth(18,23,1.14)+
  dot(...fields.Home,50*scale,"#89cbf807",shadow,4)+
  '<g stroke-dasharray="6 4">'+dot(...fields.Home,50*scale,"none",blue,2)+'</g>';
const tag=(x,y,t,c=ink,w=60)=>box(x-w/2,y-17,w,23,shadow)+label(x,y,t,c,"middle",16);

// A shared out-and-back track gets two arrowheads pointing opposite ways.
function track([x,y],[a,b],color,both=false){
  const angle=Math.atan2(b-y,a-x)*180/Math.PI;
  const head=(t,reverse)=>group(path("M-6 -5L6 0 -6 5 -3 0Z",color,1,color),
    x+(a-x)*t,y+(b-y)*t,angle+(reverse?180:0));
  return line(x,y,a,b,shadow,5.5)+line(x,y,a,b,color,2.4)+
    (both?head(.37,true)+head(.63,false):head(.50,false));
}

function map(plans,finish,choice){
  const home=finish==="Home";
  const selected=via=>choice===via;
  const tint=via=>selected(via)?gold:["Pine","Ridge"].includes(choice)?dim:ink;
  const route=({via,stops})=>{
    const sameTrack=home&&via==="Ridge";
    return stops.slice(1,sameTrack?2:undefined).map((to,i)=>
      track(fields[stops[i]],fields[to],tint(via),sameTrack)).join("");
  };
  const field=(name,angle,x,y,via=name)=>{
    const [a,b]=fields[name],c=via?tint(via):ink;
    return '<g data-field="'+name+'">'+runwayIcon(a,b,angle,c,9.5)+'</g>'+
      (selected(name)?bracket(a-14,b-14,28,28,5,gold):"")+tag(x,y,name,c);
  };
  return ground+plans.map(route).join("")+
    (!home?line(...fields.Home,...fields.Pine,blue,1.8,"4 4")+field("Bend",36,180,49,null):"")+
    field("Pine",73,56,47)+field("Ridge",47,315,42)+
    field("Lake",27,53,158,"Pine")+field("Home",63,180,187,null)+
    tag(141,102,"50 NM",home?tint("Pine"):blue)+tag(260,135,"55 NM",tint("Ridge"))+
    tag(180,307,"50 NM from Home",blue,171)+
    box(31,201,298,76,shadow,edge,8)+line(43,239,317,239,edge)+
    plans.map(({via,legs,total},i)=>{
      const y=226+i*37,c=tint(via);
      return label(45,y,via,c,"start",17)+label(220,y,legs.join(" + "),c,"end",16)+
        label(318,y,"= "+total+" NM",c,"end",17);
    }).join("");
}

function description({via,stops,legs,total,farthest}){
  const route=legs.map((d,i)=>stops[i]+" to "+stops[i+1]+", "+d+" NM. ").join("");
  return route+"Total "+total+" NM. "+via+" is the farthest landing, exactly "+farthest+" NM in a straight line from Home.";
}

function feedback(plans,finish,choice){
  const home=finish==="Home";
  if(!choice)return [home?"Where do you land beyond the ring?":"What changes if you finish at Bend?",
    home?"Fly over 100 NM in all and land more than 50 NM from Home. Compare the loop through Lake and Pine with the round trip to Ridge."
        :"The dashed line measures Home to Pine. Add up the legs you fly. Do you still get over 100 NM total and a landing more than 50 NM from Home?"];
  const right=choice===(plans.find(p=>p.meets)?.via??"Neither");
  if(home)return [right?"Yes, Ridge meets both rules":"Only Ridge meets both rules",
    "It takes 60 NM to reach Pine via Lake, yet Pine is exactly 50 NM from Home. You need to land farther out. Ridge is 55 NM away, and the round trip totals 110 NM."];
  return [right?"Right, neither flight qualifies":"Neither flight qualifies",
    "Ridge is still beyond the ring. You fly 55 NM to Ridge and 45 NM to Bend, exactly 100 NM in all. The night cross-country must cover over 100 NM. The Pine trip misses both checks."];
}

export function mount(host,{draft={}}={}){
  const f=frame(host,{cls:"wx-view night-distance capin",heading:true,corners:{tl:"Night training",tr:"Practice map"}});
  f.stage.style.aspectRatio="360 / 318";
  const chart=s("svg",{class:"full",role:"img",viewBox:"0 0 360 318"},f.stage);
  const options=["Pine","Ridge","Both","Neither"];
  let finish=draft.finish==="Bend"?"Bend":"Home",choice=options.includes(draft.choice)?draft.choice:null;
  chips(row(f.ctrl,"Finish at"),["Home","Bend"],finish,v=>{
    if(finish===v)return;
    finish=v;
    choice=null;
    guess.set(null);
    draw();
  },{label:"Finish at"});
  const ask="Which meets both distance rules?";
  const guess=chips(row(f.ctrl,ask),options,choice,v=>{choice=v;draw();},{label:ask,toggle:true});
  const caption=f.root.querySelector(".caption");
  caption.setAttribute("aria-live","polite");
  caption.setAttribute("aria-atomic","true");
  function draw(){
    Object.assign(draft,{finish,choice});
    const plans=flights(finish),[title,why]=feedback(plans,finish,choice);
    chart.innerHTML=map(plans,finish,choice);
    chart.setAttribute("aria-label","Practice map. The ring is 50 NM from Home, the original departure. "+
      plans.map(description).join(" "));
    f.caption(choice?"Your pick · "+choice:plans[0].total+" NM each",title);
    f.explain("<p>"+why+"</p><p class='assumptions'>Each route is one night training flight in a single-engine airplane with an authorized instructor. Assume you use pilotage, land at each stop and meet all other requirements for private pilot credit.</p>");
  }
  draw();
  return f;
}
