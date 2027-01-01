// Solo route checks for a private pilot student, §61.93. The distance
// from home is measured to the airport or turn point, not along the track.
import {chips} from "./base.js?v=026efb1c50";
import {weatherWindow,stream} from "./weather-window.js?v=026efb1c50";
import {path,box,group,dot,grid,label,line,many,dim,ink,gold,bg,blue} from "./plot.js?v=026efb1c50";
import {halo,edge,shadow} from "./drafting.js?v=026efb1c50";

export const routes=[
  ["Pattern",0,"Stay in the home pattern","The student will fly circuits at the training airport. Check the local solo training and endorsement, the airplane, the date and every limit. This plan alone adds no destination or distance requirement under §61.93."],
  ["18 NM",18,"A landing at another airport","Touch-and-go practice at Mill Field needs more than local permission. The within-25-NM option in §61.93(b)(1) requires training both ways and at Mill, a proficiency finding and that instructor’s authorization. It’s only for takeoff and landing practice there."],
  ["32 NM",32,"No landing, still beyond 25 NM","Turn back over the lake and land at home. Going more than 25 NM from departure triggers §61.93 even without another landing. Review cross-country training, proficiency, category and make/model endorsements and the plan for this flight with your instructor."],
  ["45 NM",45,"Repeating a specific trip","For repeated trips to Hill Field within 50 NM, §61.93(b)(2) has a special provision. It requires route and airport training both ways, an instructor’s proficiency endorsement and solo and cross-country endorsements. Once qualified for that route, you can repeat it without a fresh endorsement for each flight."]
];
function field(x,y,angle){
  return group(dot(0,0,17,shadow,dim,1.25)+box(-12,-3,24,6,"#374c60",ink,1)+
    line(-9,0,10,0,ink,1.2,"3 2")+path("M-9 4v4H9V4M-4 8v3H2V8",gold,1.25),x,y,angle);
}
function airplane(x,y,dir){
  return group(dot(0,0,15,shadow,edge)+path("M0 -10Q2 -10 2 -5L12 -3V0H2L1 6L5 7V9H-5V7L-1 6 -2 0H-12V-3L-2 -5Q-2 -10 0 -10Z",ink,1,gold)+path("M-4 -10H4M-1 -6H1M-10 -2H-2M2 -2H10",shadow,.8),x,y,dir);
}
function chart(i){
  const [,nm]=routes[i], x=54+nm*5.1;
  const lake="M206 54Q216 37 225 52T238 76L237 112Q234 128 218 116T207 94Q197 85 206 54Z";
  const arc=r=>`M${54+Math.sqrt(r*r-10000)} -2A${r} ${r} 0 0 1 ${54+Math.sqrt(r*r-10000)} 198`;
  const ground=box(0,0,360,196,"#0e202e","none",0)+
    many(5,j=>group(path("M-9 184Q19 117 83 141T160 144Q221 145 233 165T362 132","#223c48",1),0,j*6))+
    many(5,j=>group(path("M111 -5Q147 28 185 13T251 22T298 61Q331 85 365 67","#223c48",1),j*7,-j*6))+
    path("M210 47C206 21 180 33 183 0M225 111C222 152 345 130 315 199","#305670",3)+
    path(lake,"#427191",1.2,"#183e5a")+grid(0,0,360,196,18,10)+
    path(arc(127.5),blue,1.15)+path(arc(255),edge,1.15)+
    box(114,7,68,22,shadow,edge)+label(148,23,"25 NM",blue)+
    box(261,7,68,22,shadow,edge)+label(295,23,"50 NM",dim);
  // The limit is radial distance from home. Put the outside of the
  // turnaround on the 32 NM point, keeping the entire track inside it.
  const trip=i===2 ? stream(`M67 87Q72 83 79 83H${x-15}a15 15 0 0 1 0 30H79Q72 113 67 109`,[.14,.38,.6,.88],gold)
    : nm ? stream(`M71 98H${x-17}`,[.12,.94],gold) :
    stream("M37 98H23Q12 98 12 87V62Q12 52 23 52H85Q96 52 96 62V87Q96 98 85 98H71",[.14,.7,.96],gold);
  // Put the distance between the two actual points, even when the
  // airplane is on the return leg and the path has twice that length.
  const measure=nm?line(54,46,x,46,gold,1.5)+
    line(54,39,54,79,dim,1.2,"3 3")+line(x,39,x,i===2?93:79,dim,1.2,"3 3")+
    path(`M60 42L54 46L60 50M${x-6} 42L${x} 46L${x-6} 50`,gold,1.5)+
    box((54+x)/2-30,35,60,22,shadow)+label((54+x)/2,51,nm+" NM",gold):"";
  return ground+measure+trip+
    (i===2 ? halo(x,98,16)+dot(x,98,3,gold)
    :i ? field(x,98,i===1?22:-36) : "")+
    field(54,98,0)+label(53,137,"Home",ink)+
    (i?box(x-53,121,106,23,shadow)+label(x,137,["","Mill Field","Lake","Hill Field"][i],ink):
      box(117,87,110,23,shadow)+label(172,103,"Local",ink))+
    (i?airplane((54+x)/2,i===2?113:98,i===2?-90:90):airplane(52,52,90))+
    box(0,160,360,38,bg,"none",0)+label(13,185,["Home airport","Practice landings","Out and back","Repeat trip"][i],ink,"start",16)+
    label(347,185,["Pattern","Within 25 NM","Beyond 25 NM","Within 50 NM"][i],gold,"end",16);
}
export function mount(host,{draft={},initial}={}){
  const {F,draw}=weatherWindow(host,"solo-route","From your home field",198,"§61.93");
  let n=draft.route??initial?.route??0;
  chips(F.ctrl,routes.map(([t],i)=>[i,t]),n,v=>{n=v;render();},{label:"Solo plan"});
  function render(){
    draft.route=n;
    const [name,,title,detail]=routes[n];
    draw(chart(n),name+". "+title+". "+detail,title,detail,
      "Assume a current local solo endorsement under §61.87. Check all restrictions separately. The rings show distance from the departure airport in nautical miles.");
  }
  render();
  return F;
}
