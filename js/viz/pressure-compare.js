// Two independent experiments. The vertical section assumes a dry standard
// atmosphere. The chart measures horizontal spacing along one transect.
// FAA PHAK ch. 12, fig. 12-19. https://www.weather.gov/bou/pressure_definitions
import {chips,slider} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {relativePressure} from "./isa.js?v=c7741bf882";
import {blue,box,dim,dot,gold,group,ink,label,line,many,path,poly} from "./plot.js?v=c7741bf882";
import {edge,halo,hangar,metal,pine,ridges,shadow,steel} from "./drafting.js?v=c7741bf882";
import {hills,river,road,town} from "./map-ink.js?v=c7741bf882";
import {sea} from "./weather-art.js?v=c7741bf882";

const ft=n=>n.toLocaleString("en-US")+" ft";
export const stationHpa=feet=>1013.25*relativePressure(feet);
const pressure=n=>(Math.round(stationHpa(n)*10)/10).toFixed(1)+" mb";
const seaLine=188;
function station(x,y,name,p,adjust){
  const floor=adjust?seaLine:y, color=adjust?blue:gold;
  const projected=adjust&&y<seaLine;
  const face=projected?line(x,y,x,seaLine,blue,1.6,"4 4")+
    dot(x,seaLine,4,shadow,blue,1.8):"";
  // A narrow, lit strip of the column, interrupted at the station. The
  // dashed part is the hypothetical layer down to MSL, below the field.
  return box(x-10,54,20,floor-54,color+"16","none",0)+
    line(x-10,54,x-10,floor,color+"77",1,"3 4")+line(x+10,54,x+10,floor,color+"77",1,"3 4")+
    line(x,54,x,y-17,color,1.3)+
    path(`M${x-4} ${y-22}l4 6 4 -6`,color,1.6)+
    box(x-61,8,122,46,shadow,edge,6)+label(x,24,name,metal,"middle",14.5)+
    label(x,47,p,color,"middle",17)+face+
    group(path("M0 -10V0M-4 0H4M-4 -6H4",ink,1.35)+
      box(-4.5,-12,9,8,"#23374e",ink,1)+line(-6,-12,6,-12,ink,1.4)+
      line(-3,-9,3,-9,color,1.5),x,y);
}

function field(x,y){
  return group(hangar(15,0,.74)+
    path("M-35 0H42L49 4H-42Z",steel,1,"#23374d")+
    many(6,i=>line(-27+12*i,2,-21+12*i,2,metal,.85))+
    halo(-37,1,6,gold)+halo(44,1,6,gold),x,y);
}
const backdrop=ridges(186,63)+
  path("M0 188L22 186H122L132 201H0Z",edge,1,"#183146")+
  sea(0,seaLine,40)+field(76,seaLine)+pine(125,188,.56);

function section(elevation,adjust){
  const rise=elevation/75,y=seaLine-rise;
  const slope=[[124,seaLine],[135,185],[149,185-rise*.15],[164,187-rise*.15],
    [187,184-rise*.49],[200,186-rise*.48],[211,185-rise*.68],[230,y],[355,y],[365,y-7]];
  // Expose bands of rock under the shelf. Both layers follow the same
  // profile as the field is raised or lowered.
  const strata=(depth,color)=>path(poly(slope.map(([a,b],i)=>[
    a+Math.sin(i*3+depth)*3,b+depth*(1+.13*Math.sin(i*2))]))+"V212H124Z",edge,.85,color);
  return backdrop+path(poly(slope)+"V212H124Z",steel,1,"#1c3441")+
    strata(8,"#192f42")+strata(17,"#14283a")+
    many(4,i=>path(`M${240+32*i} ${y+21}l-9 ${rise*.21} -4 3 -7 ${rise*.37}`,"#274257",.76))+
    [...slope.slice(1,7),[229,y+1],[344,y],[355,y]].map(([x,g],i)=>pine(x,g,.4+(i%3)*.16,steel,"#193746")).join("")+
    line(39,seaLine,355,seaLine,blue,1.2,"5 4")+
    field(280,y)+station(76,seaLine,"Coast",pressure(0),adjust)+
    station(280,y,"High field",pressure(adjust?0:elevation),adjust)+
    box(0,200,360,42,shadow,"none",0)+
    label(76,224,"Sea level",dim,"middle",15)+
    label(280,224,ft(elevation)+" MSL",ink,"middle",15);
}

