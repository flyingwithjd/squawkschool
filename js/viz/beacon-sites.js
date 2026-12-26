// Keep the lens against clear sky. The silhouettes below it give students
// a second way to distinguish land, water, military and heliport sites.
import {box,dot,group,line,many,path,dim,gold,poly} from "./plot.js?v=9607af86fd";
import {aircraft,edge,halo,hangar,metal,pine,ridges,shadow,steel} from "./drafting.js?v=9607af86fd";

function lattice() {
  // Three visible faces, a ladder, service deck, safety railing and lantern.
  const leg=y=>9+y*.157;
  return many(4,i=>{
    const y=20+26*i,h=y+26,a=leg(y),b=leg(h);
    return path(`M${-a} ${y}L${b} ${h}H${-b}L${a} ${y}M${a} ${y}L0 ${h} ${-a} ${y}`,edge,1.1)+
      path(`M${-a} ${y}H${a}M${-b} ${h}L${a} ${y}M${-a} ${y}L${b} ${h}`,steel,1);
  })+line(0,20,0,124,edge,2)+
    many(2,i=>{
      const sign=i*2-1;
      return box(sign*29-6,121,12,4,"#314960",steel,1)+
        line(sign*12,18,sign*28.5,121,metal,2.2)+line(sign*11,18,sign*27.5,121,shadow,.6);
    })+path("M-4 20V124M3 20V124",metal,1)+many(20,i=>line(-4,23+5*i,3,23+5*i,steel,1))+
    path("M-26 14L-18 10H18L26 14Z",steel,1,shadow)+
    path("M-24 18L-14 29M24 18L14 29",metal,1.5)+
    box(-27,14,54,4,"#2a4058",metal,1)+line(-26,8,26,8,steel,.9)+
    many(5,i=>line(-26+13*i,14,-26+13*i,7,steel,1))+
    box(-7,8,14,6,"#182539",metal,1)+
    path("M-16 9V-10L-9 -14H9L16 -10V9Z",metal,1.2,"#20334a")+
    path("M-16 -10H16M-15 7H15M-12 -10V7M12 -10V7M0 -14V-17",steel,1)+
    dot(0,0,10,shadow,metal,1.2)+dot(0,0,7,"#182940",edge)+dot(-2,-2,3,"#354b65");
}

