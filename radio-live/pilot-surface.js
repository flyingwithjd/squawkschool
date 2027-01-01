// Ground motion and Ground's permission are independent. Nothing here
// infers a crossing clearance from a destination or the student's voice.
import {curve,point} from "../radio/js/frequency-motion.js?v=6e8716c287";
import {taxiName} from "./runways.js?v=6e8716c287";
import {instruction as routeInstruction} from "./ground-routes.js?v=6e8716c287";
import {TaxiMap,along,dist,projectLeg,simplify} from "./taxi-map.js?v=6e8716c287";
import {stopForViolation} from "./safety-stop.js?v=6e8716c287";
import {ctafConflict,startCtafConflict} from "./ctaf-safety.js?v=6e8716c287";
import {startUnauthorizedTakeoff} from "./unauthorized-takeoff.js?v=6e8716c287";
import {monitorTaxiMovement} from "./taxi-watch.js?v=6e8716c287";
import {movementCall,movementReadback,movementHelp} from "./pilot-readback.js?v=6e8716c287";
import {pilotLines} from "./pilot-lines.js?v=6e8716c287";

const phases=new Set(["ramp","runup","taxi","parking","foxtrot","mike","junction","clear","hold","lined","entering"]);
const groundTraffic=new Set(["taxi","parking","hold","joining","ready","entering","lined","rolling","rollout","clear","runup","atStrip","toStrip","apron"]);
const isTaking=a=>["entering","rolling","lined","rollout","stopped","braking"].includes(a.phase);
const norm=x=>(x+540)%360-180;
const laneName=id=>taxiName[id]||"the ramp";
const bearing=(a,b)=>Math.atan2(b.u-a.u,a.v-b.v)*180/Math.PI;
const reverse=(x,z)=>Math.abs(norm(x-z))>145;
const unit=(p,q)=>{const d=dist(p,q)||1;return {u:(q.u-p.u)/d,v:(q.v-p.v)/d};};
const closeTo=(a,b,r=3.8)=>dist(a,b)<=r;
const stepKey=(g,leg)=>leg.reverse?leg.call||"pilotReverse"+leg.hold:
  leg.hold&&taxiName[leg.hold]?("pilotVia"+leg.lane+leg.hold):leg.bay?"pilotViaBay"+leg.lane:
  leg.ramp?(g.w.field.metro?"pilotNorth":"pilotPark"+leg.lane):"pilotEntry"+leg.lane+leg.hold;
const remaining=(a)=>a.track?.path.points.filter(p=>p.d>a.track.distance+.1)||[];

function segmentName(map,p,q){
  const mid=point((p.u+q.u)/2,(p.v+q.v)/2);
  const found=map.roads.find(r=>projectLeg(mid,r.a,r.b).gap<.2&&projectLeg(q,r.a,r.b).gap<.4);
  return found?.id;
}

// A progressive request can come just before or just after a corner.
// Only name a turn if we are still approaching that precise junction
// on the previous taxiway. The chart's v axis increases down the screen.
function directedStep(g,leg){
  const p=g.permit;
  if(!p?.index||g.recovery||leg.bay)return;
  const corner=p.steps[p.index-1].corner;
  const i=corner?p.points.indexOf(corner):-1;
  if(i<1||!p.points[i+1]||dist(corner,g.p)>33)return;
  const before=unit(p.points[i-1],corner),after=unit(corner,p.points[i+1]);
  const ahead=(corner.u-g.p.u)*before.u+(corner.v-g.p.v)*before.v;
  const cross=before.u*after.v-before.v*after.u;
  if(ahead<4||Math.abs(cross)<.85||segmentName(g.map,corner,p.points[i+1])!==leg.lane)return;
  const hand=cross<0?"left":"right";
  if(!g.w.field.metro){
    const key=(leg.ramp?"pilotPark":"pilotTurn")+hand+leg.lane+(leg.hold||"");
    if(pilotLines.has("ground."+key))return {key,hand};
    return;
  }
  // Reuse the exact single-leg recording from the issued Summit route.
  // A runway crossing or a different stop must never be substituted.
  const item=p.meta.travel?.find(l=>l.letter===leg.lane&&l.hand===hand&&!l.cross&&
    l.bend&&dist(g.w.frame.toChart(l.bend),corner)<1&&
    (leg.ramp?l.kind==="home"&&!l.hold:l.hold===leg.hold));
  if(!item)return;
  const legs=p.meta.metro.legs;
  const line=routeInstruction(legs,legs.indexOf(item),{progressive:true});
  if(!line.assign&&g.w.air.book.get("ground."+line.key)?.text===line.text)
    return {key:line.key,hand};
}

// A progressive request may shorten the leg across a runway only if
// the actual reservation, intersection and next mapped stop all agree.
function crossingStep(g){
  const p=g.permit,r=p?.meta.metro,leg=r?.legs[r.at],step=p?.steps[0];
  if(!p?.crossing||p.used||g.inside||g.recovery||p.index||!leg||
    g.w.surfaceRoute!==r||!r.moving||r.reserved!==p.crossing||
    leg.cross!==p.crossing||leg.letter!==p.lane||step.lane!==p.lane||
    dist(step.stop,g.w.frame.toChart(leg.stop))>1)return;
  const order=routeInstruction(r.legs,r.at,{progressive:true});
  if(order.assign||!order.hold||order.hold!==step.hold||
     g.w.air.book.get("ground."+order.key)?.text!==order.text)return;
  return order;
}

