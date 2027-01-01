// The model expects 16 kHz mono. Preserve the original waveform at ordinary
// mic levels. A fixed gate alone loses quiet syllables, especially when a
// short number or call sign sits at either end of a transmission.
export function speechWindow(pcm){
  if(!(pcm instanceof Float32Array)||pcm.length>30*16000)throw Error('Duration');
  const energy=new Float64Array(Math.ceil(pcm.length/320));
  if(energy.length<8)return;
  for(let i=0;i<pcm.length;i+=320){
    let sum=0;
    const end=Math.min(i+320,pcm.length);
    for(let j=i;j<end;j++)sum+=pcm[j]*pcm[j];
    if(!Number.isFinite(sum))return;
    energy[i/320]=sum/320;
  }

  // Estimate a voiced level over 20 ms windows. A single push-to-talk
  // click should neither set the gain nor qualify a clip as speech.
  const levels=energy.slice().sort();
  // If the pilot held the button through a long pause, the loudest tenth
  // of the clip may still be mostly silent. Keep short calls in that case.
  let high=Math.sqrt(levels[Math.floor(levels.length*.9)]);
  const low=Math.sqrt(levels[Math.floor(levels.length*.1)]);
  if(high<.00025 || high<low*3.5)high=Math.sqrt(levels[levels.length-8]);
  let gain=1;
  if(high<.01){
    // Don't lift constant background hiss or a nearly silent recording.
    if(high<.00025 || high<low*3.5)return;
    gain=Math.min(96,.08/high);
  }

  let active=0,first=-1,last=0;
  const gate=(.002/gain)**2;
  for(let i=0;i<energy.length;i++){
    if(energy[i]>gate){
      if(first<0)first=i;
      active++;
      last=i;
    }
  }
  if(active<8)return;
  const speech=pcm.subarray(Math.max(first-10,0)*320,(last+11)*320);
  return gain===1?speech:speech.map(x=>x*gain);
}

// In a noisy recording, padding and tiny dropouts can sit far below
// the background in a filter band. Left alone, those frames dominate
// its variance. Limit only that low tail before mean/variance scaling.
// The 15th percentile is measured separately for each log-mel band.
export function limitFloor(data,start,work){
  const n=work.length;
  work.set(data.subarray(start,start+n));
  work.sort();
  const rank=(n-1)*.15,i=Math.floor(rank);
  const floor=work[i]+(rank-i)*(work[Math.min(i+1,n-1)]-work[i])-1.8;
  for(let j=start,end=start+n;j<end;j++)if(data[j]<floor)data[j]=floor;
}
