import {profile} from "./pilot-profile.js?v=9342e66129";
import {cumulus} from "./weather-art.js?v=9342e66129";
import { mapBackground,runwayIcon } from "./map-ink.js?v=9342e66129";
// Training airport plan and night sight picture. Orientation, signs and
// holding side matter here. Geometry is for recognition only.
import { ink, dim, blue, red, gold, line, path, dot, group, box, label, many, num } from "./plot.js?v=9342e66129";
import { metal, steel, edge, shadow, halo, overhead, hangar, bracket, badge } from "./drafting.js?v=9342e66129";

function crossing(x,y,size=1) {
  return group(box(-15,-9,30,18,"#101b27",edge,0)+
    many(4,i=>line(-14,i*4-6,14,i*4-6,gold,1.6,i<2?"4 2":"")),x,y,0,size);
}
function structures(x,y) {
  return group(box(0,0,78,30,"#1d3043",edge,2)+box(0,-2,60,15,"#111b29",steel,0)+
    line(1,5,60,5,steel,.7)+many(5,i=>line(i*12,-2,i*12,13,steel,.9))+
    many(5,i=>path(`M${i*12+4} 19v5m-3 -3h6`,steel,.8))+dot(69,7,6,shadow,steel)+dot(69,7,3,blue,shadow),x,y);
}
export function cutback(full,offset,closed,reveal=true,minimum=0) {
  const x=n=>16+n/full*328, end=x(full-closed), start=x(offset);
  // Measure both spans from the selected intersection. The second
  // dimension may run into the closure if the usable length falls short.
  const goal=x(offset+minimum), mid=(start+goal)/2;
  const compare=reveal&&minimum>0;
  const link=(px,i)=>{
    const taxiway=`M${px} 95V130q0 11 11 11`, active=px===start;
    return path(taxiway,"#21354a",13)+path(taxiway,"#e9b34c",.85)+crossing(px,118,.53)+
      box(px-10,146,20,22,shadow,gold,3)+label(px,162,["A","B","C"][i],gold)+
      (active?line(px-9,172,px+9,172,gold,2.8):"");
  };
  return label(12,16,"RWY 9",dim,"start")+label(348,16,`${num(full)} ft published`,ink,"end")+
    path("M28 141H320","#203348",14)+line(27,141,320,141,gold,.85)+structures(224,118)+
    [x(120),x(900),x(1500)].map(link).join("")+
    box(16,73,328,32,"#1b2635",edge,0)+line(17,75,343,75,metal,.9)+line(17,103,343,103,metal,.9)+
    many(16,i=>line(48+17*i,89,58+17*i,89,ink,1.5))+
    many(6,i=>line(18,78+i*4.4,25,78+i*4.4,ink,2.3))+
    (offset?group(label(0,5,"9",ink),35,89,90):"")+
    (closed?box(end,72,344-end,34,"#381f22",red,0)+
      many(2,i=>path(`M${end+4+i*16} 78l12 20m0 -20l-12 20`,red,2))+
      (compare?"":label(346,61,"−"+num(closed),red,"end")):group(label(0,5,"27",ink),327,89,-90))+
    line(start,35,start,110,gold,1.1,"3 3")+line(end,35,end,110,gold,1.1,"3 3")+
    path(`M${start+6} 38l-6 4 6 4m-6 -4H${end}l-6 -4m6 4l-6 4`,gold,1.5)+
    label((start+end)/2,37,reveal?num(full-offset-closed)+" ft"+(compare?" left":""):"?",gold)+
    (compare?line(start,66,goal,66,blue,1.8)+line(start,61,start,71,blue,2)+
      line(goal,57,goal,73,blue,2.2)+box(mid-71,46,142,18,shadow,"none",3)+
      label(mid,60,num(minimum)+" ft needed",blue):"")+
    // Center on the intersection. For a full-length start, put the tail
    // just inside the threshold so the symbol stays on the pavement.
    overhead(offset?start:start+14,89,42,90)+label(13,190,offset?"Start  +"+num(offset)+" ft":"Start at threshold",ink,"start")+
    (closed?label(347,190,compare?num(closed)+" ft closed":"Closed end",red,"end"):"");
}

