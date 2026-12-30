// The view cuts ACROSS the path, looking down the proposed route.
// Outlines and elevations are fictional. The unit of comparison is
// whether the aircraft is inside the Class B volume at its current height.
import {chips} from "./base.js?v=4b124b0b31";
import {weatherWindow} from "./weather-window.js?v=4b124b0b31";
import {ridges,tailView,pine,hangar,halo,steel} from "./drafting.js?v=4b124b0b31";
import {label,path,line,many,blue,gold,ink} from "./plot.js?v=4b124b0b31";

const routes={
  fly:["Flyway","Below the shelf","Suggested planning path. Stay outside Bravo. Check the shelf floor, terrain and any other airspace along your path.","A flyway can pass around or beneath a shelf without a Bravo clearance. Look on the back of some terminal area charts."],
  corridor:["Corridor","In an excluded passage","This published passage has both vertical and lateral limits. Inside the opening, Bravo entry rules do not apply. Watch for converging traffic.","Check local rules. A special flight rules area may have additional procedures."],
  transition:["Transition","Inside Class B","The published route runs through Bravo. Remain outside until ATC explicitly clears you in. Fly the route and altitude as cleared.","On first contact, give your position, altitude, route name and direction. Radio contact alone leaves you outside."]
};
function picture(k) {
  const fly=k==="fly",corridor=k==="corridor";
  const x=fly?91:180;
  const contour=fly?"M11 17H349V195H255V137H182V72H11Z":"M11 17H349V195H11Z";
  const cut=corridor?"M87 64V158H273V64Z":"";
  return ridges(198,26)+
    path("M0 177L43 185 87 192 148 189 205 196 360 191V221H0Z",steel,1,"#122238")+
    many(10,i=>pine(i*8,181+i*1.4,.57+i%4*.13,steel))+
    hangar(263,193,.95)+hangar(300,192,.65)+
    path("M322 192V172L319 164H333L330 172V192M319 172H333M326 164V159",ink,1.1,"#1e3348")+halo(326,159,8)+
    `<path d="${contour+cut}" fill-rule="evenodd" fill="#458ee432" stroke="${blue}" stroke-width="1.7"/>`+
    many(31,i=>{const x=19+10.5*i;return line(x,17,x,23,blue+"a5",1);})+
    label(180,46,"CLASS B",blue,"middle",17)+
    (fly?label(91,66,"Shelf floor",blue,"middle",15):"")+
    tailView(x,corridor?99:107,0,fly ? .48 : .5)+label(x,corridor?146:156,fly||corridor?"Outside Bravo":"Clearance required",gold,"middle",16);
}
export function mount(host,{initial}={}) {
  const {F,draw}=weatherWindow(host,"vfr-routes","Looking along route",220,"Fictional");
  const route=Object.hasOwn(routes,initial?.route)?initial.route:"fly";
  const c=chips(F.ctrl,Object.entries(routes).map(([k,r])=>[k,r[0]]),route,render,{label:"Published VFR routes"});
  function render(){
    const [name,title,caption,action]=routes[c.value];
    draw(picture(c.value),name+". "+title+". "+caption,title,caption,action);
  }
  render();
  return F;
}
