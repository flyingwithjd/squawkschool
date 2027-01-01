// Speech recognition runs in the browser. Only the same short phrase that
// the desktop parser selects for a second reading can reach this service.
// There is no microphone, generic inference URL or recording upload route.
const endpoint="https://squawk-radio-intent.squawkschool.workers.dev/v1/";
export const onlineRadio=["https://squawkschool.com","https://www.squawkschool.com"].includes(globalThis.location?.origin)
  && globalThis.document?.querySelector?.('meta[name="squawk-inference"]')?.content==="transcript";
export const speechPrivacy=onlineRadio?
  "Audio stays on this device. Squawk School checks selected words from live calls online.":
  "Flight calls are processed on this device.";

let active=false,status="idle",timer,probe,flightRequest,session,pendingSession,generation=0;
const listeners=new Set();
export function onServiceChange(fn){listeners.add(fn);return ()=>listeners.delete(fn);}
export const serviceState=()=>status;

function setState(next){
  clearTimeout(timer);
  if(status!==next){
    status=next;
    for(const fn of listeners)fn(next);
  }
  if(active&&!document.hidden&&navigator.onLine!==false){
    const delay=next==="online"?120000:next==="busy"?6000:14000;
    timer=setTimeout(checkService,delay+Math.random()*1000);
  }
}
function abortRequests(){
  clearTimeout(timer);
  generation++;
  for(const job of [probe,flightRequest,pendingSession])job?.controller.abort();
  probe=flightRequest=pendingSession=null;
}
function disconnected(){
  abortRequests();
  if(active)setState("offline");
}
function visibility(){
  if(document.hidden)abortRequests();
  else if(active)checkService();
}
export function warmLanguage(){
  if(!onlineRadio||active)return;
  active=true;
  window.addEventListener("offline",disconnected);
  window.addEventListener("online",checkService);
  window.addEventListener("pagehide",abortRequests);
  window.addEventListener("pageshow",visibility);
  document.addEventListener("visibilitychange",visibility);
  checkService();
}
export function coolLanguage(){
  if(!active)return;
  active=false;
  abortRequests();
  window.removeEventListener("offline",disconnected);
  window.removeEventListener("online",checkService);
  window.removeEventListener("pagehide",abortRequests);
  window.removeEventListener("pageshow",visibility);
  document.removeEventListener("visibilitychange",visibility);
  setState("idle");
}

// Keep the short-lived guest credential in memory only. It cannot act as
// the host. No new sign-in, student ID, local network address or cookies.
async function request(path,signal,token,body){
  const headers={};
  if(token)headers.Authorization="Bearer "+token;
  if(body)headers["Content-Type"]="application/json";
  const response=await fetch(endpoint+path,{
    method:body?"POST":"GET",headers,signal,body:body?JSON.stringify(body):undefined,
    mode:"cors",credentials:"omit",referrerPolicy:"strict-origin",redirect:"error",cache:"no-store"
  });
  if(!response.ok){
    if((response.status===401||response.status===403)&&token===session?.token)session=null;
    throw new Error(response.status===429?"busy":"offline");
  }
  if(response.headers.get("Content-Type")?.split(";")[0]!=="application/json")throw new Error("offline");
  return response.json();
}
async function access(){
  if(session&&session.until>Date.now())return session.token;
  if(pendingSession)return pendingSession.promise;
  const job=pendingSession={controller:new AbortController()};
  const limit=setTimeout(()=>job.controller.abort(),2200);
  job.promise=request("session",job.controller.signal,null,{scope:"radio-intent"}).then(data=>{
    if(pendingSession!==job||typeof data?.token!=="string"||!/^v1\.[0-9]{10}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(data.token)||
       !Number.isInteger(data.ttl)||data.ttl<60||data.ttl>1800)throw new Error("offline");
    session={token:data.token,until:Date.now()+(data.ttl-30)*1000};
    return session.token;
  }).finally(()=>{
    clearTimeout(limit);
    if(pendingSession===job)pendingSession=null;
  });
  return job.promise;
}
function valid(data){
  const score=obj=>typeof obj?.best==="string"&&/^[a-zA-Z]{1,24}$/.test(obj.best)
    &&Number.isFinite(obj.score)&&obj.score>=0&&obj.score<=1.0001;
  const rank=obj=>score(obj)&&Number.isFinite(obj.margin)&&obj.margin>=0&&obj.margin<=1.0001;
  return rank(data)&&typeof data.next==="string"&&score(data.turn)&&Number.isFinite(data.turn.current)
    &&["look","focus","outbound","landing","parking"].every(key=>rank(data[key]))
    &&Number.isFinite(data.look.current)&&["bay","radar","immediate","short","full","orbit","vectors","ready"]
      .every(key=>rank(data.replies?.[key]));
}
export function checkService(){
  if(!active||document.hidden||flightRequest)return;
  if(navigator.onLine===false){disconnected();return;}
  if(probe)return probe.promise;
  const job=probe={controller:new AbortController()};
  const limit=setTimeout(()=>job.controller.abort(),3600);
  job.promise=(async()=>{
    try{
      const token=await access();
      if(probe!==job)return;
      const data=await request("health",job.controller.signal,token);
      if(data?.service!=="squawk-radio"||data.version!==1||data.ready!==true)throw new Error("offline");
      if(probe===job)setState("online");
    }catch(e){
      if(probe===job)setState(e.message==="busy"?"busy":"offline");
    }finally{
      clearTimeout(limit);
      if(probe===job)probe=null;
    }
  })();
  return job.promise;
}
export function canCheckCall(){
  return active&&!document.hidden&&navigator.onLine!==false&&status!=="offline"&&status!=="busy"&&!flightRequest;
}
// An expired or timed-out call goes straight to the on-device parser. Only
// health probes retry. Never replay a transmission after a frequency change.
export async function classify(sentence,signal){
  if(!canCheckCall()||signal?.aborted||typeof sentence!=="string"||!sentence.trim()||
     sentence.length>490||/[^a-z ]/.test(sentence))return null;
  probe?.controller.abort();
  probe=null;
  const before=generation,job=flightRequest={controller:new AbortController()};
  const stop=()=>job.controller.abort();
  const limit=setTimeout(stop,2600);
  signal?.addEventListener("abort",stop,{once:true});
  const current=()=>generation===before&&flightRequest===job&&!signal?.aborted;
  try{
    const token=await access();
    if(!current())return null;
    const data=await request("intent",job.controller.signal,token,{sentence});
    if(!valid(data))throw new Error("offline");
    if(!current())return null;
    setState("online");
    return data;
  }catch(e){
    if(current())setState(e.message==="busy"?"busy":"offline");
    return null;
  }finally{
    clearTimeout(limit);
    signal?.removeEventListener("abort",stop);
    if(flightRequest===job)flightRequest=null;
  }
}
