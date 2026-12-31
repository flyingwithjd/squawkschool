// AFH 2-16. The earlier checklist scan is followed by a fresh look, a
// call out the side window and time for a response just before cranking.
import {h,s} from "../core/util.js?v=9342e66129";
import {path,group,box,line,dot,many,label,ink,gold,green,blue} from "./plot.js?v=9342e66129";
import {metal,steel,edge,shadow,ice,hangar,flip,ridges} from "./drafting.js?v=9342e66129";

const plan=new URL("../../assets/skyhawk-plan.webp",import.meta.url).href;

export function propSafety(prompt,{follow,retry,clear}){
  const scene = s("svg",{viewBox:"0 0 420 200",role:"img"});
  const actions = h("div",{class:"sf-ramp-actions"});
  const warning = h("p",{role:"alert",class:"sf-why"});
  const root = h("div",{class:"sf-ramp","data-ramp":"visitor"},scene,actions,warning);
  const button = (action,text,fn) => h("button",{type:"button",class:"btn","data-action":action,
    onclick:e=>fn(e.currentTarget.matches(":focus-visible"))},text);
  function show(art,description){
    scene.setAttribute("aria-label",description);
    scene.innerHTML=art;
  }
  prompt.textContent="You call “Clear prop!” No one answers. Is it safe to start?";
  const description="A visitor walks in from the right toward the stationary propeller.";
  prompt.append(h("span",{class:"sr-only"}," "+description));
  show(approach(),description);
  actions.append(button("hold","Keep key OFF",hold),button("start","Clear to start",()=>{
    retry();
    warning.textContent="Keep the key OFF. Someone’s walking toward the propeller. They may not have heard your call.";
    follow();
  }));
  function hold(keyboard){
    warning.textContent="";
    root.dataset.ramp="scan";
    prompt.textContent="You wait until the visitor is well clear. Scan around the airplane and behind the tail again.";
    const nose = button("nose","Prop area",key=>scan(nose,key));
    const tail = button("tail","Behind tail",key=>scan(tail,key));
    for(const b of [nose,tail])b.setAttribute("aria-pressed","false");
    actions.replaceChildren(nose,tail);
    show(inspection(false,false),"From above, the propeller is on the left. The tail is on the right.");
    scene.onclick=e=>{
      const {x,width}=scene.getBoundingClientRect();
      scan(e.clientX < x+width/2 ? nose : tail,false);
    };
    if(keyboard)nose.focus({preventScroll:true});
    follow();
    function scan(target,key){
      if(target.getAttribute("aria-pressed")==="true")return;
      target.setAttribute("aria-pressed","true");
      const front=nose.getAttribute("aria-pressed")==="true", rear=tail.getAttribute("aria-pressed")==="true";
      const result = front && rear ? "Both areas are clear." : front ? "The propeller area is clear." : "There’s nothing in the path of the prop wash.";
      show(inspection(front,rear),result);
      if(front && rear){
        scene.onclick=null;
        root.dataset.ramp="call";
        prompt.textContent="The ramp is clear. Call out the side window, wait for a response and look again.";
        const call=button("call","Call “Clear prop!” and listen",clear);
        call.classList.add("pri");
        actions.replaceChildren(call);
        if(key)call.focus({preventScroll:true});
      }else{
        prompt.textContent=result+(front?" Now check behind the tail.":" Now check the propeller area.");
        if(key)(front?tail:nose).focus({preventScroll:true});
      }
      follow();
    }
  }
  return root;
}

function approach(){
  return box(0,0,420,200,"#14253b")+group(ridges(94,43),0,0,0,1.2)+
    box(0,112,420,88,"#16283b","none",0)+
    many(9,i=>line(12+i*54,113,-252+i*120,200,"#294057",1))+
    many(5,i=>line(0,115+i*i*4,420,115+i*i*4,"#294057",1))+
    hangar(3,114,1.8)+hangar(345,114,2.2)+hangar(307,113,1.2)+
    path("M0 156H420 M0 159H420","#655a3f",1.35)+skyhawk()+visitor();
}

