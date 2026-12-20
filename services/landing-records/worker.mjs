import {DurableObject} from 'cloudflare:workers'
import Landing from '../../landing/flight.js'
import {decode,encode,maxBytes,reconstruct} from '../../landing/recording.js'

const places=3
// Keep links to recently displaced flights working below the medal cutoff.
const retained=5
// Only direct links resolve older flights. Standings, cutoffs and writes
// are scoped to the generation compiled into the simulator.
const pedalOffset=1_000_000_000
const generation=Landing.recordGeneration
const active=`generation=${generation}`
const order='approach + landing DESC, id ASC'
// Only the fixed table names below enter SQL. Never interpolate a course key.
function board(table,offset){
  const list=`SELECT course, id+${offset} AS id, approach, landing, pilot,
    row_number() OVER (PARTITION BY course ORDER BY ${order}) AS rank
    FROM ${table} WHERE ${active}`
  // The comparison, upsert, pruning and rank lookup all run in one D1 batch.
  // Improving a personal best earns a new ID, so an earlier tie still wins
  // and a link to a displaced flight can never play its replacement.
  const update=`INSERT INTO ${table} (generation, course, approach, landing, pilot, pilot_key, fingerprint, replay)
    SELECT ${generation}, ?1, ?2, ?3, ?4, ?5, ?6, ?7
    WHERE (SELECT count(*) FROM ${table} WHERE ${active} AND course=?1 AND approach+landing >= ?2+?3) < ${places}
      AND NOT EXISTS (SELECT 1 FROM ${table} WHERE ${active} AND course=?1 AND fingerprint=?6)
    ON CONFLICT(generation,course,pilot_key) DO UPDATE SET id=excluded.id,
      approach=excluded.approach, landing=excluded.landing, pilot=excluded.pilot,
      fingerprint=excluded.fingerprint, replay=excluded.replay
    WHERE excluded.approach + excluded.landing > ${table}.approach + ${table}.landing`
  const prune=`DELETE FROM ${table} WHERE ${active} AND course=?1 AND id NOT IN
    (SELECT id FROM ${table} WHERE ${active} AND course=?1 ORDER BY ${order} LIMIT ${retained})`
  return {list,update,prune,offset,query:'SELECT pilot, replay FROM '+table+' WHERE course=?'}
}
const original=board('landing_records',2_000_000_000)
const expansion=board('expansion_records',3_000_000_000)
const standings=`SELECT * FROM (${original.list} UNION ALL ${expansion.list})
  WHERE rank<=${places} ORDER BY course, rank`
function boardFor(course){
  return ['easy','medium','hard','impossible'].includes(course)?original:expansion
}

