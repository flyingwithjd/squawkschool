// The fragment and the .squawk file carry the same bytes. A recording
// contains only pilot commands and simulation metadata. The viewer builds
// the trajectory and crash with its own trusted simulation code.
// Stable replay IDs are append-only and independent of the picker order.
const courses=['easy','medium','hard','impossible','engine','river']
export const version=1 // Bump for incompatible physics, field geometry or encoding.
const maxTicks=120*120
export const maxBytes=128*1024
const invalid='This replay is incomplete or damaged. Ask for the original .squawk file.'
const incompatible='This replay needs a different version of Landing Challenge.'
function check(value,message=invalid){
  if(!value)throw new Error(message)
}

// Detect accidental truncation or edits. Scores must be recomputed from inputs.
function checksum(bytes){
  let sum=0x811c9dc5
  for(const byte of bytes)sum=Math.imul(sum^byte,16777619)
  return sum>>>0
}
const signed=n=>n<0?-2*n-1:2*n
const unzigzag=n=>n&1?-(n+1)/2:n/2

export async function encode(f,tape,kind){
  const course=courses.indexOf(f.env.difficulty)
  check(f.ended && course>=0 && tape.steps>0 && tape.steps<=maxTicks)
  // Bit 0 is a storm strike. Bits 1–3 select High Mesa's historical
  // pedal, slip and yaw models. Bit 4 adds those controls on every course.
  // Bit 5 selects the revised rudder response during rollout and the new
  // approach and landing grades, including flights with centered pedals.
  check(!f.directStrike || f.env.difficulty==='hard')
  check(!f.manualRudder || f.pedalModel || f.env.difficulty==='medium')
  check(!f.slipModel || f.manualRudder)
  check(!f.mesaV2 || f.slipModel)
  check(!f.pedalModel || f.mesaV2)
  check(!f.rolloutV2 || f.pedalModel)
  const flags=(f.directStrike?1:0)|(f.manualRudder?2:0)|(f.slipModel?4:0)|
    (f.mesaV2?8:0)|(f.pedalModel?16:0)|(f.rolloutV2?32:0)
  const data=[83,81,version,course,kind==='demo'?1:kind==='assisted'?2:0,flags]
  function integer(n){
    while(n>=128){data.push(128|(n&127));n>>>=7}
    data.push(n)
  }
  // Keep the competition generation with the controls, so an older tab
  // cannot publish a flight after a reset. Earlier tapes have no field.
  if(f.rolloutV2){
    check(Number.isInteger(f.recordGeneration) && f.recordGeneration>0 && f.recordGeneration<=0xffffffff)
    integer(f.recordGeneration)
  }
  integer(f.env.stormSeed??0)
  integer(tape.steps)
  integer(tape.demoSteps)
  // A small end check catches physics drift before showing the wrong flight.
  integer(signed(Math.round(f.s*10)))
  integer(signed(Math.round(f.x*10)))
  integer(checksum(new TextEncoder().encode(f.reason)))
  // Hold the last input between changes. Small corrections and short runs
  // take one byte per axis and one for the elapsed number of physics ticks.
  let tick=0,pull=0,turn=0,rudder=0
  for(const move of tape.changes){
    const delta=move.tick-tick
    if(f.manualRudder){
      // A held pedal costs no extra bytes. Store changes as signed 16-bit
      // samples to stay under 128 KiB even at 120 updates/s for two minutes.
      const changed=move.rudder!==rudder
      integer(2*delta+Number(changed))
      if(changed){
        rudder=move.rudder
        data.push(rudder&255,(rudder>>8)&255)
      }
    }else integer(delta)
    integer(signed(move.pull-pull))
    integer(signed(move.turn-turn))
    tick=move.tick;pull=move.pull;turn=move.turn
  }
  const bytes=new Uint8Array(data.length+4)
  bytes.set(data)
  new DataView(bytes.buffer).setUint32(data.length,checksum(data),true)
  // Long, smooth corrections often repeat the same small deltas. Compress
  // once, on export, with a plain delta stream for short or older clients.
  if(bytes.length>128 && typeof CompressionStream==='function'){
    const stream=new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))
    const compressed=new Uint8Array(await new Response(stream).arrayBuffer())
    if(compressed.length<bytes.length)return compressed
  }
  return bytes
}

export function token(bytes){
  let s=''
  for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export function fromToken(text){
  check(text.length<=Math.ceil(maxBytes*4/3) && text.length%4!==1 && /^[\w-]+$/.test(text))
  const raw=atob(text.replaceAll('-','+').replaceAll('_','/'))
  const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0))
  check(token(bytes)===text)
  return bytes
}

// Limit expanded data as it arrives, before allocating commands or running
// the simulation. Files and URL fragments have the same size and tick caps.
async function expand(bytes){
  check(typeof DecompressionStream==='function','Open this compressed replay in a newer browser.')
  const output=new Uint8Array(maxBytes)
  let length=0
  try{
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    const reader=stream.getReader()
    while(true){
      const {done,value}=await reader.read()
      if(done)return output.subarray(0,length)
      if(length+value.length>maxBytes){
        await reader.cancel()
        throw new Error(invalid)
      }
      output.set(value,length)
      length+=value.length
    }
  }catch{throw new Error(invalid)}
}

