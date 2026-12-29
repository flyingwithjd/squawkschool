import {exchangeGraphic} from "./exchange-art.js?v=15ac8eca3c";
import {createAirportDiagram} from "./diagram.js?v=15ac8eca3c";
import {esc} from "../../js/core/util.js?v=15ac8eca3c";

import {entryGraphic} from "./entry-illustrations.js?v=15ac8eca3c";
import {flightGraphic} from "./flight-illustrations.js?v=15ac8eca3c";
import {runwayGraphic,intersectionDeparture} from "./runway-illustrations.js?v=15ac8eca3c";
import {radarGraphic,repeatGraphic,handoff} from "./radar-illustrations.js?v=15ac8eca3c";
import {taxiGraphic} from "./taxi-illustrations.js?v=15ac8eca3c";

function map(host,scene,call){
  const {airport}=scene,node=call.node;
  const alt=node.ground?"On ground":node.altFt?.toLocaleString("en-US")+" ft MSL";
  const complex=airport.runways.length>2;
  // Never extend a taxi hint beyond this clearance. The student still
  // has to wait for Ground to issue each subsequent crossing.
  const {routeHint,evalSpec:spec}=call.step;
  const replyPath=routeHint?.length?routeHint:call.step.replyPath;
  const surfaceLeg=node.ground && replyPath?.length && replyPath.every(id=>airport.nodes[id]?.ground);
  const cleared=surfaceLeg && !call.step.progressiveRequest && !call.incoming.some(m=>m.breakup);
  const path=cleared?replyPath:null;
  const stop=path && (spec.holdShort?"Runway "+spec.holdShort:spec.holdTaxiway);
  const toggle=complex||path;
  host.innerHTML='<div class="sc-chart"><div class="sc-chart-title"><span>'+esc(airport.id)+' · North up</span><span>'+esc(alt)+'</span></div>'+
    '<div class="sc-diagram"></div><div class="sc-map-foot"><span>'+esc(node.area||airport.name)+
    (stop?'<strong>Hold short of '+esc(stop)+'</strong>':'')+'</span>'+
    (toggle?'<button type="button" data-zoom aria-pressed="false">Zoom in</button>':'')+'</div></div>';
  const surface=host.querySelector(".sc-diagram");
  const chart=createAirportDiagram(surface,airport);
  chart.setTraffic(call.traffic||[]);
  if(path)chart.setRouteHint(path[0]===call.nodeId?path:[call.nodeId,...path]);
  const resize=()=>chart.updateOwnship(node.x,node.z,node.hdg,node.ground);
  const watch=new ResizeObserver(resize);
  watch.observe(surface);
  resize();
  const zoom=host.querySelector("[data-zoom]");
  if(zoom)zoom.onclick=()=>{
    const near=zoom.getAttribute("aria-pressed")==="false";
    zoom.setAttribute("aria-pressed",String(near));
    zoom.textContent=near?"Overview":path?"Show route":"Zoom in";
    chart.setView(near?(path?"route":"follow"):"auto");
  };
  if(path)zoom.click();
  return ()=>watch.disconnect();
}


export function mountScenarioVisual(host,item,scene,call,index){
  if(item.group>=8)host.innerHTML=exchangeGraphic(item,scene,call,index);
  else if(item.id==="bravo-sixteen")host.innerHTML=intersectionDeparture(scene,call,index);
  else if(item.group===0)host.innerHTML=entryGraphic(item,scene,call);
  else if(item.group===6||item.id==="tower-departure-vector"&&index)host.innerHTML=radarGraphic(item,scene,call,index);
  else if(item.group===7&&!(item.id==="taxi-again"&&index))host.innerHTML=repeatGraphic(item,call,index);
  else if(item.group===3&&/^Tower 118\.1/i.test(call.example))host.innerHTML=handoff("Ground",call.channel.freq,"Tower","118.1");
  else if(item.group<6&&item.group!==3&&item.id!=="combined"){
    const lesson=call.node.ground?runwayGraphic:flightGraphic;
    host.innerHTML=lesson(item,scene,call,index);
  }else{
    host.innerHTML=taxiGraphic(item,scene,call,index);
  }
  if(call.node.ground&&(item.group===3||item.id==="combined"||item.id==="taxi-again"&&index||
      call.channel?.short==="GND"&&!call.step.evalSpec.freq)){
    const graphic=host.innerHTML;
    const toggle=document.createElement("button");
    toggle.className="sc-surface";
    toggle.type="button";
    toggle.textContent="Airport map";
    toggle.setAttribute("aria-pressed","false");
    const bar=host.parentElement.querySelector(".sc-strip");
    bar.insertBefore(toggle,bar.lastElementChild);
    let release;
    toggle.onclick=()=>{
      const open=!release;
      if(open)release=map(host,scene,call);
      else{release();release=null;host.innerHTML=graphic}
      toggle.textContent=open?"Call diagram":"Airport map";
      toggle.setAttribute("aria-pressed",String(open));
    };
    return ()=>release?.();
  }
}
