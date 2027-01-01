// Show the same aircraft twice against the same level datum. Felt angles
// illustrate the direction of an illusion, never a predicted magnitude.
import {chips} from "./base.js?v=026efb1c50";
import {weatherWindow} from "./weather-window.js?v=026efb1c50";
import {aircraft,tailView,bearing,steel,edge,shadow,metal} from "./drafting.js?v=026efb1c50";
import {box,dot,line,group,path,label,arrow,many,gold,blue,ink} from "./plot.js?v=026efb1c50";

const scenes={
  leans:["The leans","Quick rollout from a slow right bank",0,-19,"Wings level","Banked left","The leans","You may bank right again",
    "Your inner ear missed the slow roll to the right. It sensed the quick roll left as you leveled. Turning right again would feel like a correction.",
    "Check the attitude and heading trend against reliable instruments. Resist the urge to reenter the turn."],
  spiral:["Spiral","Altitude falling in a steady turn",30,0,"Still turning","Wings level","Graveyard spiral","Pulling can tighten the turn",
    "You stop feeling the steady turn. You notice the descent and may pull to stop it. With the wings banked, that can make you lose altitude faster.",
    "Check bank, altitude and airspeed together. In a spiral dive use the trained recovery, unloading and leveling the wings before raising the nose."],
  coriolis:["Coriolis","Quick look down during a long turn",20,-36,"Steady bank","Tumbling","Coriolis illusion","You may fight a false tumble",
    "A sudden head movement during a sustained turn can stimulate a different canal. It may feel like tumbling on a new axis.",
    "Leave the dropped pen. Keep head movements small and cross-check your instruments before moving the controls."],
  somato:["Speed-up","Strong acceleration on a dark takeoff",7,26,"Pitch steady","Nose rising","Somatogravic illusion","Pushing can start a dive",
    "The same inner-ear sensors respond to tilt and forward acceleration. Gaining speed can feel like pitching up. Slowing abruptly can feel like pitching down.",
    "Check pitch on reliable instruments before moving the controls."],
  slow:["Slowdown","Sudden deceleration in the dark",0,-19,"Pitch steady","Nose dropping","Somatogravic illusion","Pulling can lead to a stall",
    "A quick power reduction slows the airplane. Without a horizon, your brain can mistake the change in speed for the nose tipping down. Compare this with Speed-up.",
    "Check pitch and airspeed on reliable instruments before moving the controls."],
  inversion:["Level-off","Abrupt level-off from a climb",0,39,"Leveled off","Tipping back","Inversion illusion","You may push the nose down",
    "A sudden change from climbing to level flight can feel like tumbling backward. An instinctive push can drive the nose down and make the illusion stronger.",
    "Make smooth transitions. Confirm attitude on reliable instruments before making a correction."],
  elevator:["Updraft","Sudden upward acceleration",0,22,"Pitch steady","Pitching up","Elevator illusion","You may push the nose down",
    "An updraft can make a pilot feel the airplane has pitched up. A sudden downward acceleration can make it feel nose-low.",
    "Separate the vertical jolt from a change in pitch. Check the real horizon or reliable instruments before pushing or pulling."],
};

function cues(k,felt,c){
  if(!felt){
    if(k==="leans")return path("M57 -14Q55 -34 19 -49",c,1.8)+arrow(30,-42,17,-50,c,1.8,6);
    if(k==="spiral")return many(3,i=>arrow(-54+i*14,-5,-54+i*14,27-i*6,c,1.7,5));
    if(k==="slow")return arrow(37,33,-37,33,c,2.2);
    if(k==="somato")return arrow(-36,40,37,31,c,2.2);
    if(k==="inversion")return path("M-55 40L-5 26Q8 21 26 21H61",c,2.1)+arrow(48,21,62,21,c,2,6);
    if(k==="elevator")return many(5,i=>arrow(-52+i*26,48-i%2*6,-52+i*26,22-i%2*2,c,1.85,5.5));
  }else{
    if(k==="inversion")return path("M57 10Q77 -52 6 -58",c,2)+arrow(16,-57,4,-58,c,2,6);
    if(k==="coriolis")return path("M-60 10Q-57 -50 5 -46M60 -10Q57 50 -5 46",c,2)+
      arrow(-8,-46,7,-46,c,2,6)+arrow(8,46,-7,46,c,2,6);
    if(k==="slow")return path("M61 12Q64 33 45 46",c,1.8)+arrow(50,42,41,49,c,1.8,6);
    if(k==="somato"||k==="elevator")return path("M61 -8Q67 -33 45 -48",c,1.8)+arrow(50,-45,41,-51,c,1.8,6);
  }
  return "";
}
function windowView(k,felt){
  const row=scenes[k],rear=["leans","spiral","coriolis"].includes(k);
  const a=row[felt?3:2],c=felt?gold:blue;
  const ticks=many(36,i=>line(...bearing(0,0,i*10,77),...bearing(0,0,i*10,i%3?74:70),i%3?edge:steel,i%3?.8:1.2));
  const backdrop=dot(0,0,79,shadow,edge)+
    path("M-69 0A69 69 0 0 1 69 0Z","none",0,felt?"#2a2621":"#183149")+
    path("M-69 0A69 69 0 0 0 69 0Z","none",0,"#101b2a")+
    ticks+line(-77,0,77,0,steel,1.2,"4 5")+line(-78,0,-67,0,metal,2)+line(67,0,78,0,metal,2);
  // Roll is seen from behind. A nose-up angle seen in profile rotates in
  // the opposite direction. The rim marks extend the two aircraft axes.
  const view=rear?tailView(0,3,a,.427):group(aircraft(0,0,90),0,0,-a,1.4);
  const axis=group(line(66,0,78,0,c,3)+(rear?line(-78,0,-66,0,c,3):""),0,0,rear?a:-a);
  return group(label(0,-87,felt?"You feel":rear?"Actual bank":"Actual pitch",c,"middle",16)+
    backdrop+cues(k,felt,c)+view+axis+label(0,99,row[felt?5:4],c,"middle",16),felt?270:90,137);
}

export function mount(host,{initial={}}={}){
  const {F,draw}=weatherWindow(host,"sdis","Attitude and motion",277,"AIM 8-1-5");
  const choice=chips(F.ctrl,Object.entries(scenes).map(([k,[n]])=>[k,n]),initial.illusion??"leans",render,{label:"Illusion"});
  function render(){
    const k=choice.value,[,event,,,real,felt,title,risk,why,action]=scenes[k];
    draw(box(0,0,360,29,"#162539","none",0)+label(180,20,event,ink)+
      line(180,36,180,236,edge,.9)+windowView(k,false)+windowView(k,true)+
      box(0,247,360,30,shadow,"none",0)+label(180,267,"Risk · "+risk,gold),
      event+". Actual — "+real+". Sensation — "+felt+". "+risk+". "+why,title,why,action);
  }
  render();
  return F;
}
