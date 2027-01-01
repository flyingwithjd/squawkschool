// The acoustic projection has its own independent output for each new
// word. Only the statistical phrase scorer shares classes with older
// words. A class ID is never substituted into a transcript.
const groups={
  summit:"liberty",hint:"help",complete:"done",completed:"done",finished:"done",finish:"do",
  checks:"check",assistance:"help",wrong:"other",brakes:"engine",stopped:"holding",
  blocked:"missed",solo:"student",emergency:"problem",mayday:"help"
};
export function extendPhrases(words,language){
  const start=language.ids.length;
  if(start!==1280||language.ids[0]!==0||words.length<=start)throw Error("Phrase model mismatch");
  for(const word of words.slice(start)){
    const source=words.indexOf(groups[word]);
    if(source<=0||source>=start)throw Error("Unknown phrase class");
    language.ids.push(language.ids[source]);
  }
}
