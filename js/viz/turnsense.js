// View from above. At the bottom of the loop a clockwise (right) turn
// initially moves the wall left, so fluid relative to the wall moves right.
// The size of the displacement is exaggerated. PHAK 17, figures 17-3 and 17-4.
import {chips} from "./base.js?v=c2f8d58401";
import {weatherWindow} from "./weather-window.js?v=c2f8d58401";
import {overhead,bearing,steel,edge,shadow,metal} from "./drafting.js?v=c2f8d58401";
import {box,dot,line,group,path,label,arrow,many,gold,blue,ink,dim} from "./plot.js?v=c2f8d58401";

const steps={
  straight:["Before","Straight","No turn felt","No change in rotation","The canal moves with your head. Its fluid is at rest relative to the walls, so the sensing hairs have no turn signal to send."],
  start:["Enter","Right turn","Right turn","The fluid lags behind","As the airplane starts turning right, the canal turns with it. The fluid lags behind the canal wall and bends a flexible partition over the hair cells. You sense a turn."],
  steady:["Steady","Right turn","Feels straight","The fluid catches up","You hold a constant rate of turn. Fluid and canal move together again. The hairs return toward neutral. The airplane keeps turning, even as the sensation fades."],
  stop:["Roll out","Straight","Left turn","The fluid keeps moving","The turn ends. Inertia keeps the fluid moving relative to the canal, bending the partition the opposite way. You may briefly feel a turn to the left."],
};

function track(k){
  const [x,y,hdg]={
    straight:[0,27,0], start:[6.8,-30.9,25], steady:[47.65,-70.65,68], stop:[111,-76,90]
  }[k];
  const d="M0 85V0A76 76 0 0 1 76 -76H138";
  const base=box(-35,-119,179,210,"#0f2032","none",0)+
    path("M-32 -12L36 -67L73 -54L84 -15L31 2L-32 -26M143 12L115 1L143 -13M23 85L58 63L68 26L142 87M68 26L83 -6L142 20",edge,.8)+
    path("M-12 -55L33 -34L37 -20L85 7L126 32L142 68 M-9 -49L29 -30L33 -16L81 11L124 36L138 72","#244b6b",1.6)+
    many(13,i=>line(80+i*4,42+i*3,88+i*4,30+i*3,edge,.65));
  const segment={
    straight:"M0 85V27",start:"M0 85V0A76 76 0 0 1 6.8 -30.9",
    steady:"M0 85V0A76 76 0 0 1 47.65 -70.65",stop:"M0 85V0A76 76 0 0 1 76 -76H111"
  }[k];
  return group(base+path(d,edge,3)+path(segment,blue,3)+
    many(3,i=>group(path("M-4 3L0 -2 4 3",metal,1.4),...bearing(76,0,-79+i*18,76),11+i*18))+
    arrow(129,-76,137,-76,metal,1.7,6)+
    group(dot(0,0,30,"#0d1d2e9f",blue,1.3)+overhead(0,0,57,hdg),x,y),35,137);
}
function canal(k){
  const sign=k==="start"?1:k==="stop"?-1:0;
  const c=sign?gold:blue;
  const rim=dot(0,0,65,"#163954",steel,1.3)+dot(0,0,61,"none",edge)+
    dot(0,0,39,shadow,metal,1.2)+
    path("M-33 56Q-27 79 0 78T33 56M-29 60Q-22 73 0 74T29 60",steel,1.5,"#193852");
  const flow=path("M-45 23A51 51 0 0 1 45 -23",blue,2)+arrow(41,-28,46,-19,blue,2,6)+
    path("M49 -12A51 51 0 0 1 26 44",blue,2)+arrow(31,40,22,46,blue,2,6);
  const fluid=many(18,i=>dot(...bearing(0,0,i*18-153,51+i%3*3),1.65,blue))+
    (sign?`<g transform="scale(${-sign} 1)">${flow}</g>`:"");
  const membrane=path(`M-13 70Q-8 54 ${-8+sign*14} 40Q${sign*13} 36 ${8+sign*14} 40Q8 54 13 70Z`,c,1.5,sign?"#644727":"#234761")+
    many(5,i=>path(`M${-8+4*i} 71Q${-7+3.5*i} 63 ${-6+i*3+sign*9} 54`,ink,1.1))+
    path("M-15 69Q0 65 15 69L13 74Q0 79 -13 74Z",metal,1.2,steel);
  return group(rim+fluid+membrane+label(0,-6,"Turn",dim,"middle",14)+label(0,13,"sensor",dim,"middle",14),270,105);
}

// Keep the two answers on the same baseline. The map shows the arc flown
// so far, while these symbols describe only the current instant.
function direction(text,x,color){
  const sign=text==="Left turn"?-1:text==="Right turn"?1:0;
  const icon=sign?
    path("M0 10V5Q0 -6 "+sign*9+" -6",color,2)+arrow(sign*7,-6,sign*14,-6,color,2,5):
    arrow(0,10,0,-9,color,2,5);
  const size=text.length>12?15:16;
  const left=x-text.length*size*.3-11;
  return group(icon,left-(sign*6),216)+label(x+12,222,text,color,"middle",size);
}

export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"turn-sense","Inner ear",237,"PHAK 17-7");
  const choice=chips(F.ctrl,Object.entries(steps).map(([k,[n]])=>[k,n]),initial?.phase??"straight",render,{label:"Turn phase"});
  function render(){
    const k=choice.value,[,real,felt,title,why]=steps[k];
    const mismatch=k==="steady"||k==="stop",color=mismatch?gold:blue;
    const captions=box(0,0,360,29,shadow,"none",0)+
      label(90,20,"Flight path",blue,"middle",16)+label(270,20,"You feel",color,"middle",16)+
      box(0,196,360,41,shadow,"none",0)+line(0,196,360,196,edge)+line(180,0,180,237,edge)+
      dot(180,216,12,shadow,color)+path("M175 213H185M175 219H185",color,1.7)+
      (mismatch?line(176,224,184,208,color,1.8):"");
    draw(track(k)+captions+direction(real,84,blue)+canal(k)+direction(felt,276,color),
      "From above. Flight path — "+real+". Sensation — "+felt+". "+why,title,why,
      "One semicircular canal is shown from above. Blue arrows show fluid motion relative to the canal. Deflection is exaggerated.");
  }
  render();
  return F;
}
