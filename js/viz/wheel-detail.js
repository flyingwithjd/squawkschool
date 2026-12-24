// One SVG detail for the walkaround, the first flight
// lesson and the checklist. Dimensions are schematic, not service limits.
import {path,line,dot,box,many,group} from "./plot.js?v=1b8537ec57";
import {edge,shadow,metal,steel} from "./drafting.js?v=1b8537ec57";

const iron="#2d435a",slate="#526b87",black="#080f19",blue="#172638",steelBlue="#7692af";
const shape=(d,fill=iron,outline=metal,width=1.15)=>path(d,outline,width,fill);
const coat=(d,fill)=>path(d,"none",0,fill);
const oval=(x,y,w,h,f,c="none",t=1)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" stroke="${c}" stroke-width="${t}" fill="${f}"/>`;
const bolt=(x,y,r=2.6)=>dot(x,y,r,slate,metal,.85)+line(x-r*.5,y+r*.25,x+r*.5,y-r*.25,black,1);
const fluid=(x,y,z=1)=>group(shape("M0 -9C1 -4 4.6 -2 4.6 1.7A4.6 4.6 0 0 1 -4.6 1.7C-4.6 -2 -1 -4 0 -9Z","#dc654e","#ffbc9c",.8)+
  path("M-2.9 0q-.6 2.7 1.9 3.9","#ffe2bf",1.1),x,y,0,z);

// Rounded shoulders separate the matte sidewall from the ridged crown.
// The grooves wrap over the near side of the tread, fading toward the
// top and the flattened contact patch. No full-width bands or end caps.
function rubber(worn) {
  const silhouette="M123 11C131 9 142 10 150 13C170 20 181 42 180 65C179 87 170 101 154 108Q149 110 142 110H120C101 108 84 91 81 68C77 41 94 17 123 11Z";
  const rib=(d,hi)=>path(d,"#080e17",2.7)+path(hi,"#5c7590",1);
  return shape(silhouette,blue,steel,1.45)+
    coat("M88 42Q101 16 127 11C156 8 177 30 179 55C168 28 148 21 126 21Q104 21 88 42Z","#2a4056")+
    coat("M81 64C86 86 98 97 124 99Q162 101 177 77Q171 100 154 108Q149 110 142 110H120C99 107 82 87 81 64Z",black)+
    coat("M119 18C144 16 162 40 159 68C157 94 140 106 118 103C95 100 83 79 84 56C85 39 100 20 119 18Z","#101c2a")+
    path("M86 46Q94 20 119 17Q142 14 154 35","#455c75",1.15)+
    path("M88 76C94 96 118 110 139 98","#2a415b",1.3)+
    path("M96 42C103 28 120 21 135 31M142 84Q127 101 108 91","#30465c",1.15)+
    rib("M136 13C176 23 178 91 146 105","M144 15C176 29 177 87 150 103")+
    rib("M149 15C181 29 185 85 157 104","M154 17C182 32 184 85 161 101")+
    path("M110 16Q128 8 145 13",metal,1.35)+
    (worn?cords():"");
}

function cords(){
  return shape("M156 50l3 -4 5 1 4 -2 5 3 3 8 -1 11 -3 5 -4 -1 -4 3 -6 -2 -1 -3 -4 -3 2 -8Z","#493932","#bc8857",1.2)+
    coat("M158 52L168 48 173 51 173 64 169 69 160 67 156 61Z","#947552")+
    many(7,i=>line(156+2.12*i,[56,52,53,50,51,48,50][i],160+2.4*i,[68,67,70,67,66,67,62][i],"#ffe6b2",1.35))+
    many(3,i=>line(158+i,55+3.5*i,171+i,50+3.8*i,"#c99256",.97));
}

