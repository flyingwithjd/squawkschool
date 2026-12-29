// A pilot's-eye study plate is a schematic, with the runway oriented for
// legibility. Geographic bearing is only used on charts with a north arrow.
// All symbols share a 540 x 360 canvas. Angles are degrees clockwise from up.
import {esc} from "../../js/core/util.js?v=81b973d36b";
export const gold="#ffc165",blue="#8adcff",warn="#ffa38a",paper="#f4f5ee",quiet="#a5bdd2",mint="#8de1c1";
export const draw=(d,stroke,width=2,dash="",more="")=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+(dash?'stroke-dasharray="'+dash+'" ':"")+more+'/>';
export const fill=(d,tone,more="")=>'<path d="'+d+'" fill="'+tone+'" '+more+'/>';
export const ring=(x,y,r,color,width=2,shade="none",dash="")=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+shade+'" stroke-dasharray="'+(dash||"none")+'"/>';
export const group=(transform,inside,attributes="")=>'<g transform="'+transform+'" '+attributes+'>'+inside+'</g>';
export const pos=(x,y,angle=0,size=1)=>'translate('+x+' '+y+') rotate('+angle+') scale('+size+')';
export const flip=(right,body)=>right?group("translate(540 0) scale(-1 1)",body):body;
export const many=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join("");
export const label=(x,y,text,tone=paper,size=19,anchor="middle",halo=5)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+tone+'" text-anchor="'+anchor+'" font-weight="600" style="font-family:var(--mono);paint-order:stroke;stroke:#0a1522;stroke-width:'+halo+'px;stroke-linejoin:round">'+esc(text)+'</text>';
export function box(x,y,text,tone=paper,size=18){
  const w=text.length*size*.61+24,h=size+14;
  return '<rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="7" fill="#091420" stroke="'+tone+'" stroke-opacity=".52" stroke-width="1.25"/>'+label(x,y+size*.34,text,tone,size,"middle",0);
}
export const arrow=(x,y,heading,tone=blue,size=1)=>group(pos(x,y,heading,size),
  fill("M0 -11L8 8L0 4L-8 8Z",tone,'stroke="#0d1a28" stroke-width="1.7"'));
export const track=(d,tone,dashed=false,w=4.6)=>draw(d,"#07121e",w+4,"",'opacity=".72"')+draw(d,tone,w,dashed?"10 9":"");
export const dot=(x,y,tone=blue)=>ring(x,y,6,tone,3.5,"#0b1623");
export function aircraft(x,y,hdg,size=1,color=gold,radiate=true){
  const plane=fill("M1 -31C5 -30 5 -22 5 -12L33 -9Q36 -8 36 -5V0L5 0L3 21L13 24L13 28L2 27L0 31L-2 27L-13 28L-13 24L-3 21L-5 0L-36 0V-5Q-36 -8 -33 -9L-5 -12Q-5 -30 1 -31Z","url(#call-wing)",'stroke="#081524" stroke-width="1.4"')+
    fill("M-4 -18Q0 -21 4 -18L5 -12L-5 -12ZM-4 2H4L3 6L-3 6Z","#274662")+
    fill("M-34 -8H-29V-1H-35V-6ZM34 -8H29V-1H35V-6ZM-2 8H2L1 24H-1Z",color)+
    draw("M-11 -31H11M-25 -2H-7M7 -2H25","#71859b",1.1)+draw("M0 -27V-23M0 19V29",color,2.5);
  return group(pos(x,y,hdg,size),
    (radiate?ring(0,0,40,color,1.3,"#ffb24211")+ring(0,0,36,"none",0,"url(#call-glow)")+
      draw("M14 -34Q20 -31 24 -26M17 -43Q26 -39 32 -31",color,3):"")+
    group("translate(2 4)",fill("M-4 -22H4L5 -9L36 -6V2H4L2 23L12 26V30H-12V26L-2 23L-4 2H-36V-6L-5 -9Z","#04101a88"))+plane);
}
const terrain=
  '<rect width="540" height="360" fill="url(#call-land)"/>'+
  fill("M-5 -5H182Q153 49 108 58T70 101Q63 120 12 121L-5 140ZM549 201L494 212Q455 220 453 261T386 306L348 365H549Z","#18313b")+
  many(9,i=>group("translate("+(i*6)+" "+(i*8)+")",draw("M-100 60Q3 84 28 37C37 18 98 41 111 -8S147 -63 195 -99","#2a4652",1.1)))+
  many(11,i=>group("translate("+(-i*5)+" "+(i*10)+")",draw("M620 181Q540 174 525 211Q520 241 486 253Q474 258 490 289C517 330 408 322 401 384","#2a4551",1.1)))+
  draw("M345 -9C366 26 441 6 454 48S432 100 485 124S521 197 561 206M-10 226C35 217 32 267 88 278S132 292 143 369","#213f55",13)+
  draw("M-20 103L222 147L274 14L375 -8M439 380L355 271L128 288L9 360M333 307L532 167L576 161M424 -24L468 96L560 83M53 -10L25 111M53 249L85 126L173 150","#415568",2.7,"",'opacity=".48"')+
  many(14,i=>'<rect x="'+(7+(i%4)*17)+'" y="'+(167+Math.floor(i/4)*16)+'" width="'+(8+i%5)+'" height="9" ry="1" fill="#2b4051" transform="rotate(13 12 161)"/>')+
  '<rect width="540" height="360" fill="url(#call-grid)"/>';