function pilotName(header){
  if(header===null)return 'ANON'
  let name
  try{name=decodeURIComponent(header).normalize('NFC')}catch{return null}
  // Validate before trimming so encoded control characters cannot slip in.
  if(!/^[\p{L}\p{M}\p{N} .'’-]+$/u.test(name) || !/[\p{L}\p{N}]/u.test(name))return null
  name=name.trim()
  return [...name].length<=24?name:null
}

// Enforce the upload limit even when the client streams without a length.
async function readTape(request){
  if(Number(request.headers.get('Content-Length'))>maxBytes)return null
  const bytes=new Uint8Array(maxBytes)
  let size=0
  for await(const chunk of request.body){
    if(size+chunk.length>maxBytes)return null
    bytes.set(chunk,size)
    size+=chunk.length
  }
  return bytes.subarray(0,size)
}

async function verify(course,bytes){
  const data=await decode(bytes)
  if(data.course!==course || data.kind!=='manual' || data.strike)return null
  // Older tabs can finish a flight after the leaderboard has reset.
  if(!data.rolloutV2 || data.recordGeneration!==generation)
    return {error:'The leaderboard has reset. Refresh Landing Challenge and fly again to submit a new score.'}
  const {f}=reconstruct(data,Landing)
  const report=Landing.report(f)
  const approach=report.approach?.points,landing=report.landing?.points
  if(!approach || !landing)return null

  // Publish just the validated controls. Discard any client gzip metadata
  // and normalize the command encoding with the same codec as the viewer.
  const changes=[]
  let last={pull:0,turn:0,rudder:0}
  for(const move of data.changes){
    if(move.pull===last.pull && move.turn===last.turn && move.rudder===last.rudder)continue
    changes.push({tick:move.tick,pull:Math.round(move.pull*32767),turn:Math.round(move.turn*32767),
      rudder:Math.round(move.rudder*32767)})
    last=move
  }
  const replay=await encode(f,{steps:data.steps,demoSteps:0,changes},'manual')
  return {approach,landing,replay}
}

// One verifier per course. Keep the full 120 Hz flight simulation off the
// public read path and within the Durable Object CPU allowance on Workers Free.
export class CourseVerifier extends DurableObject {
  async submit(course,pilot,device,bytes){
    const flight=await verify(course,bytes).catch(()=>null)
    if(!flight)return {status:422,body:{error:'Submit a completed, unassisted landing on this course.'}}
    // Older clients display a 409 message directly in the publish dialog.
    if(flight.error)return {status:409,body:flight}
    const {approach,landing,replay}=flight
    const pilotKey=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(course+':'+device))
    const fingerprint=await crypto.subtle.digest('SHA-256',replay)
    const {DB}=this.env
    const {list,update,prune}=boardFor(course)
    const [write,,rows]=await DB.batch([
      DB.prepare(update).bind(course,approach,landing,pilot,pilotKey,fingerprint,replay),
      DB.prepare(prune).bind(course),
      DB.prepare(list+' AND course=? ORDER BY id DESC LIMIT 1').bind(course)
    ])
    if(!write.meta.changes)return {status:409,body:{error:'This flight is already listed or no longer beats the cutoff.'}}
    return {status:201,body:rows.results[0]}
  }
}

export default {
  async fetch(request,{DB,SITE_ORIGIN,COURSES,SUBMISSIONS}){
    const origin=request.headers.get('Origin')
    const headers={'Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'}
    const json=(body,status=200)=>Response.json(body,{status,headers})
    const error=(status,message)=>json({error:message},status)
    if(origin){
      if(!SITE_ORIGIN.split(',').includes(origin))return error(403,'Origin not allowed.')
      headers['Access-Control-Allow-Origin']=origin
    }
    const {pathname}=new URL(request.url)
    const match=/^\/records(?:\/([a-z]+)(?:\/([1-9]\d{0,14}))?)?$/.exec(pathname)
    const course=match?.[1],id=match?.[2]
    if(!match || (course && !Object.hasOwn(Landing.airports,course)))return error(404,'Unknown course.')
    if(request.method==='OPTIONS'){
      headers['Access-Control-Allow-Methods']='GET, POST'
      headers['Access-Control-Allow-Headers']='Content-Type, X-Pilot, X-Pilot-ID'
      return new Response(null,{status:204,headers})
    }
    if(request.method==='GET'){
      if(!course)return json((await DB.prepare(standings).all()).results)
      const {query,offset}=boardFor(course)
      let replay
      if(!id)replay=DB.prepare(query+' AND '+active+' ORDER BY '+order+' LIMIT 1').bind(course)
      else if(Number(id)>offset)replay=DB.prepare(query+' AND id=?').bind(course,Number(id)-offset)
      else if(offset===expansion.offset)return error(404,'No record yet.')
      else if(Number(id)>pedalOffset)replay=DB.prepare('SELECT pilot, replay FROM pedal_records WHERE course=? AND id=?').bind(course,Number(id)-pedalOffset)
      else replay=DB.prepare('SELECT pilot, replay FROM course_records WHERE course=? AND id=?').bind(course,Number(id))
      const row=await replay.first()
      if(!row)return error(404,'No record yet.')
      headers['Access-Control-Expose-Headers']='X-Pilot'
      headers['X-Pilot']=encodeURIComponent(row.pilot)
      headers['Content-Type']='application/octet-stream'
      return new Response(new Uint8Array(row.replay),{headers})
    }
    if(request.method!=='POST' || !course || id)return error(405,'Unsupported operation.')
    if(request.headers.get('Content-Type')!=='application/octet-stream')return error(415,'Expected a replay file.')
    const device=request.headers.get('X-Pilot-ID')
    if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(device))return error(400,'Missing or invalid pilot ID.')
    const pilot=pilotName(request.headers.get('X-Pilot'))
    if(!pilot)return error(400,'Use a pilot name of 1–24 characters with at least one letter or number.')
    if(!request.body)return error(400,'Missing replay.')
    if(SUBMISSIONS){
      const {success}=await SUBMISSIONS.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'})
      if(!success)return error(429,'Please wait a minute before submitting another flight.')
    }
    const bytes=await readTape(request)
    if(!bytes)return error(413,'Replay too large.')
    const result=await COURSES.getByName(course).submit(course,pilot,device.toLowerCase(),bytes)
    return json(result.body,result.status)
  }
}
