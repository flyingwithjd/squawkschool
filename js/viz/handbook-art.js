// Each illustration answers one question in the example 172S handbook.
// Figures and stations from C172S NAV III 172SPHAUS, sections 1–9. These
// are teaching sketches, not reproductions of operational charts.
import {aircraft,overhead,steel,edge,shadow,metal,pine,hangar,bearing,bracket} from "./drafting.js?v=d1044e3f4b";
import {grid,line,box,dot,path,group,many,label,arrow,ink,gold,dim,blue,green,red} from "./plot.js?v=d1044e3f4b";
import {airspeedGauge} from "./round-gauges.js?v=d1044e3f4b";
import {airspeedAngle} from "./dial-scales.js?v=d1044e3f4b";

const span=(x,y,end,c)=>line(x,y-6,x,y+6,c,1.4)+line(end,y-6,end,y+6,c,1.4)+
  arrow(end-2,y,x+2,y,c,1,5)+arrow(x+2,y,end-2,y,c,1,5);
const card=(x,y,w,t,c=ink)=>box(x-w*.5,y-17,w,23,shadow,edge,4)+label(x,y,t,c);
const screw=(x,y)=>dot(x,y,3,shadow,steel)+line(x-2,y+1,x+2,y-1,steel);
const diagrams=[
  // Sec. 1 three-view. Check clearance at the wingtips, not the tires.
  ()=>line(30,17,30,72,steel)+line(186,17,186,72,steel)+
    span(30,17,186,gold)+card(108,22,112,"36 ft 1 in",gold)+
    overhead(108,92,195).repeat(3)+line(108,33,235,33,steel,1,"4 4")+
    line(108,151,235,151,steel,1,"4 4")+group(span(-59,0,59,blue),232,92,90)+
    label(271,86,"27 ft",blue)+label(271,106,"2 in",blue),
  // Fig. 2-2. Use the same scale and markings as the instrument lesson.
  ()=>{
    const {el}=airspeedGauge(92);
    const [x,y]=bearing(83,80,airspeedAngle(163),65);
    return group(el.innerHTML,83,80,0,.71)+
      path(`M${x} ${y}H181L205 103H291`,red,1.7)+dot(x,y,3,red)+
      label(235,48,"Red line",red)+label(235,76,"163 KIAS",ink,"middle",20)+
      label(235,128,"Never exceed",dim);
  },
  // Fig. 3-1. Deliberately use height ABOVE TERRAIN.
  ()=>path("M2 113L35 102 52 110 96 95 119 102 150 97 194 110 236 100 306 113V132H2Z",edge,1,"#182b3c")+
    line(2,129,306,129,steel,1.5)+hangar(246,128,1.24)+pine(12,128,.74)+pine(296,129,.84)+
    aircraft(70,31,103,-5).repeat(2)+path("M70 48L230 127",gold,2.2)+
    line(70,48,70,130,blue,1.5,"4 4")+dot(70,48,3,gold)+dot(230,127,3,gold)+
    card(59,88,108,"4,000 ft",blue)+label(212,33,"68 KIAS",gold,"middle",20)+
    label(212,55,"Flaps up",ink)+span(70,143,230,gold)+card(150,148,90,"≈ 6 NM",gold),
  // Sec. 4, preflight. The same wheel recurs in Sec. 8 for servicing.
  ()=>wheel(74,96,1)+path("M99 124H155L173 107H294",gold,1.4)+dot(99,124,3,gold)+
    path("M108 62H155L173 47H294",blue,1.4)+dot(108,62,3,blue)+
    label(229,39,"Condition",blue)+label(229,99,"Inflation",gold)+
    path("M115 68l-5 5 7 4-6 2",red,2)+line(22,147,126,147,steel),
  // Fig. 5-5 at sea level, 20°C, 2550 lb. Both dimensions start
  // at brake release. The shorter one ends under the liftoff point.
  ()=>{
    const start=16,tree=260,lift=start+(tree-start)*995/1690;
    return hangar(33,86,1.1)+hangar(68,86,.84)+line(5,86,303,86,steel)+
      line(start,86,tree,86,metal,4)+line(start,90,start,145,steel,1,"3 3")+
      line(lift,89,lift,115,steel,1,"3 3")+line(tree,90,tree,145,steel,1,"3 3")+
      path(`M${start} 83H${lift}Q205 83 260 41`,gold,2.2)+
      aircraft(lift,70,83,4).repeat(2)+dot(lift,83,3,gold)+
      pine(tree,86,45/19,steel)+line(260,41,293,41,blue)+line(288,41,288,86,blue,1.4)+
      label(278,32,"50 ft",blue)+label(69,33,"Ground roll",gold)+
      span(start,106,lift,gold)+card((lift+start)/2,111,80,"995 ft",gold)+
      span(start,137,tree,blue)+card((tree+start)/2,142,154,"1,690 ft total",blue);
  },
  // Sec. 6 baggage A. Keep the datum at the firewall.
  ()=>aircraft(149,56,244,0,false).repeat(3)+
    line(84,12,84,118,blue,1.5,"4 3")+label(44,24,"Datum",blue)+
    box(138,48,21,16,"#3b2e18",gold,2)+path("M143 48V44H154V48M143 49V63M154 49V63",gold,1)+
    path("M149 44V17H161",gold,1.3)+label(165,22,"20 lb",gold,"start")+
    line(149,65,149,118,gold,1,"4 3")+span(84,106,149,blue)+label(161,111,"95 in aft",blue,"start")+
    label(154,143,"20 × 95 = 1,900 lb·in",ink,"middle",17),
  // Sec. 7. Stop at the reservoir, so this is visibly a portion of
  // the fuel system rather than a shortcut straight into the engine.
  ()=>tank(24,"Left")+tank(210,"Right")+
    path("M60 56V86H123 M247 56V86H185",blue,2)+
    arrow(97,86,125,86,blue)+arrow(209,86,183,86,blue)+
    box(125,62,58,47,"#182b3c",metal,6)+dot(154,86,20,shadow,steel)+
    label(154,78,"BOTH",gold,"middle",12)+path("M148 98L154 82 160 98Z",gold,1,"#805819")+
    arrow(154,110,154,124,blue)+
    box(100,126,108,27,"#1b3950",blue,5)+label(154,145,"Reservoir",ink),
  // Sec. 8, landing gear service table. Numbers for these tires only.
  ()=>wheel(58,89,.87)+path("M77 108C127 152 163 131 161 99",shadow,8)+
    path("M77 108C127 152 163 131 161 99",steel,2.2)+
    dot(161,59,43,shadow,metal,2)+dot(161,59,39,"#152535",edge)+
    many(31,i=>line(...bearing(161,59,225+i*9,i%5?31:27),...bearing(161,59,225+i*9,36),i%5?steel:ink,i%5?1:2))+
    arrow(161,59,...bearing(161,59,414,31),gold,2,5)+dot(161,59,4,gold,shadow)+
    label(161,82,"42",ink)+label(252,56,"Main",blue)+label(252,78,"42 psi",ink)+
    label(224,144,"Nose · 45 psi",dim),
  // Sec. 9 Supplement 3, Fig. S3-2, with altitude preselect.
  ()=>label(16,25,"KAP 140",gold,"start",18)+label(293,25,"Autopilot",dim,"end")+
    box(8,37,292,86,"#25374a",steel,6)+box(35,44,168,47,shadow,edge,3)+
    label(75,70,"HDG",green)+box(95,54,26,20,shadow,green,1)+label(108,69,"AP",green,"middle",13)+
    label(146,70,"ALT",green)+dot(259,86,23,shadow,steel,2)+
    many(24,i=>line(...bearing(259,86,15*i,17),...bearing(259,86,15*i,21),steel,1.5))+
    dot(259,86,15,"#182639",metal)+screw(20,49)+screw(288,49)+screw(288,111)+
    many(6,i=>box(14+i*36,96,33,21,shadow,steel,3)+label(30+i*36,111,["AP","HDG","NAV","APR","REV","ALT"][i],ink,"middle",13))+
    label(154,148,"Match the installed unit",dim)
];

