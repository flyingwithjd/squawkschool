import {$,esc,text,icon,html,show} from "./ui.js?v=0a1d61a406";
import {compassName,canSteer} from "./routes.js?v=0a1d61a406";
import {readbackCue} from "./readback-turn.js?v=0a1d61a406";
import {dist,along} from "./taxi-map.js?v=0a1d61a406";

const cmd=(key,label,type="",glyph="",hint=label)=>'<button type="button" class="pc '+type+'" data-command="'+key+'" '+
  (hint?'aria-label="'+esc(hint)+'" title="'+esc(hint)+'" ':"")+(type.includes("disabled")?"disabled ":"")+'>'+
  (glyph?icon(glyph,17):"")+(label?'<span>'+esc(label)+'</span>':"")+'</button>';
const menu=()=>cmd("points","","","list","Choose a taxi point");
const undo=()=>cmd("undo","","","undo","Undo last point");
const fit=()=>cmd("fit","","","fit","Show planned route");
const fly=(action,label)=>cmd(action,label,"go");
const setup=()=>cmd("adjust","Course","","course","Set heading and altitude");
const clear=()=>cmd("clear","","","close","Clear selection");
const names={join:"Junctions",hold:"Hold short",ramp:"Ramps",bay:"Run-up areas",runway:"Runway centerlines"};
const role={ramp:"Ramp",runup:"Run-up",clear:"Runway exit",hold:"Holding short",junction:"At limit",foxtrot:"At limit",mike:"At limit"};
const display=h=>compassName(h)+"°";
const feet=n=>Math.round(n).toLocaleString("en-US")+" ft";
const approach=p=>p.kind==="hold"?p.bar.axis==="v"?(p.bar.side<0?"top":"bottom"):(p.bar.side<0?"left":"right"):"";
function shortName(p){
  const b=p.bar;
  return p.kind==="hold"?"Hold "+b.rw+" at "+b.id:p.kind==="runway"?"RWY "+b.rw+" at "+b.id:
    p.kind==="join"?p.code.replaceAll("·"," / "):p.name;
}
function surface(g,wide){
  const w=g.w;
  if(g.alert)return g.motion?["Ground warning","Stop immediately",cmd("stop","Stop","stop","halt","Stop taxiing (X)"),"warning"]:
    ["Stopped","Report position · ask for help","","warning"];
  if(g.motion){
    const fast=g.canFastTaxi&&g.motion.fast;
    const mode=g.motion.entry?"Entering":!fast?"Moving":g.nearRunway?"Runway · 1×":w.air.busy?"Radio · 1×":g.motion.rate===1?"Taxi · 1×":"Taxi · 4×";
    const speed=g.canFastTaxi?cmd("fast",fast?"Normal speed":"Fast Forward",fast?"fast on":"fast",fast?"play":"fast",
      fast?"Normal speed · return to 1×":"Fast Forward · 4× between radio calls"):"";
    return [mode,g.motion.entry?"Runway "+w.field.rw:g.motion.label||g.forced?.label||"Taxiing",
      speed+cmd("stop","Stop","stop","halt","Stop taxiing (X)"),"taxiing"];
  }
  if(g.trafficHold)return ["Giving way",g.trafficHold.call,""];
  if(g.forced)return ["Taxi instruction",g.forced.label,fly("taxi",g.paused?"Resume":"Turn")];
  if(g.instruction?.waiting)return [g.instruction.heard?"Read back":"Listen","Next taxi instruction",menu()];
  if(g.paused?.held){
    const message=w.pending?"Listen for instructions":w.need==="readyAgain"?"Tell Tower when ready":
      g.readbackDue?"Read back line up and wait":"Read back hold position";
    return ["On runway",message,cmd("readHelp","Help","","","Help with Tower"),"warn"];
  }
  if(g.paused&&!g.preview)return ["Stopped",g.paused.entry?"Runway entry":g.paused.label||"Taxi paused",
    (g.paused.entry?"":menu()+cmd("cancel","","","close","Discard rest of route"))+fly("taxi","Resume")];
  if(w.pending&&w.station==="tower"&&(g.atLine||g.atEntry))
    return ["Tower","Listen for instructions",""];
  // Don't let a route selected before the clearance obscure a
  // readback still owed to Tower. Keep the existing Help one tap away.
  if(g.readbackDue&&(g.atLine||g.atEntry))
    return ["Tower",readbackCue(w)||"Read back the clearance",cmd("readHelp","Help","","","Help with the readback"),"warn"];
  if(g.preview){
    const last=g.picks.at(-1),runway=last.kind==="runway";
    const crosses=g.map.bars.find(b=>along(g.preview.path,b.mid).gap<1);
    const unauthorized=w.field.tower&&(!g.permit&&!g.permission||crosses&&g.permit?.crossing!==crosses.rw&&(!g.permission||g.permission.rw!==crosses.rw));
    const title=unauthorized?"Check clearance":crosses?"Via RWY "+crosses.rw:g.picks.length>1?g.picks.length+" points":"Planned";
    return [title,last.kind==="join"?g.preview.label:shortName(last),
      menu()+fit()+undo()+cmd("taxi",runway&&g.atEntry?"Line up":"Taxi",unauthorized?"care":"go",""),unauthorized?"warn":""];
  }
  if(g.atLine){
    const ready=g.permission?.kind==="takeoff";
    return [ready?"Ready":"In position",ready?"Runway "+w.field.rw:w.need==="takeoff"?"Read back clearance":"Wait for clearance",
      cmd("takeoff","Take off",ready?"go":"")];
  }
  if(g.atEntry&&w.own.phase==="hold"&&!g.permit){
    const yes=g.permission?.kind;
    return [yes==="lineup"?"Line up and wait":yes==="takeoff"?(w.field.tower?"Cleared":"Announced"):"Holding short",
      "Runway "+w.field.rw,cmd("lineup","Line up",yes==="lineup"?"go":"")+cmd("takeoff","Take off",yes==="takeoff"?"go":"")];
  }
  if(g.canPlot){
    const cleared=!!g.permit;
    const message=g.hint?"Green shows your route":wide&&!w.pending?"Tap pavement to zoom":cleared?"Tap your next stop":w.pending?"Listen to "+w.label:w.station==="ground"?
      (w.need==="ramp"?"Tap map to plan taxi":w.need==="runupReady"?"Report when ready":"Check with Ground"):
      w.station==="tower"?"Monitor Tower":"Announce your intentions";
    return [cleared?"Plan taxi":role[w.own.phase]||"Stopped",message,cmd("points","Taxi points","","list","Choose a taxi point")];
  }
}
function airborne(s){
  const w=s.w,a=w.own,c=s.selected;
  if(c){
    if(c.kind==="course")return ["Selected",c.label,cmd("adjust","","","settings","Adjust heading and altitude")+clear()+fly("execute","Fly")];
    return ["Planned",c.label,clear()+fly("execute","Fly")];
  }
  if(s.circuit)return ["Downwind",s.canBase?"Choose your turn":"Auto turn ahead",
    cmd("extend","Extend")+cmd("base","Turn base",s.canBase?"":"disabled")];
  if(s.climbing)return ["Upwind",s.canCross?"Turn in "+s.turnTime+" s":"Climbing",cmd("upwind","Extend")+cmd("crosswind","Crosswind",s.canCross?"":"disabled")];
  if(s.directing){
    const r=w.radar;
    return [s.warning?"Check vector":"Assigned",display(r.heading)+" · "+feet(r.altitude),setup()+
      (s.manual?fly("follow","Resume"):""),s.warning?"warn":""];
  }
  if(s.open)return [canSteer(w)?"Own navigation":"Inbound",w.navigation?.mode==="boundary"?"Circling outside":s.manual?
    display(s.heading)+" · "+feet(s.altitude):"Tap map to steer",setup()+(canSteer(w)?cmd("home","Return"):"")];
  if(a.phase==="final")return ["Final",w.runwayConflict||w.canRecoverLanding?"Go around · use the radio":
    w.field.tower&&!w.accepted?"Check landing clearance":"Say “going around” to climb","",w.runwayConflict||w.canRecoverLanding?"warning":""];
  if(["rolling","crosswind","base","rollout","joiningDownwind","climb","around","outbound","returning","entry","approaching","initialClimb","vectors","overhead","straightIn"].includes(a.phase))
    return ["Flying",a.phase==="rollout"?"Vacating runway":a.phase==="rolling"?"Takeoff roll":a.phase==="returning"?"Returning to field":
      a.phase==="around"?"Going around":a.phase==="outbound"?"Leaving the pattern":"Following flight path",""];
}

