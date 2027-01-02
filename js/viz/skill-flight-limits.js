// Aerobatics §91.303, parachutes §91.307, formation §91.111.
import {choice,range,trial,label,box,line,dot,path,group,plane,side,many,rad,num,ink,dim,muted,fine,gold,blue,green,red,bg} from "./plot.js?v=026efb1c50";

const places=["Open land","Over town","Class D","Near airway"];
const placeWhy=["","Aerobatics are prohibited over any congested area of a city, town or settlement.","Aerobatics are prohibited within the lateral limits of a Class B, C, D or E surface area.","Aerobatics are prohibited within 4 NM of the centerline of a Federal airway."];
function ground(k){
  let s=line(0,214,360,214,muted,1.5);
  if(k===1)s+=many(9,i=>box(20+i*36,214-(14+(i*7)%18),28,14+(i*7)%18,"#2b4159",muted,1));
  else if(k===2)s+=box(60,40,240,174,blue+"14","none",0)+line(60,40,60,214,blue,1.5,"5 4")+line(300,40,300,214,blue,1.5,"5 4")+box(130,210,100,5,ink,"none",0);
  else if(k===3)s+=box(70,40,220,174,blue+"14","none",0)+line(180,40,180,214,blue,1.5,"8 5")+label(180,234,"Airway ± 4 NM",blue,"middle",13);
  else s+=many(6,i=>path(`M${20+i*60} 214q15 -8 30 0`,green,1.2));
  if(k!==3)s+=label(180,234,["Open country","Town","Class D surface area"][k],dim,"middle",13);
  return s;
}
function aero(k,alt,vis,reveal=true){
  const y=a=>214-a*0.034;
  const ok=k===0&&alt>=1500&&vis>=3,c=!reveal?gold:ok?green:red;
  let s=ground(k);
  if(reveal)s+=line(70,y(1500),350,y(1500),gold,1.5,"6 4")+label(8,y(1500)+5,"1,500",gold,"start",13);
  const cy=y(alt);
  s+=`<circle cx="180" cy="${cy-18}" r="18" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="4 4"/>`+side(180,cy,0,.7,c);
  s+=label(10,22,num(alt)+" ft AGL",ink,"start",14)+label(350,22,vis+" SM vis",ink,"end",14);
  return s;
}
const crews=["Passenger","Alone","CFI spins"];
function chute(k,bank,pitch,reveal=true){
  const over=bank>60||pitch>30,need=over&&k===0;
  const c=!reveal?gold:need?red:green;
  const cx=95,cy=118,R=70;
  let s=dot(cx,cy,R,"#111b28",muted,1.5);
  const arc=(a0,a1,col)=>{const p=a=>[cx+R*Math.sin(rad(a)),cy-R*Math.cos(rad(a))];const [x0,y0]=p(a0),[x1,y1]=p(a1);return path(`M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}`,col,5);};
  if(reveal)s+=arc(60,90,red)+arc(-90,-60,red);
  if(reveal)s+=line(cx,cy-R-6,cx,cy-R+6,ink,2);
  s+=group(path("M0 -26V-58",c,2)+path("M-6 -56L0 -66 6 -56Z",c,1,c)+path("M-52 0H52M0 -6V-26M-14 -22H14",c,4)+dot(0,0,10,bg,c,3),cx,cy,bank);
  s+=label(cx,26,"Bank "+bank+"°",ink,"middle",14);
  const px=268,py=128;
  s+=line(px-70,py,px+70,py,muted,1.5,"4 4");
  if(reveal)s+=line(px,py,px+75*Math.cos(rad(30)),py-75*Math.sin(rad(30)),red,2,"5 4")+label(px+70,py-50,"30°",red,"middle",13);
  s+=side(px,py,pitch,1.3,c)+label(px,26,"Pitch "+pitch+"°",ink,"middle",14);
  if(reveal)s+=label(cx,214,"Limit 60°",dim,"middle",13);
  s+=label(180,236,["Passenger aboard","Pilot alone"][k],dim,"middle",13);
  return s;
}
function spin(){
  let s=path(Array.from({length:61},(_,i)=>(i?"L":"M")+(170+26*Math.sin(i/60*4*Math.PI)).toFixed(1)+" "+(44+i*1.4).toFixed(1)).join(""),green,2);
  s+=side(180,172,-50,1.2,green);
  s+=label(180,26,"Spin training",ink,"middle",14);
  s+=label(180,236,"Student with a flight instructor",dim,"middle",13);
  return s;
}
const forms=["Agreed","Unplanned","For hire"];
function form(k,reveal=true){
  const c=!reveal?gold:k===0?green:red;
  let s=plane(215,75,30,1.8,blue)+plane(150,160,30,1.8,c);
  s+=line(168,134,198,102,c,2,k===1?"3 6":"");
  s+=label(285,95,"Lead",blue,"middle",13)+label(85,165,"You",c,"middle",13);
  s+=label(180,226,["Briefed together","Joined unannounced","Paying passengers aboard"][k],ink,"middle",14);
  return s;
}
const hide=(ctl,m)=>({...ctl,hide:v=>v.m!==m});
const angle=ctl=>({...ctl,hide:v=>v.m!==1||v.k===2});
const cases=[
  ()=>trial(aero(0,1200,10,false),"Aerobatics at 1,200 ft AGL over open country in 10 SM visibility.","A pilot plans aerobatics here. What is the problem?",
    "It’s below 1,500 ft AGL","Aerobatic flight is prohibited below 1,500 ft above the surface.",
    ["Visibility is too low","10 SM is well above the 3 SM minimum."],["Nothing over open country","The 1,500 ft floor applies everywhere."]),
  ()=>trial(aero(0,3500,2,false),"Aerobatics at 3,500 ft AGL over open country in 2 SM visibility.","Is aerobatic flight allowed in these conditions?",
    "No, visibility is under 3 SM","Section 91.303 prohibits aerobatics when flight visibility is less than 3 statute miles.",
    ["Yes, it’s high enough","Height doesn’t cure the visibility limit."],["Yes, 1 SM is enough in Class G","The aerobatics rule sets its own 3 SM minimum."]),
  ()=>trial(chute(0,75,0,false),"A 75° bank with a passenger aboard.","With a friend aboard and no parachutes, may you fly this intentional turn?",
    "No, it exceeds 60° of bank","Beyond 60° of bank with a passenger, each occupant must wear an approved parachute.",
    ["Yes, if above 1,500 ft AGL","The parachute rule applies at any altitude."],["Yes, if the friend agrees","Consent doesn’t waive the parachute requirement."]),
  ()=>trial(chute(0,45,20,false),"A 45° bank and 20° pitch with a passenger aboard.","Does this intentional maneuver with a passenger require parachutes?",
    "No, both angles are within limits","Parachutes are required only beyond 60° of bank or 30° of pitch.",
    ["Yes, any steep turn does","A 45° bank is inside the 60° limit."],["Yes, because pitch exceeds 15°","The pitch limit is 30°."]),
  ()=>trial(form(2,false),"Two airplanes in formation carrying paying passengers.","Two pilots agreed in advance to fly this formation. Is it allowed?",
    "No, not with passengers for hire","Formation flight while carrying passengers for hire is prohibited.",
    ["Yes, they agreed beforehand","Prior arrangement is required, but it doesn’t permit passengers for hire."],
    ["Yes, in visual conditions","The ban on passengers for hire applies in any weather."]),
];
export default {
  name:"Aerobatics, parachutes and formation",height:246,
  source:"14 CFR 91.303, 91.307, 91.111 · Assumes an airplane approved for the maneuver and no waiver.",
  controls:[choice("m","Rule",["Aerobatics","Parachutes","Formation"]),
    hide(choice("a","Location",places,0),0),
    hide(range("h","Lowest altitude",500,4000,100,2500,v=>num(v)+" ft AGL"),0),
    hide(range("v","Visibility",1,10,1,6,v=>v+" SM"),0),
    hide(choice("k","Who is aboard",crews,0),1),
    angle(range("b","Bank",0,90,5,45,v=>v+"°")),
    angle(range("p","Pitch up",0,45,5,10,v=>v+"°")),
    hide(choice("f","Situation",forms,0),2)],
  scene(v){
    if(v.m===0){
      const why=[placeWhy[v.a],v.h<1500?"The maneuver goes below 1,500 ft AGL.":"",v.v<3?"Flight visibility is less than 3 SM.":""].filter(Boolean);
      return {art:aero(v.a,v.h,v.v),desc:`Aerobatics, ${places[v.a]}, ${v.h} ft AGL, ${v.v} SM visibility.`,
        title:why.length?"Aerobatics prohibited":"Aerobatics allowed here",
        why:why.length?why.join(" "):"You’re at or above 1,500 ft AGL with at least 3 SM visibility, clear of towns, surface areas and airways."};
    }
    if(v.m===1){
      if(v.k===2)return {art:spin(),desc:"A student practicing spins with a flight instructor.",title:"Exempt: spin training",
        why:"Spins and other maneuvers required for any certificate or rating are exempt when a flight instructor teaches them, even to a private pilot student. Aerobatics that no certificate requires still need parachutes."};
      const over=v.b>60||v.p>30;
      const [title,why]=!over?["No parachutes required","The maneuver stays within 60° of bank and 30° of pitch. Exactly 60° or 30° is still allowed."]
        :v.k===0?["Everyone must wear a parachute","Beyond 60° of bank or 30° of pitch with anyone other than a crewmember aboard, each occupant needs an approved parachute."]
        :["No parachute required when alone","The parachute requirement applies only when carrying a person other than a crewmember."];
      return {art:chute(v.k,v.b,v.p),desc:`${crews[v.k]}, bank ${v.b} degrees, pitch ${v.p} degrees.`,title,why};
    }
    const [title,why]=[["Formation allowed","Each pilot in command agreed to the formation beforehand."],
      ["Formation prohibited","Formation flight requires prior arrangement with the pilot in command of each aircraft."],
      ["Formation prohibited","You may not fly in formation while carrying passengers for hire, even by arrangement."]][v.f];
    return {art:form(v.f),desc:"Two airplanes. "+forms[v.f]+".",title,why};
  },
  check:n=>cases[n%cases.length](),
};
