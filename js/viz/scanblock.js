// A slice of a daylight scan. The distant airplanes never move with the
// highlight. Moving the eye left moves the nearby right post to the right
// against the distant landscape. The angle scale is cylindrical.
import {chips} from "./base.js?v=9607af86fd";
import {weatherWindow} from "./weather-window.js?v=9607af86fd";
import {box,group,path,dot,line,many,gold,ink,dim} from "./plot.js?v=9607af86fd";
import {ridges,edge,steel,metal,shadow,bracket} from "./drafting.js?v=9607af86fd";

const step=360/7,center=n=>(n-.5)*step;
const holes=many(8,i=>line(i*step,7,i*step,157,"#b7d6f84d",.8,"3 5"));
const valley=box(0,0,360,118,"#182c44","none",0)+
  many(10,i=>box(0,19+i*9,360,100-i*9,"#698dbd0b","none",0))+
  path("M-5 49Q1 39 14 41Q16 25 37 38Q45 36 50 43Q63 39 66 49Z M160 34Q172 27 185 29Q201 13 218 32Q241 23 249 34Z",edge,1,"#314b66")+
  path("M3 52H24M30 46H76M151 37H196M211 37H227M312 52H350",steel,.8)+
  ridges(117,35)+box(0,117,360,61,"#152f38","none",0)+
  many(11,i=>line(78,117,140*(i-4),200,"#31525b",.8))+
  many(6,i=>line(0,118+i*i*2,360,118+i*i*2,"#31515a",.8))+
  path("M189 117C72 123 239 135 161 141S66 162 76 174L97 173C55 157 146 153 171 144C236 134 92 124 189 117Z","#4f7893",1,"#28516f")+
  path("M224 117L209 165M231 117L257 165M231 117L244 166M0 160L142 134L357 133",steel,1)+
  many(18,i=>box(192+i*6%77,119+5*i%11,2+i%4,2+i%2,"#4c6676",edge,.4));
const cross=group(
  path("M-11 0L-12 -4H-10L-7 -1L-1 -2L1 -4H5L7 -2L11 -1L12 1H-9Z M-4 -4H7L1 -3Z",ink,.9,metal)+
  line(-1,3,2,0,dim,.9)+line(8,1,8,3,dim,.9),center(2),65);
const approaching=group(
  path("M-11 -1L-3 -1L0 -2L3 -1L11 -1M0 -4V2M-3 3L0 0L3 3",ink,1.35)+
  dot(0,0,1.9,metal)+dot(0,0,1,gold),center(6),75);
function cabin(offset){
  const post=path("M-31 -4L27 163H54L-4 -4Z",steel,1.5,"#0a1726")+
    path("M-26 -4L32 163M-13 -4L45 163",edge,1)+
    many(3,i=>group(dot(0,0,3,shadow,steel)+line(-1,-.5,1,.5,steel,.9),-12+i*19,11+55*i));
  return `<g class="right-post" transform="translate(${center(6)-9+offset} 0)">${post}</g>`+
    group('<g transform="scale(-1 1)">'+post+"</g>",10+offset,0)+
    path("M0 16Q108 -7 360 17V0H0Z",steel,1.1,"#0a1522")+
    path(`M0 177V157Q${135+offset} 139 360 155V177Z`,metal,1.15,"#0d1929")+
    path("M0 163Q148 143 360 162",edge,1.2)+
    many(13,i=>dot(i*30,165+Math.pow(i-6,2)*.23,1.2,steel))+
    group(path("M-27 169V147Q-27 139 -20 139H20Q27 139 27 147V169Z",metal,1.3,shadow)+
      box(-21,145,42,17,"#1f3146",edge,2)+
      many(9,i=>line(-17+4.25*i,146,-17+4.25*i,149+i%2*2,metal,1))+
      path("M-2 162L0 157L2 162Z",gold,1,gold),180+offset*.6,0);
}
export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"scanb","Daylight scan",177,"AIM 8-1-6");
  const scan=chips(F.ctrl,Array.from({length:7},(_,i)=>String(i+1)),String(initial?.block??1),render,{label:"Scan sector"});
  const head=chips(F.ctrl,[["left","Lean left"],["center","Centered"],["right","Lean right"]],"center",render,{label:"Head position"});
  function render(){
    const n=+scan.value,x=center(n);
    const offset={left:44,center:0,right:-44}[head.value];
    const first=n===2, hidden=n===6&&!offset, found=n===6&&!hidden;
    const mark=first||found?bracket(x-18,first?52:62,36,25,5,gold):"";
    const focus=box(x-step/2,9,step,146,"#ffbc5022",gold,1);
    const title=first?"Traffic crossing to the right":hidden?"What’s behind the post?":found?"Traffic ahead and to the right":"Pause to let your eyes focus";
    const why=first?"The side profile makes this airplane easier to recognize. Keep looking for other traffic, including around the window post.":
      hidden?"The post hides part of this sector. Keep block 6 selected and shift your head. Notice what stays fixed against the background.":
      found?"The distant airplane stayed in the same spot. Moving your head shifted the nearby post far enough to uncover it. Switch back to Centered to see why.":
      "Scan adjacent areas above and below the horizon. A steady sweep can slide right past a target. Check around the posts, too.";
    draw(valley+cross+`<g class="right-traffic">${approaching}</g>`+holes+focus+cabin(offset)+mark,
      "Block "+n+" of seven. "+title+(hidden?" ":". ")+why,title,why,
      "These seven blocks cover only part of the sky. Use steps no larger than 10° and pause for at least one second in each. Traffic is enlarged.");
  }
  render();
  return F;
}