function wharf() {
  const plane=path("M-48 -23L-34 -22 -21 -30H-4L1 -24 32 -21 40 -34 44 -34 42 -19 48 -18 44 -16 19 -16 -3 -12 -40 -12 -48 -16Z",metal,1.2,"#142437")+
    path("M-29 -22L-20 -28H-6L-2 -22ZM-16 -28V-22M-22 -12L-4 -30M-49 -20H-53M-53 -30V-10",metal,1)+
    path("M-23 -32H6L10 -30H-23Z",dim,1,steel)+line(-42,-18,39,-18,gold,1)+
    path("M-31 -12L-22 0 -8 -13 3 0 12 -12M-41 -21L-38 -11M27 -19H49",steel,1.5)+
    path("M-49 -3Q-45 3 -32 3H-19L-18 1H26L31 -3Z",metal,1,"#253952");
  return line(-70,0,85,0,"#2d4c68",.8)+group(plane,25,-2)+
    path("M-85 -6H-27V-2H-85M-80 -2V8M-37 -2V8",steel,2,"#0e1a2a")+
    line(-35,-13,-35,6,dim,2)+line(-35,-12,-22,-20,dim,.9)+halo(-35,-14,7,gold)+
    many(17,i=>line(-16+Math.sin(i*17)*12,4+i*.85,27+Math.sin(i*19)*18,4+i*.85,i%5?"#6b99be55":"#ffca713a",1.4));
}
function pad() {
  const roof=path("M-61 35V10L-71 4V0H69V4L59 10V35",edge,1.2,"#101e30")+
    path("M-69 0L-46 -12H47L69 0ZM-70 4H68M-59 11H59",steel,1.25,"#1c3249")+
    path("M-48 -1L-37 -10H37L48 -1ZM-13 -3L-10 -8M13 -3L10 -8M-11 -5H11",metal,1.7)+
    many(7,i=>box(-53+i*16,17,9,5,i%3===1?gold+"80":edge,edge,0))+
    [-64,-42,42,64].map(x=>halo(x,Math.abs(x)>50?-2:-12,8,"#72edae")).join("");
  const ship=path("M-43 -32Q-42 -39 -31 -42L-24 -50H-2L7 -41 37 -39 45 -49H49L45 -34 11 -34 -3 -27H-32Q-43 -27 -43 -32Z",metal,1.3,"#142638")+
    path("M-40 -34L-31 -41H-24V-34ZM-20 -34V-41H-11V-34ZM-15 -50V-56M-60 -56H31M-27 -26L-31 -20M-10 -27L-6 -20M-40 -22L-34 -20H4",metal,1.4)+
    line(-31,-30,9,-37,gold,1.25)+dot(43,-38,9,"#7d9ab011",steel)+path("M38 -43L48 -33M38 -33L48 -43",dim,1.2);
  return roof+group(ship,3,-9);
}
function apron(military){
  const fighter=path("M-49 -8L-37 -13 -9 -15 -3 -19Q4 -24 12 -16L29 -15 37 -29H42V-11L49 -9H36L22 -6H-17Z",metal,1,"#1b3048")+
    path("M-21 -9L7 -13 24 -11M-4 -17L11 -16M-24 -8V-2M13 -8V-2",dim,1)+
    dot(-24,-2,2,shadow,dim)+dot(13,-2,2,shadow,dim)+line(32,-16,42,-16,gold,2);
  const shelter=path("M-86 -1V-21Q-50 -64 -15 -21V-1Z",steel,1.6,"#152538")+
    path("M-81 -1V-20Q-50 -55 -20 -20V-1ZM-73 -1V-21H-28V-1",edge,1.4,shadow)+halo(-50,-27,7,gold);
  const cab=path("M-8 0L-6 -39 -14 -43 -17 -54 -7 -60H7L17 -54 14 -43 6 -39 8 0Z",steel,1.4,"#15273c")+
    path("M-17 -54H17L14 -44H-14ZM-18 -42H18M-7 -54L-6 -44M7 -54L6 -44M3 -60V-72M-3 -37V-1",metal,1,"#365675")+
    halo(3,-72,7,"#fc826b")+halo(-10,-48,6,gold);
  return (military?shelter+group(fighter,32,3):
    group(cab,58,-3)+hangar(-83,-2,1.37)+`<g style="filter:brightness(1.8)">${aircraft(3,-9,68,0,false)}</g>`)+
    line(-90,4,85,4,edge,1)+path("M89 20H-91M60 5L51 19M-44 5L-64 19",edge,1)+
    many(6,i=>halo(-81+31*i,13,6,"#80b9ff"));
}

export function beaconSite(W,H,type) {
  const city=type==="heli",water=type==="water";
  const floor=H*.755,x=W*.24,y=H*.302;
  const k=Math.min(H/258,W/316),scale=(H*.89-y)/125;
  const distant=`<g transform="translate(0 ${floor}) scale(${W/360} ${k})">${ridges(0,55)}${many(32,i=>{
    const tall=12+Math.abs(Math.sin(i*7.565+.5))*26;
    return city?box(i*12,-tall,11,tall,"#142337",edge,0)+many(Math.floor(tall/6),j=>
      line(i*12+3,-5-6*j,i*12+8,-5-6*j,(i+j)%3?edge:gold+"50",1.55)):
      pine(i*12,2,.4+.42*Math.cos(i*3)**2,edge);
  })}</g>`;
  const terrain=water?box(0,floor,W,H-floor,"#10263b","none",0)+
    many(73,i=>{
      const l=(i*101.07)%W,t=floor+3+(i*17.7)%(H-floor);
      return line(l,t,l+4+(t-floor)*.26,t,["#55799972","#284863","#90bbdb44"][i%3],1);
    }):line(0,floor,W,floor,edge);
  const scene=water?wharf():city?pad():apron(type==="mil");
  const structure=city?box(x-45*scale,y+122*scale,90*scale,H,shadow,edge,0):
    path(poly([[0,H*.823],[x*.42,H*.86],[x*1.45,H*.85],[x*1.9,H*.915],[W*.62,H],[0,H]])+"Z",edge,1,"#101e2f")+
    many(6,i=>pine(x*.32-i*12,H*.88+9*Math.sin(i*6),.88+i*.11));
  return {x,y,art:distant+terrain+group(scene,W*.7,city?H*.86:H*.82,0,Math.min(W*.00318,k*1.12))+
    structure+group(lattice(),x,y,0,scale)};
}
