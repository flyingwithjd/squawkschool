// One inventory for the preflight button and the recognizer. A cache
// inspection reads request keys only. The worker verifies bytes on use.
export const cacheName="sqs-pilot-p1";
export const files={
  "mel.bin": {"size": 83840, "sha256": "e9075e102dff315a304f989a325758fc8d37cb44d096b080e472b12983221b20"},
  "phrases-v8.bin": {"size": 351542, "sha256": "376d6f8b9fa8de15cd3635a2eb70f6047acb4fc131fbd36ab4af1a25c8a65733"},
  "words-v10.bin": {"size": 446552, "sha256": "cc73df96a8ce0dc234ad6f30e008a7086775106de27ae9d0b67a23a221c45acb"},
  "speech-v13.bin": {"size": 1975, "sha256": "b82d9b88b8b239b8aed81a0336e31133fa2d605712d3c17febf573f2a76371e8"},
  "restart-v16.bin": {"size": 2117, "sha256": "ba06e1532a4cf82d408f152d762926d18e8cdeaac2e9a072177e4c55c36d806f"},
  "head-v9.bin": {"size": 2213252, "sha256": "cd58ba2a60c569d77932067f01545fcf5a2746637e27c9a08cae6b2845620d1e"},
  "pilot.bin": {"size": 51919801, "sha256": "72b99ae941eeff8d1e872a215116eccdc0928227addd3443a9264f4cd7a51401"},
  "runtime.bin": {"size": 3086571, "sha256": "23948dae70173a7697c121249f4ebd05af83025a8775d3c294108136f144553f"}
};
export const downloadSize=Object.values(files).reduce((sum,file)=>sum+file.size,0);
export function modelURL(file){
  const url=new URL("../asr/p1/"+file,import.meta.url);
  if(file==="head-v9.bin"||file==="phrases-v8.bin"||file==="words-v10.bin"||file==="speech-v13.bin"||file==="restart-v16.bin")url.searchParams.set("rev",files[file].sha256);
  return url.href;
}

// Store model files only. Reuse earlier Cache Storage downloads on every
// browser. In private WebKit tabs that cache can vanish on navigation, so
// keep new files in IndexedDB there. Each file has one backing store.

const ua=globalThis.navigator?.userAgent||"";
const webkit=/AppleWebKit/.test(ua)&&!/(?:Chrome|Chromium|Edg|OPR)\//.test(ua);
async function run(method,...args){
  const db=await new Promise((resolve,reject)=>{
    const request=indexedDB.open(cacheName,1);
    let late=false;
    const timer=setTimeout(()=>{late=true;reject(Error("Speech storage timeout"));},4000);
    request.onupgradeneeded=()=>request.result.createObjectStore("weights");
    request.onsuccess=()=>{
      clearTimeout(timer);
      if(late)request.result.close();else resolve(request.result);
    };
    request.onerror=()=>{clearTimeout(timer);reject(request.error);};
  });
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction("weights",method==="get"||method==="getAllKeys"?"readonly":"readwrite");
      const op=tx.objectStore("weights")[method](...args);
      tx.oncomplete=()=>resolve(op.result);
      tx.onabort=tx.onerror=()=>reject(tx.error);
    });
  }finally{db.close();}
}

export async function storedModels(){
  const keys=new Set();
  let cache;
  try{
    cache=await caches.open(cacheName);
    for(const req of await cache.keys())keys.add(req.url);
  }catch{}
  if(webkit||!cache)try{for(const key of await run("getAllKeys"))keys.add(key);}catch{}
  return keys;
}
export async function modelStore(){
  let cache;
  try{cache=await caches.open(cacheName);}catch{}
  const database=webkit||!cache;
  return {
    async read(key){
      try{
        const hit=await cache?.match(key);
        if(hit)return hit;
      }catch{}
      if(database)try{
        const value=await run("get",key);
        if(value instanceof Uint8Array)return value;
      }catch{}
    },
    async save(key,bytes){
      if(database)try{
        await run("put",bytes,key);
        return true;
      }catch{}
      if(cache)try{await cache.put(key,new Response(bytes));return true;}catch{}
      return false;
    },
    async forget(key){
      try{await cache?.delete(key);}catch{}
      if(database)try{await run("delete",key);}catch{}
    }
  };
}
