// Shared drawing vocabulary for ground school and the flight exhibits.
// The Skyhawk drawings share proportions and wheel locations with the checklists.
import { yokeMark } from "./yoke.js?v=026efb1c50";
import { dim,ink,blue,gold,bg,muted,line,path,dot,group,box,rad,label,many,poly } from "./plot.js?v=026efb1c50";
const profile = new URL("../../assets/skyhawk-profile.svg",import.meta.url).href;
const small = new URL("../../assets/skyhawk-small.webp",import.meta.url).href;
const plan = new URL("../../assets/skyhawk-overhead.webp",import.meta.url).href;
const side = new URL("../../assets/skyhawk-side.webp",import.meta.url).href;
export const metal="#bfd4eb", steel="#7797b7", edge="#405e7e", shadow="#09111d", ice="#d4eaff";
export const halo=(x,y,r,c=gold)=>dot(x,y,r,c+"0a")+dot(x,y,r*.64,c+"20")+dot(x,y,r*.31,c+"38")+dot(x,y,r*.15,c);
// Front elevation. Locate by the center of the base, with the signal
// window 83 drawing units above it before scaling.
export const controlTower=(x,y,z=1)=>group(
  path("M284 145L290 77H310L318 145Z",dim,1,"#162739")+
  path("M285 144L290 82H295L293 144Z",edge,.55,"#284261")+
  path("M288 108H313M286 135H315M293 143L296 81M305 81L309 143",edge,.8)+
  many(4,i=>box(299,91+i*12,4,7,shadow,steel,.6))+
  path("M274 72H326L311 83H289Z M273 48H327L323 53H277Z",dim,.9,"#33465e")+
  path("M276 54H324L319 71H281Z","#84add0",1,"#0c1a27")+
  path("M294 54H324L319 66Z","none",0,"#1f3a57")+
  path("M289 54L291 70 M301 54V70M313 54L311 70M271 72H329M298 48V27M307 48V39M292 33H305",dim,.9)+
  dot(298,27,1.3,"#728daa"),x-300*z,y-145*z,0,z);
export const flip = art=>`<g transform="scale(-1 1)">${art}</g>`;
// Keep the same tire contact points at every scale. At thumbnail size switch
// to a solid cabin and simplify the wireframe so the airplane stays legible.
export const aircraft=(x,y,w=72,pitch=0,right=true)=>group(
  `<image href="${w<=95?profile:w>240?side:small}"${w<=95?' style="filter:none"':""} x="${-w*.5}" y="${-w/6}" width="${w}" height="${w/3}" transform="scale(${right?-1:1} 1)"/>`,x,y,-pitch);
// Place by pavement height. In both side views the two contact points
// sit 0.15 widths below center, 0.139 and 0.32 widths toward the nose.
export function onRamp(x,ground,w,right=true,chocks=false){
  const base=group(
    '<ellipse cx="7" cy=".3" rx="43" ry="2.35" fill="#080f1b" opacity=".64"/>'+
    '<ellipse cx="13.9" cy="0" rx="7" ry="1.35" fill="#040911"/>'+
    '<ellipse cx="32" cy="0" rx="5.4" ry="1" fill="#040911"/>'+
    (chocks?path("M7.3 0h4l-2.4 -2.2ZM20.5 0h-4l2.4 -2.2Z",gold,.45,"#986738"):""),0,0,0,w/100);
  return group(right?base:flip(base),x,ground)+aircraft(x,ground-.15*w,w,0,right).repeat(2);
}
// Keep the same prop, wing and empennage stations as the checklist plan.
// At map scale a closed silhouette lets you follow the heading even over a
// course line. Leave out the ribs when they'd be closer than two pixels.
function smallPlan(tiny){
  const stroke=tiny?2.65:1.85;
  return path("M-6.5 -28H6.5",metal,stroke)+
    path("M0 -29Q3.8 -29 4 -23L4.7 -13V-5L1.4 20L12 21V26H1L0 29L-1 26H-12V21L-1.4 20L-4.7 -5V-13L-4 -23Q-3.8 -29 0 -29Z",ice,stroke,"#3b5977")+
    path("M-4 -19Q0 -22 4 -19L4 -12H-4Z",steel,1,shadow)+
    path("M-39 -14L-12 -16H12L39 -14V-8L22 -5H-22L-39 -8Z",ice,stroke,"#375774")+
    (tiny?"":path("M-33 -14V-7M-27 -15V-6M-21 -15V-5M-14 -16V-5M-5 -16V-5M5 -16V-5M14 -16V-5M21 -15V-5M27 -15V-6M33 -14V-7M-37 -10H37M0 16V28",metal,1))+
    path("M-4 -14H4V-6H-4Z",metal,1,"#7294b6")+
    path("M-3 -25H3L3.5 -21H-3.5Z",gold,1,gold);
}
const mapPlan=smallPlan(false),pinPlan=smallPlan(true);
export const overhead=(x,y,w=96,hdg=0)=>w<=92
  ?group(`<g class="map-plane">${w<=53?pinPlan:mapPlan}</g>`,x,y,hdg,w/100)
  :group(`<image href="${plan}" x="${-w*.5}" y="${-w*.35}" width="${w}" height="${w*.7}"/>`,x,y,hdg);