export function fieldSkyline(towerX=248){
  return path("M8 63L111 56 143 60 183 61 254 56 271 60 327 54 354 57V98H8Z","#263d55",1,"#111e31")+
    many(13,i=>dot(15+i*27,55+(i*17)%6,.9,i%2?steel:dim))+
    hangar(40,59,.72)+hangar(63,59,.84)+hangar(278,58,.68)+
    group(path("M-6 57V38L-10 32H9L5 38V57Z",steel,.9,"#15273a")+
      path("M-9 33H8L5 37H-5Z",edge,.6,"#326181")+
      path("M-10 31H9M-9 38H8M-6 29H5M-3 32V37M2 32V37M0 28V25",steel,.83)+
      path("M-5 39V56H-1V39Z","none",0,"#1e3551")+halo(0,25,8,"#ff6f52"),towerX,0);
}

export function nightTaxi(number=9,legend=true) {
  const c="#f1c154";
  // The far taxiway matters. A crossing goes all the way through and
  // the whole airplane has to clear the marking on the far side.
  const sign=group(
    box(-62,-16,124,32,"#220c12","#e5624b",3)+box(-60,-14,119,28,"#992923","none",1)+
    box(-62,-16,30,32,shadow,c,2)+label(-47,6,"B",gold,"middle",18)+
    label(14,6,number+"–"+(number+18),"#fffbef","middle",19)+
    line(-50,16,-50,26,steel,2)+line(43,16,43,26,steel,2),55,95,0,.8);
  const guard=x=>group(line(0,7,0,23,steel,2)+box(-14,-10,28,19,"#111b25",edge,3)+
    many(2,i=>`<g class="lt-guard${i?" lt-alt":""}">${halo(i?6:-6,0,12,gold)}${dot(i?6:-6,0,3.2,gold)}</g>`),x,124);
  const traffic=path("M171 52H189L204 62H156Z",edge,.8,"#24374d")+line(180,52,180,62,c,.88)+
    many(2,i=>line(168-i*1.9,54+i,192+i*1.9,54+i,c,.6))+
    many(2,i=>line(165-i*1.9,57+i,195+i*1.9,57+i,c,.65,"3 2"));
  const edgeLights=sign=>many(7,i=>{
    const dy=28/(1-i*.132),y=52+dy;
    const left=180+sign*(dy*1.155+6);
    const r=.27+.013*dy;
    return line(left,y,left,y-4*r,steel,r)+halo(left,y-4*r,10*r,"#439cff");
  });
  const center=(y,w)=>path(`M${180-w/2} ${y}L${180+w/2} ${y}L${180+w} 200H${180-w}Z`,"none",0,c);
  const enhanced=many(2,s=>[147,159,175].map((y,i)=>{
    const d=(y-48)*(s?-1:1)*.069;
    return line(180+d,y,180+d*1.08,y+7+i*2,c,1.65+i*.2);
  }).join(""));
  return box(0,0,360,200,"#0c1827","none",0)+
    many(32,i=>dot(6+(i*61%348),28+i*19%23,.45+i%3*.17,steel))+
    fieldSkyline()+traffic+
    box(0,62,360,14,"#212d40",edge,0)+
    line(0,65,155,65,steel,.9)+line(205,65,360,65,steel,.9)+
    line(0,74,114,74,steel,.9)+line(246,74,360,74,steel,.9)+
    line(4,69,356,69,ink,1.1,"14 10")+
    path("M12 200L145 87Q151 78 114 75H246Q209 78 215 87L348 200Z",steel,1,"#192941")+
    many(9,i=>{
      const y=54+15/(1-i*.112);
      return y>76?line(180-(y-56)*1.12,y,180+(y-56)*1.12,y,"#32455e",.76):"";
    })+
    many(2,j=>path(`M${27+4*j} 200L${146+j} 88Q150 81 133 78M${333-4*j} 200L${214-j} 88Q210 81 227 78`,c,.88))+
    center(126,2.8)+line(180,76,180,123,c,1.55)+enhanced+
    many(15,i=>halo(7+i*24.7,63,5,metal))+edgeLights(-1)+edgeLights(1)+
    path("M113 111H247L283 143H77Z","#050e1a",.5,"#080e16")+
    many(4,i=>{
      const y=[115,121,128.75,137.5][i],dx=(y-52)*1.101;
      return line(180-dx,y,180+dx,y,c,dx*.044,i<2?dx*.185+" "+dx*.125:"");
    })+
    sign+guard(47)+guard(313)+
    path("M0 199L16 190 65 180 141 171H221L295 181 343 190 360 199Z",edge,1.2,shadow)+
    path("M70 183Q178 166 290 183M112 175Q178 166 247 175",steel,.7)+
    (legend?label(11,21,"TAXIWAY B",dim,"start")+label(349,21,"TOWER OPEN",ink,"end"):"");
}

