// Speech recognition runs in the browser. Only the same short phrase that
// the desktop parser selects for a second reading can reach this service.
// There is no microphone, generic inference URL or recording upload route.
import {loadBank} from "./phrase-bank.js?v=90d7710226";
import {bankInfo} from "./phrase-version.js?v=90d7710226";

// The bank contains only original simulator examples. An exact phrase hit
// returns the same full scores as a server request. The flight still
// validates every number, instruction and position on the current turn.
let lookup,loading;
function prepareBank(){
  if(lookup||loading)return;
  loading=loadBank(bankInfo).then(bank=>{lookup=bank;}).finally(()=>{loading=null;});
}
// A short flight-local memo helps on retries. Only store validated scores.
// No student words go into durable browser storage, analytics or the bank.
const recent=new Map();
function remember(text,data){
  for(const [key,entry] of recent)if(entry.until<=Date.now())recent.delete(key);
  if(recent.size>=48)recent.delete(recent.keys().next().value);
  recent.set(text,{data,until:Date.now()+300000});
}
function known(text){
  const result=lookup?.(text);
  if(result&&valid(result))return result;
  const prev=recent.get(text);
  if(prev?.until>Date.now())return prev.data;
  recent.delete(text);
}

const endpoint="https://squawk-radio-intent.squawkschool.workers.dev/v1/";
export const onlineRadio=["https://squawkschool.com","https://www.squawkschool.com"].includes(globalThis.location?.origin)
  && globalThis.document?.querySelector?.('meta[name="squawk-inference"]')?.content==="transcript";
export const speechPrivacy=onlineRadio?
  "Audio stays on this device. Squawk School checks selected words from live calls online.":
  "Flight calls are processed on this device.";

// A seat is a short, renewable lease for this flight. It does not grant
// access to intent scores. The first uncached call still needs a login.
const scope={scope:"radio-flight"};
let seat,heldUntil=0,suspended=false,legacy=false;
let nextSession=0,failures=0,active=false,status="idle",timer,probe,flightRequest,session,pendingSession,generation=0;
const listeners=new Set();
export function onServiceChange(fn){listeners.add(fn);return ()=>listeners.delete(fn);}
export const serviceState=()=>status;

