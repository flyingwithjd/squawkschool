// Vector faces for the evidence exercises. Draw only what the student
// needs to read. Annunciations are generic and labeled in the caption.
import { ink, dim, gold, blue, red, green, bg, muted, deg, line, path, box, dot, group, label, rad, many } from "./plot.js?v=9342e66129";
import { metal, steel, edge, shadow, halo, bracket, compass, bearing, aircraft } from "./drafting.js?v=9342e66129";

export function screw(x,y,r=2.9) {
  return dot(x,y,r,shadow,muted,.75)+line(x-.56*r,y-.56*r,x+.56*r,y+.56*r,steel,.7);
}
function bezel(x,y,r,square=false) {
  const plate=box(-r,-r,2*r,2*r,"#142130","#395069",r*.19)+
    (square?"":dot(0,0,r-.5,"#142334","#4a627b",1)+dot(0,0,r*.94,"#080f19","#26394e",2));
  return group(plate+many(4,i=>screw((i%2?1:-1)*r*.85,(i<2?-1:1)*r*.85)),x,y);
}
export function attitude(x,y,bank,r=61) {
  const marker=path("M-41 1H-17L-12 6 -7 1M7 1L12 6 17 1H41",shadow,5)+
    path("M-41 1H-17L-12 6 -7 1M7 1L12 6 17 1H41",gold,2.8)+dot(0,1,3,gold,shadow,1);
  return group(bezel(0,0,63)+group(dot(0,0,51,"#274f77",steel,1.2)+
    path("M-51 0A51 51 0 0 0 51 0Z","#b38f6f",.8,"#71513f")+
    line(-51,0,51,0,ink,1.8)+
    many(4,i=>line(i%2?-14:-7,-10*(i+1),i%2?14:7,-10*(i+1),ink,1.2)+
      line(i%2?-14:-7,10*(i+1),i%2?14:7,10*(i+1),ink,1.2))+
    path("M-4 -45L0 -52 4 -45Z",ink,1,ink),0,0,-bank)+
    [-60,-45,-30,-20,-10,0,10,20,30,45,60].map(a=>group(line(0,-52,0,a%30?-55:-58,ink,a%30?1:1.5),0,0,a)).join("")+
    path("M-3 -59L0 -54 3 -59Z",gold,1,gold)+
    dot(0,0,46,"none","#e4f7ff21",1.1)+marker+
    dot(0,57,6,shadow,muted)+line(-2,56,3,56,dim,.8),x,y,0,r/63);
}
export function nightWindow(bank,slope,reference=false) {
  // The sky rolls with the world, the town follows the hillside, and
  // the windshield frame and miniature airplane stay fixed in the cabin.
  const stars=many(66,i=>{
    const angle=-rad(bank),p=(i*83.13)%240-120,q=(i*31.26)%84-94;
    const x=101+p*Math.cos(angle)-q*Math.sin(angle),y=90+p*Math.sin(angle)+q*Math.cos(angle);
    return x>11&&x<191&&y>25&&y<89?dot(x,y,(i%4)*.19+.28,i%2?dim:steel):"";
  });
  const road=path("M-83 1Q-61 -2 -34 0T20 0T83 0","#493822",1.4)+
    many(29,i=>{
      const x=-80+i*5.7,y=1.15*Math.sin((i+1)*.37);
      return halo(x,y,i%5===0?7:3.6,i%4?"#ffc16f":metal)+
        (i%7===1?dot(x+1.8,y,.75,ink):"");
    });
  const houses=many(44,i=>{
    const x=(i*9.15)%34+[-77,-19,35][i%3],y=4.5+Math.cos(i*17.54)*9;
    if(Math.abs(y)<3)return "";
    return box(x-1.7,y-1.9,4,3.8,"#1e222b","none",.3)+
      line(x-1.3,y,x+.5,y,i%4?"#c78d52":"#7f9cc2",.95)+dot(x+1.55,y+.3,.61,"#9e7a55");
  });
  const lights=group(
    path("M-84 -2L-66 -11 -49 -16 -31 -7 -12 -12 10 -10 29 -6 48 -16 70 -13 83 -6 83 7 71 11 53 14 38 4 9 13 -21 18 -39 8 -57 16 -81 10Z","none",0,"#0d1826")+
    path("M-62 -8L-49 13M-82 8L-40 3M-6 -6L7 15M40 9L49 -12M38 6L74 8","#1d2b3a",.9)+
    houses+road,101,90,slope-bank);
  // A teaching overlay only. It rolls with the sky, independently of
  // the grade of the road. The horizon is always hidden during a check.
  const level=reference?group(line(-89,0,89,0,shadow,3)+line(-89,0,89,0,blue,1.7,"6 3")+
    dot(-89,0,2,blue)+dot(89,0,2,blue),101,90,-bank):"";
  return box(5,17,192,158,"#070f1e",edge,8)+stars+
    lights+level+path("M5 159Q51 139 97 139T197 157L197 174H5Z",steel,1.1,"#111c2c")+
    path("M9 163Q51 145 97 145T193 161 M22 168Q95 149 173 167",edge,.8)+
    bracket(11,24,180,140,9,steel)+
    attitude(280,96,bank,70)+label(101,192,reference?"Horizon guide":"Town lights",reference?blue:dim)+label(280,192,"Attitude",dim);
}
export function vorFace(angle,obs,hdg,show=true) {
  const from=angle===obs;
  // Keep the aircraft and spoke clear of N/E/S/W. A gold tick on
  // the outer ring marks the same bearing, including the four cardinals.
  const [px,py]=bearing(91,95,angle,36);
  // Put the readout in the unused half of the compass. It stays fixed
  // when the student turns the airplane or selects a reciprocal course.
  const readY=py>96?61:129;
  const card=bezel(270,95,78)+compass(270,95,69,5)+
    many(12,i=>{
      const a=i*30, [u,v]=bearing(270,95,a-obs,52);
      return group(label(0,5,["N","3","6","E","12","15","S","21","24","W","30","33"][i],i%3?metal:ink,"middle",14),u,v,a-obs);
    })+path("M265 18L270 26 275 18Z",gold,1,gold)+
    dot(270,95,37,shadow,muted,.8)+line(270,61,270,129,ink,2.4)+
    many(11,i=>dot(240+6*i,95,i===5?4:1.35,i===5?bg:ink,ink,.8))+
    group(path("M-6 0H6L0 -8Z",ink,1,ink),282,from?107:83,from?180:0)+
    dot(210,153,11,shadow,steel,1.4)+many(8,i=>group(line(0,-6,0,-10,muted,1),210,153,i*45))+
    label(270,192,deg(obs)+(from?"  FROM":"  TO"),ink,"middle",16);
  return (show?compass(91,95,82,5,true)+
    line(91,95,...bearing(91,95,angle,55),gold,2,"4 2")+
    group(path("M-4 -74H4L0 -82Z",gold,1,gold),91,95,angle)+
    path("M79 95L85 85H97L103 95 97 105H85Z",blue,1.5,shadow)+dot(91,95,3,blue)+
    group(planeNeedle,px,py,hdg)+
    box(37,readY-11,108,22,shadow,edge)+label(91,readY+5,"Radial "+deg(angle),gold):
    compass(91,95,82,5,true)+
      group(planeNeedle,91,95,hdg,1.3)+label(91,140,"HDG",dim))+
    label(91,192,"HDG "+deg(hdg),dim,"middle",16)+card;
}
const planeNeedle=path("M0 -17Q3 -16 2 -8L3 -4 16 -2 16 2 2 1 1 10 6 12 6 14 0 13 -6 14 -6 12 -1 10 -2 1 -16 2 -16 -2 -3 -4 -2 -8Q-3 -16 0 -17Z",metal,1,shadow)+
  path("M-15 0H15M-2 -5H2M0 -10V12M-5 13H5M-4 -14H4",gold,1);