function hub(roll=false){
  const bolts=many(6,i=>{const a=i*Math.PI/3;return bolt(117+9.2*Math.cos(a),60+10.8*Math.sin(a),1.7)});
  return oval(120,60,20.7,24,black,edge,1.4)+
    oval(120,60,19,22.1,slate,metal,1.35)+
    oval(118,60,16.7,20,iron,shadow,1.1)+
    oval(117,60,15.8,18.6,"#849bb0",metal,1.2)+
    path("M106 48Q113 38 124 44M120 77Q130 75 132 64","#dce6ef",1)+
    oval(117,60,11.5,13.7,iron,shadow,1)+
    (roll?`<g data-bolts>${bolts}</g>`:bolts);
}
function brake(wet) {
  // Inboard side. The spring leg meets the axle. A flexible hose follows
  // the leg to an elbow on the caliper, which straddles the brake disc.
  return shape("M56 -19H75L116 44L123 56Q124 68 113 69Q105 69 104 63Z",iron)+
    coat("M56 -19H63L112 55 107 61Z",slate)+
    path("M69 -19L111 47",steel,1.1)+
    shape("M96 48L108 49 119 54 120 65 107 73H99Z",slate,steel)+
    oval(115,60,8.1,9.2,iron,metal,1.25)+oval(115,60,4.6,5.5,black,steelBlue)+bolt(115,60,2.1)+
    shape("M92 49L98 46H104L108 51V70L104 75H94L90 70V55Z",iron)+
    shape("M89 55L100 54 103 57V67L99 70H89L87 67V58Z",slate,steel)+
    bolt(101,50.5,2)+bolt(101,70.5,2)+
    path("M49 -19L80 33C85 42 70 43 72 54Q73 61 82 61",black,5)+
    path("M49 -19L80 33C85 42 70 43 72 54Q73 61 82 61",metal,1.7)+
    shape("M70 19L85 14 88 19 73 24Z",slate,steel)+bolt(78,19,1.65)+
    box(78,57.2,15,8.6,slate,metal,1.3)+
    path("M81 58V65M89 58V65",shadow,1.3)+
    (wet?coat("M78 64Q81 65 86 64Q81 69 81 76Q77 71 78 64Z","#b14b41")+
      fluid(80,81,1)+shape("M67 111Q69 109 78 109L84 109Q94 110 89 112L81 113Q77 111 73 112Z","#953e37","#f1a378",.7):"");
}

export function mainWheel(kind,roll=false){
  // Follow the axle. A short pavement mark and a single amber witness
  // mark on the sidewall let a student track the same part of the tire.
  const pavement=roll?`<g data-ramp>${line(126,113,147,113,steel,2)+
    many(8,i=>line(-64+40*i,116,-59+40*i,116,edge,1.3))}</g>`:"";
  const tread=roll?`<g data-rubber>${line(119,88,119,93,"#ffcb65",3.4)}</g>
    <g data-patch opacity="0">${kind==="wear"?cords():""}</g>`:"";
  return oval(133,109,64,5.2,"#06101bc4")+line(roll?0:22,110,roll?260:238,110,edge,1.05)+pavement+
    rubber(!roll&&kind==="wear")+tread+hub(roll)+brake(kind==="leak");
}

// A quarter turn uncovers the contact patch. The axle, brake and
// reflections stay put. Project the circular rim into the oblique view
// and foreshorten the tread as it curves under the wheel.
export function tirePosition(svg){
  const get=key=>svg.querySelector("[data-"+key+"]");
  const ramp=get("ramp"),rubber=get("rubber"),bolts=get("bolts"),patch=get("patch");
  return t=>{
    const a=t*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    const turn=(x,k)=>`translate(${x} 60) matrix(${c} ${-s/k} ${s*k} ${c} 0 0) translate(${-x} -60)`;
    bolts.setAttribute("transform",turn(117,.852));
    rubber.setAttribute("transform",turn(119,.87));
    ramp.setAttribute("transform",`translate(${a*49} 0)`);
    const x=131+34*s,y=Math.min(60+48*c,109.5-14*s);
    const visible=Math.min(1,Math.max(0,(s-.12)*4));
    patch.setAttribute("opacity",String(visible));
    patch.setAttribute("transform",`translate(${x} ${y}) matrix(1 0 ${-.61*c} ${s} 0 0) translate(-165 -60)`);
    return {x,y,visible};
  };
}

// The nose fork straddles a smaller, unbraked wheel. A collapsed strut
// brings its outer cylinder down to the fork and hides the chrome piston.
// In the nose-gear lesson the drawing origin follows the fork. The upper
// sleeve stays with the airplane while the wheel rides over a bump.
export function noseWheel(leaking,moving=false) {
  const end=leaking?47:24;
  return oval(143,145,61,5,shadow)+(moving?"":line(41,145,239,145,edge,1.2))+
    shape("M132 44Q171 41 182 78L172 103H156L158 66L128 52Z",iron)+
    group(rubber(false)+hub(),24,48,0,.88)+
    shape("M117 0H135V52H117Z","#9db4c9",steel)+
    path("M121 3V49","#f5faff",2.6)+line(132,1,132,50,iron,3)+
    (moving?'<g data-sleeve>':"")+
    shape(`M110 -1H142V${end}H110Z`,iron)+path(`M116 1V${end}`,slate,4)+
    box(107,end-6,38,9,slate,metal,2)+line(111,end,142,end,shadow,1)+
    (moving?"</g>":"")+
    shape("M111 52Q107 60 107 68L111 88 119 105Q130 122 136 104L125 77 124 64 143 58 142 50Z",iron)+
    coat("M112 59L116 61 114 73 121 98 116 95 110 72Z",slate)+
    path("M116 51L142 50L141 57L113 59",metal)+
    bolt(116,55)+bolt(137,54)+oval(126,101,8,9,iron,steel,1.5)+bolt(126,101,4)+
    (leaking?coat("M107 47L121 49 114 56 109 55 106 62 104 53Z","#a85148")+
       fluid(106,68,1.1)+oval(102,146,12,2.1,"#8a4339","#e79972",.7):"");
}

