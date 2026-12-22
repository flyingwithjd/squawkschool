// Compare only the airspace carriage rules for a conventional powered
// trainer. Assumptions and location are fixed. This isn't a route checker.
import {chips} from "./base.js?v=d1044e3f4b";
import {weatherWindow} from "./weather-window.js?v=d1044e3f4b";
import {aircraft,steel,edge,metal,shadow,hangar,halo} from "./drafting.js?v=d1044e3f4b";
import {path,line,arrow,label,many,dot,num,ink,blue,gold,dim} from "./plot.js?v=d1044e3f4b";
import {layers,sample} from "./airspace-data.js?v=d1044e3f4b";

const examples={
  B:[
    ["Under",15,2000,"Below the 3,000 ft shelf, you’re outside Bravo. The 30 NM Mode C veil still covers you."],
    ["Inside",15,4500,"Climbing through the shelf floor adds the need for an explicit Bravo clearance. The equipment requirement was already there."],
    ["Outside",34,4500,"Here you’re beyond both the shelf and the 30 NM veil. Check for other requirements along the route."]
  ],
  C:[
    ["Under",7,700,"Class C by itself adds no equipment requirement beneath this shelf. This example is outside every Mode C veil."],
    ["Inside",7,2500,"Between 1,200 and 4,000 ft you’re in Charlie. You also need two-way contact before entering."],
    ["Above",7,5500,"Back in Class E, still directly over Charlie. Both rules extend above its ceiling within the lateral boundaries up to 10,000 ft MSL."]
  ],
  E:[
    ["7,000",7000,10000,"You’re 3,000 ft above the surface at exactly 10,000 ft MSL. That puts you inside both requirements."],
    ["7,500",7500,10000,"Exactly 2,500 ft above the surface is excluded from the 10,000 ft rule. Other equipment rules can still apply."],
    ["8,000",8000,10000,"The terrain rose. Even at 10,000 ft MSL you’re just 2,000 ft AGL. Test both altitudes before deciding."]
  ]
};
export function equipmentCase(k,i){
  const [,position,altitude,reason]=examples[k][i];
  if(k==="E")return {position,altitude,reason,where:"E",required:altitude>=10000&&altitude-position>2500};
  const {current:where,top}=sample(k,position,altitude);
  const required=where===k || k==="B" && position<=30 || top!==null && altitude>top;
  return {position,altitude,reason,where,required};
}

function terminal(k,nm,ft){
  const b=k==="B",color=b?blue:"#ffa6d6",x=n=>334-n*(b?8.5:26),y=f=>192-f*(b ? .0147 : .024);
  const bands=layers[k],ceiling=bands[0][3],outer=x(bands.at(-1)[1]);
  const section=bands.map(([near,far,floor])=>
    `H${x(near)}V${y(floor)}H${x(far)}`).join("");
  const cx=x(nm),cy=y(ft);
  return many(7,i=>line(8,42+i*24,353,42+i*24,edge+"6d"))+
    path(`M${outer} ${y(ceiling)}H334V192${section}Z`,color,1.7,color+"1c")+
    (b?line(outer,46,outer,192,gold,1.45,"4 3")+label(outer+6,183,"30 NM veil",gold,"start",14):"")+
    line(0,192,360,192,steel,1.4)+many(34,i=>line(i*11,193,i*11-8,200,edge))+
    hangar(292,192,.63)+
    path("M313 192V177L310 169H324L321 177V192M312 177H322M317 169V164",metal,1,shadow)+halo(317,164,8)+
    label(325,y(ceiling)+22,k+" top "+num(ceiling),color,"end",15)+
    label(b?255:215,b?143:153,num(b?3000:1200),color,"start",14)+
    (b?label(90,96,"6,000",color,"start",14):"")+
    line(Math.max(3,cx-57),cy,cx+56,cy,gold,1.15,"3 4")+aircraft(cx,cy,63)+dot(cx,cy,3,gold,shadow)+
    label(11,23,nm+" NM out",ink,"start",16)+label(349,23,num(ft)+" ft MSL",gold,"end",16)+
    label(350,216,"Field at sea level",dim,"end",14);
}
function terrain(elev){
  const ground=45+.038*(10000-elev);
  const land=`M-10 ${ground+29}l40 -18 21 6 64 -17H181l75 21 19 -5 40 19 61 -9V230H-10Z`;
  return label(11,23,"Class E",blue,"start",16)+label(349,23,"10,000 ft MSL",gold,"end",16)+
    line(8,45,350,45,gold,1.6,"6 5")+aircraft(103,45,106)+
    path(land,steel,1.6,"#213c54")+
    path(`M13 ${ground+36}l21 -20 20 7 62 -18 49 2 24 9 39 10 23 13 34 -4 62 13M-3 ${ground+49}l55 -12 71 -22 57 5 34 17 75 7 93 26`,edge,1)+
    arrow(166,49,166,ground-4,blue,1.5,5)+arrow(166,ground-4,166,49,blue,1.5,5)+
    label(178,(45+ground)/2+5,num(10000-elev)+" ft AGL",blue,"start",16)+
    path("M56 201H304",shadow,23)+
    label(180,207,"Terrain "+num(elev)+" ft MSL",ink,"middle",16);
}

export function mount(host,{draft={}}={}) {
  const {F,draw}=weatherWindow(host,"equip-view","Trainer · side view",222,"Lower 48");
  let k=draft.area||"B",i=draft.choice||0;
  chips(F.ctrl,[["B","Bravo"],["C","Charlie"],["E","High terrain"]],k,v=>{
    if(v!==k){k=v;i=0;pos.set(0);}
    render();
  },{label:"Example"});
  const pos=chips(F.ctrl,[[0,""],[1,""],[2,""]],i,v=>{i=v;render();},{label:"Position"});
  function render(){
    Object.assign(draft,{area:k,choice:i});
    const high=k==="E";
    const {position,altitude,reason,where,required}=equipmentCase(k,i);
    pos.el.setAttribute("aria-label",high?"Terrain elevation in feet MSL":"Aircraft position");
    for(const [n,el] of Array.from(pos.el.children).entries())el.textContent=examples[k][n][0];
    const title=required?"Transponder and ADS-B Out required":"Neither required here";
    const desc=(high?"Terrain "+num(position)+" ft MSL":position+" NM from the field")+
      ". Aircraft in Class "+where+" at "+num(altitude)+" ft MSL.";
    draw(high?terrain(position):terminal(k,position,altitude),desc+" "+title,title,reason,
      "Assume a standard Skyhawk, no exceptions or other overlapping rules. Keep installed, working equipment on. This checks carriage only. 14 CFR 91.215 and 91.225.");
  }
  render();
  return F;
}
