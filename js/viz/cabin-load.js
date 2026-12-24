// A top-down cutaway of the cabin, nose to the left. The longitudinal
// coordinate is in inches aft of the firewall. Width and detail are
// schematic. C172S NAV III 172SPHAUS, section 6, Fig 6-5.
import { stationLoads, digits } from "./weight.js?v=1b8537ec57";
import { box, path, line, dot, group, many, label, gold, dim } from "./plot.js?v=1b8537ec57";
import { metal, steel, shadow, edge } from "./drafting.js?v=1b8537ec57";

function cabin(active,loads){
  const stroke=k=>active===k?gold:loads[k].w?metal:edge;
  const fill=k=>active===k?"#5d401c":loads[k].w?"#294761":shadow;
  const tick=k=>line(loads[k].cg,49,loads[k].cg,55,steel,.9);
  const seat=(k,y)=>{
    const c=stroke(k),x=loads[k].cg;
    const chair=box(-10,-7,19,14,fill(k),c,3)+box(6,-7,4,14,fill(k),c,1.8)+
      path("M-6 -5H3M-6 5H3",c,.65)+line(-5,5,4,-5,c,.8);
    return group(chair,x,y);
  };
  const wing=side=>group(
    box(-19,-12,42,24,"#152a40",edge,2)+
    box(-15,-9,30,18,fill("fuel"),stroke("fuel"),2)+
    many(3,i=>line(-9+i*9,-9,-9+i*9,9,stroke("fuel"),.55))+
    dot(-7,0,2.4,shadow,stroke("fuel"),1),loads.fuel.cg,side*33);
  const nose=path("M0 -18L-19 -15Q-25 -14 -25 -7V7Q-25 14 -19 15L0 18Z",steel,1.1,"#192c42")+
    path("M-25 -4Q-39 0 -25 4Z",metal,1)+path("M-24 -10H-12M-24 10H-12",edge,.85)+
    line(-29,-26,-29,26,metal,1.6);
  const hull=path("M0 -18Q15 -23 79 -20L142 -14L154 -11V11L142 14L79 20Q15 23 0 18Z",steel,1,shadow)+
    path("M3 -15L16 -18 20 -15 20 15 16 18 3 15Z",edge,.9,"#14293c")+
    path("M16 -18L20 -15V15L16 18M6 0H20",steel,.9)+
    path("M81 -20V20M108 -17V17M142 -14V14",edge,1.3)+
    path("M22 -17H52 M22 17H52",edge,1.1);
  const cargo=k=>{
    const c=stroke(k);
    const bag=box(-9,-10,18,20,fill(k),c,2)+
      path("M-5 -10v20M5 -10v20M-3 -10v-2h6v2",c,1);
    return group(bag,loads[k].cg,0);
  };
  return wing(-1)+wing(1)+nose+hull+
    seat("front",-9)+seat("front",9)+seat("rear",-9)+seat("rear",9)+cargo("bagA")+cargo("bagB")+
    line(0,-29,0,54,metal,1.1,"3 2")+line(0,52,142,52,edge,1)+
    ["front","rear","bagA","bagB"].map(tick).join("");
}

export function loadSketch(values,key) {
  const loads=stationLoads(values);
  const selected=loads[key];
  const active=["taxiLb","burn"].includes(key)?"fuel":key;
  const x=selected.cg;
  const ruler=line(0,52,x,52,gold,1.8)+dot(0,52,2,shadow,gold,1)+dot(x,52,2.8,gold)+
    line(x,active==="fuel"?43:26,x,47,gold,1.25,"2 2");
  const names={front:"Front seats",rear:"Rear seats",fuel:"Ramp fuel",burn:"Fuel burned"};
  const name=names[key]||selected.name;
  const fmt=n=>digits(n).replace("-","−");
  const art=group(cabin(active,loads)+ruler,34,46,0,.84)+
    line(170,10,170,90,edge,.8)+
    label(181,25,name,gold,"start",14)+
    label(181,51,fmt(selected.w)+" lb × "+x+" in",dim,"start",14)+
    label(181,75,fmt(selected.m)+" lb-in",gold,"start",15);
  const alt=`${name}. ${selected.w} pounds at ${x} inches aft of the firewall gives ${selected.m} pound-inches.`;
  return {art,alt};
}