// Step by step guidance is cut only at junctions inside the present
// instruction. It never includes the next runway crossing by implication.
function checkpoints(g,track){
  const {map,w}=g,ops=w.field.ops;
  const result=[],end=track.at(-1);
  let lane=null;
  for(let i=1;i<track.length;i++){
    const a=track[i-1],b=track[i],id=segmentName(map,a,b);
    if(!id||!taxiName[id])continue;
    if(lane&&lane!==id){
      const prev=track[i-2],k=Math.min(id==="M"?28:16,dist(a,prev)*.65);
      const dir=unit(a,prev);
      const stop=point(a.u+k*dir.u,a.v+k*dir.v);
      if(k>=8&&dist(stop,track[0])>5)
        result.push({lane,hold:id,stop,corner:a});
    }
    lane=id;
  }
  const pin=map.pins.find(q=>q.kind!=="runway"&&closeTo(q.p,end,2.5));
  const last={lane:lane||ops.via,stop:end,hold:pin?.bar?.rw,bay:pin?.kind==="bay",ramp:pin?.kind==="ramp"};
  if(last.bay)last.lane=ops.via;
  if(last.ramp)last.lane=w.field.metro?"A":ops.via;
  if(!pin){
    const [a,b]=track.slice(-2),dir=unit(a,b);
    const best=map.pins.filter(p=>p.kind==="join"&&dist(p.p,end)<30&&p.ids.some(i=>i!==lane)&&
      (p.p.u-end.u)*dir.u+(p.p.v-end.v)*dir.v>3).sort((p,q)=>dist(p.p,end)-dist(q.p,end))[0];
    if(best){
      last.hold=best.ids.find(l=>l!==lane);
      last.corner=best.p;
    }
  }
  result.push(last);
  return result;
}

