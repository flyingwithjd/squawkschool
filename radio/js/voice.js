// Optional local playback. Never write audio to storage or transmit it to a server.
export function localClips() {
  const clips=new Map();
  let counter=0;
  function clear() {
    for(const url of clips.values())URL.revokeObjectURL(url);
    clips.clear();
  }
  function attach(player,id) {
    const url=clips.get(id);
    if(url){player.src=url;player.hidden=false}
  }
  function keep(blob) {
    const id=++counter;
    clips.set(id,URL.createObjectURL(blob));
    return id;
  }
  function discard(id) {
    const url=clips.get(id);
    if(url){URL.revokeObjectURL(url);clips.delete(id)}
  }
  return {clear,attach,keep,discard};
}

// Show only the part where actual decodes differ. Include a word of
// context on each side for a repeated digit or an inserted/omitted word.
// Selecting a reading replaces the whole call, never splices two guesses.
export function readingDifference(original,alternative) {
  const a=original.split(" "),b=alternative.split(" ");
  let start=0,end=0;
  const n=Math.min(a.length,b.length);
  while(start<n && a[start]===b[start])start++;
  while(end<n-start && a[a.length-1-end]===b[b.length-1-end])end++;
  const span=words=>words.slice(Math.max(start-1,0),words.length-Math.max(0,end-1)).join(" ");
  return {from:span(a),to:span(b)};
}
