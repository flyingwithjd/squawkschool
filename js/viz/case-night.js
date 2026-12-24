// The student gets the same evidence in the scene and the question.
// The lamps are deliberately oversized so their colors survive phone layouts.
import {box,dot,line,many,path,poly,group,label,gold,green,bg,dim,ink,rad} from "./plot.js?v=1b8537ec57";
import {halo,ridges,shadow,steel,edge,metal,hangar,aircraft} from "./drafting.js?v=1b8537ec57";
import {attitude,screw} from "./instrument-art.js?v=1b8537ec57";
import {approachPaint,end} from "./approach-paint.js?v=1b8537ec57";
import {papiColors} from "./light-beams.js?v=1b8537ec57";

const stars=(height)=>many(43,i=>dot((113*i+37*i*i+13)%356,3+Math.abs(Math.sin(i*73.89))*height,.37+(i%5)*.12,i%4?steel:ink));
const windows=(y,n)=>many(n,i=>{
  const x=(i*71+18)%353,h=1+i%6;
  return box(x,y-h,6,h+1,"#162335","none",0)+
    line(x+1,y-1,x+2+(i%3),y-1,i%4?"#d29c61":steel,.9);
});
const tag=(x,y,w,t,c=ink)=>box(x,y,w,24,"#081421ed",edge,4)+label(x+w/2,y+17,t,c,"middle",14);

function tower(){
  const cabin=path("M-18 0L-11 -49H11L18 0ZM-31 -75L-24 -51H24L31 -75Z",metal,1.2,"#203547")+
    path("M-29 -73L-25 -60H25L29 -73Z",gold,.9,"#79562c")+
    many(6,i=>line(-21+8.4*i,-73,-19+7.6*i,-60,shadow,2.4))+
    path("M-32 -76L-22 -83H22L33 -76Z M-8 -83V-96M19 -83V-91M-30 -51H30 M-30 -55H30 M-26 -55V-51M26 -55V-51 M-9 -15H8 M-11 -41H11",steel,1.35,"#182a3d")+
    path("M-6 -49L-8 0H-15L-9 -49Z",edge,.75,"#0d1724")+halo(-8,-96,9,"#ff7b61");
  return box(0,0,360,156,"#0d1b2d","none",0)+stars(41)+ridges(69,25)+
    box(0,68,360,88,"#101e2c","none",0)+windows(69,40)+
    path("M0 82L360 109V129L0 85Z",steel,.75,"#233044")+
    many(18,i=>{
      const x=15+i*10+i*i*.59;
      return halo(x,82+.075*x,2.6+i*.27,ink)+halo(x,85+.122*x,2.6+i*.27,ink)+
        line(x,83.4+.099*x,x+i*.33+2,83.8+.099*x,steel,.65+i*.06);
    })+
    path("M223 111L351 130V156H122Z",edge,.9,"#17283a")+
    hangar(187,118,.78)+hangar(310,136,1.25)+
    group(cabin,267,139)+line(220,140,301,140,steel,1)+
    tag(13,16,154,"Tower in sight",gold)+
    line(168,28,238,65,gold,1.1)+
    tag(12,115,145,"Both radios out",dim);
}

function instruments(on){
  const cluster=path("M-6 96Q93 69 206 81T366 94V165H-6Z",edge,1,"#131f2d")+
    path("M-6 91Q100 65 218 79T366 91",steel,2.3)+
    many(6,i=>screw(14+68*i,96,2.3));
  const gauges=many(2,i=>group(
    dot(0,0,28,shadow,on?steel:edge,1.5)+dot(0,0,24,"#07121f",edge)+
    many(24,j=>group(line(0,-21,0,j%3?-19:-16,on?dim:"#304158",1.3),0,0,j*15))+
    group(path("M-1 7V-15L0 -19 1 -15V7Z",on?ink:edge,1,on?ink:edge),0,0,[66,0][i])+
    dot(0,0,2.8,steel,shadow),32+i*116,124));
  const gyro=attitude(90,120,on?9:0,35);
  const face=box(185,94,164,61,"#0a1220",steel,6)+[0,1].map(i=>group(
    box(5,4,116,23,"#050a12",edge,2)+
    (on?many(3,j=>box(16+30*j,10,23,10,i?edge:"#193833",i?steel:green,2)+line(21+j*30,15,33+j*30,15,i?metal:green,1)):"")+
    dot(140,15,11,"#22374d",edge)+dot(140,15,6,"#142334",on?dim:edge)+
    line(140,15,144,10,on?ink:steel,1.6),186,94+30*i)).join("");
  return cluster+gauges+gyro+face+(on?"":path("M0 103Q93 76 220 88T360 100V156H0Z","none",0,"#02071388"));
}
function dark(second){
  if(second)return tower();
  return box(0,0,360,156,"#0e1f35","none",0)+stars(35)+ridges(65,26)+
    box(0,65,360,50,bg,"none",0)+windows(65,58)+
    many(42,i=>dot(15+i*47%332,68+i*93%9,.7,i%3?gold:steel))+
    instruments(false)+tag(12,9,145,"Horizon visible",ink)+
    tag(182,13,161,"Radios silent",dim)+path("M329 35V50H302L275 96",gold,1.3);
}

