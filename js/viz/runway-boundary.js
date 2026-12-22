// Mid-runway access to 9–27. Enlarge sign faces
// for legibility. AIM 2-3-5, 2-3-8 and 2-3-9. AC 150/5340-18H 1.13.4.
import {group,box,line,path,many,dot,label,ink,dim} from "./plot.js?v=d1044e3f4b";
import {aircraft,overhead,shadow,halo,ridges,pine,hangar,steel,metal,edge} from "./drafting.js?v=d1044e3f4b";

const yellow="#ffdc51",black="#080d16";
const face=(x,s,c)=>`<text x="${x}" y="5" font-family="Arial, sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="${c}">${s}</text>`;

export function boundarySign(x,y,letter,leaving=false,scale=1){
  // Face the leaving pilot with the optional yellow runway boundary sign.
  // On the way in, the black location panel is outboard (here, on the left).
  const sign=leaving ?
    box(-36,-10,72,20,yellow,black,1)+
    many(2,i=>line(-35,-5.3+3.5*i,35,-5.3+3.5*i,black,1.8)+
      many(4,j=>line(-32+j*17,1.8+i*3.5,-19+j*17,1.8+i*3.5,black,1.8))):
    box(-36,-11,72,22,black,black,1)+box(-35,-10,20,20,black,yellow,1)+
    face(-25,letter,yellow)+box(-14,-10,49,20,"#b7262c","none",0)+face(10.5,"9–27","#fffaf4");
  return group(sign,x,y,0,scale);
}

export const alphaSign=(x,y,leaving,scale)=>boundarySign(x,y,"A",leaving,scale);

export function holdLines(cx,first,width,step){
  // In both north-up views the dashed pair stays nearest the runway.
  const left=cx-width/2;
  return many(4,i=>line(left,first+step*i,left+width,first+step*i,yellow,.52*step,i<2?`${step*1.42} ${step*.93}`:""));
}

export function taxiTrainer(x,y,w,heading=0){
  // Hide the paint under the airframe while keeping the checklist linework.
  // The prop and tail span roughly 60 percent of the requested image width.
  const mask="M0 -29Q3 -29 3.7 -24L4.5 -14L39 -11.5V-6L4.5 -4.5L1.5 20.5L12 21V26H1L0 29L-1 26H-12V21L-1.5 20.5L-4.5 -4.5L-39 -6V-11.5L-4.5 -14L-3.7 -24Q-3 -29 0 -29Z";
  return group(group(path(mask,shadow,3,shadow),.9,2.3)+
    path(mask,"#14243b",1,"#14243b")+overhead(0,0,100).repeat(3),x,y,heading,w/100);
}

// Taxiway B at the same crossing in two visibilities. Project the edge
// lights and stripes from the taxiway center so they converge together.
function crossingScene(){
  const edgeX=y=>(y-32)*1.26;
  const edgeLamp=(sign,distance)=>{
    const s=1/(1+distance*.82),y=32+94*s,x=150+sign*(edgeX(y)+12*s);
    return path(`M${x-4*s} ${y}h${8*s}M${x} ${y}v${-7*s}`,metal,s*1.7)+
      halo(x,y-8*s,s*13,"#76baff")+dot(x,y-8*s,s*2.6,"#93caff");
  };
  const bars=many(4,k=>{
    const y=32+54/(1+(3-k)*.1),half=edgeX(y),d=half/7;
    const dash=k<2?`${d*1.25} ${d*.75}`:"";
    return line(150-half,y,150+half,y,yellow,(y-32)*.054,dash);
  });
  const environment=box(0,0,300,148,"#253c55","none",0)+ridges(40,28)+
    box(0,37,300,111,"#11272e","none",0)+
    many(31,n=>pine(n*10,38+n%3,.22+.09*(n*7%5),edge,"#162638"))+
    hangar(241,41,1.41)+hangar(270,41,1.08)+
    path("M46 40L47 22H55L56 40M47 22L43 16H59L55 22M51 16V8",steel,1,"#163247")+halo(51,9,9,"#ff8e69")+
    box(0,43,300,13,"#344859","none",0)+line(0,43.5,300,43.5,steel,.7)+line(0,56,300,56,dim,1.2)+
    line(5,49,300,49,ink,1,"28 19")+
    many(8,i=>dot(19+i*38,42,1,ink)+dot(19+i*38,58,1.3,ink));
  const tarmac=path("M144 37H156L164 43H136Z M120 56H180L296 148H4Z",edge,.85,"#203248")+
    many(4,i=>line(150-edgeX(60+i*i*8),60+i*i*8,150+edgeX(60+i*i*8),60+i*i*8,"#314256",.75))+
    path("M120 148L143 56M180 148L157 56","#142339",1)+
    path("M149.8 37L148.1 148H151.9L150.2 37Z",yellow,.3,yellow)+
    path("M101 71H199L222 89H78Z",black,.75,black)+bars+
    [-1,1].map(s=>many(5,k=>edgeLamp(s,k))).join("")+
    line(24,73,24,82,metal,2)+line(70,73,70,82,metal,2)+line(8,82,75,82,edge,2)+
    boundarySign(47,61,"B",false,1.14);
  return environment+tarmac;
}
const callout=(x,y,w,text,c)=>box(x-w/2,y-12,w,23,shadow,edge)+label(x,y+4,text,c,"middle",13);
const cowl=path("M0 149V142Q150 110 300 142V149",steel,1.3,shadow)+
    path("M107 129Q150 111 193 129",edge,1.3,"#17283c")+
    path("M14 145Q150 120 286 145",edge,1.1)+many(7,i=>dot(30+i*40,132+(3-i)**2*.97,1.15,steel));