// Simplified Nav III status box and heading-up arc. The armed roll mode
// sits to the LEFT of the active one (CRG §6, Fig 6-23). All bearings share
// the airplane as their origin, even as it turns away from the cyan bug.
export function modesDisplay(hdg,desired,nav,armed,bug=hdg) {
  const magenta="#f0a4fb";
  const cx=180,cy=172;
  const marks=many(72,i=>{
    const h=i*5,da=(h-hdg+540)%360-180;
    if(Math.abs(da)>90)return "";
    const major=h%30===0,mid=h%10===0,sz=major?10:mid?7:4;
    const tick=line(...bearing(cx,cy,da,74),...bearing(cx,cy,da,74-sz),mid?ink:steel,mid?1.45:.98);
    if(!major||Math.abs(da)<26)return tick;
    const [x,y]=bearing(cx,cy,da,89);
    const n=h%90===0?"NESW"[h/90]:String(h/10).padStart(2,"0");
    return tick+label(x,y+4,n,metal,"middle",13);
  });
  return box(14,6,332,188,"#152435",steel,8)+
    many(4,i=>screw(i%2?338:22,i>1?186:14))+
    box(30,12,300,176,"#0a131e",shadow,2)+box(35,16,290,37,"#101822",muted,1)+
    (armed?label(65,40,"GPS",ink,"middle",16):"")+
    label(124,40,nav?"GPS":"HDG",green,"middle",16)+
    line(153,17,153,52,muted)+label(180,40,"AP",green,"middle",16)+line(207,17,207,52,muted)+label(235,40,"ALT",green,"middle",16)+
    path("M106 172A74 74 0 0 1 254 172",steel,1,"#10253b")+marks+
    group(path("M-11 -78H-5L0 -73 5 -78H11V-70H-11Z",blue,.9,"#5aafd7"),cx,cy,bug-hdg)+
    box(148,60,64,25,shadow,steel,2)+label(180,78,deg(hdg),ink)+path("M176 87L180 94 184 87Z",ink,1,ink)+
    group(path("M0 -22V-60M-5 -51L0 -60 5 -51",magenta,2.4),cx,cy,desired-hdg)+
    group(planeNeedle,cx,cy,0,.93)+
    label(48,79,deg(bug),blue,"start",16)+label(312,79,deg(desired),magenta,"end",16)+
    label(48,98,"BUG",dim,"start",14)+label(312,98,"DTK",dim,"end",14);
}

