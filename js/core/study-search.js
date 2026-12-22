// Optional instructor lookup. Match words from a question to the prompts,
// each diagram’s own aliases and the text of its page. The page can supply
// context, but cannot by itself promote an unrelated diagram on that page.
const filler = new Set(("a an the i my we you your our me in of to on at for this that from around "+
  "with and or by as if when can should could would will do does did has had have is are be am was "+
  "what why how who where which it vs versus about between difference compare mean means happen happens "+
  "get gets many much must concern concerns very please some anyone often "+
  "work works use need want tell know find explain define called stand stands").split(" "));
const forms = new Map();
for (const group of [
  "airplane airplanes aircraft plane planes", "altitude altitudes", "airspeed airspeeds",
  "turn turns turning", "climb climbing climbs", "approach approaches", "regarding concerning",
  "fail failing failure failed failures fails", "lost losing lose loses loss",
  "block blocked blocking blockage plugged", "ice iced icing ices", "freeze frozen freezes freezing",
  "pitch pitched pitches pitching", "coordinate coordination coordinated", "crab crabbing",
  "move moved moving moves", "roll rolling rolls", "slip slipping slips",
  "overfly overflying overflight", "overshoot overshooting overshot", "carry carrying",
  "stall stalls stalling stalled", "calculate calculating calculation compute computing",
  "carb carburetor carburettor", "wet moist damp", "airfoil airfoils aerofoil aerofoils",
  "activate activated activating", "avoid avoiding avoidance", "decline reject refuse",
  "cross crossing crosses", "aim aiming", "click clicks clicking", "come comes coming",
  "drink drinks drinking alcohol", "reserve reserves", "current currency", "light lights",
  "check checking checks checked", "inspect inspection inspecting inspections",
  "touch touchdown touches touching", "mark marking marks markings",
  "number numbered numbers numbering", "clear clearing cleared", "weight weights",
  "show showing shows", "change changes changing", "lower lowers lowering",
  "1 one", "2 two", "3 three", "4 four", "5 five", "6 six", "7 seven", "8 eight", "9 nine"
]) {
  const words=group.split(" ");
  for(const word of words) forms.set(word,words[0]);
}
function concepts(text) {
  // Keep meaningful pairs intact before trimming filler. In particular,
  // “Class A”, “go around” and “right of way” each mean one thing.
  const clean=text.replace(/\bclass ([a-g])\b/g,"class$1")
    .replace(/\b(roll|take) (out|off)\b/g,"$1$2")
    .replace(/\bgo around\b/g,"goaround").replace(/\bright of way\b/g,"rightofway")
    .replace(/\bsemi monocoque\b/g,"semimonocoque").replace(/\bv ?speeds?\b/g,"vspeed")
    .replace(/\bon ?board\b/g,"onboard").replace(/\bhow long\b/g,"duration")
    .replace(/\bgood for\b/g,"").replace(/\bhow many (?:minutes|hours|days)\b/g,"duration")
    .replace(/\b(0?[1-9]|[12]\d|3[0-6])([lrc])\b/g,(_,n,side)=>
      Number(n)+" "+({l:"left",r:"right",c:"center"})[side]);
  return clean.split(" ").filter(t=>t&&!filler.has(t)).map(t=>forms.get(t)||
    (t.length>4&&/[^sui]s$/.test(t)?t.slice(0,-1):t));
}
const distinct = a=>[...new Set(a)];
export function compileDiscussions(rows,pages,lessons,topics,normalize) {
  const byPage=new Map(),terms=new Map(),population=new Map();
  function add(page,phrase) {
    if(!terms.has(page))terms.set(page,[]);
    terms.get(page).push(...concepts(phrase));
  }
  for(const [phrase,keys] of topics)for(const key of keys)add(key,phrase);
  for(const [path,[question,aliases]] of Object.entries(rows)){
    const [id,sid]=path.split("/"), page=id+"/"+sid;
    const text=normalize(question),tags=aliases.split(",").map(normalize);
    const tokens=tags.map(concepts);
    const words=new Set(tokens.flat());
    const keys=tokens.map(tokens=>tokens.join(" ")).filter(Boolean);
    if(!byPage.has(page))byPage.set(page,[]);
    byPage.get(page).push({path,question,text,tags,keys,words,focused:path.split("/").length===4,prompt:new Set(concepts(text))});
  }
  const documents=new Map();
  for(const {sections} of Object.values(lessons))for(const {page,words,description} of sections) {
    const head=new Set(concepts(words));
    const names=new Set(terms.get(page));
    const diagrams=byPage.get(page)||[];
    const body=new Set(concepts(pages?.[page]?.words||""));
    for(const token of new Set([...head,...names,...body,...diagrams.flatMap(d=>[...d.words,...d.prompt])]))
      population.set(token,(population.get(token)||0)+1);
    documents.set(page,{head,names,body,diagrams,description});
  }
  // Rarer words (“pitot”) carry more weight than terms on nearly every
  // page (“flight”). Scores affect ordering only, never a student’s record.
  const importance=new Map([...population].map(([k,n])=>[k,1+Math.log((documents.size+1)/(n+1))]));
  return (query,canonical)=>{
    const phrase=concepts(query), normalized=phrase.join(" "), words=distinct(phrase);
    const tokens=words.map(word=>[word,importance.get(word)||4]);
    const total=tokens.reduce((sum,[,w])=>sum+w,0)||1;
    return (page,figures)=>{
      const doc=documents.get(page);
      if(!doc)return;
      let hit=0,points=0,heading=0;
      for(const [word,w] of tokens){
        if(doc.head.has(word)||doc.names.has(word)){hit++;points+=w;heading+=w}
        else if(doc.body.has(word)){hit++;points+=w}
      }
      const fraction=points/total;
      let related;
      for(const d of doc.diagrams){
        let rank;
        if(d.text===query)rank=.65;
        else if(d.tags.includes(query))rank=d.focused ? .75 : .85;
        else if(normalized&&d.keys.includes(normalized))rank=1.1;
        else if(canonical&&d.tags.includes(canonical))rank=1.5;
        else if(words.length>=2) {
          let tagged=0,covered=0;
          for(const [word,w] of tokens){
            if(d.words.has(word)){covered+=w;tagged+=w}
            else if(d.prompt.has(word)){covered+=w;tagged+=.7*w}
            else if(doc.body.has(word)||doc.head.has(word))covered+=w;
          }
          if(covered>=total*.999 && tagged>=total*.57)rank=5.2-2.9*tagged/total;
          else if(words.length>=3 && tagged>=total*.73)rank=6.7-tagged/total;
        }
        if(rank==null)continue;
        figures.push({k:"Diagram",href:"#/teach/"+d.path,t:d.question,s:doc.description,w:rank});
        // A diagram can illustrate one part of a broader question.
        // Include its reading too, even if the student used a synonym.
        related=Math.min(related??Infinity,rank+1.6);
      }
      if(words.length && heading>=total*.999)return Math.min(2.5,related??Infinity);
      if(related!=null)return related;
      if(words.length<2)return;
      if(fraction>=.999)return 7.5-3*heading/total;
      if(hit>=2 && fraction>=.74 && heading>=.3*total)return 9.8-heading/total;
    };
  };
}
