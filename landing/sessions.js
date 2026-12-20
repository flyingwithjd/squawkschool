// A local log keeps the portable build playable with storage disabled.
function flightLog(storage,generation) {
  // A scoring reset starts a fresh log without touching older builds or settings.
  const suffix='.g'+generation
  const dailyKey=day=>'landing-lab.daily.'+day+suffix
  const memory=new Map()
  const read=day=>{
    const state=memory.get(day) || {used:0,best:0}
    try {
      const saved=JSON.parse(storage?.getItem(dailyKey(day)) || 'null')
      if(saved && Number.isInteger(saved.used) && saved.used>=0 && saved.used<=3 &&
         Number.isInteger(saved.best) && saved.best>=0 && saved.best<=1000) {
        state.used=Math.max(saved.used,state.used)
        state.best=Math.max(saved.best,state.best)
      }
    } catch { /* Unavailable storage or an invalid record. */ }
    return state
  }
  function write(day,state){
    memory.set(day,state)
    try { storage?.setItem(dailyKey(day),JSON.stringify(state)) } catch { /* Memory only. */ }
  }
  function begin(day){
    const state=read(day)
    if(state.used>=3)return null
    state.used++
    write(day,state)
    return state.used
  }
  function finish(day,score){
    const state=read(day)
    state.best=Math.max(state.best,score)
    write(day,state)
    return state.best
  }
  // A star belongs to an unassisted full approach, including the stop.
  let nightRecord=0
  const nightKey='landing-lab.notch.best'+suffix
  function nightBest(){
    try {
      const saved=Number(storage?.getItem(nightKey))
      if(Number.isInteger(saved) && saved>=200 && saved<=1000)nightRecord=Math.max(nightRecord,saved)
    } catch { /* Memory only. */ }
    return nightRecord
  }
  function finishNight(f,score,assisted){
    if(!f.env.night || f.start!=='final' || assisted || !f.ended || f.reason || f.speed!==0 || !score)return false
    if(f.departure || f.settledTime<1 || !f.wheels.left.down || !f.wheels.right.down || !f.wheels.nose.down)return false
    if(score>nightBest()){
      nightRecord=score
      try { storage?.setItem(nightKey,String(score)) } catch { /* Memory only. */ }
    }
    return true
  }
  return {read,begin,finish,nightBest,finishNight}
}
if(typeof module!=='undefined')module.exports=flightLog