export async function decode(bytes){
  check(bytes.length>=16 && bytes.length<=maxBytes)
  if(bytes[0]===31 && bytes[1]===139)bytes=await expand(bytes)
  check(bytes.length>=16 && bytes[0]===83 && bytes[1]===81)
  check(bytes[2]===version,incompatible)
  const end=bytes.length-4
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  check(checksum(bytes.subarray(0,end))===view.getUint32(end,true))
  let pos=6
  function integer(){
    let n=0
    for(let shift=0;shift<=28;shift+=7){
      check(pos<end)
      const b=bytes[pos++]
      check(shift<28 || b<=15)
      n+=(b&127)*2**shift
      if(b<128)return n
    }
  }
  const course=courses[bytes[3]],kind=['manual','demo','assisted'][bytes[4]],flags=bytes[5]
  const strike=flags&1,manualRudder=!!(flags&2),slipModel=!!(flags&4)
  const mesaV2=!!(flags&8),pedalModel=!!(flags&16),rolloutV2=!!(flags&32)
  const recordGeneration=rolloutV2?integer():undefined
  const seed=integer(),steps=integer(),demoSteps=integer()
  check(course && kind && flags<=63 && (course==='hard'||(!seed&&!strike)))
  check(!manualRudder || pedalModel || course==='medium')
  check(!slipModel || manualRudder)
  check(!mesaV2 || slipModel)
  check(!pedalModel || mesaV2)
  check(!rolloutV2 || (pedalModel && recordGeneration>0))
  check(steps>0 && steps<=maxTicks && demoSteps<=steps)
  check(kind==='demo'?demoSteps===steps:kind==='assisted'||demoSteps===0)
  const s=unzigzag(integer())/10,x=unzigzag(integer())/10,reason=integer()
  const changes=[]
  let tick=0,pull=0,turn=0,rudder=0
  while(pos<end){
    const code=integer()
    const delta=manualRudder ? code>>>1 : code
    if(manualRudder && (code&1)){
      check(pos+2<=end)
      rudder=view.getInt16(pos,true)
      pos+=2
      check(Math.abs(rudder)<=32767)
    }
    tick+=delta
    pull+=unzigzag(integer());turn+=unzigzag(integer())
    check((delta>0||!changes.length) && tick>=demoSteps && tick<steps)
    check(Math.abs(pull)<=32767 && Math.abs(turn)<=32767)
    changes.push({tick,pull:pull/32767,turn:turn/32767,rudder:rudder/32767})
  }
  return {course,kind,seed,strike,manualRudder,slipModel,mesaV2,pedalModel,rolloutV2,recordGeneration,
    steps,demoSteps,s,x,reason,changes}
}

export function reconstruct(recording,sim,replay){
  const {course,kind,seed,strike,steps,demoSteps,s,x,reason,changes}=recording
  const f=sim.initial('final',sim.practice(course,seed,recording.recordGeneration??0),recording.slipModel,!!recording.mesaV2,!!recording.pedalModel)
  // Select the original handling and grading before the first sample.
  // Older simulators cannot reproduce a flight with the new rollout.
  if(recording.rolloutV2){
    check(f.rolloutV2 && recording.recordGeneration<=f.recordGeneration,incompatible)
    f.recordGeneration=recording.recordGeneration
  }else{
    delete f.rolloutV2
    delete f.recordGeneration
  }
  if(recording.manualRudder && !recording.slipModel)f.manualRudder=true
  if(strike)f.directStrike=sim.directStrike(f.env.storm,0)
  const history=[]
  replay?.record(history,f)
  let at=0,input={pull:0,turn:0,rudder:0}
  for(let tick=0;tick<steps;tick++){
    check(!f.ended,incompatible)
    if(changes[at]?.tick===tick)input=changes[at++]
    sim.advance(f,tick<demoSteps?sim.demo(f):input,sim.dt)
    replay?.record(history,f)
  }
  check(f.ended && Math.abs(f.s-s)<.1 && Math.abs(f.x-x)<.1 &&
    checksum(new TextEncoder().encode(f.reason))===reason,incompatible)
  return {f,history,kind}
}

// Load the export controls only when a pilot asks to share.
export function shareActions(button,bytes,url,name){
  const $=id=>document.getElementById(id)
  url.hash='replay='+token(bytes)
  const panel=document.createElement('div')
  panel.className='share-panel'
  panel.innerHTML='<p role="status"></p><input aria-label="Replay link" readonly hidden>'+
    '<button id="copy-replay" class="primary">Copy link</button>'+
    '<button id="save-replay">Save file</button>'+
    '<button id="cancel-share" class="icon" aria-label="Close sharing">×</button>'
  const options=button.parentElement, actions=[...options.children]
  options.replaceChildren(panel)
  const status=panel.querySelector('p'),link=panel.querySelector('input')
  const size=bytes.length<1024?bytes.length+' bytes':(bytes.length/1024).toFixed(1)+' KB'
  status.textContent=size+' · Anyone with the link and school access can watch.'+
    (url.href.length>2000?' If your app cuts the link short, send the file.':'')
  $('copy-replay').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(url.href)
      status.textContent='Replay link copied.'
      link.hidden=true
    }catch{
      link.value=url.href
      link.hidden=false
      link.focus()
      link.select()
      status.textContent='Copy the selected link to share this flight.'
    }
  }
  $('save-replay').onclick=()=>{
    const a=document.createElement('a')
    a.download=name.toLowerCase().replaceAll(' ','-')+'-replay.squawk'
    a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    status.textContent='Choose Open replay on the courses page to watch the file.'
  }
  $('cancel-share').onclick=()=>{
    options.replaceChildren(...actions)
    button.focus()
  }
  $('copy-replay').focus()
}