// Front elevation. The dashed circle follows the blade tips. It marks
// the swept disk, never a suggested safe distance for a person.
function skyhawk(){
  const tire=(x,y)=>group(path("M-8 -14Q-8 -20 0 -20Q8 -20 8 -14V-4Q8 0 5 0H-5Q-8 0 -8 -4Z",steel,1.4,shadow)+
    path("M-4 -17V-1M0 -17V0M4 -17V-1",edge,1),x,y);
  const side=path("M-27 -67L-313 -78L-311 -65L-25 -52Z",metal,1.4,"#233e5d")+
    path("M-30 -63L-310 -74M-29 -59L-311 -70M-75 -68L-76 -54M-213 -73L-216 -60",steel,1)+
    many(14,i=>line(-50-i*18,-67-i*.7,-52-i*18,-54-i*.8,edge,.9))+
    path("M-26 20L-128 -57L-120 -57L-24 13Z",metal,1.3,"#2d4967")+
    path("M-18 22L-62 58L-67 55L-23 15Z",steel,1.25,"#263e57")+
    path("M-29 28L-63 56",metal,1)+tire(-67,65)+
    path("M-78 55Q-78 41 -67 42Q-57 41 -56 55Q-67 59 -78 55Z",metal,1.25,"#243b56")+
    path("M-76 51Q-67 54 -58 51M-67 43V55",steel,.9);
  const cowl=path("M0 -23Q-33 -26 -38 -11L-36 18Q-28 38 0 38",metal,1.6,"#294762")+
    path("M-12 -5Q-18 -16 -32 -11L-33 -3Q-23 2 -13 1Z",steel,1,shadow)+
    path("M-37 5L-9 10M-34 19L-18 23M-32 23L-16 27",edge,1.4);
  const blade=path("M-3 -6Q-9 -36 -3 -57H3L3 -6Z",ice,1.3,"#101d2d")+
    path("M-4 -51L-3 -57H3V-51Z",gold,1,gold)+line(-4,-42,-4,-30,steel,1);
  return group('<ellipse cy="65" rx="119" ry="6" fill="#0b1421" opacity=".75"/>'+
    '<ellipse cy="74" rx="19" ry="2" fill="#0b1421"/>'+
    path("M-5 -64L-3 -96H3L5 -64Z",steel,1.25,"#18293d")+dot(0,-96,2,"#ff9276")+
    side+flip(side)+
    path("M-37 -10L-30 -59Q-28 -68 0 -68Q28 -68 30 -59L37 -10Z",metal,1.5,"#263f57")+
    path("M-31 -23L-27 -54Q0 -61 27 -54L31 -23Z",steel,1.1,shadow)+
    path("M-28 -48L-27 -54Q-9 -58 13 -56L-18 -29H-30Z","none",0,"#1b334b")+
    path("M-17 -29L13 -55 M-10 -29L9 -45",edge,1)+
    path("M-35 -60Q0 -65 35 -60M-4 33V58H4V33",metal,1.5,"#28445d")+
    tire(0,74)+path("M-11 64Q-11 49 0 49Q11 49 11 64Q0 68 -11 64Z",metal,1.4,"#2c4866")+
    path("M-10 60Q0 63 10 60M0 49V64",steel,1)+
    cowl+flip(cowl)+path("M-15 29L-9 19H9L15 29Z",steel,1,shadow)+
    many(5,i=>line(-7+i*3.5,21,-9+i*4.5,28,edge))+
    '<circle r="57" fill="#ffbc4509" stroke="'+gold+'" stroke-width="1.6" stroke-dasharray="6 5"/>'+
    group(blade+group(blade,0,0,180),0,0,-29)+
    dot(0,0,10,"#3f5770",ice,1.4)+dot(0,0,7,"#263e57",steel)+dot(-2,-2,2,ice),143,110);
}

function visitor(){
  const cloth="#324b65", coat="#e08c40", skin="#db9b74";
  const stride=(art,far)=>'<g class="sf-stride'+(far?' far':'')+'" transform="rotate('+(far?-25:25)+')">'+art+'</g>';
  const leg=far=>stride(path("M-6 -1L-7 19L-6 45L1 46L5 23L6 0Z",far?steel:metal,1.25,far?"#1d334c":cloth)+
    path("M-6 43H2L3 49H-12L-12 46Z",metal,1.1,shadow)+line(-4,22,2,20,steel,.8),far);
  const arm=far=>group(stride(
    path("M-3 1L-7 17L-16 28L-11 32L1 21L5 3Z",far?steel:ice,1.3,far?"#24374f":cloth)+
    path("M-15 28Q-22 33 -18 36Q-16 37 -11 32Z",gold,1,skin),far),-2,-33);
  return group('<g class="sf-walker"><ellipse cx="4" cy="46" rx="32" ry="3" fill="#080f1b" opacity=".75"/>'+
    leg(true)+arm(false)+leg(false)+
    path("M-8 -44L-7 -37L1 -37L0 -49Z",gold,1,skin)+
    path("M-12 -50Q-13 -58 -4 -58Q5 -58 5 -51L1 -43L-8 -41L-12 -44L-12 -46L-15 -46Z",metal,1,skin)+
    path("M-14 -52Q-10 -62 -1 -60Q7 -59 5 -50L2 -45L-2 -46L-4 -53Z",ice,1.3,cloth)+
    path("M-19 -52L3 -53",ice,1.8)+dot(-10,-49,1.15,shadow)+
    path("M-9 -39Q2 -42 7 -34L10 1Q1 4 -11 1L-13 -27Z",gold,1.4,coat)+
    path("M-11 -13L8 -15M-10 -8L8 -10M-8 -38L-6 -15",ink,2.2)+
    arm(true)+'</g>',258,140);
}

// Nose left, tail right. Show the whole ramp without drawing a perimeter
// a learner might mistake for a prescribed clearance or blast distance.
function inspection(front,rear){
  const mark=(x,selected,caption,art)=>group(art+
    label(0,6,selected?"Clear":caption,selected?green:ink,"middle",17),x,100);
  const scan=checked=>path("M-53 -25V-40H-22M-53 25V40H-22",checked?green:blue,1.7);
  // Trace the silhouette underneath the checklist's plan. The original
  // panel lines alone become too thin to follow on a narrow phone.
  const airframe=path("M0 -69Q10 -68 10 -50L12 -12L3 48L32 51V61L2 63L0 69L-2 63L-32 61V51L-3 48L-12 -12L-10 -50Q-10 -68 0 -69Z",metal,1.4,"#28425f")+
    path("M-91 -34L-44 -36H44L91 -34V-18L49 -12H-49L-91 -18Z",metal,1.4,"#2b4966")+
    path("M-16 -66H16",metal,2.3)+
    '<image href="'+plan+'" x="-115" y="-80.5" width="230" height="161"/>';
  return box(0,0,420,200,"#162537","none",0)+
    many(11,i=>line(10+40*i,0,10+40*i,200,"#233b51",1))+
    many(5,i=>line(0,20+40*i,420,20+40*i,"#233b51",1))+
    group(airframe,210,100,-90)+
    line(104,100,134,100,front?green:blue,1.8)+dot(134,100,3,front?green:blue)+
    line(284,100,316,100,rear?green:blue,1.8)+dot(284,100,3,rear?green:blue)+
    mark(68,front,"Prop",scan(front))+
    mark(352,rear,"Tail",flip(scan(rear)));
}
