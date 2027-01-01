import {decodeOpus} from "./opus.js?v=557c2abf23";
import {quiet} from "./quiet.js?v=557c2abf23";

function savedTicks(plan){
  let ticks=0;
  for(let i=1;i<plan.length;i+=2)ticks+=plan[i];
  return ticks;
}
export function onAirMs(id,ms){
  const plan=quiet[id];
  return plan&&ms?ms-savedTicks(plan)*5:ms;
}

// Offline measurements are tied to the exact recording. Shorten only the
// marked interior of pauses. Convert cumulative offsets once so individual
// rounding errors at 44.1 kHz cannot drift during a long broadcast.
export function paceTake(context,part,id){
  const cuts=quiet[id];
  if(!cuts||part.numberOfChannels!==1)return part;
  const hz=part.sampleRate,at=t=>Math.round(t*hz/200);
  const length=part.length-at(savedTicks(cuts));
  if(length<=0||at(cuts.at(-2)+cuts.at(-1))>=part.length)return part;
  const output=context.createBuffer(1,length,hz);
  const source=part.getChannelData(0),dest=output.getChannelData(0);
  const taper=Math.round(hz*.002);
  let pos=0,beg=0,removed=0;
  for(let i=0;i<cuts.length;i+=2){
    const end=at(cuts[i]),len=end-beg;
    dest.set(source.subarray(beg,end),pos);
    if(i)for(let j=0;j<taper;j++)dest[pos+j]*=j/taper;
    pos+=len;
    const next=removed+cuts[i+1];
    beg=end+at(next)-at(removed);
    removed=next;
    for(let j=0;j<taper;j++)dest[pos-1-j]*=j/taper;
  }
  dest.set(source.subarray(beg),pos);
  for(let j=0;j<taper;j++)dest[pos+j]*=j/taper;
  return output;
}

// These full takes are 24 kHz mono MPEG-2 Layer III. Read the encoder’s
// delay and padding while the buffer still belongs to us (decodeAudioData
// can detach it). Never infer silence by looking for a quiet consonant.
export function sampleWindow(bytes){
  if(bytes.byteLength<201)return;
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  // The bank writes a small ID3 tag and one Info/Xing frame. Reject
  // unfamiliar encoders, metadata layouts and sampling frequencies.
  for(let i=13;i<=Math.min(512,bytes.length-144);i++){
    const tag=view.getUint32(i);
    if(tag!==0x496e666f&&tag!==0x58696e67)continue; // Info, Xing
    if(view.getUint16(i-13)!==0xfff3||(bytes[i-11]&12)!==4||
        (bytes[i-10]&192)!==192||view.getUint32(i+4)!==15)continue;
    const encoder=view.getUint32(i+120);
    if(encoder!==0x4c617663&&encoder!==0x4c414d45)continue; // Lavc, LAME
    const raw=576*view.getUint32(i+8);
    const gaps=view.getUint32(i+140)&0xffffff;
    const delay=gaps>>>12,samples=raw-delay-(gaps&4095);
    if(samples>0&&delay===576)return {raw,delay,samples};
  }
}

export async function decodeTake(context,encoded,id){
  const audio=await rawTake(context,encoded);
  return paceTake(context,audio,id);
}
async function rawTake(context,encoded){
  if(encoded.byteLength>=4&&new DataView(encoded).getUint32(0)===0x4f676753)return decodeOpus(context,encoded);
  const window=sampleWindow(new Uint8Array(encoded));
  const part=await context.decodeAudioData(encoded);
  if(!window||part.numberOfChannels!==1)return part;
  const convert=n=>Math.round(n*part.sampleRate/24000);
  // Some decoders already removed both ends. Only change the buffer
  // if its length is exactly that of the untrimmed MP3 frames.
  if(Math.abs(part.length-convert(window.raw))>1)return part;
  const from=convert(window.delay),length=convert(window.samples);
  if(!length||length+from>part.length)return part;
  const out=context.createBuffer(1,length,part.sampleRate);
  out.copyToChannel(part.getChannelData(0).subarray(from,from+length),0);
  return out;
}