function miniAlt(x,y,alt) {
  return group(bezel(0,0,45)+compass(0,0,38,12)+
    many(10,i=>group(dot(0,-30,1.1,ink),0,0,i*36))+
    group(path("M-2 10L-3 -22 0 -29 3 -22 2 10Z",ink,1,ink),0,0,alt%1000*.36)+
    dot(0,0,4,shadow,metal)+box(-25,12,50,20,shadow,steel,3)+label(0,27,alt,ink),x,y);
}
export function plumbing(alt,blocked) {
  const c=blocked?red:blue;
  return aircraft(181,38,217,0,false)+
    path("M128 46V81H77V97 M128 81H282V100",c,1.8)+halo(128,46,11,c)+
    label(181,75,"STATIC",dim,"start",13)+
    dot(128,62,6,bg,c,1.2)+path(blocked?"M125 59l6 6m0 -6l-6 6":"M128 58v8",c,1.5)+
    box(15,96,124,94,"#132234",steel,5)+
    many(4,i=>screw(i%2?133:21,i>1?183:103))+
    box(25,104,104,77,"#0e2035",edge,2)+
    path("M26 143H128V180H26Z","#714833",.7,"#48352c")+
    line(27,143,125,143,ink,1.3)+path("M34 142H46L51 146 56 142 61 146 66 142H75",gold,2)+
    box(81,111,39,65,shadow,steel,1)+many(11,i=>line(81,115+5.5*i,86+i%2*4,115+5.5*i,dim,.7))+
    box(70,131,55,24,shadow,ink,2)+label(98,148,alt,ink)+
    label(191,138,"ALT",dim)+label(191,157,"ft",dim)+miniAlt(282,143,alt);
}