export const crosshair=(x,y,r=6,c=steel)=>line(x-r,y,x+r,y,c,1)+line(x,y-r,x,y+r,c,1);
export const bracket=(x,y,w,h,r,c=steel)=>path(`M${x+r} ${y}h-${r}v${r}M${x+w-r} ${y}h${r}v${r}M${x} ${y+h-r}v${r}h${r}M${x+w} ${y+h-r}v${r}h-${r}`,c,1.2);
export const badge=(x,y,t,c=gold,w=t.length*9+20)=>box(x-w/2,y-15,w,23,shadow,c+"80",5)+label(x,y+1,t,c,"middle",14);
export const bearing=(cx,cy,deg,r)=>[cx+r*Math.sin(rad(deg)),cy-r*Math.cos(rad(deg))];
export function compass(cx,cy,r,spacing=5,labels=false) {
  return dot(cx,cy,r,"#0a162477",edge,1)+dot(cx,cy,r*.96,"none","#28405b",.75)+
    many(360/spacing,i=>{
      const a=spacing*i, major=a%30===0;
      return line(...bearing(cx,cy,a,r-1),...bearing(cx,cy,a,r-(major?9:4)),major?dim:muted,major?1.6:.8);
    })+(labels?["N","E","S","W"].map((l,i)=>{const [x,y]=bearing(cx,cy,i*90,r-18);
      return label(x,y+5,l,i?dim:ink,"middle",14);}).join(""):"");
}
export function yoke(x,y,tilt=0,z=1,outline=metal,handle="#182c42") {
  const grip=path("M-6 -3L-29 -9 -34 -15 -32 -31Q-31 -36 -36 -37L-43 -38Q-47 -38 -47 -34L-50 -11Q-50 -5 -39 2L-13 10Z",outline,1.6,handle)+
    path("M-42 -35L-45 -13Q-46 -6 -37 -3L-12 4M-46 -10L-50 -10M-37 -3L-40 1M-42 -35L-33 -34",steel,1)+
    many(4,i=>line(-34,-27+i*3,-38,-28+i*3,edge,1.4))+
    path("M-33 -32L-29 -30 -30 -24 -33 -25Z",gold,1.2,"#805625");
  // On small cockpit diagrams trade the inner trim for more of the mark.
  const badge=z<.5
    ? path("M-19 -10H19L16 10 0 17 -16 10Z",outline,1.8,"#0a1727")+yokeMark(0,1.5,30)
    : path("M-15 -10L15 -10 13 11 0 17 -13 11Z",outline,1.5,"#0a1727")+
      path("M-12 -7H12M-10 10L0 14 10 10",steel,1)+yokeMark(0,1.5,22);
  return group(grip+flip(grip)+badge,x,y,tilt,z);
}
// Project the same main tire used in the drawing onto an exercise's
// ground line. Lift the target a few units to point at the tread instead.
const mainOffset=31, tireBase=37;
export function mainTireOffset(side,bank,z=1,lift=0){
  const a=rad(bank),dx=mainOffset*side,dy=tireBase-lift;
  return [z*(dx*Math.cos(a)-dy*Math.sin(a)),z*(dx*Math.sin(a)+dy*Math.cos(a))];
}

