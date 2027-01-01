// The graph outputs silence. Batch input for a level meter at ~30 Hz
// without playing the microphone through the student's speakers.
class MicFrames extends AudioWorkletProcessor {
  constructor(){
    super();
    this.length=Math.ceil(sampleRate*.032);
    this.buf=new Float32Array(this.length);
    this.pos=0;
  }
  process(inputs){
    const samples=inputs[0]?.[0];
    if(!samples)return true;
    let at=0;
    while(at<samples.length){
      const n=Math.min(samples.length-at,this.length-this.pos);
      this.buf.set(samples.subarray(at,at+n),this.pos);
      at+=n;
      this.pos+=n;
      if(this.pos===this.length){
        this.port.postMessage(this.buf,[this.buf.buffer]);
        this.buf=new Float32Array(this.length);
        this.pos=0;
      }
    }
    return true;
  }
}
registerProcessor("squawk-mic-frames",MicFrames);
