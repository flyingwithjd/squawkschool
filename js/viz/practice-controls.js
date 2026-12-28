// A checklist item may require several distinct settings. Keep the order and
// acceptable positions independent of the wording, camera and input device.
import {h,clamp} from "../core/util.js?v=0e62e41bda";
import {openings,readings} from "../core/skyhawk.js?v=0e62e41bda";

const detents=["OFF","R","L","BOTH","START"];
const range=(id,key,title,min,max,step,format,ends)=>({id,key,title,min,max,step,format,ends});
const opening=range("thr","opening","Throttle",0,8,1,v=>openings[v],["Closed","1 in"]);
const throttle=range("thr","throttle","Throttle",800,2500,50,v=>v===800?"Idle":v===2500?"Full":v.toLocaleString("en-US")+" RPM",["Idle","Full"]);
const mixture=range("mix","mixture","Mixture",0,100,5,v=>v===100?"Rich":v===0?"Cutoff":v+"%",["Cutoff","Rich"]);
const flaps=range("flp","flaps","Flaps",0,30,10,v=>v?v+"°":"Up",["Up","10°","20°","30°"]);
const trim=range("trim","trim","Trim",-10,10,1,v=>v===0?"TO":String(v),["−10","TO","+10"]);
const roll=range("yoke","roll","Roll",-100,100,5,v=>v===0?"Center":Math.abs(v)+(v<0?" L":" R"),["Left","Center","Right"]);
const pitch=range("yoke","pitch","Pitch",-100,100,5,v=>v===0?"Center":Math.abs(v)+(v<0?" fwd":" aft"),["Push","Center","Pull"]);
const select=(id,key,title,values,labels=values)=>({id,key,title,values,labels});
const rocker=(id,key,title)=>select(id,key,title,[false,true],["Off","On"]);
const master=[rocker("malt","alternator","ALT"),rocker("mbat","master","BAT")];
const lights=[rocker("bcn","beacon","BCN"),rocker("land","landing","Land"),rocker("taxi","taxi","Taxi"),rocker("nav","nav","Nav"),rocker("strb","strobe","Strobe")];
const electrical=[...lights,rocker("pitot","pitot","Pitot heat")];
export const equipmentIds=electrical.map(c=>c.id);
const pump=rocker("pump","pump","Fuel pump");
const brake=select("brk","brake","Brake",[false,true],["Release","Set"]);
const selector=select("fsel","tank","Fuel",["Left","Both","Right"]);
const standby=select("stby","batteryMode","Standby",["Off","Test","Arm"]);
const setting=(c,v)=>c.labels?c.labels[c.values.indexOf(v)]:c.positions?v:c.format(v);