function wheel(x,y,z){
  return group(path("M6 -12L-33 -93 -23 -93 17 -22",metal,1.6,"#2e455e")+
    path("M4 -10L-28 -93",steel,1)+path("M-6 -21L-36 -85",edge,2)+
    dot(0,0,50,shadow,steel,1.6)+dot(0,0,43,"#101d2a",edge)+
    many(40,i=>line(...bearing(0,0,i*9,46),...bearing(0,0,i*9,49),edge,.8))+
    dot(0,0,26,"#263b51",metal,1.6)+dot(0,0,21,shadow,steel)+
    many(6,i=>dot(...bearing(0,0,i*60,16),2,edge,metal))+dot(0,0,9,steel,metal)+
    dot(0,0,6,shadow,steel)+path("M13 12L20 20",gold,2.1),x,y,0,z);
}
function tank(x,t){
  return group(box(0,6,74,43,"#122235",metal,5)+box(2,15,70,32,"#224664",blue,3)+
    path("M6 15Q13 11 24 15T47 15 68 15M16 15V45M58 15V45",blue,1)+
    box(11,2,15,4,shadow,steel,1)+label(37,37,t,ink),x,7);
}
export const handbookArt=i=>'<g opacity=".48">'+grid(0,0,308,160,11,6)+'</g>'+
  bracket(2,2,304,156,8,edge)+diagrams[i]();
