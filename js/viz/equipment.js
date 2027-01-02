// Compare the airspace carriage rules for a conventional powered trainer
// and remind the pilot that installed equipment stays on (§§91.215(c),
// 91.225(f), AIM 4-1-20). Assumptions and location are fixed.
import {chips} from "./base.js?v=026efb1c50";
import {weatherWindow} from "./weather-window.js?v=026efb1c50";
import {aircraft,steel,edge,metal,shadow,hangar,halo} from "./drafting.js?v=026efb1c50";
import {path,line,box,arrow,label,many,dot,num,ink,blue,gold,dim} from "./plot.js?v=026efb1c50";
import {layers,sample} from "./airspace-data.js?v=026efb1c50";

const examples={
  B:[
    ["Under",15,2000,"Below the 3,000 ft shelf, you’re outside Bravo. The 30 NM Mode C veil still covers you."],
    ["Inside",15,6500,"Climbing through the shelf floor adds the need for an explicit Bravo clearance. The equipment requirement was already there."],
    ["Outside",36,4500,"Here you’re beyond both the shelf and the 30 NM veil, in Class E. An airplane without this equipment could fly here. Yours has it, so both stay on with altitude reporting."]
  ],
  C:[
    ["Under",7,700,"This spot is in Class G, outside every Mode C veil, so the equipment isn’t required aboard. Installed ADS-B Out must still transmit, and the FAA advises keeping the transponder on here too."],
    ["Inside",7,2500,"Between 1,200 and 4,000 ft you’re in Charlie. You also need two-way contact before entering."],
    ["Above",7,5500,"Back in Class E, still directly over Charlie. Both rules extend above its ceiling within the lateral boundaries up to 10,000 ft MSL."]
  ],
  E:[
    ["7,000",7000,10000,"You’re 3,000 ft above the surface at exactly 10,000 ft MSL. That puts you inside both requirements."],
    ["7,500",7500,10000,"Exactly 2,500 ft above the surface is excluded from the 10,000 ft rule. You’re still in controlled Class E, so your installed transponder and ADS-B Out stay on."],
    ["8,000",8000,10000,"The terrain rose, so even at 10,000 ft MSL you’re just 2,000 ft AGL. The altitude rule no longer requires the equipment aboard, but what you have installed stays on."]
  ]
};
export function equipmentCase(k,i){
  const [,position,altitude,reason]=examples[k][i];
  if(k==="E")return verdict({position,altitude,reason,where:"E",required:altitude>=10000&&altitude-position>2500});
  const {current:where,top}=sample(k,position,altitude);
  const required=where===k || k==="B" && position<=30 || top!==null && altitude>top;
  return verdict({position,altitude,reason,where,required});
}
function verdict(c){
  return {...c,title:c.required?"Transponder and ADS-B Out required":"Not required here, but keep installed equipment on"};
}

// Side view geometry. The Bravo scale leaves room for the whole airplane
// symbol to sit clear of the 30 NM veil in the Outside case.
export function layout(k,nm,ft){
  const b=k==="B",x=n=>b?346-n*7.4:334-n*26,y=f=>192-f*(b ? .0147 : .024);
  return {x,y,cx:x(nm),cy:y(ft),w:b?48:63,veil:b?x(30):null};
}

function terminal(k,nm,ft){
  const b=k==="B",color=b?blue:"#ffa6d6",{x,y,cx,cy,w,veil}=layout(k,nm,ft),end=x(0),reach=w*(b ? .7 : .89);
  const bands=layers[k],ceiling=bands[0][3],outer=x(bands.at(-1)[1]);
  const section=bands.map(([near,far,floor])=>
    `H${x(near)}V${y(floor)}H${x(far)}`).join("");
  return many(7,i=>line(8,42+i*24,353,42+i*24,edge+"6d"))+
    (b?box(veil,y(10000),end-veil,192-y(10000),gold+"12","none",0):"")+
    path(`M${outer} ${y(ceiling)}H${end}V192${section}Z`,color,1.7,color+"1c")+
    (b?line(veil,y(10000),veil,192,gold,1.45,"4 3")+line(11,211,33,211,gold,1.45,"4 3")+label(40,216,"30 NM veil",gold,"start",14):"")+
    line(0,192,360,192,steel,1.4)+many(34,i=>line(i*11,193,i*11-8,200,edge))+
    hangar(292,192,.63)+
    path("M313 192V177L310 169H324L321 177V192M312 177H322M317 169V164",metal,1,shadow)+halo(317,164,8)+
    label(end-9,y(ceiling)+22,k+" top "+num(ceiling),color,"end",15)+
    label(b?x(19):215,b?y(3000)-6:153,num(b?3000:1200),color,"start",14)+
    (b?label(x(29),y(6000)-6,"6,000",color,"start",14):"")+
    line(Math.max(3,cx-reach),cy,b&&nm>30?Math.min(cx+reach,veil-6):cx+reach,cy,gold,1.15,"3 4")+aircraft(cx,cy,w)+dot(cx,cy,3,gold,shadow)+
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
    const {position,altitude,reason,where,title}=equipmentCase(k,i);
    pos.el.setAttribute("aria-label",high?"Terrain elevation in feet MSL":"Aircraft position");
    for(const [n,el] of Array.from(pos.el.children).entries())el.textContent=examples[k][n][0];
    const desc=(high?"Terrain "+num(position)+" ft MSL":position+" NM from the field")+
      ". Aircraft in Class "+where+" at "+num(altitude)+" ft MSL.";
    draw(high?terrain(position):terminal(k,position,altitude),desc+" "+title,title,reason,
      "Assume a standard Skyhawk with working equipment, no exceptions and no other overlapping rules. 14 CFR 91.215 and 91.225 · AIM 4-1-20.");
  }
  render();
  return F;
}