function water(low){
  // Same runway from two eye positions. The PAPI position and slope
  // determine eye height. Perspective applies to markings and light spacing.
  const dist=low?1680:3890, angle=low?2.15:3;
  const h=(dist+950)*Math.tan(rad(angle));
  const p=(x,z)=>[180+1460*x/(z+dist),25+1460*h/(z+dist)].map(x=>+x.toFixed(2));
  const quad=(x,z,w,d,c)=>path(poly([p(x-w/2,z),p(x+w/2,z),p(x+w/2,z+d),p(x-w/2,z+d)])+"Z","none",0,c);
  const {marks,numbers}=approachPaint(100);
  const surface=quad(0,0,100,end,"#1a2c41")+
    marks.map(([x,z,w,d])=>quad(x,z,w,d,"#63768a")).join("")+
    numbers.map(contours=>`<path d="${contours.map(ring=>poly(ring.map(q=>p(...q)))+"Z").join("")}" fill-rule="evenodd" fill="#8598ad"/>`).join("");
  const near=p(0,0)[1], bar=p(0,950)[1], size=low?5:3.6, x=p(-80,950)[0]-14;
  const lights=[-1,1].map(s=>many(24,i=>halo(...p(s*53,(i+1)*200),1.9+9500/(dist+(i+1)*200),i<14?"#fff2db":"#ffd465"))).join("")+
    many(9,i=>halo(...p((i-4)*13,0),low?9:5.8,"#70ffc1")+halo(...p((i-4)*13,end),3,"#ff7461"));
  const lamps=papiColors("4",angle).map((c,i)=>{
    const u=x-(3-i)*size*3, color=c==="white"?"#fffaee":"#ff5b56";
    return `<g data-papi="${c}">`+halo(u,bar,3*size,color)+dot(u,bar,size,color)+"</g>";
  }).join("");
  return box(0,0,360,156,"#09121f","none",0)+stars(18)+
    path("M0 25Q167 30 360 26V33H0Z","none",0,"#0e1b29")+
    box(0,near+5,360,62,"#07111b","none",0)+
    many(29,i=>{const u=i*71%345,v=near+9+i*17%32;return line(u,v,u+3+i%13,v,"#122233",.8)})+
    surface+lights+lamps+tag(11,11,low?115:122,low?"Short final":"Dark water",gold);
}
function cloud(second){
  if(!second)return box(0,0,360,156,"#203347","none",0)+
    many(20,i=>group(dot(0,0,25+i%7*5,i%2?"#70869c0c":"#6c859b10"),(i*139)%375,(i*37)%98))+
    many(18,i=>halo(37+i*97%260,60+Math.sin(i*.45)*8,4+i%5,"#7b796d"))+
    instruments(true)+tag(103,17,154,"Horizon lost",ink);
  const hills=path("M0 52L42 21 71 34 92 14 140 80 162 156H0Z",edge,1,"#1a3348")+
    path("M0 78L42 21 36 53 75 41 92 14 84 48 112 67 130 102V156H0Z",steel,1,"#284155")+
    path("M0 132L31 83 56 91 85 62 123 81 162 156H0Z",steel,1,"#142537")+
    path("M26 119L31 83 43 99 85 62 78 92 112 122",edge,1);
  const layers=path("M-5 72Q19 42 72 58Q102 38 133 45Q141 28 166 39Q242 35 266 47Q284 37 304 45Q334 32 365 31V102Q310 124 276 112Q220 132 151 109Q96 122 75 92Q30 104 -5 98Z",edge,1,"#3c526ca6")+
    path("M-5 88Q29 56 54 74Q84 62 137 74Q166 88 179 84Q231 104 298 83Q332 88 365 68V109Q305 131 258 114Q198 143 141 104Q67 116 -5 103Z","#677f976e",.7,"#344764bf")+
    path("M19 55Q42 50 69 60 M114 76Q89 68 58 75 M271 114Q314 122 347 108 M321 41Q340 34 358 34",steel,.8);
  return hills+layers+aircraft(223,74,140)+tag(13,119,144,"High terrain",gold)+
    tag(159,8,187,"Cloud extent unknown",dim);
}
export function nightCase(id,second){
  if(id==="dark")return dark(second);
  if(id==="hole")return water(second);
  return cloud(second);
}
