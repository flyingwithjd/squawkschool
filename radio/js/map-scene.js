import * as THREE from "three";
import {trafficModel} from "../data/traffic.js?v=0307e35d86";
import {createAirportDiagram} from "./diagram.js?v=0307e35d86";
import {pairTrafficLeg,pathTools} from "./motion.js?v=0307e35d86";

const {planLeg}=pathTools(THREE);

// Use the console's existing GPS tick. No WebGL context or extra frame loop.
export function createMapScene(host,airport) {
  host.replaceChildren();
  host.classList.add("rd-map-only");
  const diagram=createAirportDiagram(host,airport);
  const tracks=new Map(),aircraft=new Map();
  const own={};
  const resolve=id=>typeof id==="string" ? airport.nodes[id] : id;
  function placeAtNode(id) {
    tracks.delete(null);
    const n=airport.nodes[id];
    Object.assign(own,n,{onGround:n.ground,moving:false});
    diagram.updateOwnship(n.x,n.z,n.hdg,n.ground);
  }
  function getTrafficPositions({checkpoint=false}={}) {
    const positions=[];
    for(const [id,t] of aircraft) {
      const leg=checkpoint && tracks.get(id);
      if (leg?.removeOnDone) continue;
      positions.push(leg ? {...t,...leg.lastNode} : t);
    }
    return positions;
  }
  const redraw=()=>{
    const traffic=getTrafficPositions();
    if(own.x!=null)diagram.updateOwnship(own.x,own.z,own.hdg,own.onGround,traffic);
    else diagram.setTraffic(traffic);
  };
  function addTraffic(t) {
    const {nodeId,path,...info}=t;
    const node=airport.nodes[nodeId] || info;
    aircraft.set(t.id,{...info,kind:trafficModel(t),...node,onGround:node.ground ?? !node.y});
    if(path?.length)animateTraffic([t]);
    redraw();
  }
  function removeTraffic(id) {
    tracks.delete(id);
    aircraft.delete(id);
    redraw();
  }
  function setTraffic(list) {
    for(const id of aircraft.keys())tracks.delete(id);
    aircraft.clear();
    for(const t of list)addTraffic(t);
    if(!list.length)redraw();
  }
  function start(id,path,options,done) {
    const t=id ? aircraft.get(id) : own;
    const pad=airport.nodes.runup;
    const bay=t && pad && Math.hypot(t.x-pad.x,t.z-pad.z)<.1 ? pad.bay : null;
    const leg=t && planLeg({...t,ground:t.onGround,bay},path.map(resolve).filter(Boolean),
      {traffic:!!id,durationMs:options.durationMs,spacing:options.spacing});
    if(!leg){
      if(options.removeOnDone)removeTraffic(id);
      if(done)queueMicrotask(done);
      return;
    }
    if(options.paired && tracks.has(null))pairTrafficLeg(tracks.get(null),leg);
    t.moving=true;
    tracks.set(id,{...leg,done,removeOnDone:options.removeOnDone,preview:options.preview});
  }
  function animateTraffic(moves,{onDone,preview}={}) {
    let left=moves.length;
    if(!left)onDone?.();
    for(const move of moves)start(move.id,move.path,{...move,preview,paired:preview||onDone},()=>{if(!--left)onDone?.()});
  }
  function syncMovement(skip=false,previewOnly=false) {
    const now=performance.now();
    let remaining=0;
    const finished=[];
    for(const [id,leg] of tracks) {
      const t=id ? aircraft.get(id) : own;
      const ms=skip && (!previewOnly || leg.preview) ? 0 : Math.max(0,leg.t0+leg.dur-now);
      remaining=Math.max(remaining,ms);
      const d=leg.distance(1-ms/leg.dur);
      const pos=leg.curve.getPointAt(d),dir=leg.curve.getTangentAt(d);
      Object.assign(t,{x:pos.x,y:pos.y,z:pos.z,hdg:(360+Math.atan2(dir.x,-dir.z)*180/Math.PI)%360,
        onGround:pos.y<.1,moving:ms>0});
      if(ms>0)continue;
      tracks.delete(id);
      if(leg.removeOnDone)aircraft.delete(id);
      if(leg.done)finished.push(leg.done);
    }
    redraw();
    for(const done of finished)done();
    return {remaining,holding:!tracks.has(null),playing:tracks.size>0};
  }
  const noop=()=>{};
  return {
    setLivePose(id,pose){
      if(id){
        const t=aircraft.get(id);
        if(t){Object.assign(t,pose);diagram.setTraffic(getTrafficPositions())}
      }else{
        Object.assign(own,pose);
        diagram.updateOwnship(own.x,own.z,own.hdg,own.onGround);
      }
    },
    placeAtNode,setTraffic,getState:()=>own,getTrafficPositions,addTraffic,removeTraffic,
    animateToNodes(path,{onDone}={}){start(null,path,{preview:!onDone},onDone)},
    animateTraffic,syncMovement,
    focusSpeaker:diagram.setActiveSpeaker,clearSpeakerFocus:()=>diagram.setActiveSpeaker(null),
    setRouteHint:diagram.setRouteHint,setSpeakerFocusListener:noop,flashIncursion:noop,
    skipAnimation:({previewOnly}={})=>syncMovement(true,previewOnly),destroy:()=>tracks.clear()
  };
}
