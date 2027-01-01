// Alternative whole utterances already found by the acoustic search.
// No aircraft list or expected answer enters the worker. Send these only
// for a live transmission. Drill and mic checks get the unaided result.
export function callBeams(words,passes){
  const candidates=new Map();
  for(let i=0;i<passes.length;i++){
    const beam=passes[i];
    for(const {key,total} of beam){
      if(total<beam[0].total*.008)break;
      if(!key)continue;
      let item=candidates.get(key);
      if(!item){
        item={text:Array.from(key,c=>words[c.charCodeAt(0)]).join(" "),scores:Array(passes.length).fill(0)};
        candidates.set(key,item);
      }
      item.scores[i]=total;
    }
  }
  return [...candidates.values()];
}