function setState(next){
  clearTimeout(timer);
  if(status!==next){
    status=next;
    for(const fn of listeners)fn(next);
  }
  if(active&&!suspended&&next!=="full"&&next!=="limited"&&!document.hidden&&navigator.onLine!==false){
    if(next==="online")failures=0;
    const delay=next==="online"?70000:Math.min(60000,(next==="busy"?6000:14000)*2**Math.min(failures++,4));
    const wait=delay*(1+Math.random()*.25);
    // Heavy traffic can postpone ordinary health probes indefinitely. The
    // flight token still needs renewal, preserving its existing seat ID.
    const heartbeat=seat?Math.max(1000,Math.min(heldUntil-10000,seat.until-110000)-Date.now()):Infinity;
    timer=setTimeout(checkService,next==="online"?Math.min(heartbeat,wait):wait);
  }
}
function abortRequests(){
  clearTimeout(timer);
  generation++;
  recent.clear();
  for(const job of [probe,flightRequest,pendingSession])job?.controller.abort();
  probe=flightRequest=pendingSession=null;
}
function disconnected(){
  abortRequests();
  if(active)setState("offline");
}
function visibility(){
  if(document.hidden)suspendLanguage();
}
function connect(){
  if(active)return;
  active=true;
  prepareBank();
  window.addEventListener("offline",disconnected);
  window.addEventListener("online",checkService);
  window.addEventListener("pagehide",coolLanguage);
  document.addEventListener("visibilitychange",visibility);
}
export function suspendLanguage(){
  if(!active||suspended)return;
  suspended=true;
  abortRequests();
}
export function flightReady(){
  return !onlineRadio||active&&heldUntil>Date.now()+2500&&status==="online"&&nextSession<=Date.now();
}
export async function reserveFlight(){
  if(!onlineRadio)return true;
  connect();
  suspended=false;
  if(!flightReady())await checkService();
  if(!active||suspended||document.hidden)return false;
  // A flight starts only with a confirmed seat. An unavailable service
  // must never select a different grader for this student's transmission.
  if(nextSession>Date.now()&&status==="online")setState("busy");
  return status==="online";
}
export function warmLanguage(){
  if(!onlineRadio||active&&!suspended)return;
  connect();
  suspended=false;
  if(flightReady())setState(status);
  else checkService();
}
function release(token){
  if(!token)return;
  // Browsers may drop a request on tab shutdown. The relay also expires
  // leases independently of pagehide, connectivity and background timers.
  fetch(endpoint+"release",{method:"POST",keepalive:true,credentials:"omit",
    mode:"cors",cache:"no-store",redirect:"error",referrerPolicy:"strict-origin",
    headers:{"Content-Type":"text/plain"},body:JSON.stringify({token})}).catch(()=>{});
}
export function coolLanguage(){
  if(!active)return;
  active=false;suspended=false;
  failures=0;heldUntil=0;
  abortRequests();
  release(seat?.token);
  seat=session=null;
  window.removeEventListener("offline",disconnected);
  window.removeEventListener("online",checkService);
  window.removeEventListener("pagehide",coolLanguage);
  document.removeEventListener("visibilitychange",visibility);
  setState("idle");
}
function grant(data,kind){
  if(typeof data?.token!=="string"||!data.token.startsWith(kind+".")||
    !/^(?:v1|f1)\.[0-9]{10}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(data.token)||
    !Number.isInteger(data.ttl)||data.ttl<60||data.ttl>1800)throw new Error("offline");
  return {token:data.token,until:Date.now()+(data.ttl-30)*1000};
}
function touch(){
  // The server renews at most once per minute and holds a seat for three.
  // Treat it as uncertain a little early so long pauses recheck on resume.
  heldUntil=Date.now()+110000;
  setState("online");
}
function failure(e){
  const reason=e?.message;
  heldUntil=0;
  setState(["busy","full","limited"].includes(reason)?reason:"offline");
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
    if(path==="flight"&&[404,405].includes(response.status))return null;
    if(response.status===409)throw new Error("full");
    if(response.status===429&&path==="flight")throw new Error("limited");
    if(response.status===401&&token&&token===seat?.token){seat=session=null;heldUntil=0;}
    if(path==="session"&&response.status===429)nextSession=Date.now()+60000+Math.random()*15000;
    if((response.status===401||response.status===403)&&token&&token===session?.token)session=null;
    throw new Error(response.status===429?"busy":"offline");
  }
  if(response.headers.get("Content-Type")?.split(";")[0]!=="application/json")throw new Error("offline");
  return response.json();
}
async function access(){
  if(session&&session.until>Date.now())return session.token;
  if(pendingSession)return pendingSession.promise;
  if(Date.now()<nextSession)throw new Error("busy");
  const job=pendingSession={controller:new AbortController()};
  const limit=setTimeout(()=>job.controller.abort(),2200);
  job.promise=request("session",job.controller.signal,seat?.token,{scope:"radio-intent"}).then(data=>{
    if(pendingSession!==job)throw new Error("offline");
    nextSession=0;
    session=grant(data,"v1");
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
  if(!active||suspended||document.hidden||flightRequest)return;
  if(navigator.onLine===false){disconnected();return;}
  if(probe)return probe.promise;
  const job=probe={controller:new AbortController()};
  const signal=job.controller.signal,limit=setTimeout(()=>job.controller.abort(),3600);
  job.promise=(async()=>{
    try{
      if(!legacy&&(!seat||seat.until<Date.now()+120000)){
        let data=null;
        const renew=seat&&seat.until>Date.now()?seat.token:null;
        try{data=await request("flight",signal,renew,scope);}
        catch(e){
          // Older gateways have neither this route nor CORS on unknown paths.
          if(e?.name!=="TypeError"||signal.aborted||renew)throw e;
        }
        if(probe!==job){
          if(data?.token&&!renew)release(data.token);
          return;
        }
        if(data!==null){
          const next=grant(data,"f1");
          if(!renew)session=null;
          seat=next;touch();return;
        }
        legacy=true;
      }
      const token=legacy?await access():seat.token;
      if(probe!==job)return;
      const data=await request("health",signal,token);
      if(data?.service!=="squawk-radio"||data.version!==1||data.ready!==true)throw new Error("offline");
      if(probe===job)touch();
    }catch(e){
      if(probe===job)failure(e);
    }finally{
      clearTimeout(limit);
      if(probe===job)probe=null;
    }
  })();
  return job.promise;
}
const connected=()=>navigator.onLine!==false&&status==="online"&&(legacy||!!seat)&&nextSession<=Date.now();
export function canCheckCall(){
  return active&&!suspended&&!document.hidden&&!flightRequest&&status!=="full"&&status!=="limited"&&(!!lookup||recent.size>0||connected());
}
// A null response is never a grade. The receiver pauses for explicit retry.
// Budget for a full room queue (15 s), model and login time, plus transit.
export async function classify(sentence,signal){
  if(!canCheckCall()||signal?.aborted||typeof sentence!=="string"||!sentence.trim()||
     sentence.length>490||/[^a-z ]/.test(sentence))return null;
  const local=known(sentence);
  if(local)return local;
  if(!connected())return null;
  probe?.controller.abort();
  probe=null;
  const before=generation,job=flightRequest={controller:new AbortController()};
  const stop=()=>job.controller.abort();
  const limit=setTimeout(stop,21000);
  signal?.addEventListener("abort",stop,{once:true});
  const current=()=>generation===before&&flightRequest===job&&!signal?.aborted;
  try{
    const token=await access();
    if(!current()||job.controller.signal.aborted)return null;
    const data=await request("intent",job.controller.signal,token,{sentence});
    if(!valid(data)||job.controller.signal.aborted)throw new Error("offline");
    if(!current())return null;
    remember(sentence,data);
    touch();
    return data;
  }catch(e){
    if(current())failure(e);
    return null;
  }finally{
    clearTimeout(limit);
    signal?.removeEventListener("abort",stop);
    if(flightRequest===job)flightRequest=null;
  }
}
