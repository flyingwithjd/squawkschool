// Install a few calibrated word logits in the verified P10 projection.
// Like the other model assets, both inputs have pinned SHA-256 digests.
// No expected callsign, flight context, or additional network inference.
export function tuneSpeech(head,update){
  const data=new DataView(update.buffer,update.byteOffset,update.byteLength);
  const width=1375,channels=256,weights=1231243,bias=2639267,header=22;
  const stride=2+4*(channels+1);
  const mismatch=()=>{throw Error("Speech update mismatch")};
  if(data.byteLength<header||data.getUint32(0)!==0x53515231||
     data.getUint16(4,true)!==width||data.getUint16(6,true)!==channels||
     head.byteLength!==3060737||data.getUint32(8,true)!==head.byteLength||
     data.getUint32(12,true)!==weights||data.getUint32(16,true)!==bias)mismatch();
  const count=data.getUint16(20,true);
  const rows=[622,869]; // triple and double, in vocabulary order
  if(count!==rows.length||update.length!==header+stride*count)mismatch();
  for(let i=0;i<count;i++){
    if(data.getUint16(header+i*stride,true)!==rows[i])mismatch();
  }
  // ONNX stores the weights by input channel, so scatter this one row.
  let start=header+2;
  for(const id of rows){
    let p=start;
    for(let i=0;i<channels;i++,p+=4){
      head.set(update.subarray(p,p+4),weights+4*(width*i+id));
    }
    head.set(update.subarray(p,p+4),bias+4*id);
    start+=stride;
  }
  return head;
}