// Same start and speed on both legs. Route lengths scale with the
// 55 and 20 minute estimates. Neither line represents a clearance.
function concern(scene,k){
  let art;
  if(!scene){
    art=path("M11 64L29 53L37 55L56 38L74 57V64Z",steel,1,"#182b3f")+
      cumulus(42,36,.62)+line(14,39,49,39,steel)+line(20,43,37,43,steel)+
      label(85,30,"Ceiling falling",red,"start")+
      label(85,52,["Recheck in 1 h","Try nearer field","Stay here"][k]||"Near arrival",ink,"start");
  }else if(scene===1){
    const wait=k===0;
    art=(wait?path("M13 43H69M35 41H53",red,.9):halo(43,39,26,gold)+dot(43,39,10,gold))+
      path("M11 54L28 40L41 49L60 44L74 50V64H11Z",steel,1,"#192d41")+
      path("M11 57L26 51L49 56L63 52L74 58V64H11Z",edge,1,"#102030")+
      path("M12 31H30M51 29H71",dim)+
      label(85,30,"Daylight limit",gold,"start")+
      label(85,52,wait?"20 min past":k===2?"Trip deferred":"40 min left",wait?red:ink,"start");
  }else{
    art=profile(37,39,.37,{headset:true,tied:true})+
      label(85,30,"Too tired",red,"start")+
      label(85,52,["Wait on ramp","Shorter flight","Rest first"][k]||"Before flight",ink,"start");
  }
  return box(6,5,228,66,shadow,edge,8)+art;
}
export function routeFork(k,scene=0) {
  const starting=k===2||k===0;
  const route=(x,y,selected)=>line(36,132,x,y,shadow,4)+line(36,132,x,y,selected?gold:steel,selected?2.4:1.3,"6 4");
  const weather=path("M247 12Q273 -7 316 5T359 59L354 105Q319 93 303 107T255 86Q274 70 257 55T247 12Z",
    "#d99583",1,"#b37a713b")+many(6,i=>line(258+i*14,30,268+i*14,46,"#ebab9b66",1.2));
  const time=scene===1;
  return mapBackground()+(scene===0?weather:"")+
    route(305,52,false)+route(136,153,k===1)+
    (starting?bracket(15,111,42,42,8,gold):"")+
    runwayIcon(36,132,61,starting?gold:metal,12)+runwayIcon(136,153,122,k===1?gold:metal,12)+
    runwayIcon(305,52,61,metal,12)+concern(scene,k)+
    badge(42,176,k===0?"Wait":k===2?"Stop":"Start",starting?gold:ink,66)+
    badge(time?161:136,188,time?"Backup · 20 min":"Backup",k===1?gold:ink,time?152:80)+
    badge(time?282:305,time?98:90,time?"Goal · 55 min":"Goal",ink,time?137:64);
}
