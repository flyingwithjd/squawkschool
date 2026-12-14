import {trafficModel} from "../data/traffic.js?v=c4c21baf9d";
import {createAirportDiagram} from "./diagram.js?v=c4c21baf9d";

// Render the same lesson at checkpoint positions without a WebGL context.
export function createMapScene(host,airport) {
  host.replaceChildren();
  host.classList.add("rd-map-only");
  const diagram=createAirportDiagram(host,airport);
  let own={},traffic=[];
  function placeAtNode(id) {
    const n=airport.nodes[id];
    own={...n,onGround:n.ground,moving:false};
    diagram.updateOwnship(n.x,n.z,n.hdg,n.ground);
  }
  function setTraffic(list) {
    traffic=list.map(t=>({...t,kind:trafficModel(t),...airport.nodes[t.nodeId]}));
    diagram.setTraffic(traffic);
  }
  const noop=()=>{};
  return {
    setLivePose(id,pose){
      if(id){
        const t=traffic.find(t=>t.id===id);
        if(t){Object.assign(t,pose);diagram.setTraffic(traffic)}
      }else{
        Object.assign(own,pose);
        diagram.updateOwnship(own.x,own.z,own.hdg,own.onGround);
      }
    },
    placeAtNode,setTraffic,getState:()=>own,getTrafficPositions:()=>traffic,
    addTraffic:t=>setTraffic([...traffic,t]),removeTraffic:id=>{traffic=traffic.filter(t=>t.id!==id);diagram.setTraffic(traffic)},
    animateToNodes(path,{onDone}={}){placeAtNode(path.at(-1));if(onDone)queueMicrotask(onDone)},
    animateTraffic(moves,{onDone}={}) {
      setTraffic(traffic.flatMap(t=>{
        const move=moves.find(m=>m.id===t.id);
        if(move?.removeOnDone)return [];
        const end=move?.path.at(-1);
        return end?{...t,nodeId:typeof end==="string"?end:null,...(typeof end==="object"?end:{})}:t;
      }));
      if(onDone)queueMicrotask(onDone);
    },
    focusSpeaker:diagram.setActiveSpeaker,clearSpeakerFocus:()=>diagram.setActiveSpeaker(null),
    setRouteHint:diagram.setRouteHint,setSpeakerFocusListener:noop,flashIncursion:noop,
    skipAnimation:noop,destroy:noop
  };
}