// Viewed from the tail. Separate aileron hinge, spar, strut, elevator and tire
// lines keep the movement visible without downloading a mesh or running WebGL.
export function tailView(x,y,bank=0,z=1,left=null,right=null,yaw=0) {
  // Rear projection. Contact locations at (±31, 37) are also used by
  // the upwind-wheel and flat-tire exercises. The forward wheel appears
  // a little higher and shifts sideways with the nose in a crab.
  const side=Math.sin(rad(yaw)),scale=Math.cos(rad(yaw));
  // Keep a crisp silhouette at thumbnail size, where a full spar or a
  // tire groove can be less than a quarter of a CSS pixel wide.
  const miniature=z<.49,fine=z>=.65,weight=n=>Math.max(n,1.02/z);
  const tire='<g class="rear-tire">'+path("M-3.45 30Q-3.5 27 0 27Q3.5 27 3.45 30L3.3 34.5Q3.15 37 1 37H-1Q-3.15 37 -3.3 34.5Z",dim,weight(1),shadow)+
    (fine?path("M-1.2 31L-1.05 35.8M1.2 31L1.05 35.8",muted,.65):"")+'</g>';
  const noseGear=group(path("M-1.4 7H1.4V26H-1.4Z",steel,weight(.82),"#405975")+
    (miniature?"":path("M-3 22H3M-2.3 24H2.3M2 25L3.6 27V31",metal,.95))+tire,52*side,3,0,.83);
  const half=(ail,nav)=>{
    const a=ail==null?0:ail, c=ail==null?metal:gold, lift=a*12;
    return path("M-10 -14L-79 -16 -149 -20Q-160 -20 -162 -17L-160 -10 -106 -6 -65 -5 -12 -5Z",metal,weight(1.15),"#1e344c")+
      (fine?path("M-13 -10L-68 -11 -160 -15 M-16 -13L-145 -18 -159 -17M-85 -16L-81 -6 M-147 -19L-147 -14",steel,.8)+
        many(13,i=>line(-26-i*10,-14.5-i*.36,-26-i*10,-6-i*.25,edge,.7)):"")+
      path(`M-71 -11L-156 -15 -155 ${-10-lift} -72 ${-6-lift}Z`,c,weight(1.35),ail==null?"#263e53":"#5b4825")+
      (miniature?"":many(6,i=>line(-80-i*13,-11.5-i*.6,-80-i*13,-6-lift-i*.6,c,.62))+
        path("M-70 -11L-26 -9 -24 -4 -67 -5Z",metal,.8,"#2b425a"))+
      path("M-67 -5L-16 16 -15 14 -63 -5Z",metal,weight(.94),"#334d69")+
      path("M-11 13L-30 29L-32 26L-14 10Z",metal,weight(1),"#283b51")+
      line(-15,13,-30,26,steel,.74)+group(tire,-mainOffset,0)+
      (miniature?"":path("M-36 30Q-36.2 23 -31 23Q-25.8 23 -26 30L-31 31Z",metal,.96,"#1c354e")+
        path("M-35 28Q-31 26 -27 28M-31 24V29",steel,.76))+
      halo(-160,-14,11,nav)+
      (a?path(`M-117 ${-13-lift}v${-a*12}m-4 ${a*4}l4 ${-a*4} 4 ${a*4}`,gold,1.9):"");
  };
  const cabin = path("M-15 -12Q0 -17 15 -12L18 2 14 13Q0 24 -14 13L-18 2Z",metal,weight(1.3),"#1a2c41")+
    path("M-12 -8Q0 -11 12 -8L14 1Q0 4 -14 1Z",steel,1,bg)+path("M0 -9V4M-15 5Q0 10 15 5M-15 11Q0 16 15 11",steel,.9);
  const tail=path("M-49 4L-6 3H6L49 4 48 8 3 10H-3L-48 8Z",metal,weight(1.2),"#1e324a")+
    path("M-48 6H48M-18 6V9M18 6V9M-34 6V8M34 6V8",steel,.8)+
    path("M-3 7L-2 -37Q0 -39 2 -37L3 7 0 11Z",metal,weight(1.2),"#14263a")+
    path("M0 -36V6M-2 -28H2 M-2 -9H2M-2 3H2",steel,.8)+halo(0,-38,10,"#ff8056");
  const wings=half(left,"#ff8a6c")+flip(half(right,"#83e6b3"));
  if(!yaw)return group(noseGear+wings+cabin+tail,x,y,bank,z);
  // Looking along the ground track, the tail moves opposite the nose.
  // Project the front and rear stations separately in this oblique view.
  const nose=side*71,fin=-side*124;
  const airframe=noseGear+path(`M-13 -10L${nose-10} -7h20L13 12H-13Z`,steel,1,"#263e55")+
    line(nose,-17,nose,20,steel,1.5)+
    path(`M-13 0L${nose-10} -2l4 11L-11 13Z`,steel,.86,"#28445a")+
    path(`M13 0L${nose+10} -2l-4 11L11 13Z`,steel,.86,"#28445a")+
    `<g transform="scale(${scale} 1)">${wings}</g>`+cabin+
    path(`M-15 6L${fin-4} 1h8L15 6 12 15 ${fin+3} 10h-6L-11 15Z`,metal,1.1,"#223a54")+
    line(0,11,fin,6,steel,1)+
    `<g transform="translate(${fin} 0) scale(${scale} 1)">${tail}</g>`;
  return group(airframe,x,y,bank,z);
}

