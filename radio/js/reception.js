// Seconds before the last audible peak of the recorded instruction. The
// address can be any length. A replacement recording without measured
// timings must fall back to the masked words on the device.
const gaps=new Map([
  ["takes/rt7c6009cdaa7f6ca9", {kind:"squawk",start:.881,end:.301}], // two six
  ["takes/rt71089c0971472320", {kind:"taxiway",start:.691,end:.287}], // Bravo
  ["takes/mt88f99081dee3d34f", {kind:"instruction",start:1.967,end:1.203}], // hold short, International
  ["takes/mta3051876f6a2162b", {kind:"instruction",start:1.911,end:1.033}]  // hold short, Regional
]);

const duration={squawk:.58,taxiway:.40,instruction:.76};
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);

// A short loss of signal. Hiss rises unevenly as the voice fades, the
// receiver gates shut, then the squelch opens just before speech returns.
// The middle contains no speech, even if the student slows the replay.
function fade(data,hz,start,count,kind) {
  const length=count/hz;
  let seed=kind==="instruction"?127:kind==="squawk"?2471:941;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1;
  const filter=f=>1-Math.exp(-2*Math.PI*f/hz);
  const hi=filter(3150),lo=filter(530),flutter=filter(64);
  const level=.22*Math.sqrt(hz/24000);
  const close=length*(kind==="taxiway"?.48:.36);
  const open=length-(kind==="instruction"?.10:.08);
  let fast=0,slow=0,band=0,waver=0,target=0,next=0;
  for(let i=0;i<count;i++){
    const t=i/hz;
    if(i>=next){
      next=i+Math.round(hz*(.011+.007*random()));
      target=.75+.42*random();
    }
    waver+=flutter*(target-waver);
    fast+=hi*(random()-fast);
    slow+=lo*(fast-slow);
    band+=hi*(fast-slow-band);
    const mix=smooth(t/.014)*smooth((length-t)/.012);
    const gate=1-.965*smooth((t-close)/.019)*(1-smooth((t-open)/.009));
    const hiss=level*band*gate*waver*(.64+.65*Math.exp(-t/.065));
    data[start+i]=data[start+i]*(1-mix)+mix*hiss;
  }
}

// Patch a copy before time stretching. The cached source, clear repeat,
// callsign, duration and every sample outside the gap stay intact.
export function interruptedCall(c,voice,take,kind){
  const cue=gaps.get(take);
  if(!cue || cue.kind!==kind)throw Error("Unaligned radio instruction");
  const hz=c.sampleRate;
  // Decoders differ by up to a few frames of MP3 padding. Anchor to
  // speech, so a decoder retaining padding cannot expose the first sound.
  const source=voice.getChannelData(0);
  let anchor=source.length-1;
  while(anchor>0 && Math.abs(source[anchor])<.04)anchor--;
  const start=anchor-Math.round(cue.start*hz);
  const end=anchor-Math.round(cue.end*hz);
  if(start<0 || end<=start)throw Error("Incomplete radio instruction");
  const buf=c.createBuffer(1,voice.length,hz);
  const data=buf.getChannelData(0);
  data.set(source);
  fade(data,hz,start,end-start,kind);
  return buf;
}

// System voices cannot be routed through Web Audio. Insert only the
// interference between two utterances, never synthesize the hidden digits.
export function deviceGap(kind,speed=1){
  return (duration[kind]||.33)/Math.max(.75,Math.min(1.15,speed));
}
export function receiverNoise(c,kind,seconds){
  const hz=c.sampleRate,buf=c.createBuffer(1,Math.round(seconds*hz),hz);
  fade(buf.getChannelData(0),hz,0,buf.length,kind);
  return buf;
}