// Some items are observations, e.g. reading an instrument. Only those
// continue to take a single tap. A matching setting can be verified as-is.
export function practicePlan(action,glass){
  const avionics=glass?[rocker("bus1","avionics","Bus 1"),rocker("bus2","bus2","Bus 2")]:[rocker("avn","avionics","Avionics")];
  const stage=(controls,ok,cue="")=>({controls:[controls].flat(),ok,cue});
  const value=(control,wanted,cue)=>({...stage(control,s=>s[control.key]===wanted,cue),target:wanted,
    retry:s=>control.title+" is at "+setting(control,s[control.key])+". Set it to "+setting(control,wanted)+"."});
  const all=(controls,on)=>({...stage(controls,s=>controls.every(c=>s[c.key]===on)),target:on,
    retry:s=>"Switch "+controls.filter(c=>s[c.key]!==on).map(c=>c.title).join(" and ")+(on?" on.":" off.")});
  const key=(wanted,cue)=>{
    const positions=action==="key"?detents:detents.slice(0,-1);
    const dial=range("key","ignition","Ignition",0,positions.length-1,1,v=>positions[v],positions);
    return value({...dial,positions},wanted,cue);
  };
  switch(action){
    case "thr":return [value(opening,2)];
    case "cut":return [value(mixture,0)];
    case "prime":return [value(mixture,100,"Full rich"),value(mixture,0,"Return to cutoff")];
    case "rich":return [value(mixture,100)];
    case "pon":case "poff":return [value(pump,action==="pon")];
    case "mst":case "masterOff":return [all(master,action==="mst")];
    case "bcn":return [value(lights[0],true)];
    case "taxiOff":return [value(lights[2],false)];
    case "nav":return [stage(lights[3],()=>true)];
    case "strb":return [glass?value(lights[4],true):stage(lights[4],()=>true)];
    case "landingLights":return [all(lights.slice(1,3),true)];
    case "elec":return [all(electrical,false)];
    case "avn":case "avoff":return [all(avionics,action==="avn")];
    case "stby":return [value(standby,"Test","Test"),value(standby,"Arm","Arm")];
    case "standbyOff":return [value(standby,"Off")];
    case "brk":case "release":return [value(brake,action==="brk")];
    case "fsel":return [value(selector,"Both")];
    case "parkTank":return [stage(selector,s=>["Left","Right"].includes(s.tank))];
    case "fsh":return [value(rocker("fsh","fuelOn","Shutoff"),true)];
    case "key":return [key("START")];
    case "keyOff":return [key("OFF")];
    case "mags":return ["R","BOTH","L","BOTH"].map(pos=>key(pos,"Select "+pos));
    case "sweep":return [{...stage([roll,pitch],(s,visited)=>visited.size===4&&!s.roll&&!s.pitch,
      "Move fully left, right, forward and back, then center."),
      retry:(_,visited)=>visited.size===4?"Return both axes to center.":"Reach each end of both scales."}];
    case "full":return [value(throttle,throttle.max)];
    case "runup":return [value(throttle,1800)];
    case "idle":return [value(throttle,throttle.min)];
    case "idleCheck":return [value(throttle,throttle.min,"Check idle"),stage(throttle,s=>s.throttle<=1000,"Set 1,000 RPM or less")];
    case "cruise":return [value({...throttle,max:2700,format:v=>v.toLocaleString("en-US")+" RPM",ends:["800","2,700 RPM"]},2400)];
    case "reduce":return [stage(throttle,s=>s.throttle<2350)];
    case "lean":return [stage(mixture,s=>s.mixture>0&&s.mixture<100)];
    // The exercise starts at 75% of slider travel. Only the 172SIM
    // descent checklist explicitly calls for full rich at idle power.
    case "enrich":return [stage(mixture,s=>s.mixture>75&&(glass||s.throttle!==800||s.mixture===100),
      glass?"Move the slider toward Rich":"Move the slider toward Rich. At idle, use Rich")];
    case "trim":return [value(trim,0)];
    case "flp":return [value(flaps,0)];
    case "takeoffFlaps":return [stage(flaps,s=>s.flaps<=10)];
    // 172SPHBUS-04 p. 4-21 gives the next speed band for FULL flaps.
    case "landingFlaps":return [glass?value(flaps,30):stage(flaps,s=>s.flaps>0)];
    case "flaps20":return [value(flaps,20)];
    case "flaps10":return [value(flaps,10)];
    default:return [];
  }
}

// The instructions and marks use the same targets as the checks.
function guidance(action,{controls,target,cue},part,alreadySet){
  const c=controls[0];
  if(action==="key")return "Turn the key or slide to START. Release to return to BOTH.";
  if(action==="sweep")return "Move both sliders to each end, center them, then press Check.";
  let move;
  if(target!==undefined){
    const to=setting(c,target);
    if(alreadySet)move=controls.length>1?"Verify every switch is "+to:"Verify the setting is "+to;

    else if(c.positions)move="Turn the key or slide to "+to;
    else if(c.values)move=controls.length>1?"Set each switch to "+to:"Select "+to;
    else if(c.key==="flaps")move="Move the flap lever or slider to "+to;
    else move="Drag the "+c.title.toLowerCase()+" or slider to "+to;
  }else{
    move={
      nav:"Choose On or Off for the conditions",
      strb:"Choose On or Off",
      parkTank:"Select Left or Right",
      idleCheck:"Set the slider to 1,000 RPM or less",
      reduce:"Move the slider below 2,350 RPM",
      lean:"Move the slider left of Rich, keeping it above Cutoff",
      takeoffFlaps:"Select Up or 10°",
      landingFlaps:"Move the slider to 10°, 20° or 30°"
    }[action]||cue;
  }
  return move+", then press Check.";
}