export function bravoCrossing(mist,state,reveal){
  const fog=mist?many(26,n=>box(0,0,300,62+n*3.1,"#748b9f31","none",0)):"";
  const answer=mist?callout(150,98,220,"Stop · Ask for guidance",yellow):
    path("M190 87L210 106H218",yellow,1.5)+dot(190,87,3,yellow,black)+callout(253,106,83,"Solid pair",yellow);
  return crossingScene()+fog+callout(150,19,145,mist?"Position unclear":"Hold short 9",ink)+(reveal?answer:"")+cowl;
}

// The lights are enlarged and the distance compressed for recognition.
// At B a single row runs alongside the yellow stripe. On the runway two
// rows straddle the centerline ahead of the airplane (AIM 2-1-6).
function insetLight(x,y,r,on){
  const lens=on?"#ff514f":"#314153";
  return `<g class="status-lamp" data-lit="${on}">`+
    dot(x,y,r+1,black,on?"#751b29":steel,.6)+
    (on?halo(x,y,4*r,"#ff433c"):"")+dot(x,y,r,lens)+
    (on?line(x-r*.55,y,x+r*.55,y,"#ffddc2",r*.58):"")+"</g>";
}
function takeoffLights(){
  const depth=z=>34+107/(1+.61*z),half=y=>(y-34)*1.48;
  const mark=(a,b)=>path(`M${150-(a-34)*.038} ${a}L${150-(b-34)*.038} ${b}H${150+(b-34)*.038}L${150+(a-34)*.038} ${a}Z`,"none",0,metal);
  const shoulder=side=>path(`M${150+side*half(44)} 44L${150+side*half(148)} 148`,steel,.88)+
    path(`M${150+side*half(44)*.9} 44L${150+side*half(148)*.9} 148`,metal,1.3)+
    many(15,j=>{
      const y=depth(j+.5),r=.35+.018*(y-34),x=150+side*(half(y)+r*3);
      return halo(x,y,r*4,"#fff5d1")+dot(x,y,r,ink);
    });
  return box(0,0,300,148,"#162e46","none",0)+ridges(42,28)+
    box(0,40,300,108,"#0c202b","none",0)+
    many(31,n=>pine(n*10,41,.19+.075*(n*3%5),edge,"#132638"))+
    hangar(249,42,1.21)+hangar(274,42,1.1)+
    path("M68 46H171V51H66Z",edge,.6,"#21364c")+
    line(72,48,144,48,"#bd9f56",.6)+
    path("M135 44H165L320 149H-20Z","#14202b",.8,"#243347")+
    shoulder(-1)+shoulder(1)+
    many(14,j=>mark(depth(j+.6),depth(j)))+
    many(12,j=>{
      const y=depth(j+.38);
      return dot(150,y,.5+(y-34)*.013,"#fffee9");
    })+
    many(11,j=>{
      const y=depth(j+.85),dx=(y-34)*.257,r=.86+(y-34)*.038;
      return insetLight(150-dx,y,r,true)+insetLight(150+dx,y,r,true);
    })+
    aircraft(122,43,38,0).repeat(2)+halo(135,43,6,"#ffe7ac");
}
export function runwayStatus(i,state,reveal){
  const departure=i===2,lit=i!==1;
  // First entrance light at the line, last on the crossing runway centerline.
  const approach=()=>crossingScene()+box(0,0,300,148,"#000c224d","none",0)+many(7,j=>{
    const y=j===6?49:32+54/(1+j*.25);
    return insetLight(150+(y-32)*.16,y,(y-32)*.047+.57,lit);
  });
  const name=departure?"Takeoff hold lights":"Runway entrance lights";
  const reminder=departure?"Stay stopped":lit?"Stop and call ATC":"Check with ATC";
  const color=lit?"#ffab9b":yellow;
  const cue=reveal?callout(150,18,169,reminder,color):callout(150,18,departure?168:194,name,ink);
  return (departure?takeoffLights():approach())+cue+cowl;
}