function listPoints(g){
  const order=["hold","join","bay","ramp","runway"];
  let out='<p>Add points in taxi order. A junction as your last point stops you short of the turn. Only cross a runway with authorization at a towered field.</p>';
  if(g.picks.length)out+='<p class="pc-route">'+g.picks.map(k=>esc(shortName(k))).join(" → ")+'</p>';
  const base=g.picks.at(-1)?.p||g.p;
  for(const kind of order){
    const pins=g.map.pins.filter(p=>p.kind===kind&&dist(base,p.p)>3).sort((a,b)=>dist(a.p,base)-dist(b.p,base));
    if(!pins.length)continue;
    out+='<h3>'+names[kind]+'</h3><div class="pc-chips">';
    for(const pin of pins){
      const duplicate=pins.filter(p=>p.name===pin.name).length>1;
      let label=pin.name;
      if(duplicate)label+=" · "+(approach(pin)|| (pin.active?"home":pin.p.u<0?"left":"right"));
      out+=cmd("add:"+pin.id,label,"point");
    }
    out+='</div>';
  }
  return out;
}
function adjustment(s){
  const row=(key,name,value,delta)=>'<div class="pc-step"><span>'+name+'</span>'+
    cmd(key+"-","−","","","Decrease "+name+" by "+delta)+'<strong data-value="'+key+'">'+value+'</strong>'+cmd(key+"+","＋","","","Increase "+name+" by "+delta)+'</div>';
  return '<p>Select a magnetic heading and altitude. This changes your flight path only. Radio clearances still apply.</p>'+
    row("heading","Heading",display(s.heading),"5 degrees")+row("altitude","Altitude",feet(s.altitude),"500 feet")+
    '<div class="pc-end">'+cmd("cancelCourse","Cancel")+fly("preview","Preview course")+'</div>';
}
export function pilotPanel({active,chart,redraw}){
  const bar=$("pilot-bar"),dialog=$("pilot-chooser");
  let prior;
  function update(w){
    if(!w?.pilot||!active()||w.done){bar.hidden=true;if(dialog.open)dialog.close();return;}
    const {ground:g,sky:s}=w.pilot;
    const mode=g.available?surface(g,chart()?.wide):airborne(s);
    if(dialog.open&&(!s.open&&dialog.dataset.page==="adjust"||!g.canPlot&&dialog.dataset.page==="points"))dialog.close();
    show("pilot-bar",mode);
    if(!mode)return;
    let [label,message,actions,tone]=mode;
    if(g.flash?.until>w.now&&!g.alert&&!g.readbackDue){message=g.flash.text;label="Map";}
    text("pilot-mode",label);text("pilot-info",message);
    $("pilot-info").title=message;
    html("pilot-actions",actions);
    bar.dataset.tone=tone||"";
    bar.dataset.moving=g.motion?"yes":"no";
  }
  function choose(kind,g,s){
    dialog.dataset.page=kind;
    text("pilot-title",kind==="adjust"?"Set course":g.picks.length?"Add a taxi point":"Choose a taxi point");
    $("pilot-options").innerHTML=kind==="adjust"?adjustment(s):listPoints(g);
    prior=s.selected;
    dialog.showModal();dialog.scrollTop=0;
  }
  function step(e){
    const el=e.target.closest("[data-command]"),w=active();
    if(!el||el.disabled||!w?.pilot)return;
    const {ground:g,sky:s}=w.pilot;
    const key=el.dataset.command,fit=()=>chart().fitRoute(g.preview?.points);
    if(key.startsWith("add:")){
      dialog.close();
      if(g.pick(key.slice(4),true))fit();
    }else if(["heading","altitude"].includes(key.slice(0,-1))){
      const name=key.slice(0,-1),delta=(name==="heading"?5:500)*(key.endsWith("+")?1:-1);
      s.adjust(name,delta);
      dialog.querySelector('[data-value="heading"]').textContent=display(s.heading);
      dialog.querySelector('[data-value="altitude"]').textContent=feet(s.altitude);
    }else switch(key){
      case "cancelCourse":case "close":
        if(dialog.dataset.page==="adjust"){s.selected=prior;s.change();}
        dialog.close();break;
      case "preview":
        if(s.selected?.kind!=="course")s.adjust("heading",0);
        dialog.close();break;
      case "points":case "adjust":choose(key,g,s);break;
      case "clear":g.clearSelection();s.cancel();break;
      case "cancel":g.paused=null;g.clearSelection();break;
      case "fit":fit();break;
      case "undo":g.undo();break;
      case "stop":g.stop();break;
      case "fast":g.toggleFastTaxi();break;
      case "readHelp":$("help").click();return;
      case "lineup":case "takeoff":if(g.enter(key==="takeoff"))chart().home();break;
      case "taxi":if(g.taxi())chart().home();break;
      case "execute":s.execute();break;
      default:s.execute(key);
    }
    update(w);redraw();
  }
  bar.onclick=dialog.onclick=step;
  dialog.oncancel=()=>{const s=active()?.pilot?.sky;if(s&&dialog.dataset.page==="adjust"){s.selected=prior;s.change();}};
  return {update,close:()=>{dialog.close();bar.hidden=true;}};
}