// Original skyline layers in the same blue-gray ink. Stable geometry as the
// controls move. The foreground profile is drawn separately when it is data.
export function ridges(base=145,height=40) {
  return [0,1,2].map(i=>{
    const contour=Array.from({length:61},(_,k)=>{
      const amp=(.65+.23*Math.cos(.23*k+i*3)+.09*Math.sin(.42*k-i)+.045*Math.sin(2.7*k+1)+.038*Math.cos(5*k));
      return [6*k,+(base-height*(1-i*.31)*amp).toFixed(1)];
    });
    const tint=["#233952","#20354c","#182b40"][i];
    return path(poly(contour)+`L360 ${base}H0Z`,"none",0,tint)+
      path(poly(contour),["#3b546f","#395573","#36516e"][i],.8)+
      many(7,j=>{
        const k=3+8*j, [x,y]=contour[k];
        return path(`M${x} ${y}l${(i+j)%2?12:-16} ${(base-y)*.6}L${x-1} ${base}`,edge,.45);
      });
  }).join("");
}
export const pine=(x,y,z=1,c=edge,f="#112236")=>group(
  path("M0 -19L-4 -10 -2 -10 -6 -3 -1 -4 -1 0H1V-4L6 -3 2 -10 4 -10Z",c,1,f)+line(0,-14,0,-2,c,.7),x,y,0,z);
export const hangar=(x,y,z=1)=>group(path("M0 0V-10L9 -16 21 -16 30 -10V0Z",steel,1,"#16283c")+
  path("M9 -16L18 -10V0M18 -10H30M2 0V-9H16V0M2 -6H16M2 -3H16",steel,.9)+line(-2,0,33,0,dim),x,y,0,z);
export const mast=(x,y,z=1)=>group(path("M-5 0L0 -30 5 0M-4 -5L3 -11 -2 -17 1 -23 M-3 -12H3M-2 -18H2",metal,1)+halo(0,-30,9,"#ff9576"),x,y,0,z);
