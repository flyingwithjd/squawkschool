// Original teaching diagrams. Angles and distances are schematic except
// where a marked scale is present. Nothing here is a navigation chart.
import {paintNumber} from "./number-paint.js?v=c2f8d58401";
import {flatDetail} from "./wheel-detail.js?v=c2f8d58401";
import {shortFinal} from "./runway-view.js?v=c2f8d58401";
import {routeOptions} from "./route-options.js?v=c2f8d58401";
import {lateLeg,runwayOutage} from "./late-arrival.js?v=c2f8d58401";
import {trafficProfile} from "./traffic-profile.js?v=c2f8d58401";
import {pressurePanel} from "./case-instruments.js?v=c2f8d58401";
import { doorNoise } from "./flight-window.js?v=c2f8d58401";
import { esc } from "../core/util.js?v=c2f8d58401";
import {aircraft,yoke,hangar,pine,ridges,controlTower,overhead,halo,tailView,mainTireOffset,compass,bearing} from "./drafting.js?v=c2f8d58401";
import {river,road,roadView,town,hills,lake,runwayIcon} from "./map-ink.js?v=c2f8d58401";
import {alphaSign,holdLines,taxiTrainer,bravoCrossing,runwayStatus} from "./runway-boundary.js?v=c2f8d58401";
import {cumulus,layer} from "./weather-art.js?v=c2f8d58401";
const ink="#e2ebf6", soft="#abc0d7", dim="#4a627d", bg="#0c1724", navy="#17283b",
  gold="#ffc15f", pale="#ffe9b1", cyan="#76d1e6", risk="#ff9780";
