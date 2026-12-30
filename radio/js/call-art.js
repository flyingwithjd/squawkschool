// Each study diagram is a schematic with the runway oriented for
// legibility. Geographic bearing is only used on charts with a north arrow.
// All symbols share a 540 x 360 canvas. Angles are degrees clockwise from up.
import {esc} from "../../js/core/util.js?v=312a9326a0";
export const gold="#ffc165",blue="#8adcff",warn="#ffa38a",paper="#f4f5ee",quiet="#a5bdd2",mint="#8de1c1";
export const draw=(d,stroke,width=2,dash="",more="")=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+(dash?'stroke-dasharray="'+dash+'" ':"")+more+'/>';
export const fill=(d,tone,more="")=>'<path d="'+d+'" fill="'+tone+'" '+more+'/>';
export const ring=(x,y,r,color,width=2,shade="none",dash="")=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+shade+'" stroke-dasharray="'+(dash||"none")+'"/>';
export const group=(transform,inside,attributes="")=>'<g transform="'+transform+'" '+attributes+'>'+inside+'</g>';
export const pos=(x,y,angle=0,size=1)=>'translate('+x+' '+y+') rotate('+angle+') scale('+size+')';
export const flip=(right,body)=>right?group("translate(540 0) scale(-1 1)",body):body;
export const many=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join("");
export const label=(x,y,text,tone=paper,size=19,anchor="middle",halo=3.6)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+tone+'" text-anchor="'+anchor+'" font-weight="600" style="font-family:var(--mono);paint-order:stroke;stroke:#0a1522;stroke-width:'+halo+'px;stroke-linejoin:round">'+esc(text)+'</text>';
export function box(x,y,text,tone=paper,size=18){
  const w=text.length*size*.61+24,h=size+14;
  return '<rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="7" fill="#091420" stroke="'+tone+'" stroke-opacity=".52" stroke-width="1.25"/>'+label(x,y+size*.34,text,tone,size,"middle",0);
}
export const arrow=(x,y,heading,tone=blue,size=1)=>group(pos(x,y,heading,size),
  fill("M0 -11L8 8L0 4L-8 8Z",tone,'stroke="#0d1a28" stroke-width="1.7"'));
export const track=(d,tone,dashed=false,w=4.6)=>draw(d,"#07121e",w+4,"",'opacity=".72"')+draw(d,tone,w,dashed?"10 9":"");
export const dot=(x,y,tone=blue)=>ring(x,y,6,tone,3.5,"#0b1623");
// A shared plan view for the student and other traffic. The nose, wing,
// tailplane and navigation lights still read at the smallest mobile scale.
export function aircraft(x,y,hdg,size=1,color=gold,radiate=true){
  const own=radiate;
  const wing="M-36 -9Q-36 -12 -32 -12L-10 -14H10L32 -12Q36 -12 36 -9V-3L21 -1H-21L-36 -3Z";
  const fuse="M0 -30Q4.7 -30 5 -21L5 -4Q4.8 6 2.5 19L13 22V27L1.6 26L0 30L-1.6 26L-13 27V22L-2.5 19Q-4.8 6 -5 -4L-5 -21Q-4.7 -30 0 -30Z";
  const interior=own?"url(#call-wing)":"#bde3f4",edge="#061622";
  const plane=group("translate(1.7 3.1)",fill(fuse+wing,"#0309108c"))+
    draw("M-11 -30H11","#8facc4",1.35)+
    fill(fuse,interior,'stroke="'+edge+'" stroke-width="1.9"')+
    fill("M-4 -20Q0 -23 4 -20L4 -13H-4ZM-4 -2H4L2.7 4H-2.7Z","#163551")+
    draw("M0 -24V-28M0 7V24",color,2.7)+
    fill(wing,interior,'stroke="'+edge+'" stroke-width="1.8" stroke-linejoin="round"')+
    draw("M-34 -6H-6M6 -6H34M-16 -6V-2M16 -6V-2M-10 24H-2M2 24H10","#607e98",.85)+
    fill("M-35 -8Q-35 -11 -32 -11H-30V-3.4L-35 -4ZM35 -8Q35 -11 32 -11H30V-3.4L35 -4Z",color)+
    draw("M-4 -13V-3M4 -13V-3M-2 8L0 20L2 8","#56748d",.8)+
    draw("M0 17V27",color,2.55)+ring(-35,-9,1.25,"#451f1c",.6,"#f68372")+ring(35,-9,1.25,"#163433",.6,"#90efbb");
  const focus=own?ring(0,0,40,"none",0,"url(#call-glow)")+
    draw("M-31 -23Q-20 -37 -7 -37M7 -37Q21 -37 31 -23M-28 26Q-20 35 -9 37M9 37Q20 35 28 26",color,1.9):"";
  return group(pos(x,y,hdg,size),focus+plane,own?'data-own-plane=""':'data-other-plane=""');
}

