// Use only short identification fragments. Neither pilot can introduce
// a clearance, runway, airport or instruction into the student's flight.
const fragments=["rt6a50688dbd71c515","rt50d0e3f54566e71f"];

// Mix two amplitude-modulated signals at their difference frequency. A real
// receiver detects the envelope of the sum. When signal strengths are close
// the beat masks the words. Let one transmitter drop out before the other.
export function receiverMix(c,first,second,variant=0) {
  const hz=c.sampleRate;
  const a=first.getChannelData(0),b=second.getChannelData(0);
  const offset=Math.round((variant ? .07 : .13)*hz);
  const limit=Math.min(a.length,Math.round(hz*1.65));
  const length=limit+Math.round(.08*hz);
  const buffer=c.createBuffer(1,length,hz),samples=buffer.getChannelData(0);
  const tau=2*Math.PI,cut=f=>1-Math.exp(-tau*f/hz);
  const high=cut(3100),low=cut(335),flutter=cut(34);
  const start=offset/hz,end=Math.min((offset+b.length)/hz-.01,variant ? .98 : .82);
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  let seed=761+variant,phase=0,waver=0,band=0,dc=0,hiss=0,noise=0;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1;
  for(let i=0;i<length;i++){
    const t=i/hz;
    const gate=smooth(t/.012)*smooth((limit-i)/(.024*hz));
    const collision=smooth((t-start)/.017)*smooth((end-t)/.045);
    waver+=flutter*(random()-waver);
    const carrier=(variant?597:954)+waver*168+24*Math.exp(-Math.max(t-start,0)*32);
    phase+=tau*carrier/hz;
    const x=Math.max(.06,1+1.2*(a[i]||0));
    const dip=(t-start-(variant ? .54 : .26))/(variant ? .11 : .065);
    const strength=(variant ? .57 : .83)*(1-.74*Math.exp(-dip*dip)+2.5*waver);
    const y=collision*Math.max(.14,strength)*Math.max(.06,1+2.5*(b[i-offset]||0));
    const envelope=Math.sqrt(Math.max(0,x*x+y*y+2*x*y*Math.cos(phase)));
    // Reduce the piercing carrier relative to speech and limit peaks. A short
    // rise in receiver hiss at the end simulates the squelch closing.
    const speech=(envelope-1)/(1+collision*3.9)+collision*(.38*(a[i]||0)+.43*(b[i-offset]||0));
    const tail=Math.exp(-Math.abs(i-limit)/(.019*hz));
    noise+=high*(random()-noise);
    hiss+=low*(noise-hiss);
    const level=(.021+.045*collision+.13*tail)*Math.sqrt(hz/24000);
    band+=high*(speech*gate-band);
    dc+=low*(band-dc);
    const fade=smooth(t/.005)*smooth((length-1-i)/(.025*hz));
    samples[i]=fade*.29*Math.tanh(1.7*(band-dc+(noise-hiss)*level));
  }
  return buffer;
}

export async function overlapExamples(c,signal){
  const [a,b]=await Promise.all(fragments.map(async id=>{
    const response=await fetch(new URL("../audio/takes/"+id+".mp3",import.meta.url),{signal});
    if(!response.ok)throw Error("Missing traffic voice");
    return c.decodeAudioData(await response.arrayBuffer());
  }));
  return [receiverMix(c,a,b),receiverMix(c,b,a,1)];
}

// Decide once per new prompt, never on retries or while the student is
// clarifying a call. A normal flight starts quietly. 'next' is a deliberate
// one-shot instructor demonstration, including on a single-call exercise.
export function overlapGate(random=Math.random){
  const tried=new Set();
  let nextAllowed=1,events=0;
  return (mode,step,successful)=>{
    if(!step || mode==="off" || tried.has(step))return false;
    tried.add(step);
    if(mode==="next")return true;
    const busy=mode==="busy";
    if(events>=(busy?3:1) || successful<nextAllowed || random()>=(busy ? .24 : .08))return false;
    events++;
    nextAllowed=successful+3;
    return true;
  };
}