const line=(d,c=dim,w=1,dash="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"`:""}/>`;
const solid=(d,c=navy,s="none",w=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
const rect=(x,y,w,h,c=navy,r=3,s="none")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}"/>`;
const label=(x,y,str,col=ink,size=12.8,anchor="middle")=>`<text x="${x}" y="${y}" fill="${col}" font-size="${size}" font-weight="550" text-anchor="${anchor}">${esc(String(str))}</text>`;
const dot=(x,y,r=3,c=gold,s="none",w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
const at=(x,y,angle,scale,body)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`;
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const ruler=(x1,x2,y,t)=>line(`M${x1} ${y-4}v8m0-4H${x2}m0-4v8`,soft)+label((x1+x2)/2,y+15,t);
const arrow=(x,y,X,Y,c=gold,w=2)=>line(`M${x} ${y}L${X} ${Y}`,c,w)+at(X,Y,Math.atan2(Y-y,X-x)*180/Math.PI,1,solid("M0 0L-8 -4L-6 0L-8 4Z",c));
function manyDays(start,days,selected){
  return times(7,j=>label(171+17.5*j,48,"SMTWTFS"[j],soft,11.5))+
    times(days,j=>{
      const p=start+j,x=171+17.5*(p%7),y=65+14.35*Math.floor(p/7);
      return (selected===j+1?rect(x-8,y-10,16,13,gold,3):"")+label(x,y,j+1,selected===j+1?bg:ink,11.2);
    });
}
// Warrior II profile for the make-and-model comparison (PA-28-161,
// VB-1180 Fig 1-1). Three side windows, an underslung wing, fixed gear
// and a swept fin distinguish it even on the small endorsement card.
function lowWing(x,y){
  const tire=(cx,cy,r)=>dot(cx,cy,r,"#09121e",soft,.94)+dot(cx,cy,r*.54,"#344a63",soft,.75)+dot(cx,cy,.68,ink);
  const window=d=>solid(d,"#0d1e2f","#b9d3ea",.76);
  return at(x,y,0,.96,
    // Far gear behind the fairing. Keep the tire tread on the same datum.
    line("M7 8L9 15M34 6L36 16",soft,1.6)+line("M33 7L34 14 36 16M6 11L10 12",dim,1)+
    tire(36,16.6,2.65)+tire(9,16,3.25)+
    solid("M-47 4L-49 -1 -53 -18Q-53 -20 -51 -20H-46Q-44 -20 -43 -18C-37 -9 -34 -7 -21 -7L10 -10Q21 -11 30 -3L41 -2Q46 -1 44 5L41 8Q19 11 3 10Z","#293e55","#cad9ea",1.04)+
    line("M-48 -2L-44 -18M-51 -16L-43 -16M-39 -9L-36 -6M-45 -2Q-14 -3 14 -8L18 -8M-48 3L4 7M31 -2L32 8M-42 2L28 5L44 4M-29 -6V4M-21 -6V6M-18 0L28 2",dim,.65)+
    solid("M-55 0L-44 -1 -39 1 -54 2Z","#233549",soft,.8)+
    window("M-7 -6L2 -7V-2L-7 -2Z")+window("M4 -7L11 -8V-2L4 -2Z")+
    window("M13 -8Q18 -9 22 -7L25 -2H13Z")+window("M24 -7L30 -3H27Z")+
    line("M12 -9L11 7M22 -8L27 -1V8M14 0h2M-6 -6l3 3M6 -7l4 4M16 -7l4 4",soft,.65)+
    solid("M-5 7L-1 5Q3 3 14 3L23 5Q27 6 25 8L7 9Z","#1a3044",soft,.9)+
    line("M-4 7H25M1 5L5 8M6 4L11 8M13 4L17 8M18 5L22 8",dim,.6)+
    solid("M-1 7Q5 2 16 5L19 6 17 7Z","#35445a",gold,.95)+
    line("M44 2L42 3M45 -11V15M33 0H39",soft,1)+
    solid("M45 -1Q55 1 52 2L45 4Z","#344d64",soft,.96));
}
const plane=(x,y,deg=0,scale=1,c=gold)=>at(x,y,deg,scale,
  solid("M0-16Q3-16 3-8L18-6L19-2L18 0L3 0L1.5 11L7 12L7 15L1 14L0 16L-1 14L-7 15L-7 12L-1.5 11L-3 0L-18 0L-19-2L-18-6L-3-8Q-3-16 0-16Z",navy,c,1.25)
  +line("M-17-2H17M-2-7H2M0 9V15M-5-16H5M-8-5V0M8-5V0",c,.8));
const profile=(x,y,angle=0,size=1,c=gold)=>at(x,y,angle,size,
  solid("M-22-9H-19L-14-3L-1-5L1-8H7L12-4L19-3Q24 0 19 2L5 3L-2 2L-18 0H-22L-20-2Z",navy,c,1.15)
  +line("M-2-9H11M21-6V6M0-7H7L10-4H0ZM4-7V-4M6 2L4 6M15 2V6M-23-2H-13",c,.9)
  +dot(4,6,1.7,bg,c)+dot(15,6,1.25,bg,c));
const horizon=()=>solid("M0 105L35 91L60 98L95 84L165 104L208 89L235 99L261 90L300 104V144H0Z","#142436")+line("M0 105L35 91L60 98L95 84L165 104L208 89L235 99L261 90L300 104",dim);
const ground=()=>rect(0,119,300,25,"#101a26",0)+line("M0 119H300",dim);
const grid=()=>`<g opacity=".29">${times(11,i=>line(`M${i*30} 6V144`,"#39516b",.75))}${times(5,i=>line(`M0 ${i*30+14}H300`,"#39516b",.75))}</g>`;
const card=(x,y,w,h,t,n,c=gold)=>rect(x,y,w,h,bg,6,dim)+label(x+w/2,y+18,t,soft,12)+label(x+w/2,y+h-10,n,c,16);
// A few field boundaries and landmarks keep the two ground-reference views
// aligned while the pilot changes one condition.
function farmland(){
  return rect(2,4,296,140,"#112a33",5)+
    solid("M3 8H84V99H3ZM87 103H233V143H87ZM185 5H294V67H185Z","#152b3e")+
    times(11,j=>line(`M${7+7*j} 8v91M${189+10*j} 5v61M93 ${106+3.4*j}H230`,"#203848",.68))+
    line("M3 101H297M85 5V144M87 38H182M182 4V101M182 69H297M234 69V144","#344c5a",1.2)+
    times(17,j=>dot(84+(j%2?1:-2),8+j*7.8,1.8+j%2,"#365357"))+
    rect(252,99,22,14,"#263d4d",1,dim)+line("M252 106H274M264 99V84H297",dim)+
    times(9,j=>dot(237+j*6,119+Math.sin(j*2)*2,1.5+j%3,"#28484d"));
}
// Place the tires on the distance marker even when the nose is up.
const atMain=(x,y,span,pitch=0)=>at(x,y,-pitch,1,aircraft(-.139*span,-.15*span,span));
const charts = {
  gusts(i,v,show) {
    const cross=i===2,steady=i?16:8,peak=steady+10,dx=7.2;
    const pos=kt=>36+kt*dx,lo=pos(steady),hi=pos(peak),limit=pos(12);
    const scale=times(7,k=>line(`M${pos(5*k)} 39V90`,dim,.7)+label(pos(5*k),103,String(5*k),soft,12));
    const bars=rect(36,55,lo-36,20,cyan,2)+rect(lo,55,hi-lo,20,gold,2)+
      line(`M${lo} 50v30M${hi} 50v30`,ink,1.3);
    const mark=cross?
      line(`M${limit} 42V86`,bg,4)+line(`M${limit} 42V86`,risk,2.2)+
      rect(limit-44,26,88,21,bg,4,dim)+label(limit,41,"Limit 12",risk,13):
      line(`M${lo} 51v-7H${hi}v7M${(lo+hi)/2} 45V75`,bg,2)+
      line(`M${lo} 50v-6H${hi}v6M${(lo+hi)/2} 44V76`,ink,1.3)+
      label((lo+hi)/2,37,"10 kt",gold,14)+
      times(2,j=>label(lo+(j+.5)*(hi-lo)/2,70,"5",bg,13));
    return label(20,18,"WIND · KT",soft,12,"start")+
      label(280,18,cross?"CROSSWIND":"HEADWIND",cross?risk:cyan,12,"end")+
      scale+bars+(show?mark:"")+
      (show?label(150,132,cross?steady+" kt already exceeds 12 kt":"65 + 5 = 70 KIAS",cross?risk:gold,14):
        label(21,132,"Steady "+steady,cyan,13,"start")+label(277,132,"Gust "+peak,gold,13,"end"));
  },
  rivet(i,_,reveal) {
    // Stitched lap joint, same lighting and fastener in both views.
    const head = (x,y) => at(x,y,0,1,
      dot(.6,.9,7.8,"#34465c")+dot(0,0,7.5,"url(#fastener)",bg,.8)+
      line("M-6 0Q-5 -6 1 -6","#f1f7ff",.92)+line("M-1 6Q4 6 6 1","#1e344a",.7)+
      dot(-1.5,-2.5,1.65,"#dceaf8"));
    const seam=y=>at(0,y,0,1,line("M7 1H293",bg,2)+line("M7 -1H293","#d0e0f1",.72));
    const trail=i ? solid("M-10 0Q-12 -14 8 -9Q19 -6 56 -9L72 -6L65 5Q21 4 6 9Q-10 14 -10 0Z","url(#rivet-trail)")+
      times(14,n=>{
        const y=Math.sin(n*1.61)*6, x=13+(n*19)%48;
        return solid(`M3 ${y-1}Q12 ${y*1.27} ${x} ${y*.8-.3}Q13 ${y*.84} 6 ${y+.3}Z`,n%3?"#07111c55":"#a1b8d224");
      }) : "";
    const lens=reveal?
      `<clipPath id="head-close"><circle cx="71" cy="73" r="54"/></clipPath>`+
      line("M95 25L178 55M96 121L178 85",bg,3)+line("M95 25L178 55M96 121L178 85",gold,1.1)+
      dot(71,73,57,bg,gold,1.7)+dot(71,73,54,"url(#rivet-skin)")+
      '<g clip-path="url(#head-close)">'+at(54,73,0,3.3,trail+head(0,0))+"</g>" : "";
    return `<defs>
      <linearGradient id="rivet-skin" x2=".17" y2=".93">
        <stop stop-color="#4d6984"/><stop offset=".29" stop-color="#afc9dd"/>
        <stop offset=".61" stop-color="#7895b2"/><stop offset="1" stop-color="#364f6b"/>
      </linearGradient>
      <radialGradient id="fastener" cx=".35" cy=".27" r=".78">
        <stop stop-color="#cfe4fa"/><stop offset=".57" stop-color="#819dbb"/>
        <stop offset="1" stop-color="#2e4762"/>
      </radialGradient>
      <linearGradient id="rivet-trail" x2=".86" y2=".1">
        <stop stop-color="#091524"/><stop offset="1" stop-color="#142332" stop-opacity="0"/>
      </linearGradient>
    </defs>`+
    rect(7,9,286,129,"url(#rivet-skin)",7,"#9bb9d6")+seam(48)+seam(92)+
    line("M53 9V48M241 92V138",bg,1.45)+line("M54 9V47M242 94V137",soft,.7)+
    times(6,n=>head(n*46+35,29)+head(n*46+35,114))+
    at(173,70,0,1,trail)+times(6,n=>head(n*46+35,70))+lens+
    (reveal?dot(173,70,15,"none",bg,3.6)+dot(173,70,15,"none",gold,1.65)+
      line("M184 60L208 35H270",bg,3.7)+line("M184 60L208 35H270",gold,1.75)+
      rect(193,15,90,28,bg,5)+label(238,34,i?"Dark trail":"Even rim",pale):"");
  },
  flow(i,_,reveal) {
    // A passenger's lap, then the footwell. The evidence lives in the
    // hardware, so there is no checklist checkmark to give away the answer.
    if (!i) {
      const seat = solid("M29 143L39 19Q40 5 57 5H241Q257 6 259 22L272 143Z","#132538",dim,1.2)
        +solid("M59 141L64 32Q66 20 86 20H212Q233 20 234 36L242 141","#2b425b",soft)
        +times(2,j=>at(j?256:45,0,0,1,line("M-3 19V139",dim,1,"3 3")+dot(-3,125,4,bg,soft)));
      const person=solid("M85 10Q151 3 213 10L224 84L210 115L90 115L76 80Z","#4f7492","#b1d4e7",1.3)
        +solid("M89 11L92 54L88 66Q112 78 160 74L203 57L200 79L218 86L207 102L110 96L79 78Z","#355775")
        +line("M147 9L147 73M114 23H131V43L119 49L106 42V23H115M106 28H131",soft,.85)
        +times(3,k=>dot(151,19+19*k,1.5,soft))
        +solid("M86 76Q127 86 212 75Q235 91 232 143H155L146 115L139 143H65Q62 98 86 76Z","#203953",soft)
        +line("M71 121Q90 115 97 91M224 119Q204 105 204 92M142 92L147 113M159 92L158 108L149 112",dim,1.1)
        +times(2,j=>at(j?229:68,35,j?-8:8,1,solid("M-11 -23Q-22 -21 -20 15L-11 37L15 27L12 -10Q7 -29 -11 -23Z","#517795","#96b9d0")+line("M-13 32L13 21",soft,1)));
      const web=(d)=>line(d,"#090f18",16)+line(d,"#995b24",13)+line(d,gold,10)+line(d,"#855126",.9,"2 2");
      if(reveal) return seat+person+web("M214 7L128 94")+web("M39 114Q71 102 133 94")+web("M259 113Q207 97 168 94")
        +rect(118,84,34,20,"#455873",4,ink)+rect(122,89,10,10,bg,1,soft)
        +rect(138,81,39,26,bg,5,ink)+rect(142,85,30,18,"#546c85",2,ink)
        +rect(148,89,18,10,"#ba5241",2,risk)+line("M143 87V101",ink,2)
        +line("M135 102V122H162",cyan,1.6)+dot(135,102,2.2,cyan)
        +rect(159,111,121,25,bg,4,dim)+label(219,128,"Check latch",cyan);
      return seat+person+web("M214 7L112 96")+web("M39 114Q71 102 107 94")+web("M259 113L192 96")
        +at(111,94,-8,1,rect(-15,-10,26,21,"#455873",4,ink)+rect(-11,-5,12,11,bg,1,soft)
          +solid("M8 -7H26L29 -5V5L26 7H8Z",ink,soft)+rect(17,-3,7,6,bg,1))
        +at(184,96,10,1,rect(-19,-13,36,26,bg,5,soft)+rect(-13,-9,27,18,"#546c85",2,ink)
          +rect(-9,-5,19,10,"#ba5241",2,risk)+line("M-16 -7V7",ink,2));
    }
    const pedal=at(0,0,0,1,
      solid("M-11 -8L-7 38H8L12 -8Z",dim,soft)+dot(0,36,4,navy,soft)
      +rect(-31,-30,62,50,bg,7,dim)
      +solid("M-26 -27H25L31 4Q31 12 25 13H-26Q-32 13 -32 4Z","#2f4963",soft,1.2)
      +times(7,n=>line(`M${-19+n*6.3} -22v19`,soft,1.4))
      +line("M-30 2H29M-30 7H29",dim,1.4)
      +rect(-34,12,68,12,navy,4,ink)+times(10,n=>line(`M${-28+n*6} 14v8`,dim,.85)));
    const bottle=solid("M-29 -11Q-36 -11 -36 -8V8Q-36 11 -31 11H13Q20 11 25 5H33V-5H25Q21 -11 13 -11Z","#254456",cyan,1.4)
      +rect(30,-7,10,14,gold,2,pale)+rect(-17,-11,23,22,"#488493",3,cyan)
      +times(3,n=>line(`M${-31+n*4} -9V9`,"#7bc5da"))
      +line("M-33 -6H14L23 -2H28",ink,1.2)+line("M-30 7H13",cyan,.9)
      +solid("M-6 -4Q-13 4 -6 6Q1 4 -6 -4Z",ink);
    return solid("M15 142L47 29H253L285 142Z",bg,dim)
      +solid("M45 91H256L280 142H20Z","#1e3047",dim)
      +times(15,n=>line(`M${53+n*14} 91L${29+n*17.5} 142`,"#30465e",1))
      +rect(21,4,258,19,navy,5,dim)+rect(44,28,211,7,navy,2,dim)
      +times(5,n=>dot(47+n*51,13,2,soft))
      +at(101,57,-3,1,pedal)+at(199,57,3,1,pedal)
      +(reveal?times(2,n=>at(99+n*102,89,0,1,arrow(0,23,0,5,cyan,1.7)))
        +rect(87,114,126,23,bg,4,dim)+label(150,130,"Check travel",cyan):
        at(186,90,16,1,rect(-39,0,82,18,"#070e19",9)+bottle))
      +line("M21 141L44 58M280 141L256 58",soft,1.2);
  },
  fire(i,_,reveal) {
    // All three views share the spark marker and time base. The curves
    // isolate combustion from compression. They are not pressure data.
    const early=i===1,shock=i===2,c=i?risk:gold;
    const plug=(x,tilt)=>at(x,37,tilt,1,
      rect(-3.5,-17,7,10,"#aebcd1",1)+rect(-5,-11,10,5,dim,1,ink)+
      rect(-3.8,-6,7.6,12,"#506885",.5,soft)+line("M-4-3H4M-4 0H4M-4 3H4M0 6V9M3 6V11H0",ink,1.35));
    const flame=(x,y,a)=>at(x,y,a,1,
      solid("M-11-1Q-20 9-11 17Q-6 24 7 21Q20 18 14 5L10-1Z","#ad5332",gold)+
      solid("M-7-2Q-14 7-6 14Q-1 17 7 14Q14 7 6-2Z",gold)+
      solid("M-5 0Q-8 10 1 11Q7 8 5 0Z","#fff2c0"));
    const engine=at(8,1,0,1,
      times(9,j=>rect(3,41+6*j,95,2.5,"#425972",1))+
      solid("M10 107V36L32 23H68L90 36V107Z","#344b64",soft)+
      solid("M17 106V40L35 31H65L83 40V106Z",bg,dim)+
      times(18,j=>dot(21+(j*23)%60,44+(j*13)%32,1,"#64839f"))+
      (early?flame(18,65,-90)+dot(19,65,5,"#d64832",risk,2)+dot(19,65,2,pale):
        flame(34,48,-10)+flame(66,48,10))+
      (shock?at(50,71,0,1,solid("M-7-3L-11-12L-3-7L0-15L4-8L13-13L9-4L16 0L7 2L9 8H-9L-7 2L-16-1Z","#e84d34",gold,1.5)+dot(0,-1,5,pale)):"")+
      plug(31,-17)+plug(69,17)+
      rect(18,80,64,29,"#627f97",2,soft)+rect(18,81,64,5,soft,2)+
      line("M19 89H81M19 93H81M19 97H81",bg,2)+
      solid("M40 118L43 106H57L60 118Z","#536a84",dim)+dot(50,106,7,bg,soft)+dot(50,106,3,dim)+
      label(50,135,early?"Hot spot":shock?"End gas":"Plugs",c,12.5));
    const normal="M173 107C183 107 185 54 216 54S260 99 287 103";
    const d=early?"M143 107C155 107 160 41 192 41S245 99 287 103":shock?
      "M173 107Q184 106 191 78L197 62L200 31L204 58L209 39L213 58L218 48L223 57L227 53Q254 96 287 103":normal;
    const onset=early?143:173;
    const focus=shock?[192,227,200,31]:early?[143,168,143,107]:[168,206,173,107];
    return engine+label(201,18,reveal?["Smooth rise","Before spark","Sudden spike"][i]:"Burn pressure",reveal?c:ink,12.6)+
      line("M121 31V108H289M121 49H289M121 79H289",dim,.8)+
      solid(`${d}V107Z`,early||shock?"#472d2b":"#3c3224")+
      (i?line(normal,soft,1.4,"4 3"):"")+line("M121 107H"+onset+d,c,2.2)+
      line("M168 29V114",cyan,1.6,"3 2")+dot(onset,107,3.8,c,bg)+
      (reveal?rect(focus[0],26,focus[1]-focus[0],82,c+"20",2)+
        dot(focus[2],focus[3],7.5,"none",c,1.45)+
        (early?line("M143 115H168M143 112v6M168 112v6",c,1.35):""):"")+
      label(168,131,"Spark",cyan)+label(245,131,"Time →",soft);
  },
  fifty(i,_,reveal) {
    const x=i?105:195;
    return label(14,21,i?"Full flaps":"Flaps 10°",ink,14,"start")+label(286,21,"2,550 lb",soft,14,"end")+
      times(21,n=>pine(14*n+8,113,.42+.23*Math.sin(n*2)))+
      hangar(i?248:23,113,1.28)+
      solid("M0 111H300V148H0Z","#132438")+
      rect(i?103:0,116,197,19,"#364960",0,soft)+
      times(6,n=>line(`M${(i?133:12)+n*28} 126h14`,ink,1.3))+
      times(5,n=>line(`M${i?107:181} ${119+n*3}h12`,ink,1.4))+
      line(`M${x} 70V115M${x-6} 70h12M${x-6} 115h12`,gold,1.3,"3 2")+
      label(x+(i?-36:36),96,"50 ft",gold,14)+
      arrow(...(i?[17,29,49,39]:[247,42,285,27]),cyan,1.7)+
      line(i?"M161 78Q238 109 278 112":"M22 112Q84 108 142 75",cyan,1.9,"5 3")+
      atMain(x,70,98,i?1:10)+line(`M${x-29} 139h56`,dim,2)+
      (reveal?line(`M${x} 70h${i?54:-78}`,gold,1.5)+dot(x,70,2.4,gold)+
        rect(i?159:17,55,100,29,bg,5,gold)+label(i?209:67,75,i?"61 KIAS":"56 KIAS",gold,16):"");
  },
  rollLead(i,_,reveal) {
    const a=i?112:68, x=81, y=72, sign=i?-1:1;
    const ray=(d,r)=>bearing(x,y,d,r).join(" ");
    return compass(x,y,67,5)+
      solid(`M81 72 L${ray(a,55)} A55 55 0 0 ${+!i} ${ray(90,55)}Z`, "#483828")+
      line(`M81 72L${ray(a,65)}`,gold,2.5)+line("M81 72H238",cyan,1.6,"4 3")+
      arrow(...bearing(x,y,90-sign*5,64),145,72,cyan,1.7)+
      (reveal?line(`M${ray(a,54)}A54 54 0 0 ${+!i} ${ray(90,54)}`,gold,2.6)+
        '<g opacity=".35">'+overhead(x,y,58,a)+'</g>':"")+
      overhead(x,y,58,reveal?90:a)+label(x,29,"N",soft,12)+
      label(x,122,i?"LEFT":"RIGHT",soft,12)+label(36,y+5,"W",soft,12)+
      rect(158,7,132,48,bg,6,dim)+label(224,22,reveal?"START":"HEADING",soft,12)+label(224,47,i?"112°":"068°",gold,19)+
      at(223,70,0,.85,line("M-10 10H10M-7 10L-2-4H2L7 10M-5 3H5 M0-4V-9",ink,1.5)+halo(0,-9,10,cyan))+
      label(223,104,reveal?(i?"−22° left":"+22° right"):"Landmark",soft,13)+label(223,126,"090°",cyan,18);
  },
  turnTrend(i,_,reveal) {
    const speed=i?123:82, c=i?gold:risk;
    // The same vertical scale in both traces puts the 95 kt start at the same height.
    const plot=n=>[[162,219,282][n],78-([95,i?105:90,speed][n]-95)*1.5];
    const endY=plot(2)[1];
    const path=`M${plot(0)}L${plot(1)} ${plot(2)}`;
    return rect(0,0,300,144,bg)+
      rect(0,82,145,65,"#1c3145",0)+line("M0 82H145",soft,1,"4 4")+
      tailView(73,i?68:64,i?61:48,i?.315:.39)+
      rect(7,118,130,21,bg,4,c)+label(72,133,i?"NOSE LOW":"STALL HORN",c,12)+
      line("M145 0V144",dim)+label(222,21,reveal?i?"Spiral dive":"Stall cues":"AIRSPEED · KT",reveal?c:soft,13)+
      times(4,n=>line(`M157 ${38+n*21}H290`,dim,.8,"2 3"))+
      solid(path+"V108H162Z",c+"16")+line(path,c,2.6)+
      times(3,n=>dot(...plot(n),4,c,bg))+
      (reveal?
        line("M162 78H282",soft,1.25,"3 3")+dot(282,endY,7,"none",c,1.65)+
        arrow(282,78,282,i?46:89,c,1.7):"")+
      label(173,132,95,ink,15)+arrow(195,127,222,127,soft,1.6)+label(259,132,speed+" kt",c,15);
  },
  mist: bravoCrossing,
  // A trainer with separate attitude and air data sources. The tapes survive
  // an isolated attitude failure. Trace only the shared attitude feed on reveal.
  dual(i,_state,reveal) {
    const horizon=line("M-26 0H26",ink,1.35)+
      line("M-9 -11H9M-5 -5.5H5M-5 5.5H5M-9 11H9",ink,.82)+
      line("M-20 0H-9L-6 4M6 4L9 0H20","#202430",3.5)+
      line("M-20 0H-9L-6 4M6 4L9 0H20",gold,2.3)+dot(0,0,1.9,gold,bg,.6);
    const roll=times(7,n=>at(0,0,20*n-60,1,line(n%3?"M0 -24v3":"M0 -25v5",ink,1)))+
      solid("M-3 -16L0 -21L3 -16Z",gold);
    const tape=(x,right)=>at(x,0,0,1,
      rect(-13,-26,26,52,"#18293c",1)+
      times(9,n=>line(`M${right?-12:12} ${(n-4)*5.7}h${(right?1:-1)*(n%2?4:7)}`,soft,1))+
      rect(-15,-7.5,30,15,"#050a12",1,soft)+label(0,3.7,right?"3000":"90",ink,11.2));
    const face=i?
      rect(-24,-26,48,52,"#0c1421",2)+line("M-18 -19L18 19M18 -19L-18 19",risk,3.4):
      rect(-26,-26,52,26,"#326e9b",0)+rect(-26,0,52,26,"#805135",0)+roll+horizon;
    const display=(x,dark)=>at(x,44,0,1,
      rect(-70,-39,140,78,"#203147",6,dark&&reveal?risk:dim)+
      rect(-64,-33,128,66,"#030812",3,"#142132")+
      times(4,n=>dot(n%2?65:-65,n<2?-34:34,1.35,"#0a121d",dim,.6))+
      (dark ? solid("M-62 -31H28L-31 31H-62Z","#111d2c66"):
        rect(-58,-28,116,56,"#0b1724",2)+face+tape(-42,false)+tape(42,true))+
      times(6,n=>rect(-27+n*9.5,34,6.6,2.6,bg,.8)));
    const standby=at(267,117,0,1,dot(0,0,28,bg,dim,1.6)+dot(0,0,24,"#734630")+
      solid("M-24 0A24 24 0 0 1 24 0Z","#326e9b")+at(0,0,0,.88,roll+horizon));
    const feed=i?risk:cyan;
    const source=reveal?line("M101 105V94H76V86M101 94H224V86",feed,1.65,i?"3 2":"")+
      dot(101,94,2.6,feed)+times(2,n=>at(n?224:76,86,0,1,solid("M0 -2L-4 4H4Z",feed)))+
      rect(36,105,130,36,navy,5,feed)+label(101,119,"Attitude source",ink,12)+
      label(101,134,i?"Failed":"Working",feed,12):
      label(101,116,i?"Both horizons out":"One display dark",ink,13)+
      label(101,133,"90 kt · 3,000 ft",soft,12);
    return display(76,!i)+display(224,false)+standby+label(211,122,"Standby",gold,11.9)+source;
  },
  returns(i,_state,reveal) {
    const cloud=(x,y,r,k=1)=>at(x,y,r,k,
      solid("M-31 7L-32 0 -38-4 -34-13 -27-14 -25-25 -16-31 -7-28 -2-24 6-28 13-23 23-24 24-16 30-12 30-4 36 0 28 14 18 13 9 22 6 21 1 27 -7 22 -18 22 -21 13Z","#225c4d","#458b6c")+
      solid("M-26 3L-23-7 -26-12 -11-23 -3-18 5-22 11-16 19-17 24-8 21-3 28 3 21 8 14 6 9 14 -2 15 -9 11 -17 12 -20 5Z","#4c9b56")+
      solid("M-21-4L-17-12 -11-16 3-12 8-15 13-9 18-7 16-2 19 3 12 6 6 4 3 11 -7 7 -13 9 -13 1Z","#de9d3c")+
      solid("M-12-5L-7-12 2-8 7-10 12-4 6 0 4 5 -1 2 -8 3Z","#bd4945")+
      solid("M-30 13l4-2 4 5 -3 5 -6-2Z M19 25l4-5 4 4 -6 5Z","#377858"));
    const track=line("M150 108V10",pale,1.3,"4 4");
    const rings=times(3,k=>dot(150,123,34+k*35,"none","#31516c",.85));
    const start=plane(150,123,0,.9)+line("M150 140v7",gold,2);
    const tag=(text,right,c=cyan)=>rect(10,110,91,26,bg,5)+label(18,128,text,ink,13,"start")+
      rect(197,110,93,26,bg,5)+label(282,128,right,c,13,"end");
    // Dashed outlines are possible echoes, kept distinct from the actual scan.
    const possible=(x,y,scale)=>at(x,y,0,scale,
      line("M-28 -4L-23 -12 -13 -10 -7 -17 6 -14 14 -10 21 -12 29 -3 22 7 15 6 8 14 -3 12 -11 16 -15 9 -27 7Z",gold,1.9,"4 3")+
      line("M-14 -3L-4 -7 5 -3 13 -5 11 4 1 7 -12 4Z",gold,1.4,"3 3"));
    if(i===2) return rings+track+cloud(111,44,24,.77)+cloud(150,42,17,.97)+cloud(187,40,-12,.68)+
      line("M186 63l12 14h8",soft,1.25)+label(210,82,"Heavy",risk,13.5,"start")+
      (reveal ? line("M143 74l14 14m0-14-14 14",risk,2.8)+
        rect(9,71,105,27,bg,5,gold)+label(62,89,"“Unable”",gold,14)+line("M105 98l22 15",gold,1.25) :
        label(17,96,"Vector",soft,13,"start")+line("M71 92h59l19-10",soft,1))+start+tag("ATC call","12 o’clock",gold);
    if(i===1) return solid("M150 123L8 8Q150-56 292 8Z","#132c39")+
      solid("M150 123L84 0H218Z","#07111c")+rings+
      line("M150 123L8 8M150 123L292 8","#467086",1.2)+
      line("M150 123L84 0M150 123L218 0",dim,1,"4 3")+
      cloud(150,73,5,1.07)+(reveal?
        possible(151,21,.95)+line("M181 19h11",gold,1.25)+rect(193,6,101,25,bg,4)+label(244,23,"Hidden cell?",gold,13):
        rect(119,6,62,20,bg,4)+label(150,21,"Clear?",soft,13)+line("M150 26v10",soft,1.3))+
      start+tag("On board","Radar");
    return line("M0 29L63 34 89 46 87 114 109 148 M197 0L191 61 219 105 204 148 M0 88L93 97 110 83 267 89 300 81","#263e58")+
      rings+track+cloud(93,62,28,1.14)+cloud(192,48,19,.72)+cloud(224,65,-23,.84)+
      (reveal?possible(150,57,1.15)+line("M149 35V28",gold,1.4)+
        rect(95,5,110,23,bg,4)+label(150,21,"Possible now",gold,13):
        rect(126,7,48,21,bg,4)+label(150,22,"Gap?",ink,13))+
      start+tag("Mosaic","3 min");
  },
  stallCues(i,_,reveal) {
    const sky=at(0,0,0,5/6,ridges(155,29))+
      rect(0,129,300,15,"#142333",0)+line("M0 129H300",dim);
    const horn=rect(9,9,124,22,bg,4,risk)+label(79,25,"STALL HORN",risk,12.8)+
      solid("M16 18H19L23 15V25L19 22H16Z",risk)+line("M26 17q2 3 0 6M29 15q4 5 0 10",risk,1.35);
    if(!i)return sky+horn+
      times(12,j=>pine(4+11*j,129,.32+.2*Math.sin(4*j)))+
      hangar(166,127,.8)+hangar(198,127,.61)+
      solid("M219 124H281L300 133H221Z","#43546c",soft)+times(4,n=>line(`M${229+n*16} 128h6`,ink,1.2))+
      line("M222 124L226 133",ink,1.5)+
      line("M20 45L221 125",soft,1.4,"4 4")+aircraft(86,67,109,4)+
      arrow(144,86,192,105,cyan)+(reveal?
        rect(167,8,127,80,bg,4,dim)+label(230,26,"Reduce AOA",gold,13)+
        solid("M195 50L264 45Q265 63 259 75Z",gold+"30")+
        solid("M177 51Q199 44 215 46Q223 49 215 51L177 51Z",navy,ink)+
        line("M195 50L281 44",gold,1.7)+arrow(195,50,277,82,cyan,1.7)+
        arrow(253,50,250,63,gold,1.85):label(231,52,"On final",ink,15));
    return sky+horn+aircraft(85,56,105,6)+
      (reveal?rect(15,94,272,35,risk+"25",0):"")+
      line("M15 94H287",gold,1.5,"5 4")+label(286,86,reveal?"Finish ≥ 2,800 ft MSL":"Finish ≥ ?",gold,13,"end")+
      line("M189 98V126M183 98H195M183 126H195",ink,1.25)+
      label(178,116,"1,500 ft AGL",ink,12,"end")+label(286,140,"1,300 ft MSL",ink,12,"end")+
      label(286,24,"DEMO",cyan,13,"end")+label(286,46,"At altitude",ink,14,"end");
  },
  crossControls(i,_,reveal) {
    if(!i)return farmland()+
      rect(119,2,32,67,"#253647",0,ink)+
      times(6,j=>line(`M${122+j*5} 57v9`,ink,2))+
      line("M135 6V142",ink,1.5,"7 4")+
      (reveal?solid("M166 98V43A55 55 0 0 1 205 59Z",risk+"44")+line("M166 43A55 55 0 0 1 205 59",risk,2.2):"")+
      line("M12 130H93Q136 130 164 101",cyan,2.3)+
      arrow(167,98,205,60,cyan)+line("M166 98V42",gold,2,"4 3")+
      overhead(166,98,71,0)+
      label(232,30,"Nose",gold,13)+line("M175 44L197 26H209",gold)+
      label(258,66,"Path",cyan,13)+line("M215 60h19",cyan)+
      rect(6,6,93,23,bg,4,dim)+label(52,22,reveal?"Skid":"Left turn",reveal?risk:ink,13)+arrow(21,130,54,130,cyan)+
      (reveal?rect(4,33,116,78,bg+"d9",5)+arrow(162,75,145,75,gold,1.8)+
        label(9,49,"Left rudder",gold,13,"start")+label(9,87,"Right",soft,12,"start")+
        label(9,103,"aileron",soft,12,"start")+yoke(95,96,18,.48):"")+
      (reveal?rect(205,109,89,24,bg,4,dim)+label(249,125,"Go around",gold,13):"");
    return at(0,0,0,5/6,ridges(85,27))+rect(0,71,300,73,"#172b35",0)+
      shortFinal(150,71,140,49).surface+
      (reveal?line("M150 8V144",cyan,1.8,"5 4")+dot(150,68,11,"none",cyan,1.45):"")+
      tailView(150,67,-8,.63)+label(55,21,"Wind",cyan,14)+arrow(19,31,93,31,cyan)+
      label(281,24,"Right rudder",ink,13,"end")+line("M202 30H189L168 55",gold,1.2)+
      arrow(151,55,168,55,gold,2)+label(11,113,"Left wing",gold,13,"start")+
      label(11,130,"low",gold,13,"start")+line("M42 98V83L48 77",gold)+
      (reveal?line("M153 105H213",cyan,1.4)+dot(150,105,2.7,cyan)+
        rect(211,93,84,25,bg,4,dim)+label(253,110,"Aligned",cyan,13):"");
  },
  chord(i,_,reveal) {
    const path=i?-4:8, reach=(a,d)=>[81+d*Math.cos(a*Math.PI/180),84-d*Math.sin(a*Math.PI/180)];
    const [x,y]=reach(12,198), [xx,yy]=reach(path,198);
    const g=reach(12,134), p=reach(path,134);
    return line("M9 84H292",dim,1,"4 3")+
      solid(`M81 84L${g.join(" ")}A134 134 0 0 1 ${p.join(" ")}Z`,"#ffb55338")+
      at(81,84,-12,1,solid("M-65 0C-40 -4 16 -16 37 -5Q42 -3 43 0C42 9 -9 6 -65 0Z",navy,soft,1.3)+
        times(7,j=>line(`M${j*11-40} ${-3-j*.74}v${5+j*1.1}`,dim,.9)))+
      line(`M${reach(12,-66).join(" ")}L${x} ${y}`,gold,2)+arrow(81,84,xx,yy,cyan,2)+dot(81,84,2.5,ink)+
      label(212,24,"Chord +12°",gold,13)+label(206,130,i?"Air path −4°":"Air path +8°",cyan,13)+
      line(`M228 114V${reach(path,147)[1]+6}`,cyan,1,"3 2")+
      aircraft(54,38,86,12)+line("M57 56V67L65 72",soft,1,"3 2")+
      (reveal?
        line(`M${g}A134 134 0 0 1 ${p}`,pale,2.3)+
        line(`M${reach((12+path)/2,134)}L131 120H99`,pale,1.15)+
        rect(8,108,93,25,bg,4,dim)+label(54,125,`AOA ${12-path}°`,pale,14):"");
  },
  climb(i,_,reveal) {
    // Keep speed, the reference altitude and the terrain fixed. A five
    // degree pitch above the track is a schematic attitude in each case.
    const angle=[0,4,-4][i], y=x=>70-(x-6)*Math.tan(angle*Math.PI/180);
    return `<g transform="scale(.83333 1)">${ridges(137,24)}</g>`+times(18,j=>pine(11+j*16,137,.33+(j%4)*.1))+
      hangar(237,137,.75)+line("M0 137H300",soft)+
      (reveal&&i?solid(`M6 70H289V${y(289)}Z`,cyan+"42"):"")+
      (i?line("M6 70H288",dim,1,"3 5"):"")+
      line(`M6 70L71 ${y(71)}M195 ${y(195)}L283 ${y(283)}`,cyan,1.8,"5 4")+
      arrow(276,y(276),291,y(291),cyan,1.7)+aircraft(133,y(133),129,angle+5)+
      line("M14 15H45",cyan,1.9,"5 4")+label(53,20,"Flight path",cyan,13,"start")+
      label(287,20,"78 KIAS",ink,13,"end")+
      (reveal?
        line(`M267 70V${y(267)}M261 70H273M261 ${y(267)}H273`,gold,1.75)+
        rect(65,99,171,23,bg,4,dim)+label(150,115,["Altitude steady","Gaining height","Losing height"][i],gold,13.1):"");
  },
  balance(i,_,reveal) {
    const forward=i===0, add=i===2, a=116, b=167;
    const bag=(x,on)=>at(x,64,0,1,
      (on?rect(-11,-8,22,16,"#553b20",2,gold):line("M-11 -8H11V8H-11Z",soft,1.4,"3 2"))+
      line("M-4 -8v-4h8v4M-6 -8V8M6 -8V8",on?gold:soft,1.15));
    // Keep a real station-scale pointer, then enlarge only the short section
    // of arm containing the three possible CGs. The datum is at x=82.
    const cg=add?89000/2050:forward?40.5:43.5;
    const station=82+cg*.85,mark=150+(cg-42)*54;
    const close=solid("M116 86H120L274 112H26Z","#34527377")+
      dot(station,86,2.1,cyan)+rect(5,98,290,49,bg,4,dim)+
      line("M42 123H258",ink,1.3)+
      times(9,n=>line(`M${42+n*27} 123v${n%2?3:6}`,soft,1))+
      times(5,n=>label(42+n*54,141,40+n,n===2?ink:soft,12.6))+
      arrow(150,115,mark,115,gold,1.7)+dot(150,115,2.9,ink)+line(`M${mark} 107v17`,gold,2)+
      label(150,110,add?"2,050 lb":"2,000 lb",soft,11.7)+label(279,142,"in",soft,11);
    // Show the result on every choice. The reasoning adds the change in
    // moment without hiding the new balance point behind a second click.
    const change=reveal?(add?"+5,000":forward?"−3,000":"+3,000")+" lb·in":
      add?"Add 50 lb":forward?"50 lb forward":"50 lb aft";
    return label(12,18,change,gold,13,"start")+
      label(288,18,"CG 42 → "+cg.toFixed(2)+" in",cyan,12.6,"end")+
      `<g opacity=".73">${aircraft(149,65,285,0,false)}</g>`+
      (add?label(b-9,38,"100 in",soft,12,"end")+arrow(b,29,b,48):
        line("M116 48V32H167V48",soft,1,"3 2")+rect(120,24,43,17,bg,3)+label(141.5,37,"60 in",ink,12)+
        bag(a,forward)+arrow(forward?b-14:a+14,64,forward?a+14:b-14,64))+
      bag(b,!forward)+close;
  },
  landing(i,_,reveal) {
    if(i>=2) {
      const up=i===2, a=up?115:73, b=up?73:115, angle=up?-9.5:9.5;
      const edge=(x,y,n)=>line(`M${x} ${y}v-21`,dim,1.2)+dot(x,y,2.5,cyan)+
        label(x===25?7:293,y-26,n+" ft",cyan,13,x===25?"start":"end");
      return ridges(124,59)+
        (up?pine(15,117,1.2)+pine(5,120,.88)+hangar(252,77,.78):
          hangar(12,75,.78)+pine(278,116,1)+pine(292,117,1.33))+
        solid(`M0 ${a+3}L25 ${a}L275 ${b}L300 ${b+3}V148H0Z`,"#112135")+
        line(`M25 ${a}H275V${b}`,dim,1,"4 4")+
        at(150,94,angle,1,rect(-127,0,254,7,"#3c5168",0)+line("M-127 0H127",ink,1.3)+
          times(12,n=>line(`M${-118+n*21} 3.5h10`,soft,1.25))+
          arrow(52,-7,97,-7,cyan,2)+aircraft(0,-14.85,99)+
          (reveal?arrow(0,16,up?-82:82,16,gold,2.5):""))+
        edge(25,a,up?440:500)+edge(275,b,up?500:440)+
        label(150,21,reveal?(up?"3% uphill":"3% downhill"):up?"Toward high end":"Toward low end",gold,14)+
        (reveal?label(150,39,up?"Gravity opposes roll":"Gravity aids roll",ink,12):"")+
        ruler(25,275,126,"2,000 ft");
    }
    const start=i?37:137, stop=262;
    return ridges(110,40)+hangar(183,108,.88)+hangar(209,108,.74)+
      pine(10,111,1.05)+pine(22,111,.82)+pine(287,110,1.3)+
      rect(0,110,300,38,"#101f31",0)+rect(18,114,268,8,"#3c5168",0)+
      line("M18 114H286",ink,1.2)+times(10,n=>line(`M${50+n*24} 118h11`,soft,1.6))+
      times(5,n=>line(`M${34+n*2.5} 115v6`,ink,1.3))+
      line("M37 50Q111 114 137 114",reveal?cyan:i?gold:dim,2.1,"5 3")+
      line("M37 50V114",cyan,1.3,"3 3")+label(8,21,"50 ft",cyan,13,"start")+
      line("M137 114H262",gold,3.2)+
      dot(37,50,2.7,cyan)+dot(137,114,3,gold)+dot(262,114,3,gold)+
      atMain(37,50,57)+atMain(137,114,76,3)+atMain(262,114,69)+
      label(143,48,"Touchdown",ink,12.8)+line("M143 55V83",soft,1.25,"3 2")+
      label(262,48,"Stop",ink,12.8)+line("M262 55V83",soft,1.25,"3 2")+
      (reveal?line("M37 124V131M37 127H137M137 124V131",cyan,1.5)+
        label(87,142,i?"650 ft air":"In the air",cyan,12.4)+ruler(137,262,127,"810 ft roll"):
        ruler(start,stop,127,i?"1,460 ft total":"810 ft roll"));
  },

  taxi(i, kind, reveal){
    const leaving=kind==="clear",hot=kind==="hot",parked=kind==="ramp"&&!i;
    // The horizontal branch meets the nose in the hot-spot view. On the
    // exit, the tail straddles the solid lines until the airplane moves on.
    const x=119,turn=hot?94:120,cy=leaving?(i?115:85):hot?125:98;
    const paint="#ffda5f",asphalt="#213247";
    const threshold=(a,b,r,t)=>at(a,b,r,1,times(6,n=>line(`M${-10+n*4} -15v11`,ink,2.35))+paintNumber(t,0,-18,0,.27,ink));
    const lights=(x,y)=>dot(x,y,2.45,"#319af52e")+dot(x,y,1,"#69b6ff");
    const runway=rect(4,5,292,37,"#34475b",1)+
      line("M5 8H295 M5 39H80 M158 39H295",ink,1.16)+
      line("M80 39H158",ink,1.1,"6 4")+
      threshold(5,23.5,90,"9")+threshold(295,23.5,-90,"27")+
      line("M43 23.5H257",ink,1.65,"12 9")+
      times(14,n=>dot(10+21.5*n,3.35,.92,ink)+(n>3&&n<7?"":dot(10+21.5*n,43.6,.92,ink)));
    const junction=solid("M76 42H162Q144 42 144 60V148H94V60Q94 42 76 42",asphalt)+
      solid(`M143 ${turn-30}q0 12 14 12H296v36H157q-14 0-14 12Z`,asphalt)+
      line("M119 54Q119 24 87 24M119 54Q119 24 151 24M119 54V151",paint,1.15)+
      line(`M119 ${turn-23}Q119 ${turn} 145 ${turn}H296`,paint,1.15)+
      times(6,j=>lights(159+24*j,turn-19)+lights(159+24*j,turn+19))+
      lights(92,57)+lights(92,77)+lights(92,102)+lights(92,127)+
      lights(146,57)+(hot?lights(146,126):lights(146,83))+
      line("M119 53V74",asphalt,3)+holdLines(x,55,50,4.7)+alphaSign(50,62,leaving);
    const traffic=parked?taxiTrainer(237,120,62,-90)+
      line("M210 120H145Q119 120 119 97V80",cyan,2,"5 4")+arrow(119,90,119,78,cyan,1.7):
      taxiTrainer(x,cy,65,leaving?180:0);
    const merge=hot&&i?taxiTrainer(218,94,58,-90)+arrow(191,94,163,94,cyan,1.8):"";
    // The same end of the silhouette is the nose going up and tail going down.
    const tip=cy-65*.29;
    let clue="";
    if(hot){
      const cross=dot(x,turn,20,"#ffc15f17",gold,1.6);
      const scan=line("M140 94H160",cyan,1.4,"4 3");
      if(reveal)clue=cross+(i?scan+label(220,137,"Scan right",cyan,13.7):
        line("M92 68H89V91H99",gold,1.4,"4 3")+label(230,136,"Brief the turn",pale,13));
    }else if(leaving){
      if(reveal){
        const marker=i?cyan:risk;
        clue=dot(x,tip,7,"none",marker,1.8)+
          line(`M127 ${tip}L159 111H174`,marker,1.3)+
          label(228,116,i?"Tail clear":"Tail overlaps",marker,13.5);
      }
    }else if(reveal){
      const stop=i?tip-4:73;
      clue=line(`M91 ${stop}H147L173 63`,i?risk:gold,1.8)+
        label(230,67,i?"Stop here":"Limit",i?risk:pale,14.4)+
        label(230,84,i?"Ask Ground":"Solid pair",ink,13);
    }
    return runway+junction+traffic+merge+clue+
      (hot?label(214,63,"Junction on A",soft,13):
       leaving||!reveal?label(222,67,leaving?"Leaving":"Approaching",soft,13)+label(222,84,"the runway",soft,13):"");
  },
  ramp(i,v,show) { return this.taxi(i,"ramp",show); },
  rwsl: runwayStatus,
  conflict(i,_,reveal) {
    // Threshold faces the arriving aircraft. On the crossing runway the
    // solid lines face the landing roll, with dashes toward the intersection.
    const x=i?218:188;
    return rect(2,3,296,141,"#112732",5)+
      times(7,j=>line(`M${13+j*42} 5v138`,"#193543"))+
      rect(84,55,214,36,"#37495b",0,soft)+
      times(8,j=>rect(87,58+j*3.9,9,2,ink,0))+
      line("M110 73H294",ink,1.3,"9 6")+
      line("M121 62h12M121 84h12",ink,3)+
      (i?rect(202,4,32,140,"#37495b",0,soft)+
        rect(200,56,36,34,"#37495b",0)+line("M218 7V53M218 94V139",ink,1.4,"7 4")+
        line("M158 55V91M162 55V91",gold,1.65)+line("M166 55V91M170 55V91",gold,1.65,"4 3")+
        label(133,24,"Hold short",gold,13)+line("M146 31L164 42V53",gold):
        solid("M161 91Q179 91 179 111V144H197V111Q197 91 215 91Z","#384759")+
        line("M188 143V94Q188 73 209 73M188 94Q188 73 167 73",gold,1.35)+
        line("M179 121H197M179 125H197",gold,1.5)+line("M179 113H197M179 117H197",gold,1.5,"3 2")+
        arrow(x,66,x,41,cyan,1.7)+label(x,28,"Entering",cyan,13))+
      (reveal?
        rect(x-17,54,34,39,risk+"38",3,risk)+line(`M79 73H${x+15}`,risk,2.2,"4 4")+
        line(`M${x} 73L${x-33} 117H111`,risk,1.65)+
        rect(7,102,i?147:106,30,bg,4,dim)+label(i?80:60,122,i?"Reject landing":"Go around",gold,13):
        label(28,116,"You",gold,13))+
      overhead(28,73,56,90)+arrow(52,73,78,73,gold,1.9)+
      (i?arrow(x,95,x,69,cyan,1.7):"")+overhead(x,i?119:86,52)+
      label(i?267:249,134,"Traffic",cyan,12);
  },
  clear(i,v,show) { return this.taxi(i,"clear",show); },
  hot(i,v,show) { return this.taxi(i,"hot",show); },
  radio(i,v,show) {
    const glass=i?"#15283c":"#83532c",rim=i?"#4c6983":pale;
    const tower=
      solid("M52 54H78L83 119H47Z",navy,soft)+solid("M70 54H78L83 119H72Z",bg,dim)+
      line("M48 110H82M49 95H81M50 80H80M51 65H79M66 56V119",dim,.7)+
      rect(53,103,10,15,bg,1,dim)+line("M52 35V16M58 34V23M76 34V9M79 34V19M43 50V44H87V50",soft)+
      dot(76,9,2,risk)+solid("M35 32L46 27H84L95 32L87 52H43Z",navy,ink)+
      solid("M38 35H92L86 49H44Z",glass,rim)+line("M48 35L52 49M58 35L59 49M71 35L70 49M82 35L78 49",rim)+
      rect(38,51,54,5,navy,1,soft)+line("M43 52V56M59 52V56M76 52V56M86 52V56",soft)+
      dot(41,55,1,dim);
    // Same ramp and traffic on either frequency. Only the recipient and
    // purpose of the call change when the part-time tower closes.
    const apron=rect(0,89,300,55,"#101f30",0)+
      line("M0 89H300 M0 93H300 M0 114H300","#344b63",.9)+
      times(7,j=>line(`M${35*j+49} 93 L${68*j-39} 146`,"#263c53",.75))+
      line("M0 124H214M172 121V127M211 121V127","#93784a",1.2)+
      times(6,j=>dot(18+j*54,91,1,"#85bce8"));
    const trainer=solid("M146 122L197 119L268 124L222 129L169 127Z","#08121c")+
      solid("M154 104L176 101L184 97H199L210 103L244 102L260 85H266L268 103L252 107L208 112L167 113L154 110Z","#0a1421")+
      aircraft(209,104,132,0,false).repeat(2);
    const traffic=aircraft(254,51,74,3);
    const air=show?at(202,91,i?-34:-154,1,times(3,j=>{
      const d=16+10*j,r=6+j*4;
      return line(`M${d} ${-r}q${r*.82} ${r} 0 ${2*r}`,gold,1.85);
    })):"";
    return ridges(89,24)+times(13,j=>pine(9+j*23,89,(j%3)*.12+.29))+
      hangar(118,89,.88)+hangar(146,89,.62)+apron+
      at(-5,3,0,.84,tower)+trainer+traffic+air+
      label(192,22,i?"Tower closed":"Tower open",i?soft:pale,14)+
      (show?label(150,140,i?"CTAF · announce intentions":"Ground · request taxi",gold,13):label(150,140,"Squawk Field · on the ramp",soft,12));
  },
  signal(i,v,show) {
    const wave=(x,y,w,c,phase)=>rect(x,y-16,w,32,c+"14",4,c+"80")+
      times(Math.floor((w-8)/2.6),k=>{
        const amp=1.5+Math.abs(Math.sin(k*.71+phase)*Math.cos(k*.19+phase))*11;
        return line(`M${x+5+2.6*k} ${y-amp}v${amp*2}`,c,1.55);
      });
    const now=i?207:104;
    const traffic=line("M10 45H290",dim,1.2)+wave(10,45,83,cyan,.1)+label(51,20,"Ground",cyan)+
      (i||show?wave(115,45,81,ink,3.7)+label(155,20,"Readback"):"");
    if(!show)return traffic+
      line(`M${now} 24V79`,gold,1.25,"3 3")+
      solid(`M${now-5} 85h10l-5 -7Z`,gold)+
      label(now,102,"Now",gold,14)+
      label(150,133,i?"After the exchange":"Silence after Ground",ink,13);
    // Align the two lanes in time. The shaded strip marks only the
    // portion of the readback the early transmission could cover.
    if(!i)return traffic+rect(115,25,81,89,"#f8816f24",0)+
      line("M115 26V114M196 26V114",risk,1,"3 3")+
      wave(104,94,129,risk,4)+label(54,99,"Your call",risk)+
      label(150,135,"Two pilots at once",risk,14);
    return traffic+wave(218,45,72,gold,4)+label(254,20,"Your call",gold)+
      line("M218 64V71L10 88M290 64V88",dim,1)+
      [ [10,74,"Station"],[87,41,"ID"],[131,69,"Where"],[203,87,"Request"] ].map(([x,w,t])=>
        rect(x,89,w,35,gold+"12",3,gold+"78")+label(x+w/2,111,t,ink,13)).join("");
  },
  shear(i,v,show) {
    if(show&&i===1){
      // At a common scale, the upward air-relative vector starts at
      // the end of the downdraft. The result is a loss of altitude.
      const y=43,drop=74,climb=drop/3;
      return label(150,16,"VERTICAL SPEED · FT/MIN",soft,12)+
        line(`M17 ${y}H284M44 ${y+drop}H150M150 ${y+drop-climb}H280`,dim,1,"4 4")+
        arrow(44,y,44,y+drop,gold,2.9)+arrow(150,y+drop,150,y+drop-climb,cyan,2.9)+
        arrow(250,y,250,y+drop-climb,risk,3.3)+
        label(44,36,"Air sinks",gold,12)+label(150,36,"Climb in air",cyan,12)+label(250,36,"Net",risk,12)+
        aircraft(150,72,80,9).repeat(2)+
        label(44,138,"−1,500",gold,14)+label(150,138,"+500",cyan,14)+label(250,138,"−1,000",risk,14);
    }
    if(show){
      // Compare the horizontal velocities at the same instant, before
      // the airplane can accelerate. These speeds are illustrative.
      const head=i===0,groundSpeed=65,wind=head?-10:10;
      const airSpeed=groundSpeed-wind,x=n=>21+n*2.74;
      const bar=(y,name,speed,color)=>label(21,y,name,color,13,"start")+
        label(279,y,speed+" kt",ink,14,"end")+arrow(21,y+12,x(speed),y+12,color,2.6);
      return aircraft(54,15,74,0).repeat(2)+
        arrow(head?270:221,16,head?221:270,16,gold,2.5)+
        label(153,21,head?"10 kt headwind":"10 kt tailwind",gold,13)+
        rect(x(Math.min(groundSpeed,airSpeed)),64,Math.abs(x(airSpeed)-x(groundSpeed)),45,(head?gold:risk)+"2e",0)+
        line(`M${x(airSpeed)} 65V114M${x(groundSpeed)} 65V114`,soft,1.2,"4 3")+
        bar(52,"Over the ground",groundSpeed,cyan)+bar(97,"Through the air",airSpeed,head?gold:risk)+
        label(150,137,"Horizontal motion · one instant",soft,12.4);
    }
    const x=[55,140,211][i],y=47+.027*x+.0008*x*x;
    const color=j=>i===j?gold:"#6694ae",w=j=>i===j?2.5:1.45;
    return ridges(119,33)+ground()+
      solid("M31 0H239Q265 2 272 13L260 17 221 15Q208 25 181 23Q132 35 113 22Q77 26 65 17Q48 19 31 0Z","#2f455e")+
      solid("M74 0H239L244 8 194 10 168 20 128 19 120 12 86 11Z","#48617a")+
      times(19,k=>line(`M${94+5*k} ${15+k%4*3}l${.53*(k-9)} ${35+Math.sin(k*2.2)*10}`,"#3b607f",.9,"4 3"))+
      solid("M114 20Q122 70 72 97L35 106C98 104 113 126 144 112Q258 114 265 108C222 98 169 90 166 20Z","#97daee13")+
      times(19,k=>pine(8+k*11,119,.28+.16*Math.cos(k*3)))+
      rect(222,116,78,7,"#485e77",0)+line("M226 119H300",ink,1.6,"9 5")+
      line("M9 54Q169 60 269 117",soft,1,"4 5")+
      line("M140 28C132 74 99 77 47 92M140 28C147 78 172 85 259 102","#75a8c2",1.2)+
      times(3,k=>arrow(110+30*k,33,110+30*k,92-(k===1?0:7),color(1),w(1)))+
      arrow(90,80,15,91,color(0),w(0))+arrow(96,94,37,106,color(0),w(0))+
      arrow(175,95,274,103,color(2),w(2))+arrow(174,105,234,112,color(2),w(2))+
      at(x,y,0,1,rect(-34,-11,68,22,"#0b1729bb",12)+aircraft(0,0,65,1))+
      label(49,139,"Headwind",i===0?gold:soft,13)+
      label(145,139,"Downdraft",i===1?gold:soft,13)+label(246,139,"Tailwind",i===2?gold:soft,13);
  },
  approach(i,_,reveal) {
    // Small perspective runway with the same horizon in both states.
    const {project,surface}=shortFinal(150,48,i?116:136,69);
    const lane=(x0,z0,x1,z1,c)=>solid(`M${project(x0,z0)}L${project(x1,z0)} ${project(x1,z1)} ${project(x0,z1)}Z`,c);
    const [bx,by]=project(177,1970);
    const [tx,ty]=project(15,500);
    return rect(0,2,300,52,"#172c43",3)+at(0,5,0,.834,ridges(54,27))+
      rect(0,48,300,99,"#142d37",1)+
      times(29,k=>pine(5+k*10.4,50+(k%5),.25+.1*(k%4)))+
      times(13,j=>line(`M${project((j-6)*86,8500)}L${project((j-6)*86,-310)}`,"#203e49",.85))+
      times(9,k=>line(`M${project(-1000,k*410-100)}L${project(1000,k*410-100)}`,"#304652",.76))+
      lane(151,340,186,4900,"#334152")+lane(30,465,166,535,"#334152")+
      lane(171,1000,283,2100,"#2e4453")+
      line(`M${project(168,4300)}L${project(168,595)}Q${project(168,500)} ${project(138,500)}L${project(50,500)}`,gold,1)+
      hangar(bx+14,by,.8)+hangar(bx+39,by,.9)+
      surface+
      rect(10,7,280,24,bg,4)+label(19,23,reveal?"Go around":"Plan 60–70",reveal?gold:soft,12.6,"start")+
      label(280,23,reveal?i?"Runway occupied":"High · 10 kt over":i?"65 KIAS · on path":"80 KIAS · high",reveal||!i?risk:cyan,12.7,"end")+
      (reveal&&i?`<ellipse cx="${tx}" cy="${ty-8}" rx="35" ry="15" fill="#ff97801a" stroke="${risk}" stroke-width="1.6"/>`:"")+
      (reveal&&!i?rect(7,52,85,83,bg,5,dim)+label(50,69,"KIAS",soft,12.1)+
        line("M18 85H36M28 85V123",dim,1.6)+line("M28 104V123",cyan,4)+dot(28,85,4,risk,bg)+
        times(3,n=>label(57,90+n*19,80-10*n,n?cyan:risk,12.7)):"")+
      (i?`<ellipse cx="${tx+2}" cy="${ty}" rx="29" ry="2.6" fill="#07111fbb"/>`+aircraft(tx,ty-9.1,61,0,false)+
        halo(tx-26,ty-8,11,risk)+line(`M${tx-31} ${ty-8}H91L72 91`,risk,1.4)+rect(6,88,78,23,bg,4)+label(45,104,"Traffic",risk,13):"");
  },
  fitness(i,state,show) {
    if(i===2)return rect(15,12,270,124,bg,10,dim)+
      at(64,72,-9,1,rect(-26,-30,52,75,"#513926",6,gold)+rect(-29,-46,58,18,"#cad7e2",4,soft)+
        times(11,k=>line(`M${-25+5*k} -43v12`,dim,.8))+rect(-26,-11,52,38,navy,1,dim)+label(0,13,"OTC",ink,16)+
        line("M-20 -23H18M-20 -18H4",gold+"78",1.5))+
      label(117,42,show?"Stay grounded":"Read the label",show?risk:soft,14,"start")+
      (show?rect(110,52,156,58,risk+"12",4,risk):line("M117 50H266M117 108H266",dim))+
      label(118,74,"May cause",gold,14,"start")+label(118,96,"drowsiness",gold,14,"start");
    const now=i?10:7;
    return rect(13,12,274,124,bg,8,dim)+
      dot(68,65,39,navy,dim)+dot(68,65,33,bg,dim)+
      (show?line("M68 29A36 36 0 1 1 36.82 83",risk,4)+
        line("M44.62 78L31.63 86",ink,1.4)+label(34,103,"8 h",ink,12):"")+
      times(12,k=>at(68,65,k*30,1,line("M0 -32V-28",soft,1.8)))+
      at(68,65,now*30,1,line("M0 0V-25",gold,3))+line("M68 65V39",ink,1.7)+dot(68,65,3,gold)+
      label(68,123,"Elapsed",soft,13)+
      label(125,49,now+" hours",ink,19,"start")+line("M125 65H271",dim)+
      label(125,91,show?(i?"Time met":"Too soon"):i?"Headache":"Feels well",show&&!i?risk:gold,14,"start")+
      label(125,112,show?(i?"Still unfit":"Under 8 hours"):i?"Poor focus":"Wants to fly",show?risk:soft,13,"start");
  },
  fuel(i,state,show) {
    const start=i===1?55:67, trip=i===3?40:30, reserve=i===2?45:30;
    const left=start-trip,margin=left-reserve, x=v=>21+v*3.38, limit=x(trip+reserve);
    const tally=margin>0?rect(limit,82,margin*3.38,16,ink,1):
      rect(x(start),82,-margin*3.38,16,"#703738",0)+
        times(Math.floor(-margin*3.38/4),k=>line(`M${x(start)+4*k} 97l4 -14`,risk,1.7));
    const route=at(0,68,0,1,line("M15 0H285",dim,1)+
        times(10,j=>pine(20+7*j,0,.36+(j*3%5)*.04))+hangar(89,0,.58)+
        line("M202 -1H276",soft,1.6)+
        (i===2?times(11,k=>halo(203+7*k,-2,5,gold)):""))+
      (i===3?times(3,k=>arrow(253-8*k,33+k*10,204-8*k,33+k*10,cyan,1.45)):"")+
      (i===2?dot(41,45,11,pale)+dot(46,41,10,bg):"")+
      aircraft(i===3?119:142,44,102);
    return label(19,21,i===2?"NIGHT VFR":"DAY VFR",soft,13,"start")+
      label(281,21,start+" min usable",gold,14,"end")+
      (show?label(150,50,left+" min left · "+reserve+" required",ink,14)+
        label(150,71,Math.abs(margin)+(margin>0?" min extra":" min short"),margin>0?ink:risk,14):route)+
      rect(21,82,258,16,navy,3,dim)+
      rect(21,82,trip*3.38,16,cyan,1)+rect(x(trip),82,(show?Math.min(left,reserve):left)*3.38,16,gold,1)+
      (show?tally+line(`M${limit} 72V110`,ink,1.6,"3 2"):"")+
      label(19,131,trip+" min trip",cyan,13,"start")+
      label(282,131,show?reserve+" min reserve":"Fuel left",pale,13,"end");
  },
  leg: lateLeg,
  route: routeOptions,

  ceiling(i,_,reveal) {
    // Each visible eighth occupies the same position in both observations.
    const vv=i===2,k=i===0?4:5;
    const covered=[0,2,5,7,4].slice(0,k);
    const center=j=>20.5+37*j;
    const pane=at(0,10,0,.84,ridges(126,51))+line("M0 116H300",dim)+
      times(7,j=>pine(14+j*10,114,.45+(j%3)*.14))+hangar(91,115,.87)+
      hangar(121,115,.59)+line("M149 115H278",soft,1.4)+
      times(10,j=>halo(152+j*13,114,4.2))+
      solid("M249 115V102L246 97H259L256 102V115Z",navy,soft)+line("M248 102H257M253 97V93",soft)+halo(253,93,5);
    const band=solid("M0 42Q27 50 60 41T108 49Q126 54 156 45T210 41T264 46L300 42V116H0Z","#b7cfdf3f");
    const sky=vv?rect(0,0,300,119,"#687f95a6",0)+at(0,-40,0,1,band)+band+at(0,20,0,1,band)+
      times(28,j=>line(`M${j*53%261} ${47+j*19%65}h${18+j%5*4}`,"#daeefa60",.9))+
      line("M150 113V86M144 86H156",gold,2.3)+rect(110,57,80,22,bg,5,dim)+label(150,73,"VV003",gold,14):
      times(8,j=>covered.includes(j)?
        rect(center(j)-16,32,32,36,i&&j===4?gold+"33":cyan+"10",1)+cumulus(center(j),69,.4+(j%3)*.03):"")+
      line("M8 70H292",cyan,1.2,"4 3")+
      times(8,j=>rect(center(j)-16,26,32,8,covered.includes(j)?i&&j===4?gold:cyan:navy,2,covered.includes(j)?"none":dim))+
      label(8,18,k+"/8 of the sky",ink,14,"start")+label(292,18,i?"BKN018":"SCT018",gold,15,"end");
    const detail=vv?
      line("M150 56V26",bg,1.45,"3 3")+rect(86,6,128,24,bg,4,dim)+label(150,23,"Top unknown",ink,13):
      (i?line("M151 23H186V71H151Z",gold,1.7):
        times(8,j=>covered.includes(j)?line(`M${center(j)-16} 70h32`,gold,2.2):""));
    return pane+sky+(reveal?detail:"")+ground()+
      label(150,138,reveal?(vv?"Ceiling · 300 ft":i?"Ceiling · 1,800 ft":"No ceiling reported"):
        vv?"Vertical view · 300 ft":(i?"Broken":"Scattered")+" · 1,800 ft AGL",pale);
  },
  visibility(i,_,reveal) {
    if(!i){
      const sector=(j,long)=>{
        const r=long?53:26.5,a=Math.PI/4;
        return at(74,72,j*45,1,
          solid(`M0 0V-${r}A${r} ${r} 0 0 1 ${r*Math.sin(a)} ${-r*Math.cos(a)}Z`, long?"#284d64":"#594228",long?cyan:gold,1.1));
      };
      return grid()+dot(74,72,53,"none",dim,1)+times(8,j=>sector(j,![0,3,4].includes(j)))+
        dot(74,72,26.5,"none",soft,.75)+dot(74,72,4,ink,bg)+
        rect(149,23,143,39,bg,5,dim)+label(220,48,"1 SM · 5 sectors",cyan,13)+
        rect(149,74,143,39,bg,5,dim)+label(220,99,"½ SM · 3 sectors",gold,13)+
        (reveal?[1,2,5,6,7].map(n=>at(74,72,n*45,1,line("M2 -59A59 59 0 0 1 40 -43.4",cyan,3.4))).join("")+
          label(220,137,"Prevailing 1 SM",cyan,13.7):"");
    }
    if(i===1){
      const fog=`<defs><linearGradient id="rvr-fog" x2="0" y2="1">
        <stop stop-color="#869db7" stop-opacity=".1"/><stop offset=".48" stop-color="#9db4cb" stop-opacity=".75"/>
        <stop offset=".62" stop-color="#9db4cb" stop-opacity=".92"/><stop offset=".92" stop-color="#9db4cb" stop-opacity="0"/>
      </linearGradient></defs>`;
      return fog+rect(0,0,300,148,"#142638",0)+at(0,-8,0,.84,ridges(122,32))+
        rect(0,83,300,65,"#16283b",0)+hangar(57,84,.68)+hangar(82,84,.43)+
        times(9,j=>pine(196+j*11,85,.37+(j*3%5)*.08,dim))+
        solid("M11 148L144 81H156L289 148Z","#31465b",soft,.9)+
        line("M18 148L144 81M282 148L156 81",ink,1.1)+
        times(7,j=>{
          const d=[3,6,10,15,23,36,57][j], r=7+d*.19;
          return at(150,81+d,0,1,
            halo(-6-2*d,0,r,ink)+halo(6+2*d,0,r,ink)+
            solid(`M-${d*.03} 0h${d*.06}l-${d*.009} -${d*.24}h-${d*.042}Z`,ink));
        })+
        rect(0,0,300,148,"url(#rvr-fog)",0)+
        line("M76 138L136 93M72 133L80 143M132 88L140 98",gold,1.8)+
        rect(67,10,166,30,bg,6,dim)+label(150,31,"R27/2400FT",pale,16)+
        (reveal?line("M102 118L79 99V82",gold,1.5)+dot(102,118,3,gold,bg)+
          rect(16,56,126,26,bg,4,dim)+label(79,74,"RVR 2,400 ft",gold,13.2):"");
    }
    return horizon()+at(0,14,0,.84,ridges(132,31))+
      solid("M2 110L41 104 69 109 143 102 202 112 249 95 299 109V144H0Z","#1d3744")+
      line("M5 138L107 115 189 110 299 131M28 108L155 142M90 111L193 142M26 126L133 109",dim,.85)+
      pathOfRain()+
      aircraft(62,67,68,0,true)+
      line("M57 82V120",soft,1,"4 3")+dot(57,119,3,ink)+
      line("M98 64H219",soft,1,"4 3")+dot(219,64,3,ink)+
      (reveal?line("M71 64H218",gold,1.8)+dot(71,64,3,gold,bg)+
        line("M71 58V50M218 58V50M71 54H218",pale,1.5)+
        rect(63,22,170,24,bg,4,dim)+label(148,39,"Flight visibility",pale,13):
        label(138,54,"Ahead",ink,13)+label(25,109,"Below",ink,13));
    function pathOfRain(){
      return solid("M183 0H300V122L154 121Z","#6482a044")+
        times(25,j=>line(`M${200+j*5} 27l-30 ${69+j%7*5}`,"#b7d9fe4b",1.5,"5 3"))+
        solid("M179 0H301V39Q277 48 239 38Q190 41 179 27Q173 18 179 0Z","#324963",soft,.9);
    }
  },
  advisory(i,_,reveal) {
    // Identical geography and waypoint in every view. Do not invent
    // an intermediate outline for the proposed crossing time.
    const east="M88 67L130 30L194 33L224 52L204 98L157 113L106 94Z";
    const west="M12 78L37 39L101 28L136 51L108 101L61 107L23 99Z";
    const route="M166 113L162 74L181 34";
    const station=(x,y)=>dot(x,y,6,bg,gold,1.25)+line(`M${x-3} ${y+3}l6 -6`,ink,1.7);
    const terrain=times(13,j=>{
      const y=30+6.4*j;
      return line(`M0 ${y}Q45 ${y+18} 71 ${y+4}T118 ${y+5}Q132 ${y-4} 145 ${y-5}T185 ${y-2}T207 ${y-1}Q238 ${y+16} 261 ${y+2}T300 ${y-4}`,"#315065",.72);
    })+times(14,k=>{
      const x=16+k*20,y=69+Math.sin(k*.87)*11+Math.cos(k*3)*4;
      return solid(`M${x-12} ${y+6}l12 -15 10 17 -12 -5Z`,"#263b4d","#4b6377",.8)+
        line(`M${x-5} ${y}l5 -8 5 8 -5 -3Z`,"#6a879f",.7);
    });
    return rect(0,21,300,103,"#102133",1)+terrain+
      line("M0 91Q44 132 71 109T113 92L125 96L134 67L128 55L146 32L144 19","#316685",2.2)+
      solid(i?east:west,"#e87c4445",risk,1.6)+(i===2?line(west,soft,1.7,"5 3"):"")+
      line(route,bg,4)+line(route,gold,2,"5 2")+station(166,113)+station(181,34)+
      dot(162,74,9,bg,gold,1.7)+dot(162,74,3.4,gold)+line("M171 74H211",gold,1.3)+
      rect(211,63,80,23,bg,5,gold)+label(251,79,"ETA 17Z",gold,13)+
      (i===2?rect(26,61,40,23,bg,3,soft)+label(46,77,"15Z",soft,13):"")+
      rect(i?106:40,48,38,21,bg,4,risk)+label(i?125:59,63,i?"18Z":"15Z",risk,13)+
      rect(0,0,300,23,bg,0)+label(9,16,"TANGO",risk,13,"start")+
      label(292,16,"5,000–12,000 ft MSL",ink,13,"end")+
      rect(0,122,300,26,bg,0)+
      (reveal?
        dot(162,74,15,"none",i?risk:cyan,1.8)+
        rect(208,90,86,23,bg,4,dim)+label(251,106,"6,500 ft",gold,12.6)+
        line("M43 124H253",soft,1.3)+dot(43,124,2.5,i===0?risk:soft)+dot(253,124,2.5,i?risk:soft)+
        dot(183,124,3.5,gold,bg)+label(43,142,"15Z",i===0?risk:soft,13.4)+
        label(253,142,"18Z",i?risk:soft,13.4)+label(183,142,"17Z",gold,13.4):
        label(8,139,"MOD TURB",risk,13,"start")+label(292,139,"Route · 6,500 ft",gold,13,"end"));
  },
  forecast(i,_,reveal) {
    // One field, one time axis. A point observation gets its own mark so
    // the student can tell it apart from the two-hour forecast interval.
    const event=i===2, x=[61,150,105][i];
    const clip=event?"SPECI 121700Z 2SM BR BKN008":"TEMPO 1217/1219 2SM BR BKN008";
    return rect(7,6,286,22,bg,4,dim)+label(150,21,clip,pale,13)+
      at(0,34,0,.83,ridges(43,23))+
      times(10,j=>pine(5+j*7,69,.28+.16*Math.sin(j*5)**2))+
      hangar(241,69,.89)+hangar(265,69,.67)+
      line("M0 69H300",dim)+line("M81 69H223",soft,1.7)+times(13,n=>halo(85+n*11,69,3.3))+
      (i?[[19,.31],[46,.4],[94,.25],[122,.47],[154,.32],[200,.38],[243,.49],[271,.24],[287,.28]].map(([cx,z],k)=>cumulus(cx,47+.9*(k%2),z)).join('')+
        times(5,j=>line(`M0 ${48+j*4.8}h300`,"#8aacc2"+(j*4+16),5)):"")+
      (event?line("M105 72V102",cyan,1.6,"3 2"):
        (i?"":aircraft(x,55,49,7))+line(`M${x} 64V99`,gold,1.85,"3 2"))+
      rect(16,81,268,10,navy,2,dim)+rect(105,81,89,10,"#5e3827",1,risk)+
      times(7,n=>line(`M${16+44.5*n} 78v16`,soft,1.2)+label(16+n*44.5,112,(15+n)+"Z",soft,12))+
      (event?dot(x,86,4.3,cyan,bg,1.3):arrow(x,74,x,96,gold))+
      (reveal?
        (i===1?rect(27,35,246,23,bg,4,dim)+label(150,51,"Limits · 5 SM and 3,000 ft",soft,12.6):
          line("M150 56V79",risk,1.8)+rect(105,34,89,23,bg,4,dim)+label(150,50,"Return",risk,13))+
        rect(134.5,98,31,19,"none",4,risk)+
        label(150,136,["18Z inside TEMPO","2 SM and 800 ft possible","17Z observed at home"][i],event?cyan:risk,13.5):
        label(150,136,["Departure · 16Z","Planned return · 18Z","Observed · 17Z"][i],event?cyan:ink,14));
  },
  entry(i,_,reveal) {
    const d=i<2, charlie=i===2, color=charlie?"#ed91d2":"#7fbfff";
    const edge="M178 -4Q127 67 159 153";
    // A transmission to an unidentified aircraft and an acknowledgement
    // without a Bravo clearance both leave this route outside the boundary.
    const outside=i===0||i===3, id=d?"N831FW":"N172SP";
    const course=outside?line("M87 77H93Q119 77 119 98",risk,2.1)+arrow(119,98,119,114,risk):
      line("M87 77H183",cyan,2.2)+dot(149,77,4,cyan,bg)+arrow(179,77,191,77,cyan);
    const status=["Stay outside","Two-way contact","Two-way contact","Need clearance"][i];
    return solid(edge+"H302V-4Z",charlie?"#341e39":"#122746")+
      line(edge,color,2.1,d?"6 5":"")+
      at(237,75,-32,1,rect(-52,-5,104,10,"#385069",.3,soft)+
        line("M-40 0h80",ink,.9,"5 4")+line("M-48 -3v6m96 0v-6",ink,2.1)+
        line("M-44 5V14H44V5M-20 5V14M23 5V14",gold,.8)+rect(-9,14,20,11,dim,1)+
        times(3,j=>rect(-7+j*6.5,22,4,5,soft,.4))+
        times(11,j=>halo(-50+j*10,-5,2)))+
      label(231,24,"CLASS "+(d?"D":charlie?"C":"B"),color,14)+
      label(226,137,d?"Liberty":"2,000 ft MSL",soft,12.4)+
      line("M5 77H39",dim,1.2,"4 4")+(reveal?course:arrow(87,77,130,77,gold,1.7))+
      (reveal?rect(7,5,100,23,bg,4,i?cyan:risk):"")+
      overhead(57,77,75,90)+label(57,21,reveal&&!i?"No callsign":id,reveal?(i?cyan:risk):gold,14)+
      times(3,j=>line(`M${89+j*7} ${55-j*3}q${4+j*3} -8 0 ${-16-j*4}`,cyan,1.35))+
      (reveal?label(73,137,status,outside?risk:cyan,13):
        // Keep the route neutral. Only the addressee changes between D calls.
        rect(7,107,128,39,bg,5,dim)+label(71,120,d?"Tower to":"Approach to",soft,12)+
        label(71,140,i?id:"Aircraft…",ink,13.5));
  },
  threshold(i,state,reveal) {
    // One piece of pavement, seen from above. Only the aircraft reverses.
    // The arrowheads at the white bar have no shafts (AIM Fig 2-3-4).
    const color=i?cyan:risk;
    const paint=rect(12,53,276,48,"#344458",0)+
      line("M12 55H288M12 99H288",ink,1.5)+
      times(2,k=>line(`M${19+34*k} 77h23m-9-5l9 5l-9 5`,ink,1.65))+
      times(3,k=>line(`M88 ${59+14*k}l9 4l-9 4`,ink,1.65))+
      line("M107 53V101",ink,4)+
      times(8,k=>rect(114,58+k*4.65+(k>=4?2.7:0),25,2.6,ink,0))+
      paintNumber(9,144,77,90,.32,ink)+line("M174 77H284",ink,1.65,"16 10");
    const guide=reveal?
      line("M12 49H105",color,3)+line("M12 45V51M105 45V51",color,1.4)+
      rect(13,11,127,25,bg,4,color)+label(76,28,i?"Rollout OK":"No touchdown",color,13)+
      line("M59 36V47",color,1.25)+line("M107 53L131 43H168",ink,1.1)+
      label(208,38,"Threshold bar",ink,13):ruler(12,107,15,"Displaced")+ruler(107,288,15,"Beyond threshold");
    const course=i?arrow(235,115,22,115):arrow(65,115,279,115);
    return paint+guide+course+taxiTrainer(i?263:37,124,48,i?-90:90)+
      label(150,138,i?"Landing on 27":"Landing on 9",pale,13.2);
  },
  battery(i,v,show) {
    const {rpm,volts,amps,alternator:source}=v, low=volts<24.5;
    const panel="#080f17", supply=source?cyan:dim, wire=amps<0?gold:cyan;
    const reading=(y,t,n,c)=>label(16,y,t,soft,12,"start")+label(125,y,n,c,14,"end");
    // Keep the observed readings fixed when the student reveals the cause.
    const meters=rect(7,7,127,134,navy,7,dim)+rect(10,10,121,99,panel,5)+
      reading(30,"RPM",rpm.toLocaleString("en-US"),ink)+
      line("M16 41H126M16 75H126",dim,.8)+
      reading(63,"M BUS",volts.toFixed(1)+" V",low?risk:ink)+
      reading(96,"M BATT",(amps>0?"+":"−")+Math.abs(amps)+" A",amps<0?gold:ink)+
      rect(13,114,115,21,low?"#622d29":bg,3,low?risk:dim)+
      label(70,129,low?"LOW VOLTS":"",ink,13);
    if(!show){
      const signal=times(36,j=>{
        const h=1+Math.abs(Math.sin(j*.8)*Math.cos(j*.29))*9;
        return line(`M${167+3*j} ${89-h}v${h*2}`,cyan,1.35);
      });
      return meters+rect(149,7,144,134,"#182636",7,dim)+rect(157,15,128,92,panel,3,dim)+
        label(169,35,"COM 1",soft,13,"start")+rect(244,19,32,21,"#122c30",3)+label(260,34,"RX",cyan,13)+
        label(221,65,"124.600",ink,22)+line("M166 89H276",dim)+signal+
        times(2,j=>at(168+108*j,124,0,1,dot(0,0,11,panel,dim)+dot(0,0,7,navy,soft)+line("M0 1V-7",ink,1.2)))+
        label(222,129,"Audio",soft,12.8);
    }
    // Main battery polarity and the direction on its branch must agree.
    // This schematic omits the separate standby circuit.
    return meters+rect(13,79,115,26,wire+"12",3,wire)+
      at(179,35,0,1,dot(0,0,27,panel,supply)+dot(0,0,23,navy,supply)+
        times(12,j=>at(0,0,j*30,1,line("M0 -21V-17",supply,2.4)))+
        rect(-18,-10,36,20,panel,3)+label(0,5,"ALT",source?ink:soft,13))+
      (source?arrow(179,64,179,83,cyan,1.9):line("M179 62V68M179 78V86",dim,1.7)+line("M174 68L184 78M184 68L174 78",risk,2))+
      rect(236,20,12,8,navy,1,soft)+rect(271,20,12,8,navy,1,soft)+
      rect(230,27,59,32,navy,4,wire)+rect(228,26,63,6,panel,2,wire)+
      label(259,50,"BAT",ink)+line("M238 12H246M242 8V16M273 12H281",soft,1.5)+
      (amps<0?arrow(259,59,259,83,wire):arrow(259,84,259,61,wire))+
      line("M157 86H283",soft,3)+arrow(220,88,220,101,wire,1.7)+
      rect(151,104,139,37,panel,5,dim)+
      dot(165,122,8,navy,soft)+dot(165,122,4,panel,dim)+
      rect(179,110,69,24,"#10292e",3,dim)+label(213,127,"COM 1",cyan,13)+
      times(4,j=>line(`M${256+7*j} 128v-${4+j*4}`,cyan,3.8));
  },
  dial(i,_,reveal) { return pressurePanel(i,false,reveal); },
  night(i,state,reveal) {
    if(i===0){
      // The same pigments and routes under two different map lights.
      const chart=red=>rect(0,0,138,106,red?"#bc6149":"#e2d8b2",5,red?"#ed9981":"#f2e7c3")+
        solid("M2 2H68L48 15 57 24 41 40 30 31 2 45Z",red?"#964b3a":"#a6b78d")+
        times(5,k=>at(3,k*5+2,0,1,line("M0 11Q23 4 30 9T56 0",red?"#864435":"#879675",.9)))+
        line("M5 2Q44 16 52 42T134 82",red?"#76372b":"#6797b1",4.4)+
        line("M7 36Q61 5 80 21T126 13M24 95Q44 71 59 74T136 46",red?"#683228":"#987d6a",1)+
        solid("M82 101L74 88 85 83 87 70 103 66 106 82 119 90 108 99Z",red?"#bf6646":"#e8ba60")+
        times(5,k=>line(`M${81+k*6} 87l4 -9M${81+k*6} 89l8 7`,red?"#924632":"#ba8f51",1.1))+
        times(4,k=>line(`M${21+k*32} 1V105 M1 ${16+k*24}H137`,"#231d182d",.7))+
        line("M15 84L62 50","#13181d",2.85)+line("M62 50L121 28",reveal?"#13181d":red?"#b65d47":"#d33835",2.85)+
        [[15,84],[62,50],[121,28]].map(([x,y])=>dot(x,y,4,"none","#1c222c",1.7)).join("")+
        arrow(119,64,119,52,"#332529",1.3)+label(119,49,"N","#332529",12);
      return at(7,7,0,1,chart(false))+at(155,7,0,1,chart(true))+
        label(76,135,"Dim white",ink,14)+label(224,135,"Red light",risk,14);
    }
    if(i===1){
      // A country road reaches the river, then meets a divided highway
      // at the edge of town. The same interval is shorter at the far end.
      const river="M35 47C91 54 158 55 102 76S7 104 23 151";
      const point=t=>[146+68*t+7*t*t,45+106*t];
      const lane=(t,side)=>{const [a,b]=point(t);return [a+side*(1+3.8*t),b];};
      const junction="M-1 66Q72 69 114 80T191 91Q249 100 301 90";
      const road=(sign,color)=>times(12,i=>{
        const t=(i+1)/(24-i),[x,y]=lane(t,sign),[u,v]=lane(t+.012+.035*t,sign);
        return line(`M${x} ${y}L${u} ${v}`,dim,.55+t*.42)+
          (i%3===0||i===11?halo(x,y,2+5*t,color):"");
      });
      return solid("M0 41L300 41V149H0Z","#0b1825")+at(0,0,0,.84,ridges(56,32))+
        line(river,"#1c3549",7)+line(river,"#122638",5)+
        times(107,k=>{
          const a=k*2.4,r=4+Math.sqrt(k)*6.6,x=207+Math.cos(a)*r,y=63+.19*r*Math.sin(a);
          return dot(x,y,k%3?.85:1.2,k%5?"#cca969":"#ffe3a1");
        })+
        solid("M145 46L206 151H232L147 46Z","#253749")+
        line("M158 66Q174 83 158 88Q172 88 179 107M183 73Q184 86 204 92Q193 93 196 106",dim,1.7)+
        road(-1,pale)+road(1,"#ff836a")+
        line(junction,"#364757",6.1)+line(junction,"#152535",4.3)+
        [[14,67],[24,69],[48,69],[81,73],[117,81],[142,86],[168,89],[182,89],[196,92],[245,95],[269,94],[282,94]].map(([x,y],j)=>halo(x,y,2+j*.35,j%3?pale:"#ff9d80")).join("")+
        (reveal?dot(179,91,15,"#ffc15f15",gold,1.4)+
          line("M56 94L39 94V112M194 100L216 111H284",soft)+
          dot(56,94,3,soft)+
          rect(7,115,101,24,bg,4)+label(13,132,"River bend",soft,13,"start")+
          label(292,130,"Junction",gold,13,"end"):"");
    }
    // Nose toward us, the airplane’s left wing is on the viewer’s right.
    const steps=line("M-16 0L-4 -42H6L17 0M-11 0L-1 -40M7 -36L12 0",soft,2)+
      times(5,j=>line(`M${-13+j*2} ${-6-7*j}h${23-j*3}`,gold,2))+
      rect(-7,-44,14,4,pale,1);
    return at(0,0,0,.84,ridges(76,35))+hangar(5,71,1.7)+
      solid("M0 70H300V150H0Z","#0c1a2b")+
      times(10,j=>line(`M${j*34} 71L${(j-5)*70+148} 151`,"#24354a",.85))+
      line("M0 99H300M0 122H300",dim,.68)+
      solid("M6 149L184 56 264 77 124 149Z","#ffd08113")+
      `<ellipse cx="209" cy="93" rx="55" ry="21" fill="#ffcb6723" transform="rotate(-13 209 93)"/>`+
      '<ellipse cx="134" cy="100.5" rx="47" ry="3.7" fill="#081321"/>'+
      '<ellipse cx="221" cy="108.5" rx="19" ry="2.1" fill="#081321"/>'+
      at(134,76,0,1.19,trafficProfile(180))+
      halo(15,55,12,"#79ecab")+halo(253,55,10,"#ff8561")+
      solid("M164 101L168 94H171L176 101Z","#885a38",gold)+
      line("M168 94L171 101",pale,.8)+at(221,108,0,.94,steps)+
      (reveal?dot(253,55,10,"none",risk,1.4)+line("M253 45V22H191",soft)+
        label(185,26,"Left wing",ink,13.4,"end")+
        line("M169 105V125H114M241 104L249 118H292",soft)+
        label(108,130,"Chock",gold,13,"end")+label(293,135,"Ladder",gold,13,"end"):"");
  },
  altitude(i,_,reveal) {
    // 4.4 pixels per minute *inside the band*, including both ramps.
    // A 500 ft climb from the lower boundary takes 5.5 horizontal units.
    const start=39, stop=start+(i?40:20)*4.4, threshold=start+30*4.4;
    return rect(0,0,300,150,bg,0)+rect(8,35,284,33,"#233348",2)+
      line("M8 68H292M8 35H292",dim,1.2,"4 3")+
      label(290,30,"14,000",soft,12,"end")+label(290,81,"12,500",soft,12,"end")+
      rect(start,35,stop-start,33,"#deaf5421",0)+
      (reveal&&i?rect(threshold,35,stop-threshold,33,risk+"4d",0):"")+
      line(`M${start} 11V68M${stop} 11V68`,soft,.9,"2 3")+
      line(`M${start-24} 116L${start+5.5} 57H${stop-5.5}L${stop+24} 116`,soft,2)+
      line(`M${start} 68L${start+5.5} 57H${stop-5.5}L${stop} 68`,gold,2.3)+
      dot(start,68,3,gold,bg)+dot(stop,68,3,gold,bg)+
      ruler(start,stop,11,i?"40 min":"20 min")+
      label(87,91,"13,000 ft",ink,13)+line("M61 79V57",dim,.8)+
      at(i?reveal?125:167:83,47,0,1,aircraft(0,0,58))+
      (reveal?line(`M${threshold} 33V114`,cyan,1.5,"3 2")+line(`M${threshold} 97H${stop}`,i?risk:cyan,2)+
        dot(threshold,97,3,cyan,bg)+dot(stop,97,3,i?risk:cyan,bg)+line(`M${stop} 72V94`,soft,.9,"2 2"):"")+
      line("M10 116H278",dim,1.3)+Array.from({length:11},(_,j)=>line(`M${start+j*22} 116v${j%2?4:7}`,soft,1)).join("")+
      (reveal?label(threshold,140,"30 min",cyan,12.8)+label(67,140,i?"Crew O₂ 10 min":"Crew O₂ 0 min",i?risk:ink,12.8):label(146,142,"Cabin pressure altitude",soft,13));
  },
  riverTime(i,{gs,nm,projected,seconds},reveal){
    // A fixed river crossing and 80 drawing units per NM. Advance the
    // aircraft on the third view, keeping the same one-minute horizon.
    const riverX=202, x=riverX-nm*80, ahead=x+projected*80;
    return hills(39,122,.43,-24)+hills(271,43,.33,-26)+town(97,40,.63,-18)+
      road("M8 118L66 69 97 40 150 22 200 26 247 9",1.7)+
      road("M49 6L97 40 161 113 205 133 294 106",1.1)+
      river("M169 0C173 22 218 21 210 42Q202 64 202 74C202 90 183 89 189 108S220 131 219 147",6)+
      line("M3 74H297",soft,1,"3 4")+rect(4,4,108,23,bg,4,dim)+
      label(58,20,gs+" kt GS",ink,14)+
      line(`M${x} 74H${ahead}`,gold,2.1)+
      times(2*projected-1,k=>line(`M${x+40*(k+1)} 70v8`,gold,1.4))+
      overhead(x,74,60,90)+
      dot(ahead,74,7,bg,gold,2)+dot(ahead,74,2.2,gold)+
      rect(ahead-45,35,58,23,bg,4,dim)+label(ahead-16,51,"+1 min",gold,13)+
      line(`M${ahead} 58V66`,gold,1.4)+
      line(`M${x} 98v16m0 -5H202m0 -11v16`,soft,1.3)+
      rect((x+202)/2-27,114,54,22,bg,3)+label((x+202)/2,130,nm+" NM",ink,14)+
      rect(227,113,66,23,bg,4)+label(260,129,"River",cyan,14)+line("M227 125L211 119",cyan,1.4)+
      (reveal?
        line(`M202 28V64M202 82V99`,cyan,1.5,"4 2")+
        rect(149,4,106,23,bg,4,dim)+label(202,20,"Turn in "+seconds+"s",cyan,13)+
        (seconds===60?dot(202,74,11,"none",cyan,1.6):
          line(`M${ahead} 83v11M${ahead} 90H202m0 -4v8`,seconds<60?risk:cyan,2.4))
        :"");
  },
  closureSwap(i,_,reveal) {
    // In the direction of landing on 19 the pilot faces down the page.
    // The reciprocal number AND the suffix change at the other end.
    const runway=(x,left)=>{
      const closed=left===(i>0),mark=closed&&i!==2;
      return at(x,0,0,1,
        rect(-11,26,22,96,"#2b4055",1,soft)+line("M0 43V105",ink,1.2,"6 5")+
        times(2,j=>at(0,j?112:36,0,1,mark?
          line("M-7 -7L7 7M7 -7L-7 7",gold,3.3):
          times(6,k=>line(`M${-7.5+3*k} -5v10`,ink,1.8))))+
        label(0,17,i||reveal?(left?"19L":"19R"):"19?",ink,14.5)+label(0,139,left?"1R":"1L",ink,14));
    };
    const taxi="M40 35H59V113H40M108 35H89V113H108M59 71H89";
    return rect(3,2,141,144,"#112336",5,dim)+line(taxi,"#31475b",6)+line(taxi,gold,.8)+
      rect(63,49,22,25,"#31475b",2)+rect(66,52,16,8,bg,1,soft)+
      runway(30,false)+runway(118,true)+(reveal?
        rect(100,4,36,140,i?risk+"1d":cyan+"1d",5,i?risk:cyan)+
        overhead(73,29,45,180)+arrow(92,29,106,29,i?risk:cyan):arrow(74,12,74,41,cyan,2.2))+
      rect(153,17,140,114,"#101f30",6,dim)+label(223,37,i?"Current notice":"Old notice",soft,13)+
      line("M163 48H283",dim)+label(223,72,i?"19L / 1R":"19R / 1L",ink,19)+label(223,94,"CLOSED",risk,15)+
      label(223,118,reveal?i?"19L closed":"Pilot’s left":"Landing ↓",reveal&&i?risk:cyan,13.5);
  },
  routeCheck(i,{minutes,east,other,distance,halfway},reveal){
    const scale=260/135,x=20+scale*east,field=20+other[0]*scale,y=57+other[1]*scale;
    const link=`M${x} 57L${field} ${y}`;
    return rect(0,0,300,116,"#18334466",0)+
      hills(92,24,.65,-17)+hills(210,9,.5,12)+hills(260,107,.7,-18)+
      river("M48 -1C15 24 81 40 79 55S57 83 85 124",3)+
      lake(50,23,.38,21)+town(39,93,.78,-23)+town(185,91,.43,12)+
      road("M0 111L50 88L101 93L156 79L192 89L226 75L249 78L272 68L305 67",1)+
      (i?cumulus(265,i===2?36:30,i===2?.74:.56)+times(i+1,j=>line(`M${250+j%2*8} ${i*6+28+j*4}h32`,soft,.8)):"")+
      rect(5,6,55,21,bg,3)+label(32,21,"Start",soft,13)+
      rect(186,6,71,21,bg,3)+label(221,21,"Arrival",i===2?risk:ink,13)+
      line("M222 27L242 37 260 46 271 52",dim,1.2)+
      line("M20 57H280",bg,5)+line("M20 57H280",soft,1.4,"5 4")+
      line(`M20 57H${x}`,gold,2)+line(link,bg,5)+line(link,cyan,1.9,"5 3")+
      (reveal?
        line("M150 26V57",soft,1.25,"3 2")+
        (i===1?"":line(`M150 57L${field} ${y}`,soft,1.5,"2 2")+dot(150,57,3,soft,bg))+
        rect(65,6,116,21,bg,4,dim)+label(123,21,i===1?"5P check":`45 min · ${halfway} NM`,i===1?gold:soft,12.6)
        :"")+
      runwayIcon(20,57,42,soft,9)+runwayIcon(280,57,65,i===2?risk:ink,9)+
      runwayIcon(field,y,132,cyan,9)+
      dot(x,57,20,"#0a1320ca",gold,1)+overhead(x,57,39,90)+
      rect(0,116,300,32,"#091421",0)+line("M0 116H300",dim)+
      label(12,137,`${minutes} min`,gold,14,"start")+
      label(288,137,`Other field  ${distance} NM`,cyan,14,"end");
  },
  windLimit(i,{runway,wind,across,head,personal},reveal){
    const angle=runway*10-360,scale=8,x=159,limit=x+personal*scale;
    const strip=rect(-10,-51,20,102,"#263b52",1,soft)+
      times(2,j=>at(0,0,j*180,1,
        times(6,k=>line(`M${k*2.7-6.8} -48v7`,ink,1.5))+line("M0 -36V-20",soft,1.2,"6 4")))+
      line("M10 -44Q20 -44 20 -35V35Q20 44 10 44M10 -7H20M20 12H30","#324960",5)+
      line("M10 -44Q20 -44 20 -35V35Q20 44 10 44M10 -7H20M20 12H30",gold,.85)+
      rect(26,5,11,23,"#2e435a",1)+rect(31,5,7,11,bg,1,soft)+rect(31,18,7,10,bg,1,soft);
    const bar=across>personal?risk:gold;
    return dot(73,74,68,"#122235",dim)+
      times(36,j=>j?at(73,74,j*10,1,line("M0 -66v"+(j%9?3:6),j%9?dim:ink,1.2)):"")+
      at(73,74,angle,1,strip)+
      times(3,j=>arrow(10,65+j*14,10+wind*2.65,65+j*14,cyan,1.8))+
      overhead(73,74,50,angle)+label(73,19,"N",ink,12)+
      label(222,20,`Wind 270° / ${wind} kt`,cyan,13.2)+
      label(222,40,`Runway ${runway}`,ink,14)+
      label(222,60,`${head} kt headwind`,soft,13.5)+
      label(222,82,`${across} kt from left`,bar,14)+
      rect(x,91,128,12,"#1d3247",2)+rect(limit,91,128-personal*scale,12,"#593539",1)+
      rect(x,94,across*scale,6,bar,1)+
      times(9,j=>line(`M${x+16*j} 104v${j%2?4:6}`,soft,1))+
      line(`M${limit} 86V116`,ink,1.8)+
      (reveal?line(`M${x+scale*across} 105V115H${limit}`,bar,2.5)+
        label(222,136,`${Math.abs(across-personal)} kt ${across>personal?"over":"under"} ${personal}`,bar,13.2):
        label(222,133,`Limit ${personal} kt`,ink,13.5));
  },
  time(i,_,reveal) {
    // Same one-hour scale and fixed decision point. Sunset itself is
    // intentionally unmarked. The cutoff belongs to this pilot.
    const minutes=[15,45,5][i],eta=24+minutes*4.2;
    const low=i===1,sun=[21,36,16][i];
    return rect(0,0,300,65,low?"#302738":"#1b2e46",0)+
      halo(201,sun,39,low?"#fa9567":"#ffcc70")+dot(201,sun,10,low?"#ffa16d":gold)+
      line("M155 29H184M191 37H246M215 26H237",low?"#ab726b":"#91735c",.8)+
      at(0,0,0,5/6,ridges(71,26))+
      (i===2?times(7,j=>pine(240+j*9,60,.71+j%4*.24))+
        hangar(251,60,.65)+line("M223 60V44",soft,1.4)+solid("M223 44L236 45 236 48 223 49Z",gold):
        times(11,j=>pine(249+j*5,60,.48+j%3*.15))+hangar(260,60,.86)+hangar(238,60,.68))+
      aircraft(95,26,102,-3)+
      rect(0,60,300,11,bg,0)+line("M0 59H300",dim,1.1)+
      line("M24 65H222",soft,1,"10 8")+times(16,j=>dot(14+14*j,61,1,ink))+
      rect(0,71,300,77,"#0a1320",0)+
      label(24,88,"17:00",soft,12)+label(276,88,"18:00",soft,12)+
      label(150,88,"Cutoff 17:30",risk,13)+
      rect(24,96,252,12,navy,2)+rect(150,96,126,12,"#60362f",0)+
      times(13,j=>line(`M${24+j*21} 108v-${j%3?5:10}`,soft,1))+
      line("M150 92V116",risk,2)+line(`M${eta} 102V121`,gold,1.6)+dot(eta,102,4.4,gold,bg)+
      label(eta,136,"ETA 17:"+String(minutes).padStart(2,"0"),gold,14)+
      (reveal?line(`M${eta} 116H150v-4`,low?risk:cyan,2.1)+
        label(low?80:216,136,Math.abs(30-minutes)+(low?" min late":" min left"),low?risk:cyan,13.4):"");
  },

  bags(i,_,reveal) {
    // Five evenly spaced ticks keep the 15 lb changes legible near the limit.
    const x=86+i*64, color=i===2?risk:gold;
    const bag=at(169,38,-4,1,
      solid("M-13 -5Q-13 -10 -9 -10H8Q13 -10 13 -6V5L9 10H-10L-13 7Z",navy,color,1.6)+
      line("M-5-10V-15H4V-10M-7-9V9M6-9V9M-13 2H13M-12 6H12",color,1.15));
    return aircraft(78,43,140,0,false)+
      (i?line("M83 42L106 14H148L159 26",color,1.2)+dot(83,42,2.4,color)+bag:"")+
      label(282,35,"Takeoff",soft,13,"end")+label(282,58,["2,535 lb","2,550 lb","2,565 lb"][i],color,18,"end")+
      rect(22,91,256,10,"#244057",2)+rect(150,91,128,10,"#663727",2)+
      times(5,n=>line(`M${22+n*64} 101v6`,soft))+
      line("M150 90V110",ink,1.6)+arrow(x,69,x,90,color,2)+
      (reveal?line(`M150 89V76H${x}M150 76H${i?116:182}`,color,1.6)+
        rect(i?8:176,67,116,20,bg,4,color)+label(i?66:234,81,["15 lb left","At limit","15 lb over"][i],color,12.3):"")+
      label(22,122,"2,520",soft,13,"middle")+label(150,122,"2,550",ink,14)+
      label(278,122,"2,580",soft,13)+label(150,140,"Limit · lb",ink,13);
  },
  trees(i,_,reveal) {
    // The horizontal scale is 240 px / 2,000 ft. The height is exaggerated.
    const x=ft=>16+.12*ft;
    const lift=x(i?1260:1050), clear=x(i?2160:1800);
    const end=x(2000), h=111-54*(end-lift)/(clear-lift);
    // Show the longer roll first. Plot the new obstacle distance only
    // after the student has had a chance to apply the same correction.
    const compute=i&&!reveal;
    const climbPath=compute?
      arrow(42,59,108,59,cyan,2)+label(75,80,"Tailwind",cyan,13)+
      line(`M${lift} 78V70H${end}V78`,soft,1.3)+label((lift+end)/2,87,"740 ft",ink,13):
      line(`M${lift} 110L${clear} 57`,gold,2.3)+
      (i?line(`M${end} ${h}L${clear} 57`,risk,2.4,"3 3"):line(`M${clear} 57L${end} ${h}`,gold,2,"3 2"))+
      line(`M${clear} 57V111`,gold,1,"3 3")+dot(clear,57,3.5,gold);
    return ridges(114,46)+rect(0,111,300,37,"#122237",0)+
      hangar(17,108,.82)+hangar(42,108,.59)+pine(7,112,.9)+
      rect(16,111,240,8,"#3f5269",1)+times(12,n=>line(`M${20+19*n} 115h10`,ink,1.1))+
      pine(287,111,1.32)+pine(272,111,1.95)+pine(256,111,54/19,"#72b49e","#143b3a")+
      line("M166 57H294",soft,1,"3 3")+
      line(`M16 110H${lift}`,gold,2.3)+climbPath+line("M256 57V121",cyan,1.1,"3 3")+
      dot(lift,110,3.3,gold)+atMain(lift,110,69,4)+
      dot(256,57,2.7,cyan)+
      (reveal?label(15,20,"At 50 ft",soft,13,"start")+label(15,40,i?"160 ft short":"200 ft left",i?risk:cyan,15,"start")+
        line(`M${clear} 53V23H256V53M200 23H${Math.min(clear,256)}`,i?risk:cyan,1.5)+
        label(195,27,i?"2,160 ft":"1,800 ft",ink,13,"end"):
        label(15,20,"Roll",soft,13,"start")+label(15,39,i?"1,260 ft":"1,050 ft",ink,15,"start")+
        label(161,20,"To 50 ft",soft,13,"start")+label(161,39,i?"1,800 ft + 20%":"1,800 ft",gold,14,"start"))+
      ruler(16,256,124,"2,000 ft to trees");
  },
  track(i,_,reveal) {
    // The crosswind is one quarter of TAS. In the final picture
    // cancel it with the lateral component of the new heading.
    const wind=.25, crabbing=i===2, head=crabbing?-Math.asin(wind)*180/Math.PI:0;
    const x=133+(i===1?56*wind:0);
    return farmland()+
      line("M133 130V18",soft,1.6,"4 4")+
      (i ? times(3,n=>arrow(20,48+n*12,90,48+n*12,cyan,1.45))+
        label(48,33,"Wind",cyan,13) : label(45,64,"No wind",soft,12))+
      arrow(133,130,i===1?133+112*wind:133,18,gold,2.2)+
      (reveal?[18,130].map(y=>{
        const end=133+(i===1?(130-y)*wind:0);
        return line(`M85 ${y-5}v10m0 -5H${end}m0 -5v10`,pale,1.65);
      }).join("")+
      rect(186,14,103,46,bg,4,dim)+label(237,32,"Spacing",soft,13)+
      label(237,50,i===1?"Widening":"Steady",i===1?risk:cyan,13)+
      (i===1?dot(161,18,4,bg,risk,2):""):"")+
      [18,130].map(y=>dot(133,y,7,bg,ink,1.3)+dot(133,y,2.3,ink)).join("")+
      dot(x,74,22,"#0a1624e8")+
      arrow(x,74,x+50*Math.sin(head*Math.PI/180),74-50*Math.cos(head*Math.PI/180),ink,1.5)+
      overhead(x,74,71,head)+
      rect(186,92,103,46,bg,4,dim)+
      arrow(194,106,214,106,ink,1.5)+label(220,110,"Heading",ink,12.5,"start")+
      arrow(194,125,214,125,gold,2)+label(220,129,"Track",gold,12.5,"start");
  },
  base(i,_,reveal) {
    // The air-relative arc and the wind translation use the same clock.
    // Finish the turn when the ground track points straight up the page.
    const x=145, y=114, final=184, r=final-x, wind=i?.25:0;
    const sweep=Math.acos(-wind);
    const east=t=>r*(Math.sin(t)+wind*t);
    const late=x+east(sweep);
    const start=i===2?final-east(sweep):x;
    const curve=begin=>times(23,j=>{
      const a=sweep*j/22;
      return (j?"L":"M")+(begin+east(a)).toFixed(2)+" "+(y-r*(1-Math.cos(a))).toFixed(2);
    });
    const end=i===1?late:final, color=i===1&&reveal?risk:gold;
    return farmland()+rect(172,4,24,39,"#34485b",0,soft)+
      line("M184 7V32",ink,1.4,"5 3")+times(6,j=>rect(174+j*3.5,35,2.2,6,ink,0))+
      line(`M${final} 44V145`,soft,1.2,"4 4")+
      (i===2||i===1&&reveal?line(curve(i===1?final-east(sweep):x),i===1?soft:risk,1.4,"4 3"):"")+
      (i?arrow(22,68,94,68,cyan,1.7)+label(55,56,"Wind",cyan,13):"")+
      line(`M8 ${y}H${start}`,gold,2.3)+line(curve(start),color,2.4)+
      dot(start,y,3.5,bg,color,1.4)+(reveal?"":arrow(end,y-r*(1+wind)+5,end,44,color,1.9))+
      label(42,136,"Base →",pale,13)+
      label(123,31,"Final",ink,13)+arrow(149,27,166,27,soft,1.4)+
      (reveal&&i?label(248,32,i===1?"Overshoot":"On line",color,12.7):"")+
      (reveal?
        overhead(end,y-r*(1+wind),46,-Math.asin(wind)*180/Math.PI)+
        (i?line(`M${final-east(sweep)} 120v12m0 -6H${x}m0 -6v12`,pale,1.5)+
          line(`M${x} 126H204`,pale,1,"2 3")+
          rect(204,113,88,25,bg,4,dim)+label(248,130,i===1?"Go around":"Earlier",color,13):
          dot(start,y,8,"none",gold,1.5)):
        overhead(78,114,60,90));
  },
  tempo(i,_,reveal) {
    // UTC, one continuous scale across midnight. Hatching denotes a
    // fluctuation window. Solid fill denotes the new prevailing forecast.
    const updated=i===2, eta=i?235:150;
    return rect(5,5,290,35,bg,5,dim)+
      (updated?label(150,27,"FM130200 12006KT 2SM BR OVC014",ink,13.4):
        label(150,27,"TEMPO 1223/1302 3SM BR BKN009",ink,13.4))+
      (reveal?line(updated?"M166 32H191":i?"M32 32H155":"M218 32H267",i===1?gold:risk,2.1):"")+
      rect(22.5,70,255,25,"#213953",1)+
      rect(65,70,127.5,25,updated?"#383440":"#4d302d",0)+
      times(13,k=>line(`M${65+9.5*k} 95l13 -25`,updated?dim:"#a3654f",1.1))+
      line("M65 64V96M192.5 64V96",updated?soft:risk,1.5)+
      (updated?rect(193,70,84.5,25,"#82402f",0)+line("M192.5 62V96",risk,1.8)+
        label(190,59,"FM",risk,12.5,"end"):label(73,59,"TEMPO",risk,12.5,"start"))+
      line("M107.5 64V99",cyan,1.4,"3 2")+
      (reveal?rect(eta-18,63,36,34,"none",4,i===1?gold:risk):"")+
      overhead(eta,82,44,90)+
      times(7,n=>{
        const x=22.5+42.5*n,c=n===2?cyan:x===eta?gold:soft;
        return line(`M${x} 97v6`,c,1.4)+label(x,117,["22","23","00","01","02","03","04"][n]+"Z",c,13);
      })+
      label(eta,59,i?"0300Z":"0100Z",gold,13.5)+
      (reveal?
        label(150,140,updated?"13th · 2 SM vs 3 SM minimum":i?"13th · Need prevailing group":"13th · 900 ft vs 1,000 ft minimum",i===1?gold:risk,12.9):
        line("M22.5 125V130H40M90 130H105V125M110 125V130H165M220 130H277.5V125",dim)+
        label(64,136,"12th",ink,12.5)+label(192.5,136,"13th",ink,12.5));
  },
  valley(i,_,reveal) {
    // One profile for both stops. A vertical unit represents 1/.034 ft.
    const base=39, y=ft=>base+(4500-ft)*.034, pathY=y(3800);
    const mark=i?218:65, groundY=y(i?3600:1800), post=mark+30;
    const crest=`M0 109L16 112L38 130L50 132L65 ${y(1800)}L89 134L113 125L125 123L150 104L162 103L181 82L198 78L209 71L218 ${y(3600)}L230 73L244 72L261 81L279 84L300 97`;
    return at(0,0,0,5/6,ridges(162,49))+
      solid(crest+"V149H0Z","#173338")+
      solid("M0 109L16 112L38 130L17 119L31 141L0 145ZM119 132L150 104L162 103L144 120L138 137L86 148ZM164 126L181 82L198 78L185 90L186 99ZM198 78L209 71L218 69.6L190 110ZM230 73L244 72L261 81L276 101L243 77L244 91Z","#25464b")+
      line("M0 123L26 139L83 143L112 136L139 113M155 145L191 119L201 102L234 86L254 95L265 94L300 109M187 145L200 131L235 116L263 120L300 136M253 148L267 140L298 145","#365a60",.85)+
      times(7,n=>pine(5+n*4,111+n*1.2,.32+(n%3)*.11))+
      times(6,n=>pine(103+n*4,130-n*1.4,.26+n%3*.13))+
      times(6,n=>pine(268+5*n,85+n*2,.25+(n%3)*.1))+
      line(crest,"#88bdbc",1.3)+
      layer(0,base,300,34)+
      (reveal?rect(88,8,124,23,bg,4)+label(150,24,"Base 4,500 ft",ink,13):
        rect(64,8,172,22,bg,5)+label(150,23.5,"Cloud base 4,500 ft",ink,13))+
      rect(mark-23,base,46,groundY-base,"#ffbb4d17",0)+
      line(`M0 ${pathY}H300`,gold,1.25,"5 4")+
      rect(97,pathY-10,90,20,bg,4,"#745f41")+label(142,pathY+4.5,"3,800 ft",gold,13.5)+
      line(`M${post} 39V${pathY}h-6m0 -23.8h6`,cyan,1.5)+
      line(`M${mark} ${pathY}V${groundY}`,i?risk:gold,1.5,"2 2")+
      dot(mark,groundY,2.7,i?risk:gold,bg,1)+
      aircraft(mark,pathY-6,49)+
      [65,218].map((x,j)=>{
        const c=i===j?gold:soft, y=j?103:111;
        return rect(x-42,y-15,84,21,bg,5,i===j?c:dim)+label(x,y, j?"3,600 ft":"1,800 ft",c,13);
      }).join("")+
      (reveal?
        line(`M${post} 48H${i?270:31}`,cyan,.9)+
        rect(i?217:3,9,80,23,bg,4,dim)+label(i?257:43,25,"700 ft",cyan,13)+
        line(i?"M269 48V33":"M31 48V33",cyan,.9)+
        rect(i?38:93,122,144,23,bg,4,dim)+label(i?110:165,138,i?"200 ft AGL":"2,000 ft AGL",i?risk:gold,13.6):
        label(291,141,"ft MSL",soft,11.8,"end"));
  },
  airVsGround(i,{cas,tas,gs,pa,oat,slowing,headwind},reveal) {
    // 3 units per kt on the tape. The TAS and GS arrows use a separate
    // common scale so the headwind removes exactly its length from GS.
    const y=k=>73+(90-k)*3, x=k=>182+k*1.08;
    const tape=rect(5,5,70,138,"#172c41",6,dim)+
      rect(64,9,6,129,"#4aaf85",0)+rect(58,y(85),4,138-y(85),ink,0)+
      times(21,k=>{
        const v=110-k*2;
        return line(`M${v%10?51:45} ${y(v)}H57`,ink,v%10?1:1.6)+
          (v%10 || v===90 ? "" : label(40,y(v)+4.5,v,soft,13.5,"end"));
      })+
      solid("M6 59H43L56 73L43 87H6Z","#080d14",ink,1.25)+label(26,80,"90",ink,20)+
      (slowing?line(`M56 73H66V${y(84)}H59`,"#141926",5)+line(`M56 73H66V${y(84)}H59`,"#ff7afb",3):"");
    return tape+
      label(88,17,pa?"Pressure alt 6,000 ft":"Pressure alt 0 ft",soft,12.2,"start")+label(292,17,"+"+oat+" °C",soft,12.5,"end")+
      rect(86,27,210,41,"#15273a",5)+
      (reveal?
        label(191,53,slowing?"Now 90 · in 6 s, 84":headwind?"25 NM in 20 min":pa?"Thinner air · TAS ↑":"POH · 90 IAS → 87 CAS",pale,13.2)+
        (slowing?line("M68 91L78 91V50H86","#ff7afb",1.45)+dot(66,91,3,"#ff7afb",bg):
          headwind?line(`M${x(gs)} 117v7m0 -4H${x(tas)}m0 -4v7`,risk,1.6)+label(234,124,"−20",risk,12.5):
          pa?line(`M${x(cas)} 95V141`,soft,1.5,"2 2")+rect(x(cas),95,x(tas)-x(cas),46,gold+"33",1):
          line("M56 73H80V47H88",pale,1.3)):
        aircraft(134,47,86)+
        (headwind?arrow(280,48,200,48,cyan,1.75)+label(240,41,"20 kt",cyan,13):label(237,52,"Calm",soft,13)))+
      label(88,87,"CAS",soft,13,"start")+label(166,87,cas+" kt",ink,14,"end")+
      label(182,87,"POH · flaps up",soft,12,"start")+
      line(`M${x(tas)} 101V138`,dim,1,"3 3")+
      label(88,112,"TAS",gold,13,"start")+label(166,112,tas+" kt",pale,14,"end")+
      arrow(x(0),107,x(tas),107,gold,2.5)+
      label(88,137,"GS",cyan,13,"start")+label(166,137,gs+" kt",cyan,14,"end")+
      arrow(x(0),132,x(gs),132,cyan,2.5)+
      (headwind?line(`M${x(gs)+2} 132H${x(tas)}`,soft,1.3,"2 2"):"");
  },
  lighting: runwayOutage,
  windLayer(i,_,reveal) {
    // Both wind arrows start at the same x and use 3 SVG
    // units per knot. Only the two endpoint winds are known from the TAF.
    const airport=at(0,0,0,5/6,ridges(143,19))+
      hangar(261,119,.68)+pine(288,119,.62)+pine(294,119,.45)+
      ground()+line("M77 119H249",soft,2)+
      times(16,k=>dot(81+11*k,119,1.1,k===0||k===15?cyan:ink));
    if (i===2) return airport+
      label(150,16,"3SM TSRA BKN020CB",risk,15)+
      solid("M92 65H211L228 117H75Z","#294a6788")+
      times(55,k=>{
        const x=94+(k*53%115),y=65+k*23%40;
        return line(`M${x} ${y}l-3 9`,k%3?"#496987":"#7dacc8",.85);
      })+
      cumulus(98,65,.72,true)+cumulus(199,65,.83,true)+cumulus(147,66,1.19,true)+
      line("M132 58C132 95 125 100 100 102L54 101M168 58C168 95 175 100 200 102L246 101","#0d1d2b",6)+
      line("M132 58C132 95 125 100 100 102M168 58C168 95 175 100 200 102",gold,2.4)+
      arrow(102,102,45,102,gold,2.4)+arrow(198,102,255,102,gold,2.4)+
      line("M150 46V113",bg,7)+arrow(150,46,150,112,risk,3.5)+
      (reveal?line("M48 96V79H86M252 96V79H214",gold,1.3)+
        label(150,139,"Shear without a WS group",risk):label(150,139,"Spreading outflow",gold));
    return airport+label(150,16,"FLIGHT TOWARD 090° TRUE",ink,13)+
      rect(6,25,288,29,"#362b1d88",5,"#554433")+
      label(13,45,i?"WS010/27035KT":"WS015/09040KT",gold,14,"start")+
      arrow(i?162:277,39,i?267:157,39,gold,3)+
      line(i?"M98 91.2L151 83M254 68L285 61":"M14 64L39 67M139 80L284 99",soft,1.4,"5 4")+
      aircraft(i?202:88,76,91,i?9:1)+
      rect(6,94,92,22,bg,4)+label(13,110,"09006KT",cyan,14,"start")+
      at(i?162:277,107,0,1,line("M3 0H-21",bg,7)+arrow(0,0,-18,0,cyan,3))+
      (reveal?line(i?"M144 111v6m0 -3H267v-6M267 117v-8":"M157 111v6m0 -3H259v-6M259 117v-8",gold,1.65)+
        line(i?"M267 44V108":"M157 44V108",gold,1,"3 3")+
        label(150,139,i?"41 kt · wind reverses":"34 kt less headwind",gold,13):label(150,139,"Surface wind",cyan));
  },
  reverse(i,_,reveal) {
    // Compare the same pavement in the same orientation. Only the departure
    // direction changes. Both runway numbers face the approaching aircraft.
    const marks=(x,y,r,n)=>at(x,y,r,1,
      times(8,j=>line(`M${-13+j*3.7} -15v12`,ink,2.1))+label(0,-20,n,ink,11));
    const end=x=>times(10,j=>dot(x,51+j*3.4,1,j===4||j===5?bg:"#70dfbf"));
    return rect(6,46,288,42,"#27394e",1,dim)+line("M8 49H292M8 85H292",soft,1.4)
      +line("M43 67H260",ink,1.4,"10 8")
      +marks(9,67,90,"9")+marks(291,67,-90,"27")+end(8)+end(292)
      +times(13,j=>dot(16+j*22.2,44,1.1,ink)+dot(16+j*22.2,90,1.1,ink))
      +line("M48 28V6M43 12L48 6L53 12",soft,1.3)+label(34,19,"N",soft,12)
      +arrow(81,14,227,14,cyan,2.5)+line("M85 10L90 14L85 18M96 10L101 14L96 18",cyan,1.4)
      +label(150,34,"270° at 10 kt",cyan,13)
      +taxiTrainer(i?71:229,67,70,i?90:-90)
      +arrow(i?105:195,67,i?204:96,67,gold,3)
      +ruler(9,291,103,"4,100 ft")+(reveal?arrow(96,55,204,55,cyan,2.2)+
        label(150,141,i?"9 · 10 kt tailwind":"27 · 10 kt headwind",i?risk:cyan,14):
        label(150,141,i?"Runway 9":"Runway 27",gold,14));
  },
  pause(i,_,reveal) {
    const spruce=(x,y,z)=>at(x,y,0,z,solid("M-1 0V-4H-6L-3 -10H-5L-2 -16H-4L0 -25L4 -16H2L5 -10H3L6 -4H1V0Z","#19333f","#477078",.65));
    const sky=solid("M1 7H299V86H1Z","#112235")+solid("M1 60L24 52L31 54L55 41L82 56L99 49L129 60L140 52L163 57L195 47L216 52L253 41L299 63V82H1Z","#233d55",dim)
      +times(32,j=>spruce(2+j*9.6,74-(j%3),.4+(j*7%11)*.05))
      +rect(1,72,298,10,"#26394c",0)+line("M1 73H299M1 81H299",soft,.92)
      +line("M3 77H297",ink,.85,"11 8")
      +solid("M76 120L117 81H173L226 120Z","#1c2c40",dim)
      +line("M145 82V87M145 100V117",gold,1.3)
      +line("M110 89H180",gold,1.25,"5.5 3.65")+line("M107 92H183",gold,1.46,"6 4")+line("M104 95H186",gold,1.65)+line("M100 99H190",gold,1.95)
      +rect(59,79,29,17,"#872f31",2,ink)+label(73.5,92,"27",ink,12)
      +times(4,j=>dot(93-j*21,98,1.5,cyan)+dot(195+j*22,98,1.5,cyan));
    const dash=solid("M6 120Q55 96 270 112L296 125V145H6Z",bg,dim)+
      times(3,j=>at(79+j*38,132,0,1,dot(0,0,14,navy,dim)+times(9,n=>at(0,0,n*36,1,line("M0 -10V-12",soft)))+at(0,0,j*60+30,1,line("M0 -8V3",ink,1.35))))
      +rect(166,116,44,23,"#0c151f",2,dim)+label(186,132,"TWR",cyan,12);
    const pillar=solid("M1 6H35L61 108L38 118Z M264 6H299L261 113L239 108Z","#09111d",dim)
      +line("M4 8L44 112M295 8L252 110",dim,1.15)
      +rect(0,0,300,8,navy,1);
    const phone=at(242,98,12,.88,rect(-20,-37,40,74,"#02080e",6,soft)+rect(-16,-31,32,60,"#193249",4,dim)
      +solid("M-12 -12H-6L-4 -16H4L6 -12H12V6H-12Z",dim,ink,1.4)+dot(0,-3,6,bg,ink,1.3)+dot(0,21,4,ink)+line("M-4 -28H4",soft,2));
    const scan=i?
      line("M153 33V18H173M231 18H251V33M251 44V57H231M173 57H153V44",gold,2)+
      rect(52,12,90,21,bg,4,gold)+label(97,27,"On final",gold,13):
      rect(163,113,47,26,"none",4,gold)+
      rect(84,24,134,24,bg,4,gold)+label(151,41,"Listen to tower",gold,13);
    return sky+dash+pillar+(i?aircraft(202,37,85,-4,false)+line("M165 45L130 51L99 61",gold,1.3,"4 4"):reveal?"":phone)+
      (reveal?scan:"");
  },
  handoff(i,v,reveal) {
    const change=reveal&&!i, active=change?1:0, color=i?gold:cyan;
    const knob=x=>dot(x,66,16,bg,soft,1)+dot(x,66,10,navy,dim)+times(10,j=>at(x,66,j*36,1,line("M0 -11V-15",soft)))+line(`M${x} 58V64`,ink,2);
    return rect(6,7,288,92,navy,6,dim)+
      times(4,j=>dot(j%2?284:16,j>1?90:16,2.5,dim,bg))+knob(30)+knob(270)+
      rect(53,16,194,73,"#03090e",2,dim)+label(30,38,"VOL",soft,11)+label(270,38,"TUNE",soft,11)+
      label(100,34,"ACTIVE",soft,12)+label(199,34,"STANDBY",soft,12)+
      (reveal?rect(58,40,84,26,"#101e2c",3,color):"")+
      label(100,60,v.lines[active][1],reveal?color:ink,20)+label(199,60,v.lines[1-active][1],reveal?soft:cyan,20)+
      line("M150 22V66",dim)+rect(60,67,81,16,"#112b32",3)+label(100,79,"COM 1 TX","#9ae8bd",11)+
      line("M185 73H212L206 69M212 78H185L191 82",cyan,1.4)+
      line("M8 109H292",dim)+label(13,131,reveal?(i?"Say again":"Now active"):"ATC assigned",soft,14,"start")+
      label(282,132,reveal?v.lines[active][1]:v.lines[2][1],reveal?color:i?risk:gold,19,"end");
  },
  slipPlan(i,_,reveal){
    const x=i?167:48;
    return at(0,31,0,.84,ridges(93,25))+ground()+
      times(7,j=>pine(60+j*11,118,.49+.25*Math.cos(j)))+
      hangar(266,115,.83)+rect(197,117,103,5,ink,0)+
      line("M197 109v16",cyan,1.4)+line("M12 62L220 116",cyan,1.5,"5 4")+
      (i?(reveal?
          line("M167 62Q215 81 254 58L276 45",gold,2.25)+arrow(264,52,276,45)+
          rect(190,79,100,24,bg,4,dim)+label(240,95,"Go around",gold):
          line("M167 62L209 116",risk,2,"3 3")):
        line("M49 61L142 96L220 116",gold,2)+(reveal?
          line("M142 96L168 59H182",cyan,1.3)+dot(142,96,3.6,cyan,bg)+
          rect(180,47,107,24,bg,4,dim)+label(233,63,"End slip",cyan,13)+
          line("M148 113V106M148 110H191M191 106V113",cyan,1.3):""))+
      aircraft(x,50,80,i?-3:-6)+
      rect(7,4,286,24,bg,4)+label(13,21,i?"Gusts":"Steady",soft,13,"start")+
      label(286,21,i?"Above target speed":"At target speed",i?risk:ink,13,"end")+
      label(13,140,i?"Traffic lost from view":"Runway clear",i?risk:ink,13,"start")+
      label(230,140,i?"Close in":"Long final",soft,13);
  },
  fireCheck(i,_,reveal) {
    const c=i?risk:gold;
    // The airframe locates the inspection. Magnify the cabin roof junction
    // to compare a marked lining with heat damage to a load-bearing part.
    return label(14,19,"FIRE IN FLIGHT",soft,12.5,"start")+label(286,19,"No injuries",ink,12.5,"end")+
      line("M13 28H287",navy)+
      (reveal?
        line("M13 47V87",dim,1.4)+dot(13,48,3,cyan)+dot(13,83,3,gold)+
        label(24,52,"Notify NTSB now",cyan,13.1,"start")+
        label(24,87,"Written report",soft,12.2,"start")+
        label(24,105,i?"Within 10 days":"On request",gold,13.4,"start"):
        line("M9 109H165")+aircraft(86,85,156)+
        line("M95 72L139 42H180M100 84L146 103H180",c,1.1,"3 3")+dot(94,76,8,"#09111e88",c,1.5)+dot(94,76,2,c))+
      rect(175,36,115,75,bg,5,dim)+rect(183,49,99,21,navy,1,soft)+
      line("M183 53H282M183 66H282M186 87H282M186 91H282",soft,1.1)+
      times(9,j=>dot(188+j*11,59.5,1.3,dim))+
      solid("M200 90L213 84L222 87L237 81L244 85L255 88L250 93L237 95L214 93Z","#74412d",gold,1)+
      (i?solid("M205 49L214 51L218 47L230 51L241 50L250 48L253 61L246 72L222 67L211 70Z","#773a34",risk,1.1)+
         line("M217 66L226 56L237 66L241 60",pale,1.2):"")+
      line(i?"M228 61L262 43H279":"M228 88L262 103H279",c,1.2)+dot(228,i?61:88,2.4,c)+
      label(150,134,i?"Spar needs replacement":"Scorched lining only",c,14);
  },
  ruleSource(i,_,reveal) {
    if(i===0)return ridges(145,30)+
      times(13,n=>pine(6+n*6,145,.42+n%4*.11))+
      line("M10 33H295",soft,1.1,"5 4")+label(12,23,"10,000 ft MSL",soft,13,"start")+
      label(288,23,"Class E",cyan,14,"end")+cumulus(250,64,.71)+
      aircraft(78,77,116)+line("M141 77H261M141 71V83M261 71V83",gold,1.5)+
      label(201,95,"4 SM visibility",gold,13)+label(78,112,"8,500 ft MSL",ink,13.5)+
      (reveal?line("M141 68H231M141 64V72M231 64V72",cyan,1.6)+
        rect(96,38,132,24,bg,4,dim)+label(162,54,"3 SM minimum",cyan,13):
        "");
    if(i===1)return rect(11,19,99,110,navy,8,dim)+rect(211,3,46,143,"#263a50",0,soft)+
      line("M234 40V144",ink,1.55,"9 7")+label(234,30,"18",ink,20)+
      line("M76 38H210M76 113H210","#263a50",19)+
      line("M66 75Q66 38 99 38H222Q234 38 234 50M66 75Q66 113 99 113H222Q234 113 234 125",gold,1.15)+
      times(2,j=>at(183,38+j*75,0,1,line("M-4 -10V10M-1 -10V10",gold,1.5)+line("M2 -10V10M5 -10V10",gold,1.5,"3 2")))+
      label(139,21,"Alpha",gold,14)+label(139,139,"Bravo",gold,14)+
      times(2,j=>at(17,24+j*78,0,.85,hangar(0,16)))+overhead(65,76,59,90)+
      rect(107,58,90,34,bg,6,dim)+
      (reveal?dot(65,76,34,"none",gold,1.6)+line("M99 76H107",gold,1.6)+label(152,80,"Say again",gold,13.4):
        times(22,j=>{const y=j>7&&j<14?1:Math.abs(Math.sin(j*2.3)*10)+1;return line(`M${114+3.6*j} ${75-y}v${2*y}`,j>7&&j<14?risk:cyan,1.7);}));
    const now=36+228*17/31;
    return times(19,j=>rect(0,j*3.5,300,3.6,`rgba(255,157,93,${j*j/870})`,0))+
      halo(36,75,42)+ridges(78,18)+rect(0,78,300,70,bg,0)+aircraft(now,39,96,3)+
      line("M36 87H264",soft,1.5)+times(32,j=>line(`M${36+j*228/31} 84v6`,dim,.8))+
      (reveal?line(`M${now} 80V73H264V80`,cyan,1.75)+
        rect(193,42,97,23,bg,4,dim)+label(241,58,"14 min left",cyan,12.5):"")+
      line(`M${now} 56V110`,gold,1.3,"3 2")+dot(now,87,4,gold)+
      dot(36,87,3,ink)+dot(264,87,3,ink)+
      label(36,111,"20:12")+label(36,130,"Sunset",soft)+label(now,125,"20:29",gold,16)+
      label(264,111,"20:43")+label(288,130,"Twilight ends",soft,12,"end");
  },
  landingTask(i,state,reveal) {
    const c=[gold,reveal?risk:gold,cyan][i], tilt=i===2?-6:0;
    const x=i===0&&!reveal?178:150;
    const touching=i===2&&reveal;
    const runway=touching?"":shortFinal(150,76,145,105,524,18).surface;
    const background=ridges(76,22)+rect(0,76,300,72,"#102735",0)+
      hangar(215,86,.81)+hangar(242,86,.69)+times(15,j=>pine(3+j*6,84,.4+.1*(j%4)))+
      (touching?rect(0,86,300,62,"#2a3c50",0)+
        solid("M148 91H152L155 114H145Z M144 122H156L159 148H141Z",ink)+
        line("M15 148L120 86M285 148L180 86M0 103H300M0 136H300",dim,.8):
        runway);
    const which=reveal?["Crab into wind","Go around","Left main first"]:["Drifting right","Limit 10 kt","On center"];
    const z=.80,[dx,dy]=mainTireOffset(-1,tilt,z);
    const touchX=150+dx,groundY=119,cy=groundY-dy;
    const body=touching?
      line("M113 119H188","#112437",2)+tailView(150,cy,tilt,z)+
        dot(touchX,groundY,11,gold+"29")+line(`M${touchX-12} ${groundY}h24`,gold,1.5)+dot(touchX,groundY,3.4,gold,bg,1.2):
      i===1&&reveal?tailView(150,51,0,.41)+arrow(224,78,244,50,risk,2.1):
      tailView(x,64,tilt,.56,null,null,reveal?-17:0);
    return background+body+
      rect(9,6,119,23,bg,5,dim)+label(68,22,["PA.IV.B.K3","PA.IV.B.R2a","PA.IV.B.S8"][i],c,13.5)+
      label(289,22,which[i],ink,13,"end")+
      label(36,43,i===1?"14 kt":"Wind",c,13)+arrow(11,51,55,51,c,1.9)+
      (i===0&&!reveal?arrow(151,97,179,97,gold):"");
  },
  release(i,v,show) {
    if(i===0)return rect(18,14,266,128,navy,7,dim)+rect(22,6,255,128,bg,6,soft)+
      line("M38 10V132M42 42H267M42 73H267M42 93H267M42 122H267",dim)+
      times(7,k=>line(`M16 ${20+17*k}h14`,ink,1.7))+
      label(48,30,"ANNUAL",cyan,14,"start")+label(262,30,"Yesterday",soft,13,"end")+
      (show?rect(43,45,206,25,risk+"12",3,risk):"")+
      label(48,63,"Discrepancies listed",show?risk:gold,14,"start")+
      label(48,87,"Copy given to owner",ink,13,"start")+
      line("M49 118Q80 84 72 108T93 103Q95 115 114 105T151 106M68 118L139 102",ink,1.2)+
      label(259,114,show?"No approval":"Signed",show?risk:soft,13,"end");
    if(i===1)return rect(11,11,278,126,bg,10,dim)+
      line("M30 73H274M30 85H274",dim,1.3)+
      times(3,j=>at(59+j*64,43,0,1,dot(0,0,22,navy,dim)+dot(0,0,17,bg,dim)+
        times(10,k=>at(0,0,40+k*31,1,line("M0 -16v2.5",soft,1.1)))+
        line(`M0 0l${j*8-6} -13`,soft,1.6)+dot(0,0,2,ink)))+
      label(247,47,"172S",soft,13)+
      line("M58 109Q84 85 94 74M181 83Q199 91 210 109",gold,1.3,"3 4")+
      yoke(130,110,11,1.36)+
      (show?line("M191 110Q176 133 157 129",dim,1.5,"3 3")+
        line("M189 102L206 108M186 108L201 114",risk,2.4)+label(236,112,"Stop",risk,15):
        line("M202 98l10 -11M204 104l13 -3M199 92l4 -13",risk,2.2)+label(249,110,"Binds",risk,13.3));
    if(i===2){
      const grounds=hills(32,120,.64,-25)+river("M-8 70Q74 46 108 85T196 66Q208 55 229 89T310 56",3.8)+
        road("M82 153L107 120L197 115L262 81L275 7")+town(263,81,.45,-21);
      return `<g opacity=".47">${grounds}</g>`+
        line("M14 36H260",cyan,1.6,"6 4")+arrow(247,36,275,36,cyan)+label(201,25,"Assigned",cyan,13)+
        rect(193,102,90,16,navy,1,soft)+line("M207 110H269",ink,1.3,"5 4")+
        times(4,j=>line(`M196 ${104+j*4}h6M274 ${104+j*4}h6`,ink,1.6))+
        (show?line("M15 36H65Q92 36 109 62L124 86Q140 110 163 110H187",gold,2.2)+
          arrow(152,110,187,110,gold)+rect(10,110,104,29,bg,5,dim)+label(62,130,"Notify ATC",gold,14)+
          times(3,j=>at(147,69,-14,1+j*.38,line("M0 -10Q12 0 0 10",gold,1.5)))+
          overhead(127,90,52,143):
          line("M14 36H65",gold,2.2)+overhead(65,36,57,90)+
          line("M205 101V83H187",soft,1.2)+rect(78,71,112,23,bg,4,dim)+label(134,87,"Suitable field",ink,12.5));
    }
    return rect(8,9,284,130,bg,7,dim)+
      line("M19 122H129M139 20V128",dim,1)+hangar(33,121,.8)+hangar(106,121,1.04)+
      controlTower(65,122,.84)+halo(63,23,9,risk)+
      times(3,k=>at(93,52,0,1+k*.55,line("M0 -10Q12 0 0 10",gold,1.5)))+
      label(154,42,"ATC priority",gold,15,"start")+
      label(154,66,"No deviation",ink,13,"start")+
      line("M154 77H276",dim)+
      (show?label(154,99,"If requested",soft,13,"start")+label(154,123,"Within 48 h",gold,15,"start"):
        label(154,109,"Report?",soft,14,"start"));
  },
  inspection(i,v,show) {
    if(show&&i<2){
      // Zoom the page edge where the calendar month actually changes.
      return label(150,21,"Annual approved 12 Apr 2025",soft,14)+
        times(3,j=>{
          const x=14+94*j,c=j===2?risk:cyan, selected=j===i+1;
          return rect(x,36,84,70,selected?c+"1e":navy,5,selected?c:dim)+
            line(`M${x+3} 64h78 M${x+17} 32v8 M${x+67} 32v8`,selected?c:soft,1.6)+
            label(x+42,57,j===2?"May":"Apr",soft,13.8)+
            label(x+42,94,[29,30,1][j],selected?c:ink,22)+
            (selected?line(`M${x+15} 99h54`,c,2.2):"");
        })+line("M197 34V108",risk,1.5,"3 3")+
        label(150,132,i?"May 1, 2026 · Overdue":"Apr 30, 2026 · Last day",i?risk:cyan,14);
    }
    if(show&&i===3){
      // The shop visit does not restart the clock at a new zero.
      return label(150,23,"Next 100 h in service",ink,14.4)+
        rect(25,63,250,20,navy,2,dim)+rect(25,63,7.5,20,gold,1)+rect(32.5,63,242.5,20,cyan+"66",1)+
        line("M32.5 85V51H43",gold,1.6)+label(49,52,"103 h · inspected",gold,13.4,"start")+
        line("M25 83V89M275 83V89",ink)+label(25,104,"100",soft)+label(275,104,"200",soft)+
        label(150,132,"3 h used  +  97 h left",cyan,15);
    }
    if(i<2){
      const start=i?5:3, days=i?31:30;
      return rect(9,10,138,131,bg,7,dim)+rect(157,10,134,131,navy,7,dim)+
        label(77,31,"ANNUAL",cyan,13.5)+line("M19 40H137",dim)+
        label(77,64,"12 Apr 2025",ink,14)+aircraft(77,90,99)+label(77,127,"Approved",soft,13)+
        rect(157,10,134,25,bg,7,dim)+label(224,28,i?"May 2026":"Apr 2026",gold,14)+
        manyDays(start,days,i?1:30);
    }
    const h=i===2?99:103;
    const x=v=>20+(v-90)*13;
    return label(150,22,i===2?"Local school lesson":"To inspection shop",ink,14)+
      rect(x(90),63,260,12,navy,3,dim)+rect(x(90),63,x(h)-20,12,cyan+"85",2)+
      times(21,k=>line(`M${x(90+k)} 76v${k%5?4:8}`,soft))+
      (show?rect(x(99),60,13,18,cyan,0)+rect(x(100),60,13,18,risk,0)+
        line("M137 52V47H163V52",gold,1.6):"")+
      line("M150 46V86",ink,1.6,"3 2")+
      label(20,100,"90",soft)+label(150,100,"100",ink)+label(278,100,"110",soft)+
      (show?label(150,41,"99 → 101 h",gold,14)+label(150,129,"1 h fits · 1 h over",risk,13.7):
        dot(x(h),69,5,gold,bg,1)+line(`M${x(h)} 62V49`,gold,1.5)+label(x(h),43,h+" h",gold,14)+
        label(150,129,i===2?"Planned time    +2 h":"Inspection completed",gold,14));
  },
  soloEntry(i,state,show) {
    const age=i===2?95:35, x=22+age*2.56, end=22+90*2.56;
    const model=i===1?risk:cyan, date=i===2?risk:cyan;
    const verdict=(x,y,pass)=>at(x,y,0,1,pass?line("M-5 0l3.5 4 7 -9",cyan,2.2):
      line("M-4 -4l8 8M-4 4l8 -8",risk,2.2));
    return times(2,j=>{
      const X=11+143*j, other=j&&i===1;
      return rect(X+2,7,133,89,"#1a324b",5,dim)+rect(X,4,133,89,bg,5,dim)+
        label(X+66,22,j?"On schedule":"Endorsed",soft,13)+
        (other?lowWing(X+69,45):aircraft(X+69,45,106))+
        (show?rect(X+6,69,121,20,(j?model:cyan)+"14",3,j?model:cyan)+(j?verdict(X+17,79,!other):""):"")+
        label(X+(show&&j?73:66),84,other?"PA-28-161":"172S",show&&j?model:j?gold:cyan,14);
    })+rect(22,106,256,6,"#2a4056")+rect(22,106,end-22,6,cyan+"63")+
      (show?rect(22,106,Math.min(x,end)-22,6,cyan,1)+(x>end?rect(end,104,x-end,10,risk,0):""):"")+
      times(11,j=>line(`M${22+j*25.6} 103v12`,j===9?ink:dim,j===9?2:1))+
      dot(x,109,5,show?date:gold,bg,1.3)+label(15,136,"Entry",soft,13,"start")+
      (show?verdict(77,131,age<=90):"")+
      label(140,136,show?(i===2?"5 days over":"35 days in"):age+" days ago",show?date:gold,13.8)+
      label(252,136,"90 days",ink,13.2);
  },
  soloChange(i,state,reveal) {
    if(!i)return times(2,j=>{
      const c=j?gold:cyan,y=75,Y=j?106:44,X=13+144*j,d=j?-1:1;
      const circuit=`M${X+14} ${y}Q${X+7} ${y} ${X+7} ${y-d*13}V${Y+d*13}
        Q${X+7} ${Y} ${X+22} ${Y}H${X+109}Q${X+124} ${Y} ${X+124} ${Y+d*13}
        V${y-d*13}Q${X+124} ${y} ${X+117} ${y}`;
      return rect(X,5,131,138,bg,6,dim)+label(X+65,24,j?"Mill Field":"Lake Field",ink,13)+
        rect(X+14,y-9,103,18,"#2b4056",1,soft)+
        line(`M${X+38} ${y}h67`,ink,1.2,"5 3")+label(X+26,y+4,"9",ink,12)+
        arrow(X+54,y,X+88,y,c)+
        (reveal?
          line(circuit,c,1.5)+arrow(X+116,Y,X+102,Y,c)+overhead(X+34,Y,30,-90)+
          rect(X+50,Y-10,49,20,bg,0)+label(X+74,Y+4,j?"South":"North",c,12.7):
          times(2,k=>{const row=k?106:44;
            return line(`M${X+15} ${row}h101`,dim,1,"4 3")+
              rect(X+38,row-10,55,20,bg,0)+label(X+65,row+4,k?"South?":"North?",soft,12.7);
          }))+
        label(X+65,135,j?"Right traffic":"Left traffic",c,12.8);
    });
    if(i===1)return times(2,j=>{
      const x=14+144*j, c=j?gold:cyan;
      return rect(x+4,10,121,127,"#182b41",5,dim)+rect(x,6,121,127,bg,5,dim)+
        line(`M${x+7} 8V130`,dim)+label(x+65,28,j?"PA-28-161":"172S",c,15)+
        (j?lowWing(x+62,66)
          :aircraft(x+65,65,105))+
        (reveal?line(j?`M${x+61} 72L${x+56} 79V106`:`M${x+70} 55L${x+116} 41V96L${x+96} 106`,c,1.25)+dot(x+(j?61:70),j?72:55,2.3,c,bg,.6):
          line(`M${x+17} 99h93m-93 6h74`,dim))+
        label(x+64,123,reveal?(j?"Low wing":"High wing"):(j?"Today’s plane":"Your notes"),reveal?c:soft,12.3);
    });
    return rect(23,15,254,124,"#15283b",7,dim)+rect(32,10,236,120,bg,4,dim)+
      rect(99,4,102,14,"#28405b",3,dim)+label(150,40,reveal?"Reviewed together":"Missed questions",ink,14)+
      line("M45 50H253M45 86H253",dim,1)+
      rect(46,59,17,17,"#17383e",4,cyan)+line("M49 67L54 72 61 63",cyan,2)+
      label(76,72,"Flight visibility",soft,13.7,"start")+
      rect(46,97,17,17,reveal?"#17383e":"#332e27",4,reveal?cyan:gold)+
      (reveal?line("M49 105L54 110 61 101",cyan,2):"")+
      label(76,111,"Local radio procedure",reveal?soft:gold,13.7,"start");
  },
  rescue(i,_,reveal) {
    if (!i) return at(0,14,0,1,horizon())+ground()+
      times(18,j=>pine(9+j*17,119,.45+.44*(j%4)/3))+
      solid("M21 49C26 0 126 -10 156 42Q146 36 139 45Q130 38 121 47Q108 40 102 48Q93 42 83 49Q71 43 61 50Q53 45 43 51Q31 45 21 49Z","#422f23",gold,1.3)+
      line("M43 51Q43 18 77 11M61 50Q62 16 84 10M83 49L88 9M102 48Q103 17 93 10M121 47Q119 21 101 11M139 45Q129 20 107 12",gold,.8)+
      times(8,j=>line(`M${21+j*19.3} ${49-j*.72}L82 80L${j%2?97:70} 91`,soft,.76))+
      at(83,94,-3,.76,lowWing(0,0))+
      arrow(180,27,276,27,cyan)+label(228,19,"Wind",cyan,12.8)+
      arrow(175,49,206,86,gold)+label(245,72,"Drift",gold)+
      (reveal?line("M83 108V119M126 103L171 119M171 119H241",gold,1.6,"3 3")+
        times(4,j=>dot(171+j*23,119,2.7,gold,bg))+
        label(150,138,"Touchdown can shift",gold,13.5):label(150,138,"Whole airplane",ink,13.5));
    return farmland()+
      at(109,60,29,1,rect(-6,-35,12,70,"#295245",.4,soft)+line("M0 -32V30",soft,.8,"4 5"))+
      rect(10,7,71,24,bg,3,dim)+label(45,23,"Turf",soft)+line("M72 28L116 47",soft,1)+
      line("M30 115Q94 131 127 91T193 62H205",gold,2,"5 4")+
      arrow(179,62,205,62,gold)+
      rect(212,51,82,22,"#435063",1,ink)+line("M231 62h45",ink,1.4,"5 5")+
      times(4,j=>line(`M216 ${56+j*4}h10m54 0h10`,ink))+
      at(47,119,98,1,plane(0,0))+
      rect(203,9,95,25,bg,4,dim)+label(250,26,"Pavement",ink)+line("M251 34V51",ink)+
      (reveal?
        line("M252 74V83H214V89",cyan,1.4)+rect(134,89,160,49,bg,4,dim)+
        label(214,107,"GPS approach",cyan,13.2)+label(214,127,"Vertical guidance",ink,12.6)+
        line("M94 57L114 68M99 49L119 60",risk,2.3):
        rect(142,91,104,47,bg,3,dim)+label(194,109,"Autoland",gold)+label(194,130,"route",gold));
  },
  fieldHazard(i,_,reveal) {
    if(i===2)return horizon()+ground()+aircraft(48,34,88,-6)+
      times(5,j=>pine(46+j*9,119,2.9-(j%2)*.42,soft,"#223743"))+
      rect(86,116,33,6,"#3a6162",1,cyan)+
      times(3,j=>pine(125+j*6,119,.9+j%2))+
      rect(147,116,145,6,"#3a6162",1,cyan)+
      line("M89 47L108 115",risk,1.65,"4 3")+line("M89 43Q190 84 210 115",gold,1.7,"6 4")+
      (reveal?
        line("M108 105V98M108 102H119M119 98V105",risk,2)+line("M210 105V98M210 102H292M292 98V105",cyan,2)+
        label(284,23,"Room to stop",cyan,13.3,"end")+
        line("M239 29L256 64V94",cyan,1.2):label(159,29,"Room to flare?",ink,13.3,"start"))+
      label(97,138,"Short",soft)+label(221,138,"Open field",cyan);
    return at(0,3,0,.84,ridges(59,21))+rect(0,52,300,96,"#17323a",0)+
      roadView(52,148,123,29)+
      solid("M155 76H291V81H160Z","#364957",dim)+
      times(13,j=>pine(164+j*11,56,.5+j%3*.16))+
      hangar(239,75,1.21)+hangar(213,73,.8)+
      times(4,j=>{
        const x=[77,185,96,150][j],y=j<2?88:65,h=j<2?43:25;
        return line(`M${x} ${y}v-${h}`,ink,j<2?2.5:1.3)+
          line(`M${x-7} ${y-h+4}h14`,ink,1.8)+
          times(2,k=>dot(x-5+k*10,y-h+2,1.5,soft));
      })+
      line("M91 42Q85 50 72 47Q53 61 25 52M155 42Q173 51 190 47Q220 64 288 54",dim,.85)+
      (i||reveal?line("M72 47Q131 65 190 47M82 47Q131 57 180 47",i?gold:risk,1.9,i?"":"4 3"):"")+
      (reveal&&i?dot(40,103,10,"#0b1f2388",cyan,1.7)+line("M48 110L70 127H81",cyan,1.4)+
        rect(81,115,144,24,bg,4,dim)+label(153,131,"Assess the field",cyan):"")+
      rect(65,7,170,23,bg,4,dim)+label(150,23,i?"Wire across road":reveal?"Possible wires":"Farm entrance",i?gold:reveal?risk:ink,13)+
      (i||reveal?line("M129 31V50",i?gold:risk,1.25):line("M175 31L212 76",soft,.9));
  },
  descentRoom(i,_,reveal) {
    // Both panels use exactly 22 px / 1,000 ft and the same barometric level.
    const y=i?52:118, c=i?risk:cyan;
    const profile=i?"M-2 83L16 78L34 65L49 61L63 55L81 58L106 51L119 52L132 57L143 56L156 64L171 68L201 91L216 94L237 106L280 115L303 128":
      "M-2 82L16 94L32 98L40 106L59 109L74 115L91 117L119 118L140 116L164 118L183 115L201 109L216 94L237 88L284 76L302 51";
    return at(0,0,0,.84,ridges(147,64))+
      solid(profile+"V152H-2Z","#254050")+
      (i?solid("M-2 102L34 65L24 111L49 156H-2ZM60 125L81 58L99 69L87 96L111 52L138 90L127 63L157 117L115 152Z","#1c3143"):
        solid("M302 51L280 118L232 145L276 86L216 116L237 88L284 76Z","#162d3f"))+
      line(profile,soft,1.3)+times(10,j=>pine(8+j*7,(i?[81,78,74,69,65,63,61,58,55,56]:[89,93,96,98,103,107,108,109,111,114])[j],.44+(j%3)*.13))+
      line("M8 30H65M155 30H291",soft,.9,"4 3")+aircraft(108,19,76,-5)+
      label(286,22,"6,500 ft MSL",ink,13,"end")+
      line(`M108 30h18m-9 0V${y}m-9 0h18`,c,1.8)+
      times(i?0:3,j=>line(`M113 ${52+j*22}h8`,c,1.25))+
      line(`M122 ${y}H287`,c,1,"4 3")+
      rect(174,y-11,116,22,bg,4,dim)+label(232,y+4,i?"5,500 ft MSL":"2,500 ft MSL",c,13)+
      rect(12,123,143,21,bg,4,dim)+label(83.5,138,"↓ 2,000 ft/min",gold,13)+
      (reveal?line(`M117 30V${(30+y)/2}`,gold,3.3)+dot(117,(30+y)/2,3.2,gold,bg)+
        line(`M114 ${(30+y)/2}H92L69 ${i?62:94}`,gold,1.2)+
        at(67,i?77:108,0,1,rect(-58,-14,116,26,bg,4,dim)+label(0,4,i?"Half in 15 s":"Half in 60 s",gold,12.7))+
        rect(164,123,130,21,bg,4,dim)+label(229,138,i?"1,000 ft AGL":"4,000 ft AGL",c,12.7):"");
  },
  pitchControl(i,_,reveal) {
    if (i===2) return at(0,5,0,.85,ridges(168,33))+
      line("M10 57H292",dim,1,"5 5")+aircraft(101,49,174)+arrow(195,50,274,50,cyan,2.3)+
      label(234,38,"65 KIAS",cyan,14)+label(151,17,reveal?"Before flare · hold trim":"Trimmed for level flight",ink,13)+
      line("M163 82L284 115",gold,1.6,"5 3")+arrow(271,111,284,115)+
      (reveal?line("M163 82L284 93M163 82L241 116",dim,1,"3 3")+
        solid("M163 82L284 93L243 116Z",gold+"22"):"")+
      rect(11,98,140,39,bg,4,dim)+
      times(3,j=>at(30,114,j*10,1,solid("M0 -3L44 0L0 3Z",j===2?"#70502a":navy,j===2?gold:dim)))+
      dot(30,114,3,ink)+label(117,122,"20°",gold,14)+rect(171,119,108,22,bg,4,dim)+label(225,134,reveal?"Use power":"Glide angle",gold,13);
    const angle=i||!reveal?0:-15;
    return label(14,19,"Airflow",cyan,12.5,"start")+arrow(78,15,114,15,cyan,1.5)+
      label(224,20,i?"Jammed hinge":"Free hinge",i?risk:ink,13)+
      line("M192 25L149 38L149 62",i?risk:soft)+
      solid("M143 64Q70 49 25 62Q-3 72 25 82Q65 93 143 80Z","#253e58",soft,1.4)+
      line("M41 59Q20 70 41 85M119 62V82M47 71H139",dim)+
      (reveal&&!i?line("M152 79L241 75V69L152 64",dim,1.1,"4 3"):"")+
      at(149,72,angle,1,solid("M3 -8Q55 -6 92 -3L92 3Q48 5 3 8Z","#51412b",gold,1.6)+
        times(4,j=>line(`M${17+j*19} -4v8`,"#917442"))+
        at(92,0,33,1,solid("M0 -3L43 -1V1L0 3Z","#306e79",cyan,1.6))+
        dot(92,0,2.8,bg,cyan,1)+line("M0 6V26",soft,3)+dot(0,26,3,ink))+
      dot(149,72,5,bg,ink,1.5)+dot(149,72,2,ink)+
      (i?line("M138 61L160 83M138 83L160 61",risk,3)+line("M24 98H149",soft,1.35):
        line("M24 98H75L80 94M75 98L79 101M98 99L103 96L156 97M98 93L103 96",ink,1.5)+
        line("M88 91V104M82 84L85 89M97 84L93 89",risk,1.8))+
      (reveal?(i?arrow(262,81,280,52,cyan,2.3):arrow(260,52,267,27,cyan,2.3)+arrow(208,66,208,46,gold,1.8)):"")+
      line(!angle?"M255 89L247 113H211":"M257 61L245 103H208",cyan)+
      label(!angle?242:234,!angle?130:121,"Trim tab",cyan,13)+
      label(90,124,i?"Control linkage":"Broken linkage",i?soft:risk,13)+
      label(69,47,"Stabilizer",soft,12.4)+label(!angle?195:190,!angle?96:89,reveal?i?"Fixed":"Lifts":"Elevator",gold,12);
  },
  tireLoad(i,state,reveal) {
    const nose=i===2,side=i?1:-1,detail=150+side*105;
    const g=84;
    // Rotate around the usable main. For a nose flat the side-view
    // artwork pivots about its main axle station instead.
    const bank=reveal?-side*8:0,pitch=reveal?9:0,b=pitch*Math.PI/180;
    const [dx,dy]=mainTireOffset(-side,bank,.84);
    const [tx,ty]=mainTireOffset(side,bank,.84,3.5);
    const cy=g-dy,contact=nose?171.5:150+dx;
    const x=nose?171.5+38.3*Math.cos(b)-5*Math.sin(b):150+tx;
    const y=nose?g-38.3*Math.sin(b)-5*Math.cos(b):cy+ty;
    const name=reveal?["Right main first","Left main first","Mains first"]:["Flat left main","Flat right main","Flat nose tire"];
    return line("M0 84H300M5 92H295M10 110H290",navy)+
      solid("M143 86H157L162 102H138ZM133 116H167L175 148H125Z","#1b3145")+
      label(nose?150:150-side*88,17,nose?"Side view":"Rear view",soft,12.7)+
      (nose?at(171.5,g,-pitch,1,aircraft(-29.5,-31.8,212)):tailView(150,cy,bank,.84))+
      dot(x,y,8,"#ff97801a",risk,1.3)+line(`M${x+side*8} ${y}H${detail-side*35}L${detail} 106`,risk,1.25)+
      dot(detail,108,32,bg,dim,1.15)+at(detail,108,0,1,flatDetail(i))+
      (reveal?line(`M${contact-9} ${g+1}h18`,gold,2.6)+dot(contact,g,2.6,gold)+
        line(`M${contact} ${g+4}V110`,gold,1.3,"3 2"):"")+
      rect(80,111,140,26,bg,5,reveal?gold:dim)+label(150,129,name[i],reveal?gold:risk,13);
  },
  doorCheck(i,_,reveal) {
    if(i===2) {
      // Looking out the right door, forward is left. CLOSE springs upright,
      // LOCK is flush with the armrest. The far arc marks OPEN, aft of CLOSE.
      const trim="#30455c", rim="#90a9c3";
      const grip=(c,f)=>solid("M-7 -10L-8 -37Q-8 -45 0 -45Q8 -45 8 -37L7 -10Z",f,c,1.5)+
        times(5,j=>line(`M-4 ${-34+j*4}h8`,c,.7));
      const panel=rect(3,4,294,140,"#182737",9,dim)+
        solid("M4 57L32 11H277L296 53V137H4Z",navy)+
        solid("M11 104L28 50Q36 32 56 32H245Q265 32 273 50L289 104Z",trim,dim)+
        rect(9,98,282,40,bg,8,dim)+rect(9,105,282,30,"#23394f",6)+line("M16 107H284",rim,.8)+
        rect(87,100,75,24,bg,9,dim)+
        times(2,j=>dot(26+248*j,120,4,navy,dim)+line(`M${24+248*j} 122l4 -4`,soft));
      return panel+label(150,23,reveal?"172S · Locked":"172S · Right door",reveal?cyan:soft,13)+
        at(149,112,0,1,line("M-65 0A65 65 0 0 1 61 -22",rim,1,"2 3")+
          (reveal?line("M-17 -50Q-45 -44 -51 -15",gold,2)+solid("M-53 -10L-55 -22L-46 -19Z",gold)+
            at(0,0,-90,1,grip(cyan,"#25525c"))+
            line("M-7 -10L-8 -37Q-8 -45 0 -45Q8 -45 8 -37L7 -10",soft,1.4,"3 3"):
            grip(ink,"#20354b"))+
          dot(0,0,13,navy,rim)+dot(0,0,8,trim,ink)+line("M-3 2L3 -2",ink,1.3))+
        label(149,43,"CLOSE",reveal?soft:ink,14)+label(56,91,"LOCK",reveal?cyan:soft,14)+label(233,82,"OPEN",soft,14)+
        arrow(84,120,67,120,gold,1.5)+label(49,124,"FWD",gold,12);
    }
    return at(0,4,0,300/360,doorNoise(i,reveal))+(reveal?
      line("M12 71H196",cyan,1.4,"6 4")+
      (i?line("M63 89L193 62",risk,1.8)+solid("M150 71H63A87 87 0 0 0 65 89Z",risk+"2e")+
        line("M65 89Q63 78 63 71",risk,2.1):
        dot(55,117.3,22,"none",cyan,1.65)):"");
  },
  emergencyRadio(i,_,reveal) {
    const isolated=i===1, c=isolated?risk:cyan;
    const knob=(x,y)=>at(x,y,0,1,dot(0,0,14,bg,dim,.9)+
      times(12,j=>at(0,0,j*30,1,line("M0 -13V-10",soft,.9)))+
      dot(0,0,9,"#283953",dim)+line("M0 -4V-8",ink,2.4));
    const face=y=>rect(7,y,286,56,"#1c3045",5,dim)+
      rect(17,y+7,202,42,"#08141e",4,"#091019")+knob(266,y+28)+
      times(2,j=>line(`M229 ${y+21+j*13}h11`,soft,2));
    const call=i===2?"Pan-Pan":"Mayday";
    const code=isolated?(reveal?"7700":"1200"):"4312";
    return label(150,19,reveal?call+" · "+(isolated?"Set 7700":"Keep 4312"):
      i===2?"Position uncertain":isolated?"ATC unreachable":"Talking to Approach",c,13.6)+
      face(26)+label(25,58,"COM",soft,12.5,"start")+label(78,60,isolated?"121.500":"124.600",ink,19,"start")+
      label(194,59,reveal||isolated?"TX":"RX",c,13)+face(86)+
      (reveal?rect(71,97,77,34,"none",4,c)+rect(64,38,115,32,"none",4,c):"")+
      label(25,118,"XPDR",soft,12.5,"start")+label(110,120,code,gold,20)+
      rect(166,104,44,20,"#133733",3,"#3a726c")+label(188,119,"ALT","#98e7ca",13);
  },
  interceptSignal(i,state,reveal){
    // Two views of the same daytime signal. Seen from behind, then above.
    const aft=(x,y,bank,gear=false)=>{
      const half=solid("M0 -5L12 -4 21 -27 27 -28 23 -4 56 0 62 4 31 2 17 4 23 11 10 8 0 8Z","#223852",cyan)+
        line("M13 -3L20 4 54 3M18 -3L23 -24M12 5L26 3",soft,.85)+
        dot(6,2,5.3,bg,soft,1.25)+dot(6,2,3,navy,dim)+
        (gear?line("M13 5L16 15V18M10 8L16 15",ink,1.6)+rect(14,14,5,8,bg,2,ink):"");
      return at(x,y,bank,1,half+'<g transform="scale(-1 1)">'+half+'</g>');
    };
    const plan=(x,y,a)=>at(x,y,a,.85,
      solid("M0 -24Q4 -17 4 -8L22 8 21 11 6 7 6 14 12 20 2 18H-2L-12 20 -6 14 -6 7 -21 11 -22 8 -4 -8Q-4 -17 0 -24Z","#1a3747",cyan,1.5)+
      line("M-4 17L-2 5H2L4 17M-16 6H-5M16 6H5M-8 4L-8 -3M8 4V-3",soft,1)+
      solid("M-1 -15Q0 -19 1 -15L2 -8H-2Z",cyan));
    const chart=rect(153,4,144,139,bg,5,"#33495c")+
      times(6,j=>line(`M158 ${18+j*22}h134M${170+j*22} 9v128`,"#183248",.75));
    const view=at(2,70,0,.41,ridges(118,42))+cumulus(103,40,.5)+
      label(75,20,reveal?"Your response":"Ahead",ink,13);
    if(i===2){
      const runway=shortFinal(74,93,143,58,700).surface;
      const follow=line("M217 130V8",cyan,1.55,"4 3")+plan(217,39,0)+arrow(217,20,217,9,cyan,1.6);
      const overfly=overhead(217,102,54,0)+arrow(217,81,217,67,gold,1.85);
      const atSide=line("M268 133V11",gold,1.5,"4 4")+overhead(268,108,52,0);
      return view+runway+(reveal?tailView(75,66,0,.42):aft(75,64,0,true))+
        chart+rect(206,19,22,110,navy,1,soft)+line("M217 19V126",ink,1.2,"7 5")+follow+
        (reveal?overfly+label(260,99,"Check",gold,12)+label(260,114,"runway",gold,12):atSide);
    }
    const course=i?arrow(268,100,268,16,gold,1.65):
      line("M268 104Q268 75 245 52L218 25",gold,1.75)+arrow(234,41,215,22,gold,1.75);
    const right=chart+(reveal?course:line("M268 133V11",gold,1.5,"4 4"))+
      overhead(268,111,52,0);
    const signal=i?line("M223 130V79Q223 34 180 34H164",cyan,2)+
      plan(211,47,-48)+arrow(190,34,163,34,cyan,2,6):
      line("M223 130V94Q223 54 179 18",cyan,2)+plan(221,75,-8)+arrow(198,37,179,18,cyan,2,6);
    const rock=`<g opacity=".34">${reveal?tailView(74,68,15,.39):aft(74,68,15)}</g>`+
      (reveal?tailView(74,68,-15,.39):aft(74,68,-15))+
      arrow(12,70,12,94,cyan,1.8)+arrow(137,68,137,43,cyan,1.8);
    const climb=arrow(122,103,107,82,cyan,2.2)+aft(69,65,-36);
    const action=reveal?(i?"Rock & proceed":"Rock & follow"):(i?"Climbing turn":"Wing rock");
    return view+(!reveal&&i?climb:rock)+label(74,136,action,reveal?gold:cyan,13)+right+signal;
  },
  vfrStatus(i,v,reveal){
    // All three views belong to the same flight. Treat radar service, the
    // flight plan and the aircraft’s actual position as separate evidence.
    const status=rect(149,7,147,134,bg,7,dim)+
      v.lines.map(([key,value],j)=>{
        const y=22+43*j;
        const change=reveal&&j===(i===1?0:2);
        const updated=["Active","16:45Z","Closed"][i];
        return label(162,y,key,soft,12.2,"start")+(change?
          label(157,y+20,value,soft,11.6,"start")+arrow(218,y+15,228,y+15,cyan,1.4)+
          label(287,y+20,updated,cyan,13.6,"end"):
          label(283,y+20,value,j===2?gold:ink,14.5,"end"))+
          (j<2?line(`M158 ${y+26}H287`,navy):"");
      }).join("");
    if(i===1) return rect(4,7,139,134,"#112735",6,"#25475b")+
      times(6,j=>line(`M7 ${16+j*22}h133 M${18+22*j} 10v128`,"#203947",.65))+
      line("M5 26Q52 32 41 54T42 88T83 112T141 131","#254b61",5)+
      line("M20 122L126 22",soft,1.4,"5 4")+
      dot(20,122,7,bg,soft)+line("M17 126l6 -8",soft,2)+dot(126,22,7,bg,soft)+line("M123 26l6 -8",soft,2)+
      times(8,j=>line(`M${43+7*j} ${75+4*Math.sin(j)}l-5 10`,"#619ec0",1.5))+
      cumulus(68,74,.83,true)+cumulus(52,71,.5,true)+
      line("M20 122L102 109Q128 105 128 89L126 29",gold,1.6)+overhead(95,110,46,81)+
      arrow(127,77,126,44,gold,1.7)+label(12,27,"+35 min",gold,13.5,"start")+status;
    const tower=solid("M21 108L24 62H36L39 108Z",navy,soft)+
      solid("M23 63L18 55L16 44L30 39L44 44L42 55L37 63Z",bg,soft)+
      line("M17 46H43M18 55H42M24 46L25 55M36 46L35 55M30 40V32M21 61H39M24 69H36",soft)+
      line("M28 49H32M19 49H22M38 49H41",cyan,2)+halo(30,32,8,risk);
    return at(4,62,0,.39,ridges(92,45))+
      cumulus(i?106:30,36,.52)+times(11,j=>pine(8+j*13,99,.4+.3*Math.sin(1+j*4)**2))+
      solid("M5 97H145V140H5Z","#132632")+line("M5 97H144M5 112H139","#395263",.8)+
      (i?tower+hangar(54,98,1.12)+hangar(92,98,.95)+line("M5 133L144 122",dim)+
        line("M104 116L112 141M5 119H144","#304b62")+
        rect(58,127,75,3,"#091522",1)+aircraft(85,110,105):
        hangar(8,100,.88)+hangar(40,100,.72)+line("M5 111L143 98M35 141L143 98",dim)+
        times(9,j=>{
          const mark=d=>{
            const k=1/(1+.39*d);
            return [143-132*k,98+27*k];
          };
          return line(`M${mark(j)}L${mark(j+.5)}`,ink,1.55/(1+.26*j));
        })+
        line("M18 81L113 52",gold,1.5,"4 3")+aircraft(86,51,107,12))+
      status;
  },
  waypoint(i,v,reveal) {
    const [[,id],[,brg],[,dist]]=v.lines;
    const track=parseInt(brg);
    const violet="#ed9be9";
    const emphasis=(j,normal)=>reveal&&(i===j||!i)?(i?risk:cyan):normal;
    const arrowColor=emphasis(1,violet);
    const strip=at(232,63,track-90,1,arrow(-32,0,31,0,arrowColor,2));
    const compare=i===3?
      rect(122.5,24,10,17,risk+"36",2,risk)+rect(245,31,13,21,risk+"36",2,risk):
      i===1?arrow(73,64,111,64,cyan,1.9)+arrow(111,89,73,89,risk,1.9):
      rect(62,91,77,22,bg,4,dim)+label(100,107,"≈10 min",cyan,13);
    const river="M22 6Q18 33 37 63C62 98 85 106 13 142";
    return rect(3,5,157,138,"#112735",5,"#25475b")+
      times(5,j=>line(`M7 ${14+j*28}H156 M${18+j*30} 8V139`,"#223c4c",.7))+
      line(river,"#4082a4",6)+line(river,"#254b67",4)+
      line("M6 99L47 77 84 64 134 77 155 122",dim,2.6)+
      line("M32 80L56 70M36 86L60 76",ink,1.4)+
      times(11,j=>rect(104+j%4*9,87+Math.floor(j/4)*7+j%3,5,4,"#435469",0))+
      line("M47 77H134",gold,1.5,"4 2")+overhead(47,77,34,90)+
      line("M134 77V56",violet,1.7)+solid("M134 56L118 49 134 43Z",violet)+dot(134,77,2,violet)+
      rect(69,6,87,36,bg,4)+label(112,19,"Old Mill",ink,13)+label(112,38,"VPMIL",violet,13)+
      arrow(15,43,15,24,soft,1.6)+label(15,19,"N",ink,12)+
      label(17,113,"Bridge",ink,12,"start")+line("M47 117V125M47 121H134M134 117V125",gold)+
      label(91,137,"≈15 NM",gold,13)+
      rect(164,5,133,138,navy,7,dim)+rect(170,11,121,126,"#080f18",4)+
      label(230,26,"GPS · BRG",soft,12)+label(230,48,id,violet,18)+
      strip+label(230,87,brg,emphasis(1,ink),16)+line("M179 94H282",dim)+
      label(230,reveal&&(i===2||!i)?111:122,dist,emphasis(i===1?1:2,ink),15)+
      (reveal?compare+((i===2||!i)?label(230,132,i?"1 min":"≈10 min",i?risk:cyan,12.8):""):"");
  },
};
export function picture(kind, n, state, revealed=false) {
  const draw = charts[kind];
  if (!draw) throw new Error("Unknown worked illustration " + kind);
  const show=!!(revealed&&state.afterAlt);
  return `<svg role="img" aria-label="${esc(show?state.afterAlt:state.alt)}" viewBox="0 0 300 148" xmlns="http://www.w3.org/2000/svg" font-family="var(--mono, monospace)">
    ${grid()}${draw.call(charts,n,state,show)}</svg>`;
}
