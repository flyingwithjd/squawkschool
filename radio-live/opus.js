// The live pack contains one short mono Opus stream per file. Read the
// actual sample count for the silent COM clock and for pre-Opus Safari.
// Opus granule positions always use 48 kHz, including wideband speech.
const hz=48000;
export function opusTrack(bytes){
  const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const packets=[];
  let end=0,total=0,final=false;
  const bad=()=>{throw Error("Invalid radio recording");};
  for(let page=0;page<bytes.length;page=end){
    if(final||page+27>bytes.length||data.getUint32(page)!==0x4f676753||bytes[page+4]!==0)bad();
    const flags=bytes[page+5],count=bytes[page+26];
    // Our encoder closes packets on each page. Unfamiliar interleaved
    // streams or continuation pages are not a live radio take.
    if(flags&1||!count||page+27+count>bytes.length)bad();
    end=page+27+count;
    let start=end;
    for(let i=0;i<count;i++){
      const length=bytes[page+27+i];
      end+=length;
      if(end>bytes.length)bad();
      if(length===255)continue;
      packets.push(bytes.subarray(start,end));
      start=end;
    }
    if(start!==end)bad();
    if(flags&4){
      if(data.getUint32(page+10,true)!==0)bad();
      total=data.getUint32(page+6,true);
      final=true;
    }
  }
  const [header,comments,...frames]=packets;
  if(header?.length!==19||!comments||!frames.length||!final||
     String.fromCharCode(...header.subarray(0,8))!=="OpusHead"||
     String.fromCharCode(...comments.subarray(0,8))!=="OpusTags"||
     header[8]!==1||header[9]!==1||header[16]||header[17]||header[18])bad();
  const skip=header[10]+256*header[11];
  // A fixed 40 ms packet size also puts a bound on buffer allocation.
  if(total<=skip||total>frames.length*1920||total<=(frames.length-1)*1920)bad();
  return {skip,samples:total-skip,frames};
}

const unsupported=new WeakSet();
export async function decodeOpus(context,encoded){
  const {frames,samples,skip}=opusTrack(new Uint8Array(encoded));
  const length=Math.round(samples*context.sampleRate/hz);
  if(!unsupported.has(context)){
    try{
      const part=await context.decodeAudioData(encoded.slice(0));
      if(part.numberOfChannels===1&&Math.abs(part.length-length)<=1)return part;
    }catch{/* Older WebKit can play MP3 but may not decode Ogg Opus. */}
  }
  // Local libopus, loaded only if the browser cannot play the file
  // gaplessly. Each decode owns its state, including simultaneous
  // loads of a callsign and instruction. No network service or TTS.
  await import("./vendor/opus-decoder-0.7.12.min.mjs");
  const decoder=new globalThis["opus-decoder"].OpusDecoder({channels:1});
  try{
    await decoder.ready;
    const result=decoder.decodeFrames(frames);
    const pcm=result.channelData[0].subarray(skip,skip+samples);
    if(result.errors.length||result.sampleRate!==hz||pcm.length!==samples)
      throw Error("Cannot decode radio recording");
    const part=context.createBuffer(1,length,context.sampleRate);
    if(context.sampleRate===hz)part.copyToChannel(pcm,0);
    else{
      // The encoder limits speech to 8 kHz. Resample the decoded
      // 48 kHz signal to the device rate before joining a callsign.
      const dest=part.getChannelData(0),step=hz/context.sampleRate;
      for(let i=0;i<length;i++){
        const x=i*step,j=Math.floor(x);
        dest[i]=pcm[j]+(x-j)*((pcm[j+1]??pcm[j])-pcm[j]);
      }
    }
    unsupported.add(context);
    return part;
  }finally{decoder.free();}
}
