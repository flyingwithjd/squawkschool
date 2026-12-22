import * as THREE from "three";
import {pathTools} from "./motion.js?v=d1044e3f4b";
import {FEET_PER_UNIT} from "../data/airports.js?v=d1044e3f4b";

const {buildFlightCurve,buildShapedWaypoints}=pathTools(THREE);
const bearing=(x,z)=>(Math.atan2(x,-z)*180/Math.PI+360)%360;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

// Real elapsed seconds. The diagram has three scales: the enlarged pavement,
// local pattern and outlying fixes (90 units/NM). Interpolate *time* along
// the actual curve rather than giving a long leg a fixed animation duration.
export function flightTrack(start,targets){
  const curve=buildFlightCurve(buildShapedWaypoints(start,targets));
  if(!curve)return null;
  const len=curve.getLength(), n=clamp(Math.ceil(len),50,2200);
  const pts=curve.getSpacedPoints(n),ds=len/n;
  const {ground:level,extendedDownwind}=targets.at(-1);
  const airborne=pts.some(p=>p.y>.1);
  const touch=airborne&&!start.ground?pts.findIndex(p=>p.y<.08):-1;
  const lift=airborne&&!level?pts.findLastIndex(p=>p.y<.08):-1;
  const times=[0];
  const speeds=pts.map((p,i)=>{
    const a=pts[Math.max(0,i-3)],b=pts[Math.min(n,i+3)];
    const slope=(b.y-a.y)/Math.max(.01,b.distanceTo(a));
    if(p.y<.08){
      // About 10 kt on a straight taxiway, slowing before intersections.
      const turn=pts[i].clone().sub(a).angleTo(b.clone().sub(p));
      const taxi=turn>.16?1.8:3.8;
      if(!airborne)return taxi;
      if(lift>=0 && i<=lift)return Math.max(taxi,Math.sqrt(Math.max(0,17**2-1.5*(lift-i)*ds)));
      if(touch>=0 && i>=touch)return Math.max(taxi,Math.sqrt(Math.max(0,16**2-1.45*(i-touch)*ds)));
      return taxi;
    }
    const far=Math.hypot(p.x,p.z)>510;
    const approach=touch>0&&i<touch || !start.ground && slope<-.01 && p.y<32;
    const knots=far?100:approach?65:85;
    // The extra mile beyond the usual base turn is drawn at the same
    // 90 units/NM as the straight-in arrival. Transition from the enlarged
    // circuit scale before that mile so both aircraft share the same clock.
    const extension=extendedDownwind?clamp((120-(n-i)*ds)/60,0,1):0;
    let speed=knots*(far||approach?90:180-90*extension)/3600;
    // Transition between display scales over the threshold / rotation.
    if(approach && p.y<7)speed+=Math.pow(1-p.y/7,2)*14;
    if(lift>=0 && i>lift && p.y<10)speed+=Math.pow(1-p.y/10,2)*12;
    const vertical=(slope>0?800:650)/60/FEET_PER_UNIT;
    return Math.min(speed,vertical/Math.max(.0001,Math.abs(slope)));
  });
  if(start.ground)speeds[0]=0;
  if(level)speeds[n]=0;
  for(let i=1;i<=n;i++)speeds[i]=Math.min(speeds[i],Math.sqrt(speeds[i-1]**2+2*ds));
  for(let i=n-1;i>=0;i--)speeds[i]=Math.min(speeds[i],Math.sqrt(speeds[i+1]**2+2*ds));
  for(let i=1;i<=n;i++)times.push(times[i-1]+2*ds/(speeds[i]+speeds[i-1]));
  const tangent=t=>curve.getTangentAt(clamp(t,0,1));
  function sample(time){
    let i=0,j=n;
    while(j-i>1){
      const mid=(i+j)>>1;
      if(times[mid]>time)j=mid;else i=mid;
    }
    const f=clamp((time-times[i])/(times[j]-times[i]),0,1);
    const u=(i+f*(2*speeds[i]+f*(speeds[j]-speeds[i]))/(speeds[i]+speeds[j]))/n;
    const p=curve.getPointAt(u),t=tangent(u);
    const a=tangent(u-4/len),b=tangent(u+4/len);
    const turn=(bearing(b.x,b.z)-bearing(a.x,a.z)+540)%360-180;
    const ground=p.y<.08;
    return {x:p.x,y:p.y,z:p.z,hdg:bearing(t.x,t.z),onGround:ground,animProgress:u,
      pitch:ground?0:clamp(t.y*30,-5,9),bank:ground?0:clamp(turn*3,-23,23),moving:true};
  }
  return {duration:times[n],sample,touchdown:touch>0?times[touch]:Infinity};
}