const terrain=path("M0 0H92L105 44L88 76L106 91L101 104L79 120L87 138L80 150L102 189L105 221H0Z",steel,1.25,"#16344d")+
  river("M311 7Q243 80 205 60T91 79",3.5)+
  hills(240,108,.84,114)+hills(317,69,.73,85)+hills(245,156,.54,175)+
  road("M107 70L150 71L200 114L239 129L255 159L298 159",2)+town(128,68,.6,15)+town(276,157,.46,-29);
const span=(x1,x2,n,c)=>line(x1,118,x2,118,c,1.5)+
  line(x1,111,x1,125,c,2)+line(x2,111,x2,125,c,2)+
  label((x1+x2)/2,143,n+" NM",c,"middle",13.5);

function pressureMap(west){
  // The 4 mb contours cross the ruler exactly at y=118. Identical
  // curvature keeps each horizontal interval constant at the other rows.
  const x=31+west*1.49,east=200-west;
  const curves=[31,x,329].map((cx,i)=>
    path(`M${cx-5} 0C${cx+32} 54 ${cx} 66 ${cx} 118S${cx-27} 169 ${cx-8} 196`,metal,1.55)+
    dot(cx,118,3,shadow,ink,1.4)+box(cx-25,21,50,24,shadow,edge)+
    label(cx,38,String(1008+i*4),ink,"middle",15)).join("");
  return terrain+box(0,106,360,46,"#0b1625dd","none",0)+curves+
    span(31,x,west,west<=east?gold:dim)+span(x,329,east,west>=east?gold:dim)+
    box(0,188,360,50,shadow,"none",0)+label(18,216,"West",dim,"start",14)+
    label(180,216,"4 mb per interval",metal,"middle",14)+label(342,216,"East",dim,"end",14);
}

export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"pressure-compare","Comparing pressure",237,"PHAK 12");
  const mode=chips(F.ctrl,[["field","Station"],["msl","Sea level"],["map","Isobars"]],initial?.mode??"field",update,{label:"Pressure view"});
  const elevation=slider(F.ctrl,{label:"High field",min:1500,max:6000,step:500,value:4500,fmt:ft,oninput:update});
  const gap=slider(F.ctrl,{label:"West interval",min:40,max:160,step:10,value:40,fmt:n=>n+" NM",oninput:update});
  function update(){
    const map=mode.value==="map",adjust=mode.value==="msl";
    gap.el.hidden=!map;
    elevation.el.hidden=map;
    if(map){
      const w=gap.value,e=200-w,steep=w===e?"equal":w<e?"west":"east";
      const title=steep==="equal"?"Equal pressure gradients":"Steeper to the "+steep;
      draw(pressureMap(w),`Three isobars, 1008, 1012 and 1016 mb. West interval ${w} NM. East interval ${e} NM. ${title}.`,title,
        w===e?"Same pressure difference, same spacing. The gradient gives neither side an advantage.":
          `Both gaps span 4 mb. On the ${steep} side that change takes only ${Math.min(w,e)} NM. Look there first for stronger wind.`,
        "New weather map, north up. Move the middle isobar. Check actual winds too. Terrain and friction matter.");
      return;
    }
    const h=elevation.value,low=pressure(0),high=pressure(adjust?0:h);
    const alt=`${adjust?"Sea-level":"Station"} pressure. Coast at sea level, ${low}. High field at ${ft(h)} MSL, ${high}.`;
    draw(section(h,adjust),alt,adjust?"Compare at the same level":"Less air above the high field",
      adjust?"The dashed extension below the high field represents air down to sea level. With elevation accounted for, these fields agree. Check the surrounding isobars to find a low.":
      "Raising the field lowers its pressure reading even with the weather held steady. Its barometer senses the weight of a shorter column of air.",
      adjust?"This example uses standard air. Real sea-level pressure estimates depend on temperature. Use the reported altimeter setting in the airplane.":
        "Standard atmosphere, exaggerated terrain. Select Sea level to compare the weather.");
  }
  update();
  return F;
}