// Subdued topography. The middle stays open for the actual call. Low
// contrast roads never share the weight or color of a flight path.
const terrain=
  '<rect width="540" height="360" fill="url(#call-land)"/>'+
  fill("M0 0H123Q114 23 84 28T44 58Q39 80 0 88ZM540 236Q519 253 513 283T470 312T416 360H540Z","#152e39")+
  many(9,i=>group("translate("+(-i*7)+" "+(-i*6)+")",draw("M-7 89Q36 84 44 58T84 28T128 -17","#233e4d",.95)))+
  many(10,i=>group("translate("+(i*7)+" "+(i*6)+")",draw("M556 227Q518 249 513 283T470 312T412 369","#233e4d",.95)))+
  draw("M328 -48C320 -6 406 11 440 4S514 36 522 67S546 99 579 109M-42 265C21 245 1 317 76 315S136 334 175 390","#1a364a",9)+
  draw("M-20 170L71 176L153 18L217 -8M515 405L352 278L135 320L76 370M379 299L506 210L563 219M400 -24L439 81L549 144","#203242",1.7)+
  '<rect width="540" height="360" fill="url(#call-grid)"/>';
const defs='<defs>'+
  '<linearGradient id="call-land" x2="1" y2="1"><stop stop-color="#10212d"/><stop offset="1" stop-color="#0f1a29"/></linearGradient>'+
  '<linearGradient id="call-wing" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fcfdff"/><stop offset=".38" stop-color="#eef3fc"/><stop offset=".5" stop-color="#b6c9d9"/><stop offset="1" stop-color="#f1f7ff"/></linearGradient>'+
  '<radialGradient id="call-glow"><stop stop-color="#ffb543" stop-opacity=".27"/><stop offset="1" stop-color="#ffb543" stop-opacity="0"/></radialGradient>'+
  '<pattern id="call-grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#5792b6" stroke-width=".95" opacity=".108"/></pattern>'+
  '</defs>';
export function art(name,desc,body,back=terrain){
  return '<svg class="sc-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 360" role="img" aria-label="'+esc(name+". "+desc)+'" focusable="false">'+
    '<desc>'+esc(desc)+'</desc>'+defs+back+body+'</svg>';
}
export const reciprocal=r=>String(((parseInt(r,10)+17)%36)+1).padStart(2,"0")+({L:"R",R:"L",C:"C"}[r.slice(-1)]||"");
export function runway(number,y=194,right=false,x=86,width=368){
  const r=String(number);
  // Read toward the landing direction, with the reciprocal at the far end.
  function threshold(n){
    const left=n.slice(0,2),side=n.slice(2);
    return many(6,i=>draw("M7 "+(-12+i*4.8)+"h14","#d2deed",2.8))+
      group("translate(34 0) rotate(90)",label(0,side?15:6,left,"#f6f8fb",side?16:20,"middle",0)+
        (side?label(0,-10,side,paper,12,"middle",0):""))+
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
