// PHAK 8 and IFH 5. Assume zero deviation in the demonstrations.
// For the turn, project a dipped magnetic field into a tilted card.
// This is a schematic, without the float's mass, friction or damping.
// The PHAK rollout estimate is deliberately separate from this geometry.
import {slider,chips,tween} from "./base.js?v=d1044e3f4b";
import {weatherWindow} from "./weather-window.js?v=d1044e3f4b";
import {headingGauge} from "./round-gauges.js?v=d1044e3f4b";
import {wrap,headingText,magneticCard,compassScale} from "./magnetic-card.js?v=d1044e3f4b";
import {box,line,label,gold,ink,dim,blue,rad} from "./plot.js?v=d1044e3f4b";
import {edge,shadow} from "./drafting.js?v=d1044e3f4b";

export function turnReading(course,side,progress,dip){
  const toward=course.startsWith("to"),north=course.endsWith("n");
  const actual=(north?0:180)+side*(progress-(toward?90:0));
  // Ease into and out of the turn, and keep the heading continuous at north.
  const tilt=side*rad(15)*Math.sin(Math.min(1,progress/12,(90-progress)/12)*Math.PI/2);
  const y=Math.sin(rad(actual))*Math.cos(tilt)-Math.tan(rad(dip))*Math.sin(tilt);
  const shown=Math.atan2(y,Math.cos(rad(actual)))*180/Math.PI;
  const error=wrap(shown-actual+180)-180;
  return {actual:wrap(actual),compass:wrap(shown),error};
}
export function speedReading(hdg,change){
  const side=hdg===90?-1:1;
  const error=change==="steady"?0:side*(change==="acc"?20:-20);
  return {actual:hdg,compass:hdg+error,error};
}
function panel(view,reading,summary,title,why,note,card=false){
  const {draw,svg}=view;
  const {actual,compass}=reading;
  const key=card?"Vertical card":"Heading gyro";
  draw(label(88,20,key,ink,"middle",15)+label(270,20,"Float compass",ink,"middle",15)+
    line(179,6,179,221,edge)+magneticCard(270,107,compass,1.03)+
    label(88,215,headingText(actual),blue,"middle",21)+'<g data-float-value="">'+label(270,215,headingText(compass),gold,"middle",21)+'</g>'+
    box(6,229,348,33,shadow,edge,4)+label(180,251,summary,dim,"middle",15),
    `${key} ${headingText(actual)}. Float compass ${headingText(compass)}. ${summary}.`,title,why,note);
  const face=headingGauge(actual,card).el;
  for(const [k,v] of Object.entries({x:8,y:28,width:160,height:160,"aria-hidden":"true"}))face.setAttribute(k,v);
  svg.append(face);
}
function alignment(host,draft){
  const view=weatherWindow(host,"direction-lab gyro-align","Set a free gyro",269,"IFH 5");
  const {F}=view;
  let state=draft.phase??"acc";
  chips(F.ctrl,[["acc","Accelerating"],["steady","Steady"],["swing","Swing"]],state,k=>{
    state=k;
    setRange();
    render();
  },{label:"Heading check"});
  const end=chips(F.ctrl,[["first","First limit"],["last","Other limit"]],draft.end??"first",sweep,{label:"Compare the ends of the compass swing"});
  const gyro=slider(F.ctrl,{label:"Heading gyro",min:60,max:120,step:1,value:105,fmt:headingText,oninput:render});
  // Use a continuous scale through north. Only the indicated heading wraps.
  const setting=()=>state==="swing"?"northSetting":"indicated";
  function setRange(){
    const north=state==="swing";
    end.el.hidden=!north;
    gyro.input.max=north?390:120;
    gyro.input.min=north?330:60;
    gyro.set(draft[setting()]??(north?347:105),false);
  }
  let shown,stop;
  function sweep(){
    const from=shown;
    render();
    const to=shown;
    if(from===to||state!=="swing")return;
    // Animate only the moving scale and readout, never the case, gyro,
    // accessible description or the buttons that hold the student's answer.
    const ticks=view.svg.querySelector("[data-float-scale]");
    const reading=view.svg.querySelector("[data-float-value] text");
    const paint=hdg=>{
      shown=hdg;
      ticks.innerHTML=compassScale(hdg);
      reading.textContent=headingText(hdg);
    };
    paint(from);
    stop=tween({hdg:from},{hdg:to},940,v=>paint(v.hdg));
  }
  function render(){
    stop?.();
    const indicated=gyro.value;
    Object.assign(draft,{phase:state,[setting()]:indicated,end:end.value});
    const acc=state==="acc",diff=indicated-90;
    gyro.input.disabled=acc;
    gyro.input.setAttribute("aria-valuetext",headingText(indicated));
    if(state==="swing"){
      shown=end.value==="first"?355:375;
      const aligned=indicated===365;
      panel(view,{actual:wrap(indicated),compass:wrap(shown)},
        aligned?"On the midpoint · 005°":"Steady flight · 355° to 015°",
        aligned?"The short arc crosses north":"Would you follow every swing?",
        aligned?"From 355° it’s 5° to north and another 15° to 015°. Halfway along that 20° swing is 005°. That’s your reference here.":
        "You’re straight and level at steady speed. Compare both ends of the swing. Set the gyro to the middle of the short arc. Don’t chase the moving card.",
        "This exercise assumes zero deviation and a small, even swing. Check the compass correction card in the airplane.");
      return;
    }
    const condition=acc?"Speed increasing":diff?"Gyro "+Math.abs(diff)+"° "+(diff>0?"high":"low"):"Headings agree";
    panel(view,{actual:indicated,compass:acc?70:90},condition,
      acc?"Wait for steady flight":diff?"Set the heading indicator":"Aligned on east",
      acc?"The airplane is accelerating on an easterly heading. The compass is swinging toward north. Copying its reading now would introduce a heading error. Select Steady speed.":
      diff?"The airplane is straight and level at a constant speed. The compass has settled. Find the heading under its gold line and adjust the gyro to match it.":
      "The free gyro holds its reference in a turn but can drift over time. Compare again about every 15 minutes in straight, level, unaccelerated flight.",
      "Northern Hemisphere. Zero deviation here. In the airplane, account for the compass correction card. A slaved system can correct itself.");
  }
  F.on(()=>stop?.());
  setRange();
  render();
  return F;
}
export function mount(host,{mode="turn",draft={},initial}={}){
  if(mode==="align")return alignment(host,draft);
  const view=weatherWindow(host,"direction-lab compass-lab","Magnetic compass",269,"PHAK 8");
  const {F}=view;
  let page=draft.page??initial?.page??"turn",course=draft.course??"n",side=draft.side??1,change=draft.change??"acc",hdg=draft.hdg??90;
  const menu=(options,value,fn,label)=>chips(F.ctrl,options,value,k=>{fn(k);render();},{label}).el;
  menu([["turn","Turn"],["speed","Speed"],["read","Read cards"]],page,k=>page=k,"Compare");
  const turns=[
    menu([["n","From north"],["s","From south"],["ton","To north"],["tos","To south"]],course,k=>course=k,"Part of the turn"),
    menu([["-1","Left turn"],["1","Right turn"]],String(side),k=>side=+k,"Turn direction")
  ];
  const prog=slider(F.ctrl,{label:"Degrees turned",min:0,max:90,value:draft.progress??12,fmt:v=>v+"°",oninput:render});
  const tilt=slider(F.ctrl,{label:"Magnetic dip",min:0,max:65,step:5,value:draft.dip??60,fmt:v=>v+"°",oninput:render});
  const speeds=[
    menu([["90","East"],["270","West"]],String(hdg),k=>hdg=+k,"Heading"),
    menu([["acc","Accelerate"],["steady","Steady"],["dec","Slow down"]],change,k=>change=k,"Speed change")
  ];
  const card=slider(F.ctrl,{label:"Heading",min:1,max:360,value:draft.heading??360,fmt:headingText,oninput:render});
  function render(){
    const dip=tilt.value,progress=prog.value,heading=card.value;
    Object.assign(draft,{page,course,side,change,hdg,dip,progress,heading});
    for(const el of [...turns,prog.el,tilt.el])el.hidden=page!=="turn";
    for(const el of speeds)el.hidden=page!=="speed";
    card.el.hidden=page!=="read";
    if(page==="read"){
      panel(view,{actual:heading,compass:heading},"Same heading · two views","Read the fixed index",
        "Read the vertical card at the nose of the airplane. Read the float compass at the fixed line. Face north and look right on the float card. You’ll find 33 (330°). The numbers decrease to your right on this side of the card.",
        "Each short tick is 5° and each longer tick is 10°. The numbers drop the last zero. Both instruments here are magnetic and subject to local magnetic errors.",true);
    }else if(page==="speed"){
      const reading=speedReading(hdg,change);
      const steady=change==="steady",direction=change==="acc"?"north":"south";
      panel(view,reading,steady?"Steady speed":"Apparent turn toward "+direction,steady?"The compass settles":"The nose holds its heading",
        steady?"With speed steady, the temporary swing dies away. Compare the gyro with a settled compass.":
          `Inertia tilts the weighted float when speed changes. In the Northern Hemisphere on an east or west heading, ${change==="acc"?"speeding up":"slowing down"} gives a false swing toward ${direction}. Select Steady to see it settle.`,
        "Northern Hemisphere. The amount of swing is illustrative. Zero deviation and no gyro drift in this example.");
    }else{
      const reading=turnReading(course,side,progress,dip);
      const {error}=reading,delta=Math.round(Math.abs(error));
      const toward=course.startsWith("to"),n=course.endsWith("n");
      const settled=progress===0||progress===90,reverse=!toward&&n&&progress+side*error<-.5;
      const lag=error*side<0;
      const summary=settled?"Wings level · aligned":delta?"Compass "+delta+"° "+(lag?"behind":"ahead"):"Within one degree";
      const title=settled?(progress?"Wings level again":"Before the turn"):reverse?"The card suggests the wrong turn":
        delta?(lag?"The compass lags":"The compass leads"):"Little turning error";
      const why=dip===0?"The field is horizontal here. Set the dip to 60° and compare. Watch what changes as the card tilts.":
        toward?(n?"Turning toward north, the compass can still show a heading short of north when it is time to roll out. The card catches up as the wings level.":
          "Turning toward south, the compass can already show a heading beyond south before you finish the turn. The card settles back as the wings level."):
        n?"From north, a tilted compass can briefly suggest a turn the opposite way. The indication then lags as the nose continues around. Compare the gyro at the same instant.":
          "From south, the compass moves farther than the nose at first. Watch the difference narrow toward east or west.";
      panel(view,reading,summary,title,why,"Northern Hemisphere. Illustrative tilt, zero deviation and an aligned gyro. Use the readings to compare the instruments. Actual rollout cues vary.");
    }
  }
  render();
  return F;
}