// The editor owns the uncommitted settings for one checklist step. Changing
// zoom or asking for a hint never resets a knob or submits an answer.
export function practiceControls(host,{read,preview,grade,selectControl,partPassed,follow}){
  let stages=[],part=0,selected=false,action,feedback,paint=[],guided=false;
  const visited=new Set();
  const stage=()=>stages[part];
  const find=id=>stage()?.controls.find(c=>c.id===id);
  const current=c=>c.positions?c.positions.indexOf(read()[c.key]):read()[c.key];
  function change(c,v){
    feedback.hidden=true;
    if(action==="sweep"&&Math.abs(v)===100)visited.add(c.key+v);
    const value=c.positions?c.positions[v]:v;
    const patch={[c.key]:value};
    if(c.key==="batteryMode")patch.standbyOn=value==="Arm";
    if(c.key==="opening")patch.throttle=value===0?0:1000;
    preview(patch);
    paint.forEach(fn=>fn());
  }
  function check(){
    if(!selected)return;
    if(!stage().ok(read(),visited)){
      grade(false);
      feedback.textContent=(guided&&stage().retry?.(read(),visited))||"Check the setting and try again.";
      feedback.hidden=false;
      follow();
      return;
    }
    if(action==="key")preview({ignition:"BOTH"});
    if(part+1<stages.length){
      part++;
      render();
      partPassed();
      focusControl();
      follow();
    }else{
      // A valid setting the student confirmed without moving the control
      // must also survive the next step's example panel (e.g. flaps up).
      grade(true,Object.fromEntries(stage().controls.map(({key})=>[key,read()[key]])));
    }
  }
  function release(){
    if(action==="key"&&read().ignition==="START")check();
  }
  function slider(c){
    const label=h("span",{class:"sf-dial-title"},c.title);
    const out=h("output",{class:"sf-value"});
    const input=h("input",{type:"range",min:c.min,max:c.max,step:c.step,"aria-label":c.title});
    const marks=h("div",{class:"sf-stops","aria-hidden":"true"},c.ends.map(t=>h("span",{},t)));
    input.oninput=()=>change(c,+input.value);
    input.onchange=release;
    input.onkeydown=e=>{
      if(e.key==="Enter"&&!e.repeat){e.preventDefault();check()}
    };
    paint.push(()=>{
      const v=current(c),text=c.format(v);
      input.value=v;
      input.setAttribute("aria-valuetext",text);
      input.style.setProperty("--amount",(v-c.min)*100/(c.max-c.min)+"%");
      out.textContent=text;
      if(action==="sweep"){
        for(const [index,stop] of [[0,-100],[2,100]]){
          marks.children[index].textContent=(visited.has(c.key+stop)?"✓ ":"")+c.ends[index];
        }
      }
    });
    const track=h("div",{class:"sf-track"},input,marks);
    if(guided&&stage().target!==undefined){
      const goal=stage().target;
      const pos=c.positions?c.positions.indexOf(goal):goal;
      const marker=h("span",{class:"sf-goal","aria-hidden":"true"});
      marker.style.left=(pos-c.min)*100/(c.max-c.min)+"%";
      track.append(h("span",{class:"sf-goal-rail"},marker));
      input.setAttribute("aria-description","Target "+setting(c,goal));
    }
    return h("div",{class:"sf-dial","data-for":c.id},h("div",{class:"sf-readout"},label,out),track);
  }
  function options(c){
    const buttons=c.values.map((v,i)=>h("button",{type:"button",onclick:()=>change(c,v)},c.labels[i]));
    if(guided&&stage().target!==undefined)buttons[c.values.indexOf(stage().target)].classList.add("sf-goal-option");
    paint.push(()=>buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(c.values[i]===current(c)))));
    return h("div",{class:"sf-rocker",role:"group","aria-label":c.title},h("span",{},c.title),...buttons);
  }
  function render(){
    const {controls}=stage();
    paint=[];
    const body=h("div",{class:"sf-adjustments"},controls.map(c=>c.values?options(c):slider(c)));
    if(action==="elec")body.classList.add("sf-equipment");
    const submit=h("button",{class:"sf-check",type:"button",onclick:check},"Check");
    feedback=h("div",{class:"sf-setting-error",role:"alert",hidden:true});
    host.replaceChildren();
    if(guided||stages.length>1){
      const count=(part+1)+" / "+stages.length;
      const prefix=stages.length>1?count+" · ":"";
      const status=h("div",{class:"sf-sequence",role:"status"},guided?
        prefix+guidance(action,stage(),part,stage().ok(read(),visited)):"Part "+count);
      if(action==="mags"){
        const tach=h("output",{class:"sf-value"});
        status.append(tach);
        paint.push(()=>{tach.textContent=readings(read()).rpm.toLocaleString("en-US")+" RPM"});
      }
      host.append(status);
    }
    if(guided){
      // The spring-loaded starter advances on release without another tap.
      submit.hidden=action==="key";
      paint.push(()=>host.classList.toggle("sf-matched",stage().ok(read(),visited)));
    }
    if(action==="sweep")body.append(h("button",{type:"button",onclick:()=>{change(roll,0);change(pitch,0)}},"Center"));
    host.append(body,submit,feedback);
    paint.forEach(fn=>fn());
    host.hidden=false;
  }
  function focusControl(){
    host.querySelector('input, [aria-pressed="true"]')?.focus({preventScroll:true});
  }
  function open(id,keyboard=false,drag=false){
    const c=find(id);
    if(!c)return false;
    if(!selected){
      selected=true;
      render();
      // Don't push the panel out from under the pointer mid-drag.
      if(drag)host.hidden=true;
    }else if(!drag&&!keyboard&&c.values?.length===2){
      change(c,!current(c));
    }
    if(!drag){
      selectControl(id,!keyboard);
      if(keyboard)focusControl();
      follow();
    }
    return true;
  }
  function startDrag(id,grip){
    const c=find(id);
    if(!c||!open(id,false,true))return null;
    const initial=current(c);
    const originalPitch=read().pitch;
    const before=new Set(visited);
    const span=c.positions?140:160;
    return {
      readout(){
        const v=current(c);
        return c.title+" · "+(c.values?c.labels[c.values.indexOf(v)]:c.format(v));
      },
      move(dx,dy){
        if(action==="sweep"){
          change(roll,clamp(initial+Math.round(dx/4)*5,-100,100));
          change(pitch,clamp(originalPitch+Math.round(dy/4)*5,-100,100));
        }else if(c.positions&&grip){
          // Drag the end of the key around the pivot. A swipe starting
          // on the hub also works when the switch is small on a phone.
          const angle=Math.atan2(grip.x+dx,-grip.y-dy)*180/Math.PI;
          change(c,clamp(Math.round(angle/45)+2,c.min,c.max));
        }else if(c.values){
          const d=Math.abs(dx)>Math.abs(dy)?dx:-dy;
          change(c,c.values[clamp(c.values.indexOf(initial)+Math.round(d/25),0,c.values.length-1)]);
        }else{
          const delta=c.positions?dx:Math.abs(dy)>Math.abs(dx)?(id==="flp"?dy:-dy):dx;
          const steps=Math.round((c.max-c.min)*delta/(span*c.step));
          change(c,clamp(initial+steps*c.step,c.min,c.max));
        }
      },
      finish(cancelled){
        host.hidden=false;
        if(cancelled){
          visited.clear();
          for(const v of before)visited.add(v);
          change(c,initial);
          if(action==="sweep")change(pitch,originalPitch);
        }
        // A drag already selected the control on pointermove. Releasing it
        // commits the gesture, never a second tap or a camera request.
        else{follow();release()}
      }
    };
  }
  return {
    prepare(step,glass,learn){
      action=step?.action;
      stages=practicePlan(action,glass);
      guided=learn;
      selected=guided&&stages.length>0;
      part=0;paint=[];visited.clear();
      host.classList.remove("sf-matched");
      host.replaceChildren();host.hidden=true;
      if(selected)render();
    },
    open,startDrag,
    selectPosition(id,value){
      const c=find(id);
      if(selected&&c?.values?.includes(value))change(c,value);
    },
    adjustable:()=>stages.length>0,
    ids:()=>selected?stage().controls.map(c=>c.id):[]
  };
}
