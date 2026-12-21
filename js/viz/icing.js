// Side section at the left wing. The local build-up is exaggerated to
// compare its location. No suggested ice thickness or performance penalty.
import {frame} from "./base.js?v=c7741bf882";
import {s} from "../core/util.js?v=c7741bf882";
import {ink,dim,bg,blue,green,gold,red,muted,many,dot,line,path,box,arrow,grid,label,group} from "./plot.js?v=c7741bf882";
import {steel,metal,edge,shadow,ice,bracket} from "./drafting.js?v=c7741bf882";
import {compareIce} from "./ice-state.js?v=c7741bf882";
const fluid="#64ece4";
const skin="M338 81C282 71 216 60 159 62C99 64 60 86 60 111C60 142 133 150 207 145L338 135";
const edgeSkin="M157 62C99 64 60 86 60 111C60 133 95 142 141 145";
const rib=grid(8,35,344,244,12,8).replaceAll("#263b50","#203145")+
  path(skin+"Z",metal,2,"#1f354b")+
  path("M333 86C249 72 173 59 114 75L102 83L99 131C133 143 173 144 213 140L333 131Z",steel,1,"#162537")+
  many(3,i=>dot(149+i*68,107,27-i*3,shadow,edge,3.5)+dot(149+i*68,107,23-i*3,bg,steel,1.4))+
  many(14,i=>dot(108+i*17,76-Math.sin(i*.27)*6+i*.28,1.15,steel)+dot(108+i*17,135+Math.sin(i*.33)*3-i*.15,1.15,steel))+
  many(4,i=>line(315+i*7,86+i,315+i*7,132,edge,.8))+
  path("M222 143L229 183L212 212H196L207 181L203 144Z",metal,1.6,"#20384d")+
  path("M213 147L219 183L205 210",steel,1.3)+
  box(193,143,38,7,edge,metal,2)+dot(198,146.5,1.7,shadow)+dot(226,146.5,1.7,shadow)+
  path("M215 194L221 195L218 216Q216 230 203 230H99V216H201Q206 216 206 210L207 195Z",metal,1.6,"#273e53")+
  box(99,214,69,18,"#172b40",metal)+box(102,217,60,5,edge)+box(95,213,6,20,metal,ink,2)+box(95,217,4,12,shadow,"none",.4)+
  many(3,i=>box(165+5*i,214,4,18,edge,metal,0));
const glaze=path("M145 61L115 59L99 56L87 51L71 56L78 66L63 68L60 76L49 79L45 93L48 99L38 107L36 119L53 118L48 133L55 144L72 143L74 153L90 149L100 153L119 143C69 136 60 123 60 111C60 85 106 66 145 61Z",ink,1.1,"#c0def4")+
  path("M48 98L66 84L50 108L43 115L57 115L54 130L65 141L62 119L68 129Z M63 77L84 69L79 56L92 62L118 62L82 70Z",steel,.6,"#82b3d8")+
  path("M37 117L54 112L53 99L64 103 M49 89L70 85L69 74 M55 142L65 132L83 145",ink,1.5);
const residue=path("M73 85L75 78L94 73L90 77 M61 104L56 111L65 122 M80 132L90 141L103 140",ice,2,ice);
const liquid=path("M55 111C55 87 100 59 161 57Q187 56 207 58",fluid,2);
const boot=path(edgeSkin,shadow,10)+path(edgeSkin,steel,1)+
  many(10,i=>{const a=i*.294+.13;return group(line(-4,0,4,0,metal,.8),149-89*Math.sin(a),104-41*Math.cos(a),90-a*180/Math.PI);});
function wing(m){
  const {prot,icing,pice,ice:accretion,run,cycled}=m;
  const heated=prot!=="none",wet=prot==="weep",hot=prot==="heated";
  const title=run?"Runback ice":accretion?cycled?"Residual ice":"Leading edge ice":hot?"Heated strip":wet?"Fluid film":m.boots?"Rubber boot":"Leading edge";
  const color=run||accretion?ice:hot?red:wet?fluid:ink;
  return rib+bracket(8,33,344,248,8)+
    label(15,21,prot==="none"||prot==="pitot"?"172S":"Other aircraft",dim,"start",14)+
    label(346,21,icing?"Icing encounter":m.seen?"After exit":"Before entry",icing?gold:dim,"end",14)+
    (icing?many(29,i=>dot(13+(i*29+i*i*7)%36,47+(i*31+i*i*2)%119,i%3===0?1.7:1,blue)):"")+
    (m.boots?boot:"")+
    (hot?path(edgeSkin,red,7)+path(edgeSkin,"#ffce73",2):"")+
    (wet?path(edgeSkin,"#153438",7)+path(edgeSkin,fluid,1.6)+many(9,i=>dot(145-Math.sin(.25+i*.31)*80,104-Math.cos(.25+i*.31)*39,1.6,fluid))+liquid+path("M55 111Q57 145 158 151Q211 153 275 146",fluid,2):"")+
    (accretion?cycled?residue:glaze:"")+
    (run?liquid+path("M190 62L201 58L209 52L218 55L226 47L237 50L246 58L259 61L275 70Z",ink,1,ice)+path("M206 63L224 57L229 51L239 61L258 68Z",steel,.6,"#7dadd2"):"")+
    (heated?many(9,i=>line(106+6*i,218,110+6*i,228,red,2.8)):"")+
    (pice?path("M112 214L94 211L87 205L78 210L82 215L72 224L85 235L93 229L103 235L118 232H96V215Z",ink,1.5,ice):"")+
    (pice?path("M83 212L89 218L76 224L86 231L90 222",steel,1.4):"")+
    (run?label(102,52,title,color,"start",15)+path("M211 48H217L226 55",color,1.2):
      label(198,52,title,color,"middle",15)+path("M114 48H98L83 74",color,1.2)+dot(83,74,2,color))+
    label(17,190,"Relative wind",blue,"start",14)+arrow(19,201,101,201,blue,1.6,7)+
    label(229,264,pice?"Pitot iced":heated?"Pitot heat on":"Unheated pitot",heated?red:ink,"start",14)+
    path("M227 260H202L152 226",heated?red:steel,1.1)+dot(152,226,2.4,heated?red:ink)+
    label(17,269,"Section view",dim,"start",13)+
    label(180,300,"Ice enlarged for comparison",dim,"middle",13);
}
export function mount(host,{draft={}}={}){
  const f=frame(host,{cls:"capin icing sys-section",heading:true,corners:{tl:"Wing and probe",tr:"PHAK 7"}});
  const art=s("svg",{viewBox:"0 0 360 306",role:"img"},f.stage);
  compareIce(f,draft,m=>{
    art.innerHTML=wing(m);
    art.setAttribute("aria-label",m.result.join(". ")+". "+(m.pice?"Ice covers the pitot inlet.":m.prot==="none"?"The probe is unheated.":"Heated probe is clear."));
  });
  return {destroy:()=>f.destroy()};
}