// From behind, so the student's left and right also match the gear.
// The load on the flat tire lowers that axle and folds its sidewall out.
function rearAssembly(right,inflated,selected,close=false){
  const casing=inflated?
    "M-12 -32Q-10 -36 0 -36Q10 -36 12 -32Q17 -4 14 27Q14 36 9 37H-9Q-14 36 -14 27Q-17 -4 -12 -32Z":
    "M-11 -33Q-8 -36 0 -36T11 -33Q15 -22 14 3C12 11 24 7 24 16Q24 20 19 20H-19Q-25 20 -24 16Q-23 12 -16 9C-10 7 -19 -8 -11 -33Z";
  const leg=close?shape("M15 -6L26 -30L35 -22L21 9L11 6Z",iron,steel,1.2)+
    path("M17 -6L27 -28",slate,2.2)+path("M36 -18L31 -9Q28 -4 23 -4",metal,1.15):
    shape("M15 -6L48 -78L59 -72L21 9L11 6Z",iron,steel,1.2)+
    path("M17 -6L52 -76",slate,2.2)+
    path("M60 -65L31 -9Q28 -4 23 -4",metal,1.15);
  const metalwork=leg+box(11,-13,6,26,slate,metal,1)+box(16,-8,7,16,iron,steel,2)+
    box(21,-5,6,10,slate,metal,1.5)+bolt(20,0,1.6);
  return `<g transform="scale(${right?-1:1} 1)">${metalwork}</g>`+
      shape(casing,blue,selected?"#ffd066":metal,1.5)+
      (inflated?coat("M-10 -30Q0 -36 10 -30L11 18Q-3 28 -12 19Z","#23364a"):
        path("M-14 7L-8 12L8 11L14 7M-17 14Q0 17 18 14",steel,1.2))+
      many(3,j=>{
        const x=(j-1)*6.1,d=`M${x*.82} -33Q${x*1.2} -13 ${x} ${inflated?32:9}`;
        return path(d,black,2.3)+path(d,"#5e7996",.78);
      })+
      path("M-9 -31Q0 -36 9 -31",steel,1.1);
}
export function rearTire(right,selected){
  return group(line(-56,114,56,114,edge)+oval(0,113,29,3.3,black)+
    group(rearAssembly(right,right,selected),0,right?76:93),right?210:70,0);
}

// The ground observer sees the mains from aft and the nose tire in profile.
// Keep the flat, folded contact patch in the same place in each inset.
export function flatDetail(wheel){
  const red="#ff9980";
  const surface=oval(0,17,21,2.5,black)+line(-25,17,25,17,steel,.98);
  if(wheel!==2)return surface+group(rearAssembly(wheel===1,false,false,true),0,2,0,.72)+
    path("M-14 10Q-19 13 -15 16H15Q19 13 14 10",red,1.4,"#943b282b")+
    path("M-11 12Q0 15 11 12",red,1);
  return surface+
    shape("M-9 -28H-4L-3 -17C10 -19 15 -12 14 -1L10 7H4V-9L-8 -14Z",iron,steel)+
    shape("M-17 0C-17 -22 16 -23 18 -1C19 7 13 9 19 12Q22 16 16 16H-16Q-21 16 -18 12C-14 8 -17 6 -17 0Z",blue,metal,1.25)+
    path("M-17 9Q0 14 17 9L20 14 17 16H-16Q-20 15 -17 9Z",red,1.35,"#522d31")+
    path("M-12 -5Q-7 -18 7 -11M10 -12Q20 -2 12 8",steel,1.05)+
    dot(0,0,9.6,slate,metal,1.1)+dot(0,0,7,iron,metal,.9)+
    many(6,i=>bolt(5.7*Math.cos(i*Math.PI/3),5.7*Math.sin(i*Math.PI/3),1.17))+
    shape("M-11 -27L-10 -14 -4 2Q0 8 4 1L-4 -15 -5 -29Z",iron,metal)+
    box(-12,-21,9,4,slate,metal,1)+bolt(0,0,2.4);

}
