// Direct-reading float compass, PHAK 8 (Fig 8-32). Seen from behind the
// card, numbers decrease toward the right. Render on a cylindrical scale.
import {path,line,dot,box,label,group,many,ink,dim,gold,rad,bg} from "./plot.js?v=c7741bf882";
import {edge,steel,metal,shadow} from "./drafting.js?v=c7741bf882";
export const wrap=n=>((n%360)+360)%360;
export const headingText=n=>String(wrap(Math.round(n))||360).padStart(3,"0")+"°";
export const dialX=(hdg,mark)=>94*Math.sin(rad(hdg-mark));
const stamp=h=>({0:"N",90:"E",180:"S",270:"W"})[wrap(h)]||wrap(h)/10;
function screw(x,y){
  return dot(x,y,5,bg,steel,1.25)+dot(x,y,3.4,edge)+line(x-2.4,y+1.6,x+2.4,y-1.6,metal,1.4);
}
// The markings move behind the fixed lubber line and curved glass.
export function compassScale(hdg){
  return many(19,i=>{
    const n=5*(i-9+Math.round(hdg/5)),a=hdg-n;
    const p=dialX(hdg,n),c=Math.cos(rad(a)),base=16-8*(1-c);
    const number=n%30===0&&Math.abs(a)<=38;
    return line(p,base,p,base-(n%10?6:12),n%10?dim:ink,n%10?1.15:1.7)+
      (number?`<g transform="translate(${p} ${base-20}) scale(${c} 1)">${label(0,0,stamp(n),ink,"middle",20)}</g>`:"");
  });
}
export function magneticCard(x,y,hdg,scale=1){
  return group(path("M-80 -48Q-79 -57 -67 -58H67Q79 -57 80 -48V48Q78 58 65 58H-65Q-80 58 -80 45Z",steel,1.35,"#172738")+
    box(-73,-38,146,75,shadow,edge,11)+box(-69,-34,138,66,"#101a21",steel,8)+
    path("M-68 14Q0 20 68 14V25Q68 31 60 31H-61Q-68 31 -68 24Z","#15212c",1,"#060d14")+
    '<g data-float-scale="">'+compassScale(hdg)+'</g>'+
    many(4,i=>box(-68+i*3.2,-30,3.4,59,"#071320"+["aa","86","63","33"][i],"none",1)+box(64.6-i*3.2,-30,3.4,59,"#071320"+["aa","86","63","33"][i],"none",1))+
    path("M-66 -28Q0 -34 66 -28",steel,1)+
    path("M-4 -36H4L0 -27ZM-4 33H4L0 24Z",gold,1,gold)+
    line(0,-28,0,26,"#16120caa",3)+line(0,-28,0,26,gold,1.45)+
    screw(-67,-48)+screw(67,-48)+screw(-67,48)+screw(67,48)+
    path("M-40 -49H40M-41 49H-30M30 49H41",edge,1)+
    screw(-17,48)+screw(17,48),x,y,0,scale);
}
