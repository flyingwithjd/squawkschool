// Miniature diagrams use the same chart, aircraft and drafting primitives
// as the lesson. Keep all the givens in text as well as in the diagram.
import { arrow,blue,box,cloud,dim,dot,gold,grid,group,ink,label,line,many,path,rad } from "./plot.js?v=ca0d48736e";
import { aircraft,bearing,compass,edge,ice,onRamp,overhead,pine,mast,shadow,steel,tailView } from "./drafting.js?v=ca0d48736e";
import { paintNumber } from "./number-paint.js?v=ca0d48736e";

const ns="#172c41", faint="#334b63";
const north=()=>label(92,14,"N",ink,"middle",13);
const ring=(x,y,r,a,d,c,w=2)=>{
  if(!d)return "";
  const from=bearing(x,y,a,r),to=bearing(x,y,a+d,r);
  return path(`M${from.join(" ")}A${r} ${r} 0 ${Math.abs(d)>180?1:0} ${d>0?1:0} ${to.join(" ")}`,c,w);
};
const strip=()=>box(75,8,34,116,"#263440",steel,0)+line(78,8,78,124,ice,.85)+line(106,8,106,124,ice,.85)+
  many(2,i=>group(many(6,j=>line(-11+j*4+(j>2?2:0),-53,-11+j*4+(j>2?2:0),-46,ice,1.7)),92,66,i*180));
const ground=()=>path("M0 113L37 97L52 99L119 91L158 103L184 109V132H0Z",edge,1,"#112a32")+
  many(3,j=>path(`M2 ${119+j*8}l47 -13 68 -8 66 18`,"#22434c",1))+
  pine(9,108,.38)+pine(18,105,.48)+pine(174,104,.58);
const route=()=>path("M-2 10L21 2Q57 28 45 50T88 99L118 132",faint,1.5)+path("M160 -4Q134 11 148 36C160 54 117 80 135 116L119 134","#29465d",4)+
  many(4,i=>path(`M-4 ${95+i*7}Q35 ${84+i*7} 51 124T72 145`,"#274447",1))+
  path("M72 -2L111 18L122 40M124 34L154 10L186 18",edge,1.2);
const fix=(x,y,c)=>dot(x,y,6,shadow,c,1.6)+dot(x,y,2,c);
const divider=(x,y,h)=>line(x,y,x,y+h,steel,1.25)+line(x-5,y,x+5,y,steel,1.25)+line(x-5,y+h,x+5,y+h,steel,1.25);