export class PilotSurface{
  constructor(w){
    this.w=w;
    this.map=new TaxiMap(w);
    this.picks=[];
    this.serial=0;
    this.passed=[];
    this.rolling=false;
    this.lastStatus="";
  }
  get p(){return this.w.frame.toChart(this.w.own.p);}
  get available(){const w=this.w;return !w.done&&!w.incursion&&phases.has(w.own.phase)&&w.own.p.ft<1;}
  // A speed selection belongs to one planned movement. The final
  // approach to a stop and the pavement around each runway stay live.
  get canFastTaxi(){
    const r=this.motion;
    return !!r?.longTaxi&&this.available&&!this.alert&&!this.trafficHold&&!this.instruction?.waiting&&
      !this.w.runwayConflict&&!!this.w.own.track&&this.w.own.remaining>3;
  }
  get nearRunway(){
    const t=this.w.own.track;
    return !!this.inside||!!(t&&this.motion?.bars?.some(s=>Math.abs(s-t.distance)<27));
  }
  toggleFastTaxi(){
    if(!this.canFastTaxi)return false;
    this.motion.fast=!this.motion.fast;
    this.motion.rate=null;
    this.change();
    return true;
  }
  get canPlot(){return this.available&&!this.motion&&!this.paused?.entry&&!this.w.own.track&&!this.onRunway&&!this.forced&&!this.alert;}
  get step(){return this.permit?.steps[this.permit.index];}
  // A study aid, never a movement command. Only reveal the part that
  // has been read back, even if the taxi plan contains several runways.
  get canHint(){
    return !!(this.canPlot&&this.permit&&!this.instruction?.waiting&&!this.trafficHold&&
      !this.paused?.entry&&this.nextStop()&&dist(this.nextStop(),this.p)>2.6);
  }
  get hint(){
    return this.cue&&this.canHint&&this.cue.stop===this.nextStop()&&
      this.cue.grant===this.permit?this.cue:null;
  }
  toggleHint(){
    if(!this.canHint)return;
    if(this.hint){this.cue=null;this.change();return;}
    const {path,progress}=this.recovery||this.permit,stop=this.nextStop();
    const at=along(path,this.p,Math.max(0,progress-8),progress+15),end=along(path,stop,at.s);
    if(!at.p||!end.p||end.s<=at.s||at.gap>6.3)return;
    const points=[this.p,...path.points.filter(p=>p.d>at.s&&p.d<end.s),stop];
    this.cue={points,stop,grant:this.permit};
    this.change();return points;
  }
  get hold(){return this.map.pins.find(q=>q.kind==="hold"&&closeTo(q.p,this.p,5));}
  get atEntry(){
    const a=this.w.own;
    return closeTo(a.p,this.w.frame.hold,4)||a.phase==="hold"&&a.p===this.entryStop;
  }
  get atLine(){return this.w.own.phase==="lined";}
  get heading(){return (this.w.own.hdg-this.w.chartFrame.angle+360)%360;}
  get onRunway(){return this.atLine||this.w.own.phase==="entering";}
  get lane(){
    const p=this.p;
    const best=this.map.roads.map(r=>({id:r.id,gap:projectLeg(p,r.a,r.b).gap}))
      .sort((a,b)=>a.gap-b.gap)[0];
    return best?.gap<8?best.id:null;
  }
  get position(){
    const a=this.w.own;
    if(this.motion?.entry)return a.phase==="entering"?"Entering Runway "+this.w.field.rw:null;
    if(this.alert?.lane)return (this.motion?"Turning on ":"Stopped at ")+laneName(this.alert.lane);
    if(this.motion||this.paused||this.permit&&a.phase==="taxi"){
      if(this.inside)return "Crossing "+this.inside.rw+" · "+this.inside.id;
      const lane=this.lane;
      const s=this.motion?"Taxiing":"Stopped";
      return lane?s+" · "+laneName(lane):s;
    }
  }
  change(){
    this.serial++;
    this.w.changed();
  }
  feedback(text){
    this.flash={text,until:this.w.now+5};this.change();return false;
  }
  clearSelection(){
    this.picks=[];this.preview=null;this.flash=null;this.change();
  }
  pick(target,append=false){
    if(!this.canPlot)return false;
    if(typeof target==="string")target=this.map.byId.get(target);
    if(!target)return this.feedback("Choose a taxiway, hold line or ramp.");
    // A rolling turn ends at a new location. A fresh selection should
    // start there even if the previous route was paused.
    const old=append?this.picks.slice():[];
    if(old.at(-1)?.id===target.id)return true;
    const existing=old.findIndex(q=>q.id===target.id);
    if(existing>=0)old.length=existing;
    if(old.length>=14)return this.feedback("Taxi this part first, or undo a point.");
    const picks=[...old,target];
    const preview=this.map.plan(this.p,picks);
    if(!preview)return this.feedback("No connecting taxiway from this position.");
    if(preview.path.length<1)return this.feedback("Already here. Choose another point.");
    this.picks=picks;this.preview=preview;this.flash=null;
    this.change();return true;
  }
  undo(){
    const picks=this.picks.slice(0,-1);
    this.clearSelection();
    for(const k of picks)this.pick(k,true);
  }
  // This replaces automatic taxiing on readback. The ordinary flight
  // callback is deferred until a real stop at the assigned limit.
  authorize(phase,route,arrived,meta={}){
    const w=this.w,f=w.frame;
    const points=simplify([this.p,...route.map(f.toChart)]);
    if(points.length<2){arrived?.(w.own);return;}
    const path=curve(points),end=points.at(-1);
    const steps=checkpoints(this,points);
    const crossing=meta.cross||"";
    this.taxiWatch=null;
    // A check-in or correction heard after the clearance isn't the route.
    const original=(w.station==="ground"&&w.air.received.findLast(q=>q.groundOrder))||
      w.air.received.findLast(q=>q.own&&q.station===w.station);
    this.permit={phase,points,path,steps,index:0,progress:0,arrived,end,crossing,lane:meta.lane,meta,
      issued:w.now,station:w.station,original};
    this.recovery=null;this.alert=null;this.paused=null;this.instruction=null;
    this.offRoute=null;this.cue=null;this.flash=null;this.lastStatus="";this.spokenAt=w.now;
    if(meta.turn){
      this.forced={phase,points,arrived,turn:true,label:meta.exit?"Exit on "+w.field.hold:"Turn around"};
    }else this.forced=null;
    this.change();
  }
  // An explicit taxiway choice is always evaluated from the real
  // aircraft position. The snap is limited to one painted stop zone.
  endpoint(points){
    const end=points.at(-1),p=this.permit,step=this.step;
    const next=this.recovery?.stop||(this.progressive?step?.stop:null)||p?.end;
    const last=this.picks.at(-1);
    if(!next||!last||last.kind==="runway")return points;
    const corner=this.recovery?.corner||(this.progressive?step:p?.steps.at(-1))?.corner;
    const junction=corner&&last.kind==="join"&&closeTo(corner,last.p,1);
    if(dist(end,next)<=4||junction&&dist(end,next)<19){
      return simplify([...points.slice(0,-1),next]);
    }
    return points;
  }
  taxi(){
    const w=this.w;
    if(!this.available||this.motion||this.alert)return false;
    if(this.trafficHold)return this.feedback("Traffic ahead. Wait for the intersection to clear.");
    if(this.paused&&!this.preview)return this.resume();
    if(this.forced)return this.start(this.forced.points,this.forced.rewind?{backtrack:true}:{turn:true});
    if(!this.canPlot)return false;
    if(!this.preview)return this.feedback("Tap a taxiway or holding point on the map first.");
    let points=this.endpoint(this.preview.points);
    const dest=this.picks.at(-1);
    if(points.length<2)return this.feedback("Already at that stop.");
    if(this.atEntry&&dest.kind==="runway"&&dest.bar.id===w.field.ops.entry)return this.enter(false);
    if(!w.field.tower&&!this.permit)this.assumeLocal(dest);
    const motion={points,target:dest,label:this.preview.label};
    return this.start(points,motion);
  }
  assumeLocal(target){
    const w=this.w,f=w.frame;
    if(!target)return;
    const hold=target.kind==="hold"&&target.bar.id===w.field.ops.entry;
    if(hold||target.kind==="bay"&&dist(target.p,f.toChart(f.bayPath[24]))<2){
      if(w.own.phase==="clear")w.resetLeg();
      w.missed(w.own.phase==="runup"?"run-up complete":"taxi intentions");
      w.expect("listen");
      const bay=!hold;
      this.authorize("taxi",[bay?f.bayPath[24]:f.hold],()=>{
        w.own.place(bay?"runup":"hold");
        w.expect(bay?"runupReady":"departure");
      });
    }else if(target.kind==="ramp"){
      w.missed("clear of the runway");
      w.expect("listen");
      this.authorize("parking",[f.ramp],()=>{w.own.place("parked");w.finish("Back at the ramp");});
    }
  }
  start(points,motion={}){
    const w=this.w,a=w.own;
    if(w.done||w.incursion||this.motion)return false;
    const initial=this.p;
    const path=curve(points);
    // Do not reset the origin at every press of Stop. A sequence of
    // short taps cannot establish a fresh holding point or taxi permit.
    if(w.field.tower&&!this.permit&&!motion.entry&&!motion.backtrack&&!motion.turn)
      this.offRoute||={p:initial,phase:a.phase};
    if(path.length<.1)return false;
    const turn=Math.abs(norm(bearing(initial,path.at(Math.min(1,path.length)))-this.heading));
    const turnTime=turn>125&&!motion.turn?Math.min(4.8,turn/40):0;
    this.taxiWatch=null;
    this.motion={...motion,fast:false,longTaxi:false,bars:null,points,start:initial,last:initial,from:motion.from||a.phase,heading:a.hdg,started:w.now};
    this.cue=null;this.paused=null;this.clearSelection();
    const current=this.motion;
    const begin=()=>{
      if(w.incursion||w.done||this.motion!==current)return;
      const dest=points.slice(1).map(w.frame.fromChart);
      const time=Math.max(2,path.length/(motion.entry?5.4:motion.turn?3.5:8.5));
      if(!motion.entry&&!motion.turn&&!motion.backtrack&&!this.recovery){
        // Measure against the selected path, including a runway the
        // pilot might cross without permission. Never skip a hold line.
        current.bars=this.map.bars.map(b=>along(path,b.p)).filter(p=>p.gap<6).map(p=>p.s);
        current.longTaxi=time>=12&&!!this.permit;
      }
      a.move(motion.entry?"entering":this.permit?.phase||"taxi",dest,time,
        ()=>{if(current===this.motion)this.arriving=current;},motion.entry||motion.turn?"align":"even");
      // At a marked junction even one frame of forward travel may
      // put us inside the other aircraft's protected path.
      if(!motion.entry&&!motion.turn&&!this.alert&&!this.inside&&a.track){
        const ahead=this.obstacle();
        if(ahead)this.yieldTraffic(ahead);
      }
      this.change();
    };
    if(turnTime){
      current.pivot={at:w.now,duration:turnTime,delta:norm(bearing(initial,path.at(1))-this.heading),begin};
      this.change();
    }else begin();
    return true;
  }
  stop(automatic=false){
    const w=this.w,a=w.own,run=this.motion;
    if(!run||w.incursion)return false;
    const left=a.track?remaining(a).map(w.frame.toChart):run.points.slice(1);
    this.motion=null;this.arriving=null;
    this.paused={...run,fast:false,longTaxi:false,points:[this.p,...left],pivot:null};
    // Pressing Stop just after Line up can leave the nose on either
    // side of the actual hold marking. Preserve the exact point.
    const stillShort=run.entry&&this.permission&&w.field.tower&&!this.inside&&w.runway!=="own";
    if(stillShort)this.entryStop=a.p;
    a.place(stillShort?"hold":run.entry?"entering":this.permit?.phase||(!this.alert&&this.offRoute&&dist(this.offRoute.p,this.p)<1?this.offRoute.phase:"taxi"));
    if(this.alert){
      this.paused=null;
      this.alert.stopped=true;
      this.alert.lane=this.lane||this.alert.lane;
      this.alert.stoppedAt=w.now;
      this.clearSelection();
    }else if(!automatic&&this.permit&&closeTo(this.p,this.nextStop(),2.6)){
      this.arrive(run);
    }
    this.change();
    return true;
  }
  resume(){
    const route=this.paused;
    if(!route||this.trafficHold||this.alert||this.motion)return false;
    if(route.held)return this.feedback("Hold position. Wait for Tower to clear the rest of the entry.");
    if(!this.start(route.points,route)){
      if(this.permit&&closeTo(this.p,this.nextStop(),3.5)){this.arrive(route);return true;}
      this.paused=null;this.change();return false;
    }
    return true;
  }
  nextStop(){return this.recovery?.stop||(this.progressive&&this.step?.stop)||this.permit?.end;}
  arrive(run){
    const w=this.w,a=w.own;
    this.motion=null;this.arriving=null;this.paused=null;
    this.change();
    if(this.alert){
      this.alert.stopped=true;
      this.alert.stoppedAt=w.now;
      a.place("taxi");return;
    }
    if(run.entry)return this.onLine(run);
    if(run.backtrack)return this.recovered();
    if(run.turn&&this.permit?.meta.turn){const {arrived}=this.permit;this.permit=this.forced=null;arrived?.(a);return;}
    const permit=this.permit;
    if(permit&&closeTo(this.p,this.nextStop(),3.8)&&!this.instruction?.waiting){
      if(this.recovery){
        // The new clearance starts where the aircraft actually stopped,
        // on the return side of the junction. Include the short lead-in
        // so the first few metres are not flagged as a second wrong turn.
        const {corner,joinAt}=this.recovery;
        const rest=permit.points.filter(p=>along(permit.path,p).s>joinAt+4);
        const points=simplify([this.p,corner,...rest]);
        permit.points=points;
        permit.path=curve(points);
        permit.progress=permit.index=0;
        permit.steps=checkpoints(this,points);
        this.recovery=null;
        a.place("taxi");
        this.issueStep();
        return;
      }
      if(this.progressive&&permit.index<permit.steps.length-1){
        permit.index++;
        a.place("taxi");
        this.issueStep();
        return;
      }
      this.permit=this.forced=this.instruction=null;this.progressive=false;
      this.lastStatus="";
      this.inside=null;
      permit.arrived?.(a);
      return;
    }
    if(!w.field.tower){
      if(this.atEntry){
        a.place("hold");this.permit=null;
        w.expect("departure");return;
      }
      if(this.hold){
        a.place("taxi");this.lastStatus="At "+this.hold.code+" · check the departure end";return;
      }
      a.place("taxi");
      this.lastStatus="Stopped · Choose the next taxi point";
      return;
    }
    a.place("taxi");
    this.lastStatus="Stopped · Choose the next taxi point";
    if(this.instruction?.waiting)w.aside("pilotHoldRead");
  }
  // A readback makes the authorization available. It doesn't cross a
  // hold line, occupy a runway or prevent other traffic from moving.
  arm(kind){
    const w=this.w;
    // A correction is a question, never the takeoff clearance.
    const order=w.air.lastOwn;
    const key=order?.station==="tower"?order.key.replace(/^tower\./,""):null;
    this.permission={kind,rw:w.field.rw,key,issued:w.now};
    this.clearSelection();
    w.waiting=false;w.expect("listen");w.readyAt=Infinity;
    if(!w.field.tower&&w.slot==="own")w.slot=null;
    if(kind==="lineup")w.note("Line up and wait","You may enter Runway "+w.field.rw+" and stop on the centerline. Wait for a separate takeoff clearance.");
    this.change();
  }
  enter(roll=false){
    const w=this.w,a=w.own,f=w.frame;
    if(!this.available||this.motion||this.alert||this.trafficHold)return false;
    if(this.readbackDue)return this.feedback("Read back the clearance first.");
    if(this.atLine)return roll&&this.roll();
    if(this.paused?.entry){
      this.paused.roll=roll;return this.resume();
    }
    if(!this.atEntry||a.track)return this.feedback("Taxi to the departure end first.");
    const allowed=this.entryAllowed();
    if(allowed&&w.field.tower&&w.blocked){
      w.stopDeparture();this.change();return false;
    }
    // The physical marking, below, is the decision point. The student can
    // still stop between releasing the brakes and crossing the marking.
    if(!w.field.tower&&!this.permission){
      w.missed("departure intentions");
      w.depart||="straight";w.expect("listen");
    }
    const path=[this.p,f.toChart(point(f.hold.u,f.center)),f.toChart(f.line)];
    return this.start(path,{entry:true,roll});
  }
  get readbackDue(){
    // An actual clearance has already gone out. Keep the readback in
    // the exercise, without calling an authorized operation a violation.
    const w=this.w;
    return w.field.tower&&w.station==="tower"&&!w.pending&&
      (w.need==="takeoff"||w.need==="lineup");
  }
  entryAllowed(){
    const w=this.w;
    return !w.field.tower||!!this.permission&&this.permission.rw===w.field.rw&&w.slot==="own";
  }
  onLine(run){
    const w=this.w,a=w.own;
    a.place("lined");a.hdg=w.frame.hdg;
    w.runway="own";
    if(run.roll)return this.roll();
    if(this.permission?.kind==="lineup")w.readyAt=Math.max(w.departureUntil||0,w.now+2.4);
    this.change();
  }
  roll(){
    const w=this.w;
    if(!this.atLine||this.motion||w.incursion||w.done)return false;
    if(this.readbackDue)return this.feedback("Read back the clearance first.");
    if(w.field.tower&&(this.permission?.kind!=="takeoff"||!this.entryAllowed())){
      this.incident("takeoff");
      startUnauthorizedTakeoff(w);return false;
    }
    if(!w.field.tower){
      const traffic=ctafConflict(w);
      if(traffic){this.breach({rw:w.field.rw,id:w.field.ops.entry},traffic);return false;}
      w.depart||="straight";
    }
    this.permission=this.inside=null;
    this.lastStatus="";
    w.rollAuthorized();
    this.change();return true;
  }
  incident(kind,rw=this.w.field.rw){
    const w=this.w;
    // An actual movement triggered this review. Show the applicable
    // controller instruction instead of blaming an unrelated readback.
    const order=w.field.tower&&w.air.received.findLast(q=>q.own&&q.station===w.station&&
      /\b(?:line up and wait|hold|remain|taxi|stop|stand by|give way)\b/i.test(q.text));
    const e=w.incursion={kind,station:w.station,runway:rw,started:w.now,ordered:w.need==="hold",
      instruction:order?.serial};
    this.motion=this.arriving=this.permission=this.alert=this.paused=null;
    w.air.drop("motion");
    w.waiting=false;
    this.change();
    return e;
  }
  breach(bar,traffic){
    const w=this.w,local=!w.field.tower;
    const kind=local?"ctaf":this.motion?.entry?"entry":"crossing";
    const e=this.incident(kind,bar.rw);
    e.stopped=w.now;e.position="Stopped";
    w.own.place("incursion");
    if(local){
      startCtafConflict(w,{trafficId:traffic.id});
      return;
    }
    const site=bar.id?" at "+laneName(bar.id):"";
    const r="Runway "+bar.rw;
    e.title="Runway incursion";
    e.cue=kind==="entry"?"Runway entry without clearance":"Hold line crossed without clearance";
    e.reason="You passed the solid yellow lines for "+r+site+" without "+(kind==="entry"?"Tower’s authorization to enter.":"a clearance to cross there.");
    e.advice="Stop before the first solid line. "+(kind==="entry"?"Wait for Tower to issue line up and wait or a takeoff clearance for your runway.":"A taxi route does not authorize a runway crossing. Read back the runway and taxiway, then cross only there.");
    stopForViolation(w,.1);
  }
  // Sweep the nose through every painted bar on this tick. A runway
  // permission belongs to one strip, one connector and one direction.
  crossBars(run,p){
    const w=this.w,permit=this.permit;
    for(const bar of this.map.bars){
      const axis=bar.axis,other=axis==="u"?"v":"u";
      const offset=q=>(q[axis]-bar.p[axis])*bar.side;
      if(Math.abs(p[other]-bar.p[other])>6||offset(run.last)<=4||offset(p)>4)continue;
      if(!w.field.tower){
        const traffic=ctafConflict(w);
        if(traffic){this.breach(bar,traffic);return;}
        if(run.entry)w.runway=w.slot="own";
        this.inside=bar;
        continue;
      }
      const ok=run.entry&&this.entryAllowed()&&bar.id===w.field.ops.entry&&bar.rw===w.field.rw;
      const cross=!run.entry&&permit?.crossing===bar.rw&&permit.lane===bar.id&&
        !permit.used&&!this.alert&&!this.instruction?.waiting&&
        along(permit.path,bar.p).gap<1&&offset(permit.points[0])>0&&offset(permit.end)<0;
      if(!ok&&!cross){this.breach(bar);return;}
      if(ok)w.runway="own";
      if(cross)permit.used=true;
      this.inside=bar;
      this.passed.push({rw:bar.rw,lane:bar.id,time:w.now,entry:!!ok});
      this.change();
    }
    const active=this.inside;
    if(active&&!run.entry&&(p[active.axis]-active.at)*active.side< -Math.abs(active.p[active.axis]-active.at)-3){
      this.inside=null;this.change();
    }
  }
  call(key,{delay=.15,valid,begin,end,priority=9,tag="motion",repeat=false}={}){
    const w=this.w;
    if(!w.field.tower||!w.air.book.has(w.station+"."+key))return null;
    const station=w.station;
    const call=w.air.put(station+"."+key,{priority,delay,tag,repeat,life:Infinity,
      valid:()=>!w.done&&!w.incursion&&w.station===station&&(!valid||valid()),begin,end});
    return call;
  }
  warn(reason){
    const w=this.w;
    if(this.alert||w.incursion)return;
    const lane=this.lane;
    const alert=this.alert={lane,at:w.now,atPoint:this.p,reason,phase:this.offRoute?.phase||this.motion.from,
      start:this.offRoute?.p||this.motion.start,points:this.motion.points,stopped:false};
    if(w.station==="tower"&&!this.motion.entry){
      this.permission=null;w.waiting=false;w.release();w.expect("listen");
    }
    const key=lane&&taxiName[lane]&&w.station==="ground"?"pilotWrong"+lane:"pilotStop";
    this.call(key,{valid:()=>this.alert===alert&&!alert.stopped,
      begin:()=>{alert.heard=w.now;this.change();}});
    w.note("Stop and check your position",reason+" Stop first, then tell "+w.label+" where you are and ask for help.");
    this.change();
  }
  ignored(){
    const w=this.w,alert=this.alert;
    const e=this.incident("taxi");
    e.stopped=w.now;e.title="Stop instruction ignored";e.cue="Movement after a stop instruction";
    e.reason=alert.reason+" You continued taxiing after "+w.label+" told you to stop.";
    e.advice="Stop immediately. Confirm your position if you can, then request progressive taxi.";
    w.own.place("incursion");stopForViolation(w,.1);
  }
  checkRoute(run,p){
    const w=this.w,permit=this.permit;
    if(!w.field.tower||run.entry||run.turn||run.backtrack)return;
    if(this.alert){
      if(this.alert.heard!=null&&w.now-this.alert.heard>=5&&dist(p,this.alert.atPoint)>22)this.ignored();
      return;
    }
    if(!permit||this.instruction?.waiting){
      if(dist(p,this.offRoute?.p||run.start)>4)this.warn(this.instruction?.waiting?"Ground was waiting for your readback.":"Your taxi route had not been cleared.");
      return;
    }
    const path=this.recovery?.path||permit.path;
    const here=this.recovery||permit;
    const match=along(path,p,Math.max(0,here.progress-6),here.progress+35);
    if(match.gap>6.3||match.s<here.progress-6.5){
      this.warn("You left the cleared taxi route"+(this.lane&&taxiName[this.lane]?" at "+laneName(this.lane):"")+".");return;
    }
    if(this.progressive&&!this.recovery&&this.step?.corner&&match.s>along(path,this.step.stop).s+4){
      this.warn("You went past the assigned hold point.");return;
    }
    here.progress=Math.max(here.progress,match.s);
  }
  // Look along the actual path, not across the grass between parallel
  // taxiways. Don't teleport a queued visitor when the pilot stops.
  obstacle(){
    const w=this.w,a=w.own,t=a.track;
    const points=!t?this.paused?.points:null;
    if(!t&&!points)return;
    const path=t?.path||curve(points),at=t?.distance||0;
    for(const b of w.planes.values()){
      if(!groundTraffic.has(b.phase)&&!b.actor?.airline||b.p.ft>1||b.phase==="parked")continue;
      const p=t?b.p:w.frame.toChart(b.p);
      const r=b.actor?.airline?27:18;
      const q=along(path,p,at,at+r);
      if(q.gap<8&&q.s>=at+.3&&q.s-at<=r||dist(a.p,b.p)<r&&q.gap<12&&q.s>at+1)return b;
      // Give way before reaching the corner. A jet coming along the
      // through taxiway might still be just beyond the student's leg.
      // Waiting until the nose reaches the join can block both crews.
      if(b.actor?.airline&&b.trip?.journey&&b.track&&dist(a.p,b.p)<r+29){
        const jet=b.track;
        for(let d=5;d<=25&&jet.distance+d<=jet.path.length;d+=5){
          const ahead=jet.path.at(jet.distance+d);
          const meet=along(path,t?ahead:w.frame.toChart(ahead),at,at+r);
          if(meet.gap<6&&meet.s>at+1&&meet.s-at<=r)return b;
        }
      }
    }
  }
  yieldTraffic(a){
    const w=this.w;
    this.stop(true);
    const hold=this.trafficHold={id:a.id,call:a.actor.call,at:w.now};
    if(w.station==="ground")this.call(a.actor?.airline?"pilotTrafficHold":"pilotTraffic",{valid:()=>this.trafficHold===hold});
    this.change();
  }
  clearTraffic(){
    const w=this.w;
    if(w.now-this.trafficHold.at<3||this.obstacle())return;
    if(w.station==="ground")this.call("pilotProceed",{valid:()=>!!this.paused&&!this.alert});
    this.trafficHold=null;this.lastStatus="Traffic clear · Resume taxi";
    this.change();
  }
  tick(){
    const w=this.w,run=this.motion,a=w.own;
    if(this.trafficHold)this.clearTraffic();
    if(!run){
      monitorTaxiMovement(this);
      if(this.permission&&w.field.tower&&a.phase==="hold"&&(w.blocked||w.slot!=="own")){
        w.stopDeparture();this.change();
      }
      return;
    }
    if(run.pivot){
      const {at,duration,delta,begin}=run.pivot;
      const t=Math.min(1,(w.now-at)/duration);
      a.hdg=(run.heading+delta*t*t*(3-2*t)+360)%360;
      if(t===1){run.pivot=null;begin();}
      return;
    }
    const p=this.p;
    this.crossBars(run,p);
    if(w.incursion)return;
    this.checkRoute(run,p);
    if(w.incursion)return;
    run.last=p;
    if(run===this.arriving){this.arrive(run);return;}
    if(this.permit?.guideAfterCrossing&&!this.inside&&!this.alert){
      // Leave room for the tail to pass the far hold marking, too.
      const permit=this.permit;
      permit.clearAt??=permit.progress;
      if(permit.progress-permit.clearAt>=12){
        permit.guideAfterCrossing=false;
        if(permit.steps.length>1){this.guide();return;}
      }
    }
    if(!run.entry&&!this.alert&&!this.inside&&w.own.track){
      const ahead=this.obstacle();
      if(ahead)this.yieldTraffic(ahead);
    }
  }
  // Return to the last approved intersection from the actual stopping
  // point. Never construct a new crossing during an improvised recovery.
  recover(){
    const w=this.w,a=w.own,warning=this.alert,permit=this.permit;
    if(!warning?.stopped||this.motion)return;
    const path=permit?.path;
    const at=permit?along(path,warning.atPoint,Math.max(0,permit.progress-18)):null;
    const nodes=permit?this.map.pins.filter(k=>k.kind==="join"&&along(path,k.p).gap<5.25&&dist(k.p,at.p)<24)
      .sort((a,b)=>dist(a.p,at.p)-dist(b.p,at.p)):[];
    const q=nodes[0],corner=q?.p||at?.p||warning.start;
    this.alert=null;this.offRoute=null;this.clearSelection();
    const back=this.map.between(this.p,corner);
    if(!back||back.length<2||dist(this.p,corner)<2){
      if(permit)this.guide();
      else{
        a.place(warning.phase);
        if(w.station==="tower"&&warning.phase==="hold")w.expect("departure");
        this.call("pilotReady");
      }
      return;
    }
    const last=back.at(-2),v=unit(corner,last),d=Math.min(14,dist(last,corner)*.55);
    const stop=point(corner.u+v.u*d,corner.v+v.v*d);
    if(permit&&q&&d>2){
      const assigned=q.ids.find(id=>id!==warning.lane&&taxiName[id]);
      const call=assigned?null:q.ids.length===1?"pilotReverseRamp":"pilotReverseHere";
      const joinAt=along(path,corner).s;
      const ret={stop,corner,joinAt,path:curve([...back.slice(0,-1),stop]),progress:0,call,hold:assigned,reverse:true};
      permit.progress=joinAt;
      this.progressive=true;
      this.recovery=ret;
      this.issueStep();
    }else{
      // Rolling before a taxi clearance: return to the start to request
      // the route. Do not fabricate a clearance onto a runway.
      this.forced={points:back,rewind:true,label:warning.phase==="ramp"?"Return to ramp":"Return to start",origin:warning.phase};
      this.call(warning.phase==="ramp"&&w.station==="ground"?"pilotRamp":"pilotReturn");
      this.change();
    }
  }
  recovered(){
    const w=this.w;
    w.own.place(this.forced?.origin||"ramp");
    this.forced=this.instruction=null;
    if(this.permit)this.guide();
    else if(w.need==="listen")w.expect(w.own.phase==="hold"?"departure":"ramp");
    this.change();
  }
  guide(){
    const w=this.w,p=this.permit;
    if(!p)return;
    if(p.meta.metro)w.progressive=true;
    if(p.used&&this.inside){
      // Asking for directions on an active crossing must not brake
      // the airplane, release the runway or authorize a new crossing.
      p.guideAfterCrossing=true;
      this.call("pilotFinishCross",{valid:()=>this.permit===p&&!!this.inside&&!this.alert});
      return;
    }
    if(this.motion)this.stop(true);
    this.paused=null;this.clearSelection();
    if(p.crossing&&!p.used){
      if(!crossingStep(this)){this.repeatPermit();return;}
      this.progressive=true;
      this.issueStep();
      return;
    }
    if(!this.recovery){
      const ix=p.steps.findIndex(s=>along(p.path,s.stop).s>p.progress+3.7);
      p.index=ix<0?p.steps.length-1:ix;
    }
    this.progressive=true;
    this.issueStep();
  }
  repeatPermit(){
    const w=this.w,p=this.permit;
    // A crossing already completed cannot be repeated as a new clearance.
    if(p?.crossing&&p.used){
      if(this.inside||this.motion){
        if(this.motion&&p.steps.length>1)p.guideAfterCrossing=true;
        this.call("pilotProceed",{valid:()=>this.permit===p&&(this.inside||this.motion)&&!this.alert});
      }else this.guide();
      return;
    }
    if(this.instruction?.key)return this.issueStep();
    const key=p?.original?.instruction||p?.original?.key,visit=w.com.visit;
    if(key&&key.startsWith(w.station+"."))this.call(key.slice(key.indexOf(".")+1),{
      priority:7,valid:()=>this.permit===p&&!p.used&&w.com.visit===visit&&!this.alert});
    else if(w.station==="ground")this.call("pilotProceed");
  }
  issueStep(){
    const w=this.w,leg=this.recovery||this.step;
    if(!leg)return;
    const turn=directedStep(this,leg);
    const crossing=crossingStep(this);
    let key=crossing?.key||turn?.key||stepKey(this,leg);
    if(!crossing&&!turn&&!pilotLines.has("ground."+key))key=leg.hold&&taxiName[leg.hold]?"pilotHold"+leg.hold:
      leg.hold&&pilotLines.has("ground.pilotShort"+leg.hold)?"pilotShort"+leg.hold:"pilotProceed";
    const incoming=this.instruction={leg,key,hand:turn?.hand,crossing,waiting:true,heard:false};
    this.call(key,{valid:()=>this.instruction===incoming,begin:()=>{
      incoming.heard=true;this.change();
    }});
    this.change();
  }
  previewCall(text,voice){return movementCall(this,text,voice);}
  handle(p){return movementReadback(this,p);}
  help(){return movementHelp(this);}
}