const defs='<defs>'+
  '<linearGradient id="call-land" x2="1" y2="1"><stop stop-color="#10212d"/><stop offset="1" stop-color="#0f1a29"/></linearGradient>'+
  '<linearGradient id="call-wing" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fcfdff"/><stop offset=".38" stop-color="#eef3fc"/><stop offset=".5" stop-color="#b6c9d9"/><stop offset="1" stop-color="#f1f7ff"/></linearGradient>'+
  '<radialGradient id="call-glow"><stop stop-color="#ffb543" stop-opacity=".34"/><stop offset="1" stop-color="#ffb543" stop-opacity="0"/></radialGradient>'+
  '<pattern id="call-grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#5792b6" stroke-width=".95" opacity=".14"/></pattern>'+
  '</defs>';
export function art(name,desc,body,back=terrain){
  return '<svg class="sc-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 360" role="img" aria-label="'+esc(name+". "+desc)+'" focusable="false">'+
    '<title>'+esc(name)+'</title><desc>'+esc(desc)+'</desc>'+defs+back+body+'</svg>';
}
export const reciprocal=r=>String(((parseInt(r,10)+17)%36)+1).padStart(2,"0")+({L:"R",R:"L",C:"C"}[r.slice(-1)]||"");
export function runway(number,y=194,right=false,x=86,width=368){
  const r=String(number);
  // Read toward the landing direction, with the reciprocal at the far end.
  function threshold(n){
    const left=n.slice(0,2),side=n.slice(2);
    return many(6,i=>draw("M7 "+(-12+i*4.8)+"h14","#d2deed",2.8))+
      group("translate(34 0) rotate(90)",label(0,6,left,"#f6f8fb",20,"middle",0)+
        (side?label(0,-11,side,paper,14,"middle",0):""))+
      draw("M65 -10h18M65 10h18","#c8d6e6",4);
  }
  return group(pos(x,y),'<rect x="-4" y="-21" width="'+(width+8)+'" height="42" rx="2" fill="#182533"/>'+
    '<rect y="-17" width="'+width+'" height="34" fill="#45556a" stroke="#95a9bc" stroke-width="1.4"/>'+
    draw("M1 -15H"+(width-1)+"M1 15H"+(width-1),"#b1c3d6",1.3)+
    draw("M58 0H"+(width-58),"#f0f4fd",2.1,"13 12")+
    threshold(right?reciprocal(r):r)+group("translate("+width+" 0) rotate(180)",threshold(right?r:reciprocal(r)))+
    many(15,i=>draw("M"+(6+i*(width-12)/14)+" -19v.5m0 37v.5","#a9d1ec",2.1)));
}
export function field(number,y=192,right=false){
  const taxi="M107 0V-27Q107 -39 124 -39H416Q433 -39 433 -27V0M201 0V-39M323 0V-39M363 -39V-61";
  return group(pos(0,y),
    fill("M65 31V-48H180L208 -57H291L309 -92H455L472 -51V31Z","#1a3036")+
    draw(taxi,"#405269",11)+draw(taxi,"#ba9b60",1.35)+
    '<rect x="313" y="-85" width="100" height="36" rx="4" fill="#384957"/>'+
    many(4,i=>group(pos(319+i*24,-80),fill("M1 4H22V23H1Z","#152637")+
      fill("M0 0H18V15H0Z","#678097")+fill("M0 8H18V15H0Z","#455d73")+draw("M1 7H17","#91a7b8",1)))+
    draw("M149 -38H160M241 -38H260M374 -38H391","#cfab64",1.2))+
    runway(number,y,right);
}
export const windName=right=>right?"Right downwind":"Left downwind";
export function runwayTag(runway,right,y,x=142){
  return label(right?540-x:x,y,(right?"← ":"")+"RWY "+runway+(right?"":" →"),paper,18);
}
export function birds(x,y){
  return group(pos(x,y),draw("M-28 -6q9 -7 14 4q6 -12 15 -6M-1 9q8 -7 14 4q6 -11 15 -7M-3 -21q8 -7 14 4q5 -12 15 -6",warn,3.5));
}
