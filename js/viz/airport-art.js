import { mapBackground,runwayIcon } from "./map-ink.js?v=c7741bf882";
// Training airport plan and night sight picture. Orientation, signs and
// holding side matter here. Geometry is for recognition only.
import { ink, dim, blue, red, gold, line, path, dot, group, box, label, many, num } from "./plot.js?v=c7741bf882";
import { metal, steel, edge, shadow, halo, overhead, hangar, bracket, badge } from "./drafting.js?v=c7741bf882";

function crossing(x,y,size=1) {
  return group(box(-15,-9,30,18,"#101b27",edge,0)+
    many(4,i=>line(-14,i*4-6,14,i*4-6,gold,1.6,i<2?"4 2":"")),x,y,0,size);
}
function structures(x,y) {
  return group(box(0,0,78,30,"#1d3043",edge,2)+box(0,-2,60,15,"#111b29",steel,0)+
    line(1,5,60,5,steel,.7)+many(5,i=>line(i*12,-2,i*12,13,steel,.9))+
    many(5,i=>path(`M${i*12+4} 19v5m-3 -3h6`,steel,.8))+dot(69,7,6,shadow,steel)+dot(69,7,3,blue,shadow),x,y);
}
export function cutback(full,offset,closed,reveal=true) {
  const x=n=>16+n/full*328, end=x(full-closed), start=x(offset);
  const link=(px,i)=>{
    const taxiway=`M${px} 95V130q0 11 11 11`;
    return path(taxiway,"#21354a",13)+path(taxiway,"#e9b34c",.85)+crossing(px,118,.53)+
      box(px-10,146,20,22,shadow,gold,3)+label(px,162,["A","B","C"][i],gold);
  };
  return label(12,16,"RWY 9",dim,"start")+label(348,16,`${num(full)} ft published`,ink,"end")+
    path("M28 141H320","#203348",14)+line(27,141,320,141,gold,.85)+structures(224,118)+
    [x(120),x(900),x(1500)].map(link).join("")+
    box(16,73,328,32,"#1b2635",edge,0)+line(17,75,343,75,metal,.9)+line(17,103,343,103,metal,.9)+
    many(16,i=>line(48+17*i,89,58+17*i,89,ink,1.5))+
    many(6,i=>line(18,78+i*4.4,25,78+i*4.4,ink,2.3))+
    group(label(0,5,"9",ink),35,89,90)+
    (closed?box(end,72,344-end,34,"#381f22",red,0)+
      many(2,i=>path(`M${end+4+i*16} 78l12 20m0 -20l-12 20`,red,2))+
      label(346,61,"−"+num(closed),red,"end"):group(label(0,5,"27",ink),327,89,-90))+
    line(start,35,start,110,gold,1.1,"3 3")+line(end,35,end,110,gold,1.1,"3 3")+
    path(`M${start+6} 38l-6 4 6 4m-6 -4H${end}l-6 -4m6 4l-6 4`,gold,1.5)+
    (reveal?label((start+end)/2,37,num(full-offset-closed)+" ft",gold):label((start+end)/2,37,"?",gold))+
    overhead(start+48,89,48,90)+label(13,190,offset?"Start  +"+num(offset)+" ft":"Start at threshold",ink,"start")+
    (closed?label(347,190,"Closed end",red,"end"):"");
}

export function fieldSkyline(){
  return path("M8 63L111 56 143 60 183 61 254 56 271 60 327 54 354 57V98H8Z","#263d55",1,"#111e31")+
    many(13,i=>dot(15+i*27,55+(i*17)%6,.9,i%2?steel:dim))+
    hangar(40,59,.72)+hangar(63,59,.84)+hangar(278,58,.68)+
    path("M242 57V38L238 32H257L253 38V57ZM239 31H256M244 27H252",steel,.9,"#15273a")+halo(248,25,8,"#ff6f52");
}

export function nightTaxi(number=9,legend=true) {
  const near=String(number),far=String(number+18), c="#f1c154";
  const sign=group(
    box(-61,-16,122,32,"#220c12","#e5624b",3)+box(-59,-14,118,27,"#992923","none",1)+
    box(-61,-16,30,32,shadow,c,2)+label(-46,6,"B",gold,"middle",18)+
    label(14,6,near+"–"+far,"#fffbef","middle",19)+
    line(-50,16,-50,21,steel,2)+line(43,16,43,21,steel,2),57,97,0,.83);
  return fieldSkyline()+
    box(4,62,352,14,"#212d40",edge,0)+line(4,65,356,65,steel,.9)+line(4,74,356,74,steel,.85)+
    line(4,69,356,69,ink,1.1,"14 10")+
    path("M12 200L134 86Q140 77 116 75H244Q220 77 226 86L348 200Z",steel,1,"#192941")+
    path("M36 200L144 84M324 200L216 84",c,.9)+line(180,70,180,200,c,2.2)+
    many(15,i=>halo(7+i*24.7,63,5,metal))+
    many(2,k=>many(7,i=>{
      const d=[17,39,52,71,98,133,174][i];
      return halo(180+(k?1:-1)*d,i===0?74:67+d*.715,5+d*.037,"#439cff");
    }))+
    path("M105 111H255L288 143H72Z","#050e1a",.5,"#080e16")+
    many(4,i=>line(108-i*7.7,115+i*7.5,252+i*7.7,115+i*7.5,c,3.15+i*.13,i<2?"13 8":""))+
    sign+
    line(306,107,306,132,steel,2)+box(292,89,28,19,"#111b25",edge,3)+halo(300,99,9,gold)+dot(312,99,3,"#796232")+
    path("M0 199L16 190 65 180 141 171H221L295 181 343 190 360 199Z",edge,1.2,shadow)+
    path("M70 183Q178 166 290 183M112 175Q178 166 247 175",steel,.7)+
    (legend?label(11,21,"TAXIWAY B",dim,"start")+label(349,21,"TOWER OPEN",ink,"end"):"");
}

export function routeFork(k,scene=0) {
  const direct="M31 137Q92 141 131 112L286 52", alt="M31 137Q92 141 131 112L206 148";
  const plan = k===2 ? bracket(10,116,42,42,9,gold) :
    `<path d="${k===0?direct:alt}" fill="none" stroke="${gold}" stroke-width="2.6" stroke-dasharray="7 3"/>`;
  return mapBackground()+
    (scene===0?dot(286,52,41,"#ff9d8324",red,1.25):
      scene===1?path("M218 0H360V200H318Z","#55627c",1,"#04091ecc"):dot(31,137,25,"#ff9d8324",red,1.25))+
    path(k===0?alt:direct,steel,1)+plan+
    [[31,137],[206,148],[286,52]].map(([x,y],i)=>runwayIcon(x,y,i===1?122:61,metal,12)).join("")+
    badge(40,178,"Start",ink,65)+badge(206,183,"Backup",ink,78)+badge(296,89,"Goal",ink,64);
}
