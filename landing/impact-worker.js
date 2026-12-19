// Keep worker dependencies on the same build as the Landing Challenge page.
'use strict'
importScripts('fields.js'+location.search,'flight.js'+location.search,'impact.js'+location.search)
self.onmessage=({data:{f,pose,event}})=>{
  const net=LandingImpact.build(pose,f.lightningHit,f.departure)
  const data=LandingImpact.simulate(net,f,pose,event)
  // The terrain closure is reconstructed in the renderer. Transfer the
  // compressed poses and break times without copying the clip.
  delete data.height
  const buffers=[data.track.buffer,data.follow.buffer,data.failure.buffer]
  if(data.panelTrack)buffers.push(data.panelTrack.buffer)
  self.postMessage(data,buffers)
}