// The panel and both renderers share one clock. A transmission never
// restarts a curve. A ground stop is released only by the movement step.
export function liveFlight(scene,airport,onMiss){
  const tracks=new Map(),actors=new Map();
  const nodes=airport.nodes;
  let frame,stopped=false;
  function track(id,start,path,ready){
    const targets=path.map(k=>typeof k==="string"?nodes[k]:k).filter(Boolean);
    const route=flightTrack(start,targets);
    if(!route)return null;
    const job={...route,start:performance.now(),path,ready,end:targets.at(-1),callbacks:[]};
    tracks.set(id,job);
    return job;
  }
  function coast(id,start){
    const rad=start.hdg*Math.PI/180;
    const end={...start,x:start.x+1000*Math.sin(rad),z:start.z-1000*Math.cos(rad)};
    delete end.via;
    return track(id,start,[end],true);
  }
  function tick(now){
    if(stopped)return;
    frame=requestAnimationFrame(tick);
    for(const [id,job] of [...tracks]){
      if(stopped||tracks.get(id)!==job)continue;
      const seconds=Math.max(0,(now-job.start)/1000);
      if(!id && !job.ready && seconds>=Math.min(job.duration,job.touchdown-4)){
        onMiss("You reached the next flight checkpoint before completing the exchange.");
        return;
      }
      const pose=job.sample(seconds);
      if(seconds>=job.duration && job.end.ground)pose.moving=false;
      scene.setLivePose(id,pose);
      if(seconds<job.duration)continue;
      tracks.delete(id);
      if(id){
        const actor=actors.get(id);
        actor.node=job.end;
        if(job.move)actor.done.add(job.move);
        if(job.move?.removeOnDone){scene.removeTraffic(id);actors.delete(id)}
      }
      for(const done of job.callbacks)done();
      if(id && actors.has(id) && !job.end.ground && !tracks.has(id)){
        // Keep the arrival descending onto the next segment even while
        // the student is still transmitting on a longer leg.
        const actor=actors.get(id);
        const next=actor.sequence.find(move=>!actor.done.has(move));
        // A trailing pilot scheduled to report at the next checkpoint
        // starts that leg with us when prepare() has its duration.
        if(next?.paceWithStudent)continue;
        if(next)traffic(next);
        else coast(id,job.end);
      }
    }
  }
  function start(){
    if(stopped || frame!=null)return;
    frame=requestAnimationFrame(tick);
    for(const {initial} of actors.values())if(initial)traffic(initial);
  }
  // A paired airborne leg has one reporting point. The map scales the
  // pattern and final differently. Fit a longer visitor track to the
  // student's arrival so the student never parks in midair waiting for it.
  // Preserve elapsed motion, the response clock and all ground holds.
  function pairWithFlight(job){
    const own=tracks.get(null);
    if(!own || own.end.ground)return;
    const elapsed=Math.max(0,(performance.now()-job.start)/1000);
    const end=own.duration+(own.start-job.start)/1000;
    // Independently moving arrivals can land ahead of us. A pilot giving
    // a synchronized position report must not pass it before the radio cue.
    if((end>=job.duration && !job.move?.paceWithStudent) || end<=elapsed)return;
    const {duration,sample}=job;
    job.sample=t=>sample(t<=elapsed?t:elapsed+(t-elapsed)*(duration-elapsed)/(end-elapsed));
    job.duration=end;
  }
  function traffic(move,done,paired=false){
    const actor=actors.get(move.id);
    if(!actor || actor.done.has(move)){done?.();return}
    let job=tracks.get(move.id);
    if(job?.move && job.move!==move && actor.sequence.includes(move)){
      // Our aircraft reached its next checkpoint before this traffic did.
      // Queue its next segment rather than cutting diagonally to the exit.
      job.callbacks.push(()=>traffic(move,done,paired));
      return;
    }
    if(!job || job.move!==move){
      const start=job?job.sample((performance.now()-job.start)/1000):actor.node;
      job=track(move.id,start,move.path,true);
      if(!job){done?.();return}
      job.move=move;
    }
    if(paired)pairWithFlight(job);
    if(done)job.callbacks.push(done);
  }
  function setTraffic(list){
    for(const id of actors.keys())tracks.delete(id);
    actors.clear();
    scene.setTraffic(list.map(t=>({...t,path:null})));
    for(const t of list){
      const node=nodes[t.nodeId]||t;
      const initial=t.path?.length?t:null;
      actors.set(t.id,{node,done:new Set(),sequence:[],initial});
      if(initial && frame!=null)traffic(initial);
    }
  }
  function prepare(steps,nodeId){
    const start=nodes[nodeId];
    const current=tracks.get(null);
    const next=steps.find(s=>s.approachPath || s.replyPath || s.kind==="taxi");
    if(current?.approach && !next?.approachPath && next?.kind==="taxi"){
      // A go-around supersedes the approach at the current position.
      const pos=scene.getState();
      track(null,{...pos,ground:pos.onGround},next.choices.find(c=>c.correct).path,false);
    }else if(!start.ground && !current){
      const path=next?.approachPath || next?.replyPath || next?.choices.find(c=>c.correct)?.path;
      // Start a stay-outside turn while listening. Coasting toward the
      // airport here can cross the boundary before Approach answers.
      // An inbound route still needs authorization.
      const awaitingEntry=nodeId==="outside" && path?.[0]!=="outside_turn" && next!==steps[0];
      if(!path || path.at(-1)===nodeId || awaitingEntry){
        coast(null,start);
      }else {
        const job=track(null,start,path,false);
        if(job && next?.approachPath)job.approach=true;
      }
    }
    for(const [id,actor] of actors){
      if(actor.node.ground || tracks.has(id))continue;
      const moves=[];
      for(const s of steps){
        if(s!==steps[0] && s.stageTraffic)break;
        const legMoves=s.trafficMoves || s.choices?.find(c=>c.correct)?.trafficMoves;
        const move=legMoves?.find(m=>m.id===id);
        if(move)moves.push(move);
      }
      actor.sequence=moves;
      if(moves.length){
        const paired=next?.trafficMoves || next?.choices?.find(c=>c.correct)?.trafficMoves;
        traffic(moves[0],null,paired?.includes(moves[0]));
      }
      else coast(id,actor.node);
    }
  }
  function animateToNodes(path,{onDone}){
    let job=tracks.get(null);
    if(!job || job.path!==path){
      const pos=scene.getState();
      const start={...pos,ground:pos.onGround};
      if(start.ground && nodes.runup && Math.hypot(start.x-nodes.runup.x,start.z-nodes.runup.z)<.1)start.bay=nodes.runup.bay;
      job=track(null,start,path,true);
    }
    if(!job){queueMicrotask(onDone);return}
    job.ready=true;
    job.callbacks.push(onDone);
  }
  function animateTraffic(moves,{onDone}){
    let remaining=moves.length;
    for(const move of moves)traffic(move,()=>{if(!--remaining)onDone?.()},true);
  }
  function nextLimit(){
    const job=tracks.get(null);
    return job && !job.ready?job.start+1000*Math.min(job.duration,job.touchdown-4):Infinity;
  }
  return {start,prepare,setTraffic,animateToNodes,animateTraffic,nextLimit,destroy(){stopped=true;cancelAnimationFrame(frame);tracks.clear()}};
}