function sketch([kind,,a,,b,x,y,z],done){
  switch(kind){
    case "runway": {
      const parallel=/[LCR]/.test(a),size=parallel ? .22 : .4;
      const art=strip()+line(92,parallel?58:51,92,parallel?74:81,ice,1.5,"5 4")+
        paintNumber(a,92,109,0,size,gold)+(done?paintNumber(b,92,23,180,size,blue):"")+
        arrow(60,98,60,68,gold,2.5,7)+arrow(124,34,124,64,blue,2.5,7);
      return compass(92,66,64,10)+group(group(art,-92,-66),92,66,x*10,.84)+
        label(15,20,"N",dim)+arrow(15,56,15,26,ice,1.6,6);
    }
    case "radial": {
      // Both legs occupy the same spoke. The blue arrow returns to the
      // station, rather than flying out on the opposite radial.
      const spoke=arrow(-4,-9,-4,-40,gold,2,6)+
        (done?arrow(4,-40,4,-9,blue,2,6):"")+fix(0,-45,ice);
      return compass(92,72,55,10)+north()+group(spoke,92,72,x)+
        group(path("M-8 0L-4 -7H4L8 0L4 7H-4Z",ice,1.5,shadow)+dot(0,0,2,ice),92,72)+
        label(19,119,"VOR",dim,"middle",13)+line(32,113,70,82,edge,1,"3 3");
    }
    case "rose": {
      const delta=((y-x+540)%360)-180;
      return compass(92,72,55,10)+north()+
        arrow(...bearing(92,72,y,46),...bearing(92,72,y,19),blue,2,6)+
        arrow(...bearing(92,72,x,14),...bearing(92,72,x,46),gold,2,6)+
        (done?ring(92,72,33,x,delta,gold):"")+overhead(92,72,34,x);
    }
    case "variation": {
      // Read clockwise from magnetic north, even when the course is just west of it.
      const magnetic=(x-y+360)%360,east=y>0;
      const reference=(angle,text,c,right)=>{
        const [u,v]=bearing(92,69,angle,56);
        return line(92,69,u,v,c,2,angle?"4 2":"")+
          line(u,v,right?137:47,v,c,1)+dot(u,v,2.4,c)+
          label(right?179:5,v+5,text,c,right?"end":"start",14);
      };
      return compass(92,69,56,10)+reference(0,"True",dim,!east)+reference(y,"Mag",blue,east)+
        (done?ring(92,69,32,y,magnetic,gold)+
          label(180,124,String(magnetic||360).padStart(3,"0")+"°",ink,"end",15):"")+
        arrow(92,69,...bearing(92,69,x,43),gold,2,6)+dot(92,69,3,ink);
    }
    case "turn":
      return compass(92,66,61,10)+line(92,66,92,17,steel,1.3,"4 3")+
        ring(92,66,35,0,x,gold,2.3)+overhead(...bearing(92,66,x,35),39,x+90)+dot(92,66,3,ice);
    case "crab":
      return route()+line(92,122,92,5,ice,1.6,"4 3")+
        arrow(92+x*79,32,92+x*20,32,blue,2.4,8)+
        arrow(92+x*67,44,92+x*24,44,blue,1.2,6)+
        (done?arrow(92,77,...bearing(92,77,x*y,65),gold,2,6)+
          label(x>0?178:6,123,y+"° "+(x>0?"right":"left"),gold,x>0?"end":"start",14):"")+
        overhead(92,77,84,done?x*y:0);
    case "wind":case "gust": {
      const gust=kind==="gust",angle=gust?30:x,across=gust||y==="across";
      const length=62,[u,v]=bearing(92,78,angle,length);
      // Start the component at the wind source so its arrowhead stays clear.
      const tipX=across?92:u,tipY=across?v:78;
      return strip()+line(92,9,92,118,dim,1,"3 3")+overhead(92,104,55)+
        (done?line(tipX,tipY,92,78,steel,1.5,"3 3")+arrow(u,v,tipX,tipY,blue,2.5,7):"")+
        arrow(u,v,92,78,gust?blue:gold,2.6,7)+
        // Show the entire peak beside the steady wind, on one scale.
        (gust?arrow(...bearing(80,78,angle,length*x/y),80,78,gold,2.6,7):"")+
        ring(92,78,20,0,angle,gust?ice:blue,1.7);
    }
    case "ground": {
      // Add the signed wind at the tip of the airspeed vector on the same scale.
      const start=46,air=start+y,end=air+x;
      return aircraft(92,24,94)+
        label(6,58,"TAS",gold,"start",14)+arrow(start,53,air,53,gold,2.5,7)+
        label(6,82,"Wind",blue,"start",14)+line(air,54,air,77,steel,1,"3 2")+
        arrow(air,77,end,77,blue,2.5,6)+
        label(6,106,"GS",ink,"start",14)+
        (done?line(end,79,end,101,steel,1,"3 2")+arrow(start,101,end,101,ink,2.5,7)+
          label((start+end)/2,123,(x+y)+" kt",ink,"middle",15):label(103,112,"?",ink,"middle",18));
    }
    case "code": {
      const from=a.slice(0,2),speed=a.slice(2);
      const degrees=String((Number(from)-(x?50:0))*10).padStart(3,"0");
      return box(10,12,164,108,shadow,edge,7)+line(92,20,92,112,faint)+
        label(51,done?48:63,from,gold,"middle",30)+label(133,done?48:63,speed,blue,"middle",30)+
        (done?label(51,75,x?"−50 → ×10":"×10",dim,"middle",13)+label(133,75,x?"+100":"kt",dim,"middle",13)+
          label(51,104,degrees+"°",ink,"middle",17)+label(133,104,(Number(speed)+(x?100:0))+" kt",ink,"middle",17):
          label(51,91,"From",dim)+label(133,91,"Speed",dim));
    }
    case "zulu":
      return compass(92,66,61,15)+many(4,i=>label(...bearing(92,71,i*90,40),String(i*6).padStart(2,"0"),dim,"middle",13))+
        arrow(92,66,...bearing(92,66,x/4,30),gold,2,6)+
        (done?ring(92,66,27,x/4,y*15,blue,2)+arrow(92,66,...bearing(92,66,x/4+y*15,30),blue,2,6):"")+
        dot(92,66,4,shadow,ink,1);
    case "clock":
      return compass(92,66,61,6)+
        many(4,i=>label(...bearing(92,71,i*90,39),i*15||60,dim,"middle",13))+
        (done||x===0?(y>=60?dot(92,66,26,"none",edge,2):"")+ring(92,66,30,x*6,(y%60)*6,blue,3):"")+
        arrow(92,66,...bearing(92,66,x*6,31),gold,2,7)+dot(92,66,4,shadow,ink,2);
    case "route":
      return route()+line(22,93,162,37,ice,1.5,"4 3")+
        (x===6?many(5,i=>line(42+i*23.33,78-i*9.33,48+i*23.33,90-i*9.33,steel)):"")+
        fix(22,93,blue)+fix(162,37,blue)+overhead(90,66,58,68);
    case "track":
      return route()+line(17,93,169,32,ice,1.7,"4 4")+fix(17,93,blue)+
        line(17,93,145,62,gold,1.5)+overhead(145,62,55,76)+
        line(145,62,137,45,blue,1.8)+ring(17,93,69,68,8,gold,1.7)+label(133,119,"Sketch",dim,"middle",13);
    case "latitude": {
      // Each tick interval represents a minute. Reveal the count only after Check.
      const span=y-x;
      const scale=done?many(span+1,i=>{
        const minute=x+i,h=114-96*i/span,whole=minute%60===0;
        return line(89,h,whole?104:minute%5?94:99,h,whole?ink:dim)+
          (whole?line(47,h,89,h,steel,1,"3 2")+label(110,h+5,b.split("°")[0]+"°",ink,"start",14):"");
      }):"";
      return route()+line(47,4,47,128,steel,1.5)+line(47,18,47,114,ice,2.2)+
        line(47,18,89,18,blue,1.3)+line(47,114,89,114,gold,1.3)+divider(89,18,96)+scale+
        fix(47,18,blue)+fix(47,114,gold)+box(104,7,69,21,shadow)+box(104,103,69,21,shadow)+
        label(108,23,b,blue,"start",14)+label(108,119,a,gold,"start",14)+
        label(15,21,"N",ink)+arrow(15,53,15,27,ink,1.5);
    }
    case "quarters":case "reserve": {
      const frac=kind==="quarters"?x/4:1-x;
      const known=done||kind==="quarters"&&b.endsWith("min");
      const fill=known?ring(92,66,36,0,frac*360,gold,9)+
        ring(92,66,36,frac*360,360*(1-frac),kind==="reserve"?blue:faint,9):dot(92,66,36,"none",faint,9);
      return compass(92,66,60,15)+fill+
        many(4,i=>line(...bearing(92,66,i*90,29),...bearing(92,66,i*90,44),shadow,2.5))+
        label(92,71,kind==="reserve"?"Fuel":"1 h",ink,"middle",16);
    }
    case "delay-budget":case "reserve-goal": {
      const trip=kind==="delay-budget";
      if(!done){
        if(trip)return route()+
          line(21,84,158,36,blue,1.6,"5 4")+fix(21,84,blue)+
          overhead(63,69,38,71)+group(group(strip(),-92,-66),158,36,22,.36)+
          label(54,32,y+" min",blue,"middle",16)+
          box(20,99,144,24,shadow,steel,4)+label(92,116,"Keep "+z+" min",ice,"middle",15);
        return aircraft(91,61,126)+
          (z===30?dot(146,27,9,gold)+many(8,i=>line(...bearing(146,27,13+i*45,13),...bearing(146,27,13+i*45,17),gold,1.5)):
            path("M150 13A15 15 0 1 0 164 35A16 16 0 0 1 150 13Z",ice,1,blue))+
          box(23,94,138,26,shadow,steel,4)+label(92,112,z===30?"Day VFR":"Night VFR",ice,"middle",16);
      }
      // Use a shared scale only once the student has made a decision.
      // The dashed rule is the target. Shortfalls show up on its left.
      const values=trip?[["Usable",x,gold],["Flight",y,blue],["Needed",y+z,ice]]:
        [["At landing",x,gold],["Minimum",z,ice],["Your goal",y,blue]];
      const end=v=>12+160*v/Math.max(...values.map(row=>row[1]));
      const mark=end(values[2][1]);
      return values.map(([text,value,c],i)=>{
        const h=10+42*i;
        return label(11,h+11,text,c,"start",14)+label(174,h+11,value+" min",c,"end",14)+
          box(12,h+16,160,9,ns,"none",1)+box(12,h+16,end(value)-12,9,c,"none",1)+
          line(mark,h+12,mark,h+29,values[2][2],1.35,"2 2");
      }).join("");
    }
    case "fuel":case "tanks": {
      const twin=kind==="tanks";
      return overhead(92,61,92)+many(2,i=>group(
        path("M-34 -6H34V5H-34Z",gold,1,ns)+
        box(-32,-4,64*(twin?1-x:1),7,"#37718c","none",0)+
        many(3,j=>line(-16+j*16,-4,-16+j*16,2,ice))+
        (twin?box(32-64*x,-4,64*x,7,gold,"none",0):"")+
        line(i?-21:21,-7,i?-21:21,-21,steel,1.25,"3 2"),i?134:50,105))+
        box(64,49,15,12,"#bc944872",gold,1)+box(105,49,15,12,"#bc944872",gold,1);
    }
    case "arm":case "shift": {
      const from=kind==="arm"?135:x>0?113:80, to=kind==="arm"?135-.58*x:x>0?80:113;
      return aircraft(92,49,144)+line(20,83,168,83,edge,2)+
        path("M85 81L92 70L99 81Z",blue,1,ns)+
        (kind==="arm"?line(135,15,135,103,dim,1.3,"3 3"):"")+
        line(from,58,from,101,steel,1,"3 3")+line(to,59,to,103,gold,1,"3 3")+
        box(to-7,41,14,15,shadow,gold,2)+line(to,42,to,55,gold)+arrow(from,99,to,99,gold,1.8,7)+
        label((from+to)/2,121,b,dim,"middle",14);
    }
    case "down":case "up": {
      const d=kind==="down",a=d?26:81,z=d?81:26;
      return ground()+line(25,a,161,z,steel,1,"4 3")+line(25,a,161,a,edge,1,"3 4")+
        line(102,Math.round((a+z)/2)+ (d?4:-4),161,z,gold,1.8)+
        aircraft(68,d?42:60,79,d?-5:8)+divider(161,26,55)+fix(161,z,gold);
    }
    case "field":case "base":case "layer":
      return ground()+(kind==="field"?aircraft(71,31,97)+box(28,97,103,7,ns,steel,1)+line(32,100,127,100,ink,1.2,"8 4"):
        ((kind==="layer"?cloud(77,85-x*51,.63):"")+many(kind==="layer"?3:2,i=>cloud(53+i*37,35-i%2*6,.9,"#233e54",steel))))+
        line(23,39,152,39,blue,1,"3 4")+divider(152,39,96-39)+
        (kind==="field"?line(24,122,168,122,blue,1.5):"");
    case "interpolate": {
      const t=25+135*x,f=100-74*x;
      return line(25,13,25,101,steel)+line(24,101,169,101,steel)+line(25,100,160,26,ice,1.7)+
        (done?line(t,101,t,f,gold,2,"3 2")+line(t,f,25,f,blue,1.5,"4 3")+dot(t,f,5,gold,shadow,1):line(t,97,t,105,gold,3))+
        fix(25,100,ice)+fix(160,26,ice)+label(25,125,"20°",dim)+label(160,125,"30°",dim);
    }
    case "buffer": {
      const end=18+148/(1+x/100);
      return route()+box(18,47,148,34,ns,steel,0)+line(21,64,162,64,ice,1.1,"6 4")+
        box(end,47,166-end,34,"#634425a0",gold,0)+overhead(48,64,45,90)+
        line(18,91,end,91,blue,2)+line(end,91,166,91,gold,2)+label(148,34,"+"+x+"%",gold);
    }
    case "bank":
      return line(7,66,177,66,steel,1.5,"4 4")+ring(92,66,57,90,x,gold)+
        tailView(92,65,x,.39);
    case "conversion": {
      return many(9,i=>line(66,14+i*13,118,14+i*13,faint,1))+
        [-10,0,10,20,30].map(t=>label(56,97-t*2.6,t+"°C",ink,"end",13)+label(129,97-t*2.6,done||!t?t*9/5+32+"°F":"–",dim,"start",13)).join("")+
        line(66,92,118,92,steel,1.5)+arrow(64,92-x*2.6,119,92-x*2.6,gold,2,7);
    }
    case "temp":
      return line(35,66,154,66,steel,1,"4 3")+[x,y].map((t,i)=>group(
        box(-4,0,8,91,shadow,steel)+(!i||done?box(-2,58-t*1.6,4,36+t*1.6,i?blue:gold):label(-16,52,"?",blue,"middle",18))+
        dot(0,94,8,ns,ice)+dot(0,94,5,i?blue:gold)+many(9,j=>line(8,j*10+6,j%2?14:20,j*10+6,dim)),i?114:53,14)).join("");
    case "setting":
      return ground()+box(14,98,156,5,ns,steel,1)+onRamp(73,98,104)+
        line(24,40,160,40,ice,1.5,"3 3")+
        (done?line(24,x>0?14:68,160,x>0?14:68,gold,1.5,"3 3")+
          arrow(143,40,143,x>0?14:68,gold,2):label(92,34,"?",gold,"middle",19));
    case "pressure":
      return ground()+line(24,66,160,66,ice,1.6,"3 3")+
        aircraft(73,65,80)+(done?line(24,x>0?31:86,160,x>0?31:86,gold,1.6,"4 3")+
          arrow(138,66,138,x>0?31:86,gold,2):label(138,60,"?",gold,"middle",19));
    case "leg": {
      // Approach is up. The two short sides of the rectangle run opposite ways.
      const r=92-32*y,c=r+85*y,base=b==="base",mid=(r+c)/2;
      const way=base?-y:y,h=base?111:20;
      return group(box(-12,-31,24,62,"#263549",steel,0)+
        line(0,-12,0,7,ink,1,"4 4")+paintNumber(a,0,26,0,.35,gold),r,66)+
        path(`M${r} 33V30Q${r} 20 ${r+10*y} 20H${c-10*y}Q${c} 20 ${c} 30V101Q${c} 111 ${c-10*y} 111H${r+10*y}Q${r} 111 ${r} 101V99`,steel,1.8)+
        arrow(c,44,c,85,ice,1.6,6)+arrow(r,70,r,47,gold,2,7)+
        line(mid-24,h,mid+24,h,blue,2)+
        (done?arrow(mid-24*way,h,mid+24*way,h,blue,2.5,8):
          dot(mid,h,12,shadow,blue,1.5)+label(mid,h+5,"?",blue,"middle",16));
    }
    case "traffic": {
      const clock=y*30;
      return compass(92,66,62,6)+many(4,i=>label(...bearing(92,71,i*90,42),i*3||12,ice,"middle",14))+
        line(92,44,92,85,faint,1,"3 3")+
        (done?ring(92,66,29,0,(clock+540)%360-180,blue,2):"")+
        line(92,66,...bearing(92,66,clock,55),gold,1.5,"3 2")+
        overhead(92,66,46)+fix(...bearing(92,66,clock,55),gold);
    }
    case "level": {
      const isEast=x<180;
      return compass(92,72,55,10)+north()+
        line(92,19,92,124,dim,1,"4 3")+
        (done?ring(92,72,47,0,isEast?180:-180,blue,3):"")+
        arrow(92,72,...bearing(92,72,x,38),gold,2,6)+overhead(92,72,29,x)+
        label(23,77,"W",ice)+label(161,77,"E",ice);
    }
    case "tas": {
      const altitude=84-x/100;
      return ground()+many(4,i=>line(4,altitude-12+i*8,27+i*4,altitude-12+i*8,steel,1.3))+
        aircraft(85,altitude,95)+divider(153,altitude,97-altitude)+
        many(6,i=>line(153,87-i*10,162,87-i*10,steel,1.2))+
        (done?label(78,altitude+31,"+"+y+"%",blue,"middle",15):"");
    }
    case "mph": {
      const tick=(h,unit,c)=>line(18,h,166,h,steel,1.2)+
        many(11,i=>line(18+i*14.8,h,18+i*14.8,h+(i%5?6:12),i%5?steel:ice))+
        label(18,h-11,unit,c,"start",14);
      return tick(37,"kt",gold)+tick(96,"mph",blue)+
        arrow(18,37,18+148*x/180,37,gold,2.8,8)+
        (done?arrow(18,96,18+148*x*1.15/180,96,blue,2.8,8):label(93,85,"?",blue,"middle",18));
    }
    case "closing": {
      // Exaggerate both small angles equally for clarity.
      const sign=Math.sign(x),mid=15+154*z/(y+z),off=sign*25,
        surface=66+off,planeAngle=90+Math.atan2(off,mid-15)*180/Math.PI;
      return route()+line(15,66,169,66,ice,1.4,"4 3")+fix(15,66,ice)+fix(169,66,ice)+
        line(15,66,mid,surface,gold,2)+line(mid,66,mid,surface,blue,1.5,"3 3")+
        (done?arrow(mid,surface,161,66+off*8/(169-mid),blue,2.2,6):"")+
        overhead(mid,surface,47,planeAngle)+label(92,sign>0?29:116,"Sketch",dim,"middle",13);
    }
    case "dme":
      return ground()+mast(92,100,.78)+aircraft(92,23,89)+
        line(92,40,92,69,gold,2,"4 3")+line(94,76,145,76,dim,1,"3 2")+
        line(104,24,145,24,dim,1,"3 2")+divider(145,24,52)+
        (done?label(37,67,(y-x)/6000+" NM",blue,"middle",13):label(37,67,"?",blue,"middle",17));
    case "endurance": {
      const ratio=y/x;
      return compass(92,66,61,15)+dot(92,66,37,"none",faint,9)+
        (done?ring(92,66,37,0,360*(1-ratio),gold,9)+ring(92,66,37,-ratio*360,ratio*360,blue,9):"")+
        label(92,62,y+" min",blue,"middle",14)+label(92,83,"held",dim,"middle",13);
    }
    case "capacity":
      return aircraft(92,47,148)+line(12,82,172,82,steel)+box(16,92,152,13,ns,steel,1)+
        box(16,92,152*x/y,13,"#44799b","none",1)+line(168,86,168,111,gold,2)+
        label(168,124,"Limit",gold,"end",13);
    case "weightBurn":
      return overhead(92,50,115)+box(53,37,19,15,"#604b27c9",gold,1)+box(112,37,19,15,"#604b27c9",gold,1)+
        line(59,54,59,87,dim,1,"4 3")+line(125,54,125,87,dim,1,"4 3")+
        (done?label(92,112,"−"+(6*y)+" lb",blue,"middle",16):label(92,112,x+" min",ice,"middle",16));
    case "glide":
      return ground()+line(17,27,165,84,blue,2,"5 3")+line(17,27,165,27,edge)+
        aircraft(54,37,85,-4)+divider(165,27,57)+line(121,84,177,84,gold,2)+
        label(92,117,"9 to 1",ice,"middle",13);
    case "float": {
      const end=30+x*y*.33;
      return ground()+box(-5,81,194,21,ns,steel,1)+line(5,91,184,91,ice,1.6,"10 8")+
        path("M0 103H184",steel,1.5)+
        arrow(13,108,end,108,blue,1.9,6)+label((13+end)/2,125,b,ice,"middle",13)+
        aircraft(end-20,57,96,4)+line(end,67,end,82,gold,1.6,"3 3");
    }
    case "three":
      return ground()+line(17,26,159,88,steel,1.6,"4 2")+
        many(6,i=>dot(159-(i+1)*22,88-(i+1)*9.6,2.5,blue))+
        line(143,98,184,98,ice,2)+line(159,88,159,98,gold,2)+
        aircraft(159-22*x,88-x*9.6,65,-4)+label(94,121,"Sketch",dim,"middle",13);
    case "lda": {
      // Keep the scale independent of the correct answer until Check.
      const total=y+y*z/100, scale=154/(done?Math.max(x,total):x), end=15+x*scale;
      return box(13,30,4+x*scale,25,ns,steel,1)+
        line(15,42,end,42,dim,1,"8 6")+
        many(4,i=>line(17,34+i*5,25,34+i*5,ice,2))+
        label(15,21,"LDA",gold,"start",14)+arrow(15,63,end,63,gold,2,5)+
        (done?label(169,21,Math.abs(x-total)+" ft "+(x>=total?"spare":"short"),ink,"end",14):"")+
        line(15,58,15,104,steel,1)+
        line(15,93,15+y*scale,93,blue,9)+
        (done?line(15+y*scale,93,15+total*scale,93,ice,9)+line(end,56,end,103,gold,1.4,"3 3"):
          label(15+(154+y*scale)/2,98,"?",ice,"middle",16))+
        label(15,120,"Plan with "+z+"%",blue,"start",14);
    }
    case "displaced": {
      const end=10+164*x/y;
      return box(6,39,172,43,ns,steel,1)+line(8,42,176,42,dim)+line(8,79,176,79,dim)+
        arrow(10,60,end-4,60,ink,1.2,5)+line(end,41,end,80,ink,2.5)+
        many(6,i=>line(end+4,46+i*5+(i>2?4:0),end+16,46+i*5+(i>2?4:0),ice,2.5))+
        line(end+18,60,173,60,ice,1.1,"6 4")+
        line(9,31,end,31,gold,2)+line(end,23,end,91,gold,1.3,"3 3")+
        (done?arrow(end,92,175,92,blue,2,6):"")+label((end+174)/2,114,done?(y-x).toLocaleString("en-US")+" ft":"?",blue);
    }

    case "window": {
      const az=(x%12)*30+y/2;
      return compass(77,66,60,6)+many(4,i=>label(...bearing(77,71,i*90,41),i*3||12,dim,"middle",13))+
        arrow(77,66,...bearing(77,66,az,29),gold,2.4,7)+
        arrow(77,66,...bearing(77,66,y*6,37),ice,1.5,5)+
        (done?ring(77,66,29,az,z*30,blue,2)+arrow(77,66,...bearing(77,66,az+z*30,29),blue,1.8,6):"")+
        dot(77,66,4,shadow,ink)+dot(157,66,11,"#664827",gold,1.5)+
        path("M141 68H173M148 73H166M153 78H161",steel,1.5)+
        arrow(157,z>0?33:53,157,z>0?53:33,gold,1.8,5);
    }
    case "oxygen": {
      const h=87-(x-12500)/40;
      return line(9,87,172,87,steel,1.5,"3 3")+line(9,49.5,172,49.5,steel,1.5,"3 3")+
        aircraft(63,h-3,89)+label(176,44,"14,000",dim,"end",12)+label(176,81,"12,500",dim,"end",12)+
        line(13,111,171,111,edge,7)+line(13,111,13+y*158/60,111,gold,7)+
        (done&&x>12500?line(13+Math.min(y,x>14000?0:30)*158/60,111,13+y*158/60,111,blue,7):"")+
        many(7,i=>line(13+i*158/6,104,13+i*158/6,118,ice,1));
    }
    case "inspection":
      return box(18,17,148,66,ns,steel,5)+label(92,37,"HOURS",dim,"middle",12)+
        many(3,i=>box(44+33*i,44,30,31,shadow,faint,2)+label(59+33*i,68,String(100+x)[i],i<2?ink:gold,"middle",23))+
        line(18,103,166,103,steel,1.5)+line(92,94,92,113,ice,2)+label(92,128,"100",dim,"middle",13)+
        arrow(92,103,92+x*6,103,gold,2.3,5);

    case "fahrenheit": {
      const c=(x-32)*5/9,low=Math.max(-15,Math.min(-5,c-5));
      const high=low+40, row=v=>14+(high-v)*2.6;
      return many(9,i=>line(63,14+i*13,119,14+i*13,faint))+
        many(5,i=>{
          const t=low+i*10;
          return label(55,row(t)+5,(t*9/5+32)+"°F",ink,"end",13)+
            label(130,row(t)+5,done?t+"°C":"–",dim,"start",13);
        })+
        line(63,row(0),119,row(0),steel,1.5)+arrow(63,row(c),120,row(c),gold,2,6);
    }
    case "energy": {
      // Speed on the first pass, horizontal kinetic energy on the second.
      // Normalize both bars together so a twofold speed change fits at 4:1.
      const scale=v=>96*(v/Math.max(x,y))**(done?2:1);
      return label(92,18,done?"Horizontal energy":"Groundspeed",ink,"middle",14)+
        [x,y].map((v,i)=>{
          const cy=47+54*i,c=i?blue:gold;
          return aircraft(37,cy-4,63)+line(6,cy+6,174,cy+6,steel)+
            many(6,k=>line(k*29+9,cy+13,k*29+23,cy+13,edge,2))+
            (done?box(74,cy-5,scale(v),8,c,"none",2):arrow(74,cy-2,74+scale(v),cy-2,c,2.2,7));
        }).join("");
    }
    case "report-age": {
      const start=x*6,end=y*6;
      const hand=(d,r,c)=>arrow(92,66,...bearing(92,66,d,r),c,2.2,6);
      return compass(92,66,60,6)+
        many(4,i=>label(...bearing(92,70,i*90,40),i*15||"00",dim,"middle",12))+
        (done?ring(92,66,52,start,6*z,gold,4):"")+
        hand(start,25,gold)+hand(end,31,blue)+dot(92,66,3,ink)+
        label(3,15,"Obs",gold,"start",13)+label(181,126,"Now",blue,"end",13);
    }
    case "mef": {
      // A sectional prints the hundreds digit small and raised.
      const big=String(Math.floor(x/10)),small=x%10;
      return route()+
        many(6,i=>path(`M-4 ${90-i*6}Q46 ${40-i*6} 78 ${73-i*6}T190 ${40-i*6}`,"#455054",1))+
        box(6,8,172,116,"none",steel,0)+
        many(11,i=>line(6+i*17.2,124,6+i*17.2,i%5?120:116,steel))+
        many(7,i=>line(6,8+i*17,11,8+i*17,steel))+
        box(74,17,89,44,"#0c1b2a","none",4)+label(122,53,big,ice,"end",37)+
        label(126,37,small,ice,"start",21)+
        fix(33,89,blue)+line(28,93,38,85,blue,2.6)+label(48,94,b,blue,"start",13)+
        (done?label(155,76,(100*x).toLocaleString("en-US")+" ft",gold,"end",13):"");
    }
    case "shelf": {
      if (!done) return route()+path("M138 -10Q50 61 128 144",blue,2.6)+
        overhead(37,66,59,90)+arrow(65,66,86,66,ice,2,5)+
        label(139,55,"100",blue,"middle",19)+line(114,62,164,62,blue,2)+
        label(139,82,x,blue,"middle",19);
      // Keep the chart blue. In profile, tie the floor to its lower edge
      // and the airplane's altitude to the airplane, clear of the gap.
      const floor=115-.96*x,at=115-.0096*y;
      return group(ground(),0,23)+box(79,19,106,floor-19,"#274c7388",blue,0)+
        line(79,floor,184,floor,gold,1.8)+label(178,floor-6,(x*100).toLocaleString("en-US")+" ft",gold,"end",13)+
        label(94,38,"B",blue,"middle",18)+label(178,14,"10,000 ft",blue,"end",12)+
        aircraft(41,at,75)+label(41,at-18,b,blue,"middle",13)+
        line(76,at,104,at,blue,1.8,"4 3")+divider(104,Math.min(floor,at),Math.abs(floor-at));
    }
    case "closure": {
      const left=21,right=163,meet=left+(right-left)*x/(x+y);
      const approach=(start,c)=>arrow(start+.34*(meet-start),67,meet-.14*(meet-start),67,c,2.3,5);
      return route()+line(21,25,163,25,dim,1.2)+
        line(21,21,21,37,dim)+line(163,21,163,37,dim)+
        label(92,18,z+" NM",ink,"middle",14)+
        overhead(left,67,50,90)+overhead(right,67,50,270)+
        approach(left,gold)+approach(right,blue)+
        (done?dot(meet,67,5,shadow,gold,2)+
          label(92,116,(x+y)+" kt closing",gold,"middle",14):
          label(92,116,"Time to meet?",dim,"middle",14));
    }
    case "cg-index": {
      // The separate number line is a magnified range of CG stations.
      const mark=26+(z-38)*16.5;
      return aircraft(90,34,163,0,false)+line(14,12,14,59,blue,1.5,"3 2")+
        arrow(17,64,162,64,blue,1.3,5)+
        line(26,93,158,93,dim,1.4)+
        many(17,i=>line(26+i*8.25,93,26+i*8.25,i%2?99:103,dim,1.2))+
        label(26,119,"38",dim,"middle",14)+label(158,119,"46",dim,"middle",14)+
        label(92,119,"in aft",dim,"middle",12)+
        (done?group(path("M-6 0H6L0 9Z",gold,1,gold),mark,81):"");
    }
    case "burn-rate": {
      const count=x===45?4:60/x;
      return compass(92,66,60,6)+many(count,i=>ring(92,66,45,3+i*360/count,360/count-6,steel,9))+
        ring(92,66,45,3,x*6-6,gold,9)+label(92,61,a,ink,"middle",14)+
        label(92,82,done?(60*y/x)+" gal/h":b,done?blue:gold,"middle",13);
    }
    case "metar-wind": {
      // Keep the reported wind fixed. Magnetic north lies east of true
      // north for positive variation. Offset the captions outside the roses.
      const ray=(d,r,c)=>line(92,68,...bearing(92,68,d,r),c,1.8);
      return compass(92,68,57,10)+ray(0,55,blue)+ray(y,55,gold)+
        label(6,17,"True",blue,"start",13)+label(178,17,"Mag",gold,"end",13)+
        arrow(...bearing(92,68,x,42),92,68,ink,2.5,7)+
        (done?ring(92,68,47,0,y,gold,3.6):"")+dot(92,68,3,ink);
    }
    case "share": {
      const seat=(i,x0,y0)=>{
        const c=i===0?gold:i<=x?blue:edge;
        return group(box(-19,-18,38,36,ns,c,7)+line(-15,13,15,13,c,2)+
          (i<=x?path("M-12 9Q-12 1-6 1H6Q12 1 12 9Z",c,1,c)+dot(0,-6,6,c):""),x0,y0);
      };
      return path("M32 112V34Q32 7 92 7T152 34V112Q92 133 32 112Z",steel,1.5,shadow)+
        path("M40 34Q92 20 144 34",edge,2)+
        seat(0,67,54)+seat(1,117,54)+seat(2,67,96)+seat(3,117,96)+
        (done?dot(67,54,24,"none",gold,1.8):"");
    }
    case "both-ways": {
      const longest=Math.max(x*60/y,x*60/z);
      return route()+fix(18,63,blue)+fix(166,63,blue)+
        arrow(28,55,151,55,gold,2,6)+arrow(151,71,28,71,blue,2,6)+
        (done?box(18,23,148*(x*60/y)/longest,6,gold,"none",2)+
          box(18,98,148*(x*60/z)/longest,6,blue,"none",2)+
          label(92,16,"Out "+x*60/y+" min",gold,"middle",13)+
          label(92,122,"Back "+x*60/z+" min",blue,"middle",13):
          label(92,19,x+" NM each way",ink,"middle",14)+
          overhead(59,51,42,90)+overhead(120,75,42,270)+
          arrow(126,103,58,103,ice,1.8,6)+label(92,122,"Wind",dim,"middle",13));
    }
    case "name-end": {
      const runway=strip()+line(92,29,92,87,ice,1.5,"6 4")+
        (done?paintNumber(String(y),92,108,0,.42,gold):"")+
        arrow(62,100,62,50,gold,2.1,7);
      return compass(92,66,64,10)+group(group(runway,-92,-66),92,66,x,.84)+
        label(15,20,"N",dim)+arrow(15,56,15,26,ice,1.6,6);
    }
    case "steer":case "roll-lead": {
      const rolling=kind==="roll-lead",start=rolling?x-y/2:x,end=rolling?x:x+y;
      const offset=rolling?-y/2:y,correction=rolling?gold:blue;
      const pencil=(hdg,c,r=50)=>arrow(...bearing(92,71,hdg,17),...bearing(92,71,hdg,r),c,1.9,6);
      return compass(92,71,55,10)+north()+
        (rolling?ring(92,71,34,start-(y>0?35:-35),y/2+(y>0?35:-35),steel,2.4):
          line(...bearing(92,71,x,48),...bearing(92,71,x+180,48),steel,1.4,"4 3"))+
        pencil(x,rolling?blue:gold)+(done?ring(92,71,rolling?44:31,x,offset,correction,rolling?4:2.5)+
          pencil(x+offset,correction,rolling?50:41):"")+
        overhead(92,71,33,rolling&&!done?start-(y>0?35:-35):done?(rolling?start:end):x);
    }
    case "level-off": {
      const up=y>0; const edgeY=up?35:97,opposite=132-edgeY;
      return line(14,edgeY,171,edgeY,blue,1.5,"5 4")+
        path(`M9 ${opposite}L103 ${up?49:83}Q131 ${edgeY} 151 ${edgeY}H174`,steel,2)+
        label(175,up?23:119,b,blue,"end",13)+
        aircraft(55,up?72:53,72,up?10:-5)+
        (done?fix(103,up?49:83,gold)+divider(133,up?35:83,14)+
          label(172,up?66:76,Math.abs(y/10)+" ft",gold,"end",13):
          label(174,up?115:20,a,ink,"end",13));
    }
    case "paper": {
      const ticks=4*x;
      return route()+line(19,50,19+48*x,50,gold,2)+fix(19,50,gold)+fix(19+48*x,50,gold)+
        box(11,73,162,38,shadow,steel,2)+
        many(13,i=>line(19+i*12,73,19+i*12,73+(i%4===0?15:i%2?6:10),i<=ticks?gold:steel,1.5))+
        many(4,i=>label(19+i*48,104,i,ink,"middle",13))+
        many(2,i=>line(19+i*x*48,57,19+i*x*48,73,ice,1.2,"3 2"))+
        label(92,22,done?Math.round(x*(y?3.43:6.86)*10)/10+" NM":y?"1:250,000":"1:500,000",done?gold:dim,"middle",14);
    }
    case "check-speed":
      return route()+line(24,99,160,36,steel,1.5,"5 4")+fix(24,99,gold)+fix(160,36,gold)+
        overhead(91,68,51,65)+label(10,25,a,gold,"start",14)+
        (done?label(172,112,60*x/y+" kt",blue,"end",14):
          dot(143,101,22,shadow,steel,1.4)+ring(143,101,19,0,6*y,blue,3)+
          line(143,101,...bearing(143,101,y*6,15),blue,1.5)+line(143,101,143,89,steel,1.4));
    case "travel-down":case "glide-wind": {
      const glide=kind==="glide-wind", speed=glide?72+z:z;
      const reach=glide?17+120*speed/72:165;
      const last=glide&&!done?137:reach;
      return group(ground(),0,12)+line(17,33,17,88,steel,1,"3 3")+
        (glide?line(17,33,137,88,steel,1.5,"4 3")+
          arrow(z>0?109:166,22,z>0?166:109,22,blue,2.5,6):divider(167,33,55))+
        line(17,33,last,88,gold,1.7,glide&&!done?"4 3":"")+
        aircraft(50,33+33*55/(last-17),70,-6)+
        (done?fix(reach,88,gold):"")+
        label(92,117,done?(x/y*speed/60)+" NM":y+" ft/min",done?gold:ink,"middle",14)+
        (glide?"":label(170,24,a,blue,"end",13));
    }
    case "mileage":
      return route()+overhead(92,66,57,90)+
        arrow(y>0?55:129,15,y>0?129:55,15,blue,2,6)+
        label(92,36,Math.abs(y)+" kt",blue,"middle",14)+
        line(20,99,164,99,steel,2)+many(2,i=>fix(20+144*i,99,gold))+
        label(92,121,done?((x+y)/z)+" NM/gal":"1 gallon",gold,"middle",14);
    case "moment-move":case "shift-load":case "add-load":case "fuel-cg": {
      const bag=(left,c,h=78)=>group(
        path("M-5 -9V-13H5V-9",c,1.4)+box(-13,-9,26,18,shadow,c,3)+
        many(2,i=>line(-7+i*14,-9,-7+i*14,9,c,1.35)),left,h);
      if(kind==="add-load"||kind==="fuel-cg"){
        const fuel=kind==="fuel-cg",cg=fuel?x:y,station=fuel?y:z[1];
        const load=station>cg?142:42,pivot=184-load;
        const positions=aircraft(92,25,132,0,false)+
          label(pivot,60,"CG",gold,"middle",13)+group(path("M0 0l-8 16h16Z",gold,1.6,ns),pivot,64)+
          (fuel?box(load-19,57,38,23,ns,blue,3)+label(load,73,"Fuel",blue,"middle",13):bag(load,blue,71))+
          line(17,83,167,83,steel,1.5)+label(pivot,100,cg+" in",gold,"middle",13)+
          label(load,100,station+" in",blue,"middle",13);
        if(!done)return positions;
        // The arrow indicates direction only, separate from the stations.
        const result=fuel?z:cg+(station-cg)*z[0]/(x+z[0]),aft=result>cg;
        const shift=Number(Math.abs(result-cg).toFixed(2));
        return positions+box(3,107,178,22,shadow,edge,3)+arrow(aft?8:29,118,aft?29:8,118,ink,2,6)+
          label(106,123,cg+(aft?" + ":" − ")+shift+" = "+result+" in",ink,"middle",13);
      }
      const isMove=kind==="moment-move",aft=isMove&&z>y;
      const from=aft?47:137,to=184-from;
      const caption=isMove?(done?Math.abs(z-y)+" in "+(aft?"aft":"fwd"):x+" lb"):z+" in forward";
      return aircraft(92,29,145,0,false)+
        line(17,90,167,90,steel,1.6)+many(11,i=>line(17+i*15,90,17+i*15,95,steel))+
        bag(from,isMove?gold:steel)+bag(to,isMove?blue:gold)+
        arrow(from+(aft?18:-18),78,to+(aft?-19:19),78,isMove?ice:gold,1.9,7)+
        label(92,118,caption,ink,"middle",14);
    }
    case "attack": {
      // A one-degree difference otherwise vanishes on a phone. Enlarge
      // both angles equally and keep the numerical answer in real degrees.
      const chord=x*3,track=y*3;
      const foil=path("M-64 0C-23 -6 15 -19 50 -10Q64 -6 64 0Q64 9 38 7Q0 5 -64 0Z",ice,1.2,ns)+
        [[-45,-3,1],[-28,-6,2.6],[-11,-9,3.8],[6,-11,5],[23,-12,6],[40,-11,6.5],[55,-7,5]].map(
          ([u,t,b])=>line(u,t,u,b,steel,.8)).join("");
      return line(5,65,179,65,steel,1,"3 3")+
        group(foil+line(-79,0,79,0,shadow,3.6)+line(-79,0,79,0,gold,1.9),92,65,-chord)+
        group(line(-79,0,73,0,shadow,3.7,"6 3")+line(-79,0,73,0,blue,2,"6 3")+
          arrow(74,0,80,0,blue,1.8,6),92,65,-track)+
        dot(92,65,2.2,ice)+label(10,19,"Chord",gold,"start",14)+
        label(174,19,"Angles enlarged",dim,"end",12)+label(174,119,"Flight path",blue,"end",14)+
        (done?ring(92,65,68,90-chord,chord-track,ice,2.6)+label(11,119,(x-y)+"°",ink,"start",16):"");
    }
    case "lift-need": {
      // In a level turn, the vertical projection stays constant.
      const v=37,tip=74+v*Math.tan(rad(y));
      return line(11,74,173,74,steel,1,"3 4")+
        line(74,74,74,74-v,dim,1.5,"3 3")+line(74,74-v,tip,74-v,dim,1.25,"3 3")+
        tailView(74,74,y,.31)+ring(74,74,29,0,y,blue,2.4)+
        arrow(74,74,74,74+v,gold,2.4,7)+arrow(74,74,tip,74-v,ice,2.65,7)+dot(74,74,2.2,ink)+
        label(68,121,"Weight",gold,"end",13)+
        label(98,19,done?(y===60?"":"≈ ")+z.toLocaleString("en-US")+" lb":"Lift ?",ice,"middle",15);
    }
    case "aspect": {
      const w=156,h=w*y/x,t=67-h/2;
      // An equal-area rectangle shows how often the average chord
      // would fit along the span. Reveal the divisions after entry.
      return box(14,t,w,h,ns,ice,1)+line(14,t+4,170,t+4,steel)+
        line(14,29,170,29,gold,1.8)+many(2,i=>line(14+i*w,23,14+i*w,t-5,gold,1))+
        label(92,19,x+" ft",gold,"middle",14)+
        (done?many(Math.ceil(x/y)-1,i=>line(14+h*(i+1),t,14+h*(i+1),t+h,blue,1.2,"2 2"))+
          box(14,t,h,h,"#89cbf826",blue,0)+label(92,113,x/y+" × "+y+" ft",blue,"middle",15):
          label(92,113,b,blue,"middle",15));
    }
    case "balance": {
      const down=x>0,top=down?84:15,bottom=down?116:47,armY=done&&!down?104:28;
      // The side view faces right. The tail acts behind the pivot.
      return aircraft(92,66,153)+line(31,53,31,79,steel,1,"3 3")+
        path("M105 71l-8 14h16Z",blue,1.3,shadow)+dot(105,68,3,blue)+
        line(31,armY,105,armY,blue,1.45)+
        many(2,i=>line(31+i*74,armY-6,31+i*74,armY+6,blue,1.45))+
        label(68,armY===28?18:124,b,blue,"middle",14)+
        ring(105,68,66,down?54:126,down?72:-72,gold,2.2)+
        arrow(...bearing(105,68,down?120:60,66),...bearing(105,68,down?126:54,66),gold,2.2,7)+
        (done?arrow(31,down?top:bottom,31,down?bottom:top,ice,2.2,7)+
          label(48,down?116:24,z+" lb",ice,"start",14):label(31,106,"?",ice,"middle",18));
    }
    case "signed-load": {
      const p=90,s=66/Math.max(x,y);
      const weight=(u,num,c)=>box(u-14,39,28,24,ns,c,3)+label(u,56,num.split(" ")[0],c,"middle",14);
      return line(8,68,176,68,ice,1.5)+line(p,24,p,95,steel,1.5,"4 3")+
        label(p,17,"Datum",ice,"middle",13)+label(p,110,"0",dim,"middle",14)+
        weight(p-x*s,a,gold)+weight(p+y*s,b,blue)+
        many(2,i=>{const u=p+(i?y:-x)*s,c=i?blue:gold;
          return line(u,64,u,82,c,1.5)+label(u,97,(i?"+":"−")+(i?y:x),c,"middle",14);})+
        label(16,122,"Arm (in)",dim,"start",13);
    }
    case "taxi-weight": {
      return path("M0 9H184V80L140 95H0Z",steel,1,ns)+
        line(0,51,184,51,gold,1.3)+
        many(3,i=>line(26+12*i,9,26+12*i,26,steel,1.4))+
        overhead(65,51,69,90)+
        many(4,i=>line(138+i*5,12,138+i*5,76,gold,1.7,i<2?"":"6 4"))+
        label(92,116,done?(x-y).toLocaleString("en-US")+" lb":"Takeoff ?",ice,"middle",15);
    }
    case "isa-offset": {
      const pos=t=>71-t*2.25;
      return many(7,i=>line(57,pos(20-5*i),122,pos(20-5*i),steel,.9,"3 4"))+
        [x,y].map((t,i)=>group(box(-5,11,10,93,shadow,steel,4)+
          (!i||done?box(-2.5,pos(t),5,105-pos(t),i?blue:gold,"none",2):label(0,61,"?",ink,"middle",13))+
          dot(0,101,7,ns,i?blue:gold)+dot(0,101,4,i?blue:gold)+
          (i&&!done?"":label(i?15:-15,pos(t)+5,t+"°",i?blue:gold,i?"start":"end",14))+
          label(0,126,i?"ISA":"OAT",i?blue:gold,"middle",14),i?127:57,0)).join("");
    }
    case "grass":case "grass-landing":case "wind-roll": {
      const landing=kind==="grass-landing",grass=kind==="grass"||landing,longer=grass||y<0;
      const change=grass?x*(landing ? .45 : .15):x*Math.abs(y)/(y>0?90:20);
      const base=grass?y:x,final=base+(longer?change:-change);
      const scale=143/Math.max(final,base);
      const roll=grass?x:base;
      return ground()+(grass?many(25,i=>path(`M${10+i*6} 87l-2 -6 2 4 3 -8`,"#558880",1.3))+
        path(`M16 72H${16+x*scale}L${16+base*scale} 22`,steel,1.5):
        arrow(longer?108:161,25,longer?161:108,25,blue,2.5,7))+
        (grass?aircraft(55,58,81,2,!landing):onRamp(57,76,89))+
        line(16,91,16+base*scale,91,steel,5)+line(16,91,16+roll*scale,91,blue,5)+
        (done?line(16,105,16+final*scale,105,gold,5)+label(92,125,Math.round(final)+" ft",gold,"middle",13):
          label(92,117,grass?"Paved roll":"Calm distance",blue,"middle",13));
    }
    case "caution": {
      const zone=Math.min(.5,2000/x);
      return strip()+line(92,28,92,103,ice,1.5,"6 5")+
        many(13,i=>many(2,j=>dot(69+46*j,12+i*9,2.3,!done?steel:i/12<zone?gold:ink)))+
        (done?divider(129,8,116*zone)+label(173,19+55*zone,Math.min(x/2,2000)+"′",gold,"end",12):
          arrow(128,111,128,62,gold,1.8,6));
    }
    case "remaining":
      return box(3,4,58,124,"#263440",steel,1)+line(32,7,32,126,ice,1.5,"9 8")+
        line(56,4,56,128,ice,1.3)+
        box(83,70,62,49,"#06090b",steel,3)+label(114,108,x,"#fff","middle",37)+
        arrow(66,93,66,45,blue,2,6)+overhead(32,41,55)+
        label(175,25,done?(x*1000-y)+" ft":b,done?gold:blue,"end",14)+
        (done?"":label(175,44,"past sign",dim,"end",13));
    case "hydro":
      return many(7,i=>line(9+i*10,98+4*i,172-i*10,98+4*i,i%2?steel:edge,1.2))+
        path("M27 -3L72 60M47 -3L86 50",steel,4)+
        dot(92,60,36,shadow,ice,2)+dot(92,60,31,"none",faint,1.2)+
        dot(92,60,17,ns,steel,2)+many(5,i=>dot(...bearing(92,60,72*i,11),1.8,ice))+dot(92,60,4,gold)+
        path("M41 97Q53 89 67 92Q100 98 127 81L149 91L167 96Z",blue,1.1,"#336487")+
        line(139,78,155,70,blue,1.3)+line(143,82,167,80,blue,1.3)+
        (done?box(57,105,70,21,shadow,edge,3)+label(92,120,Math.round(9*Math.sqrt(x))+" kt",gold,"middle",14):"");
    case "service":
      return box(14,9,156,87,ns,steel,5)+label(92,32,"TIME IN SERVICE",dim,"middle",13)+
        many(3,i=>box(42+34*i,42,32,39,shadow,faint,2)+label(58+34*i,71,String(x).padStart(3,"0")[i],ink,"middle",25))+
        line(14,110,170,110,steel,4)+line(14,110,14+1.56*x,110,blue,4)+
        (done?line(14+1.56*x,110,170,110,gold,5):"");
    case "beneath":
      return group(ground(),0,15)+many(4,i=>cloud(31+i*39,31,1.02,"#283f53",steel))+
        line(6,38,176,38,blue,1.5)+divider(153,38,44)+aircraft(77,81,97)+
        label(175,119,done?(x-y)+" ft":"Gap?",done?gold:dim,"end",14);
    case "obstacle":
      return ground()+mast(76,95,2)+line(7,35,177,35,gold,1.3,"4 3")+
        line(7,95,177,95,steel,1.2,"4 3")+divider(117,35,60)+
        label(76,19,x,gold,"middle",14)+label(177,70,"("+y+")",ice,"end",13)+
        label(93,120,done?(x-y)+" MSL":"Ground?",blue,"middle",14);
    case "local-time":
      return compass(92,66,61,15)+many(4,i=>label(...bearing(92,71,i*90,40),String(i*6).padStart(2,"0"),dim,"middle",13))+
        arrow(92,66,...bearing(92,66,x/4,31),gold,2,6)+
        (done?ring(92,66,27,x/4,-y*15,blue,3)+arrow(92,66,...bearing(92,66,x/4-y*15,31),blue,2,6):"")+
        dot(92,66,4,shadow,ink,1);
    default:throw new Error("Unknown math drawing "+kind);
  }
}
export const mathSketch=(art,done)=>
  `<svg aria-hidden="true" viewBox="0 0 184 132" fill="none">${grid(0,0,184,132,11,8)}${sketch(art,done)}</svg>`;
