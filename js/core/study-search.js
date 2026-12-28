// Optional instructor lookup. Match words from a question to the prompts,
// each diagram’s own aliases and the text of its page. The page can supply
// context, but cannot by itself promote an unrelated diagram on that page.
const filler = new Set(("a an the i my we you your our me in of to on at for this that from around "+
  "with and or by as if when can should could would will do does did has had have is are be am was "+
  "what why how who where which it vs versus about between difference compare mean means happen happens "+
  "get gets many much must concern concerns very please some anyone often "+
  "whos whats youre they their them him us its theres were might may just then also any those these "+
  "really someone another got lot most such both while still like supposed "+
  "im ive wont cant didnt dont doesnt not something than there same within again "+
  "affect affects getting seems seem even having during so "+
  "work works use need want tell know find explain define called using stand stands").split(" "));
const forms = new Map();
for (const group of [
  "airplane airplanes aircraft plane planes", "altitude altitudes",
  "bank banks banked banking", "climb climbing climbs", "approach approaches", "regarding concerning",
  "fail failing failure failed failures fails quit quits quitting", "lost losing lose loses loss",
  "block blocked blocking blockage plugged", "ice iced icing ices", "freeze frozen freezes freezing",
  "pitch pitched pitches pitching", "coordinate coordination coordinated", "crab crabbing",
  "move moved moving moves", "roll rolling rolls", "slip slipping slips",
  "overfly overflying overflight", "overshoot overshooting overshot",
  "stall stalls stalling stalled", "calculate calculating calculation compute",
  "carb carburetor carburettor", "wet moist damp", "airfoil airfoils aerofoil aerofoils",
  "activate activated activating", "avoid avoiding avoidance",
  "aim aiming", "click clicks clicking", "come comes coming",
  "drink drinks drinking alcohol", "reserve reserves", "current currency", "light lights",
  "check checking checks checked", "inspect inspected inspection inspecting inspections", "rent rental renting rented",
  "touch touchdown touches touching", "mark marking marks markings",
  "number numbered numbers numbering", "clear clearing cleared", "weight weights",
  "show showing shows", "change changes changing", "lower lowers lowering",
  "prop propeller propellers props", "engine engines motor motors", "shutdown shutting",
  "start starts starting started crank cranking", "end ends ending", "wing wings", "tip tips",
  "land lands landed landing landings", "lift lifting lifts", "fly flies flying flown flew",
  "glide gliding glides", "maneuver manoeuvre maneuvering maneuvers", "drop drops dropped dropping",
  "increase increases increasing rise rising rises", "decrease decreases decreasing", "skid skids skidding skidded",
  "extend extended extension extends extending", "descend descends descending descent descents", "taxi taxiing taxied taxis",
  "align aligned aligning alignment", "retract retraction retracted retracting", "rotate rotation rotating",
  "read reads reading readings", "keep keeps keeping kept", "depart departure departing departs",
  "decline reject rejected rejecting rejection refuse", "run running runs",
  "load loads loading loaded", "take taking took taken takes", "balance balancing balanced",
  "reach reachable reaches reaching", "issue issued issues", "deviate deviating deviation", "bounce bounced bounces bouncing",
  "accelerate acceleration accelerating accelerates", "point pointing points", "instructor cfi instructors",
  "feet foot ft", "knot knots kt kts", "baggage bags bag luggage", "gas fuel gasoline",
  "toward towards", "grey gray", "center centre", "expire expires expiration expired",
  "disengage disengages disengaged disengaging", "open opening opened opens", "power powered",
  "glider sailplane gliders sailplanes", "circuit pattern patterns", "runway runways strip",
  "headwind headwinds", "airspeed airspeeds speed speeds", "slow slower slowdown slowing",
  "hot hotter", "medication medicine medicines medications meds",
  "autopilot ap", "transmit transmitter transmission transmitting", "restart restarting restarted",
  "alternate diversion divert diverted diverting", "nosewheel nosewheels",
  "pick picking choose choosing choice selection select selecting", "say saying announce announcing",
  "close closes closed closure closing closures", "higher high", "longer long", "carry carries carrying",
  "letter letters", "appear appears appearing", "practice practise practicing",
  "improve improvement improving", "gain gaining gains", "dial gauge gauges",
  "cross crossed crossing crosses", "1000 thousand",
  "steer steered steering steerable steers", "tire tires tyre tyres", "brake brakes braking braked",
  "pivot pivots pivoting", "wrinkle wrinkles wrinkled rippled ripples",
  "leak leaks leaking leakage", "cord cords", "wear worn wears",
  "shake shakes shaking shook", "vibrate vibrates vibrating vibration vibrations",
  "release released releasing releases", "pull pulls pulling pulled",
  "measure measures measured measuring measurement measurements", "unit units",
  "steep steeper steepest steeply", "warm warmer", "cold colder",
  "temporary temporarily tempo", "fixate fixated fixation fixating",
  "passenger passengers pax", "seat seating seats seated", "pound pounds lbs lb",
  "inch inches", "tree trees", "layer layers", "obstacle obstacles obstruction obstructions",
  "windshield windscreen", "growing grow grows", "call calls calling",
  "tailwind tailwinds", "sign signs", "chart charts",
  "memorize mnemonic mnemonics", "signal signals", "class classes", "turn corner turns turning",
  "1 one", "2 two", "3 three", "4 four", "5 five", "6 six", "7 seven", "8 eight", "9 nine"
]) {
  const words=group.split(" ");
  for(const word of words) forms.set(word,words[0]);
}
function foldPhrases(text) {
  // Keep meaningful pairs intact before trimming filler. In particular,
  // “Class A”, “go around” and “right of way” each mean one thing.
  return text.replace(/\bclass ([a-g])\b/g,"class$1")
    .replace(/\b(airport|field|runway) shut down\b/g,"$1 closed")
    .replace(/\b(?:tighter|sharper|wider) turns?\b/g,"turn radius")
    .replace(/\b(?:make it |go )?around (?:a |the )?corner\b/g,"turn radius")
    .replace(/\baround (?:a |the )?(?:landmark|silo|water tower|barn|point)\b/g,"around point")
    .replace(/\b(?:multiple|repeated|second) bounces?\b|\bbounc(?:e|ed|ing) (?:twice|again)\b/g,"second bounce")
    .replace(/\bletter [a-z]\b/g,"phonetic letter")
    .replace(/\b(?:which|what) way (?:i |you )?(?:point|face)\b/g,"heading")
    .replace(/\b(?:wont|doesnt|fails to) disengage\b/g,"stuck")
    .replace(/\bmemory aids?\b/g,"mnemonic")
    .replace(/\b(?:you have|i have|got|has) (?:the )?(?:airplane|aircraft|controls)\b/g,"transfer control")
    .replace(/\b(?:my|your|both) feet crossed\b/g,"cross control")
    .replace(/\b(?:after dark|at night)\b/g,"night")
    .replace(/\b(?:let|lets|letting) go of\b/g,"release")
    .replace(/\b(?:tail|n) numbers?\b/g,"registration")
    .replace(/\bcall signs?\b/g,"callsign")
    .replace(/\bpilots? operating handbook\b/g,"poh")
    .replace(/\bhow far (?!back)\b/g,"distance ")
    .replace(/\b(?:wind (?:from )?behind (?:me|us|you)|wind at (?:our|my|your) back)\b/g,"tailwind")
    .replace(/\b(?:isnt|arent|not) moving\b/g,"stationary")
    .replace(/\b(?:make|makes|making) (?:a|any) difference\b/g,"effect")
    .replace(/\b(?:first thing|first step|what (?:comes|goes) first)\b/g,"first")
    .replace(/\b(?:multiple|several) (?:cloud )?layers\b/g,"cloud layers")
    .replace(/\b(?:en route|on the way)\b/g,"enroute")
    .replace(/\b(roll|take) (out|off)\b/g,"$1$2")
    .replace(/\b(nose|tail) wheels?\b/g,"$1wheel")
    .replace(/\bwing ?tips?\b/g,"wing tip").replace(/\bshut (down|off)\b/g,"shut$1")
    .replace(/\b(air|ground) speed\b/g,"$1speed").replace(/\b(cross|tail|head) winds?\b/g,"$1wind")
    .replace(/\b(?:balked|rejected|aborted) landings?\b/g,"goaround")
    .replace(/\b(?:uncontrolled|non ?towered) (?:airports?|fields?|aerodromes?)\b/g,"nontowered airport")
    .replace(/\bnon towered\b/g,"nontowered").replace(/\b(?:a )?tomato flames?\b/g,"atomatoflames")
    .replace(/\bby (?:myself|yourself)\b/g,"solo").replace(/\b(?:farther|further|in the|at the|toward the) back\b/g,"aft")
    .replace(/\bgo around\b/g,"goaround").replace(/\bright of way\b/g,"rightofway")
    .replace(/\b1 000\b/g,"1000")
    .replace(/\bcowl flaps?\b/g,"cowlflap")
    .replace(/\bsemi monocoque\b/g,"semimonocoque").replace(/\bv ?speeds?\b/g,"vspeed")
    .replace(/\bon ?board\b/g,"onboard").replace(/\bhow long\b/g,"duration")
    .replace(/\bgood for\b/g,"").replace(/\bhow many (?:minutes|hours|days)\b/g,"duration")
    .replace(/\b(0?[1-9]|[12]\d|3[0-6])([lrc])\b/g,(_,n,side)=>
      Number(n)+" "+({l:"left",r:"right",c:"center"})[side]);
}
function tokenize(clean) {
  const words=[];
  for(const t of clean.split(" "))if(t&&!filler.has(t)){
    words.push(forms.get(t)||(t.length>4&&/[^sui]s$/.test(t)?t.slice(0,-1):t));
  }
  return words;
}
const concepts = text=>tokenize(foldPhrases(text));
// Normalized labels contain only letters, digits and spaces. Fold a group
// in one pass. The newline keeps phrases from crossing between labels.
const labelWords = labels=>foldPhrases(labels.join("\n")).split("\n").map(tokenize);
const distinct = a=>[...new Set(a)];
export const studyWords = phrase=>distinct(concepts(phrase));

// Preserve individual letters before the ordinary word matching strips out
// articles such as the A in PAVE. Repeated letters are distinct checks.
const ordinals = ["first","second","third","fourth","fifth","last"];
function memoryWords(raw) {
  return raw.replace(/\b(?:a )?tomato flames?\b/g,"atomatoflames")
    .replace(/\b(?:five|5) cs\b/g,"5cs").replace(/\bthree ps\b/g,"3p")
    .replace(/\b(?:the mnemonic|letter|the|reminder)\b/g,"").trim().split(/\s+/);
}
function letterLookup(words,aid) {
  const at=words.indexOf(aid);
  if(at<0)return;
  // “second R in ARROW”, “ARROW second R”, “in ARROW, what does the O mean?”
  let pos,order="";
  if(at>=2&&["in","of","from"].includes(words[at-1])&&/^[a-z1]$/.test(words[at-2])){
    pos=at-2;
    if(ordinals.includes(words[pos-1]))order=words[pos-1];
  } else {
    pos=at+1;
    if(words[pos]==="what")pos++;
    if(words[pos]==="does"||words[pos]==="is")pos++;
    if(ordinals.includes(words[pos]))order=words[pos++];
    if(words[pos+1]&&!/^(?:stand|stands|mean|means|reminds|remind|represent|represents|for|ask|asks)$/.test(words[pos+1]))return;
  }
  const letter=words[pos];
  if(!/^[a-z1]$/.test(letter))return;
  const letters=aid==="3p"?"ppp":aid==="5cs"?"ccccc":aid;
  const count=letters.split(letter).length-1;
  const num=order==="last"?count:ordinals.indexOf(order)+1;
  if(!count||num>count)return;
  return {suffix:letter+(num||""),title:(order?order[0].toUpperCase()+order.slice(1)+" ":"")+
    letter.toUpperCase()+" in "+(aid==="5cs"?"5 Cs":aid.toUpperCase())};
}

// A question can mention an environment, an action and a result. Reward
// nearby word pairs as well as an exact topic, so e.g. "landing light"
// outranks two independent mentions of "landing" and "light". Saturate
// counts so longer pages cannot win just by repeating the same word.
function readingMatch(doc,tokens,total){
  let weight=0,score=0,hits=0,topic=false,previous="",paired=false;
  for(const [word,w] of tokens){
    const n=doc.body.get(word)||0;
    const label=doc.head.has(word)?1.7:doc.names.has(word) ? .7 : 0;
    const prompt=doc.hints.has(word);
    if(n||label||prompt){
      const frequency=n?2*n/(n+.5+.005*doc.length):0;
      const pair=previous+" "+word;
      const bonus=doc.pairs.has(pair)?2.3:previous&&doc.reading.includes(" "+pair+" ")?1.25:0;
      if(bonus)paired=true;
      weight+=w;
      hits++;
      score+=w*(frequency+label+(prompt ? .65 : 0)+bonus);
      if(label||prompt||bonus||w>3.1)topic=true;
    }
    previous=word;
  }
  // Context may be absent, but a single incidental word cannot be a match.
  const coverage=weight/total;
  if(hits===2&&tokens.length===3&&!paired&&coverage<.74)return 0;
  return hits>=2&&topic&&coverage>=.37?score*Math.sqrt(coverage):0;
}
// Look up the few questions sharing a word with the query instead of
// rescanning the entire question bank for every keystroke. Never combine
// terms from two different questions just because they share a page.
function practiceMatches(index,tokens,total,length) {
  const hits=new Map(), scores=new Map(),complete=new Set();
  for(const [word,w] of tokens)for(const cue of index.get(word)||[]){
    let match=hits.get(cue);
    if(!match)hits.set(cue,match={count:0,shared:0});
    match.count++;
    match.shared+=w;
  }
  for(const [cue,{count,shared}] of hits){
    if(count<2)continue;
    let score;
    if(count===cue.count&&count>=3){
      score=shared;
      if(cue.length===length)complete.add(cue.page);
    }else{
      if(shared<.55*total)continue;
      const match=2*shared/(total+cue.weight);
      if(match<(count===2 ? .67 : .43))continue;
      score=shared*match*match;
    }
    scores.set(cue.page,Math.max(scores.get(cue.page)||0,score));
  }
  return {scores,complete};
}
export async function compileDiscussions(rows,pages,lessons,topics,normalize,practice={}) {
  // Let typing and rendering continue while building the optional index.
  // Leave the browser a turn after loading the page text, then share time
  // by elapsed work so slower devices can process fewer rows per turn.
  let deadline=0;
  const inBrowser=typeof window!=="undefined" && !!window.document;
  const due=()=>inBrowser && performance.now()>=deadline;
  async function pause(){
    // Normal-priority tasks also let pending timers run between batches.
    await (window.scheduler?.postTask?.(()=>{}) ?? new Promise(resolve=>setTimeout(resolve,0)));
    deadline=performance.now()+12;
  }
  if(due())await pause();
  const byPage=new Map(),terms=new Map(),population=new Map();
  function add(page,phrase) {
    if(!terms.has(page))terms.set(page,[]);
    terms.get(page).push(phrase);
  }
  for(const [phrase,keys] of topics)for(const key of keys)add(key,phrase);
  for(const [path,[question,aliases]] of Object.entries(rows)){
    if(due())await pause();
    const parts=path.split("/"), [id,sid]=parts, page=id+"/"+sid;
    const text=normalize(question),tags=aliases.split(",").map(normalize);
    const [prompt,...tokens]=labelWords([text,...tags]);
    const words=new Set(tokens.flat());
    const keys=tokens.map(tokens=>tokens.join(" ")).filter(Boolean);
    if(!byPage.has(page))byPage.set(page,[]);
    const focused=parts.length===4;
    // A focused MN1 topic lists its name first. Plain words such as
    // “flaps” need a letter question before we can infer a memory aid.
    const aid=id==="mn1"&&focused?tags[0].replace(/ /g,""):"";
    byPage.get(page).push({path,question,text,tags,keys,words,focused,aid,prompt:new Set(prompt)});
  }
  const documents=new Map();
  const count=token=>population.set(token,(population.get(token)||0)+1);
  for(const {sections} of Object.values(lessons))for(const {page,words,description,title,line} of sections) {
    if(due())await pause();
    const [heading,...phrases]=labelWords([words,...(terms.get(page)||[])]);
    const head=new Set(heading),names=new Set(phrases.flat());
    const diagrams=byPage.get(page)||[];
    const prose=concepts(pages?.[page]?.words||"");
    const body=new Map();
    for(const t of prose)body.set(t,(body.get(t)||0)+1);
    const hints=new Set(diagrams.flatMap(d=>[...d.words,...d.prompt]));
    // Each word counts once per page. Body keys are already distinct.
    for(const token of body.keys())count(token);
    for(const token of new Set([...head,...names,...hints]))if(!body.has(token))count(token);
    const pairs=new Set();
    for(const words of phrases)for(let i=1;i<words.length;i++)pairs.add(words[i-1]+" "+words[i]);
    documents.set(page,{head,names,body,hints,pairs,diagrams,description,title,line,reading:" "+prose.join(" ")+" ",length:prose.length});
  }
  // Rarer words (“pitot”) carry more weight than terms on nearly every
  // page (“flight”). Scores affect ordering only, never a student’s record.
  for(const [k,n] of population)population.set(k,1+Math.log((documents.size+1)/(n+1)));
  const weight=term=>population.get(term)||4;
  const byWord=new Map();
  for(const [page,items] of Object.entries(practice))for(const item of items){
    if(due())await pause();
    const [size,text]=item.split("|");
    const terms=(text||size).split(" ");
    const cue={page,length:Number(size),count:terms.length,weight:terms.reduce((n,t)=>n+weight(t),0)};
    for(const term of terms){
      if(!byWord.has(term))byWord.set(term,[]);
      byWord.get(term).push(cue);
    }
  }
  return (query,canonical,raw=query)=>{
    const phrase=concepts(query), normalized=phrase.join(" "), words=distinct(phrase);
    if(!words.length)return null;
    const tokens=words.map(word=>[word,weight(word)]);
    const total=tokens.reduce((sum,[,w])=>sum+w,0)||1;
    const memory=raw.length<500&&/\b[a-z1]\b/.test(raw)?memoryWords(raw):null;
    const suggest=words.length>=2 && query.includes(" ") && query.length<500;
    const matches=suggest?practiceMatches(byWord,tokens,total,query.length):null;
    return (page,figures,nearby)=>{
      const doc=documents.get(page);
      if(!doc)return;
      if(matches&&nearby){
        const score=readingMatch(doc,tokens,total)+4*(matches.scores.get(page)||0);
        if(score)nearby.push({page,title:doc.title,line:doc.line,score});
      }
      let hit=0,points=0,heading=0;
      for(const [word,w] of tokens){
        if(doc.head.has(word)||doc.names.has(word)){hit++;points+=w;heading+=w}
        else if(doc.body.has(word)){hit++;points+=w}
      }
      const fraction=points/total;
      // A copied question should open its own reading before a mnemonic
      // or a second illustration that happens to share the same vocabulary.
      let related=matches?.complete.has(page) ? -.1 : undefined;
      for(const d of doc.diagrams){
        let rank;
        if(d.aid&&memory){
          const item=letterLookup(memory,d.aid);
          if(item){
            const [, ,tab,set]=d.path.split("/");
            figures.push({k:"Letter",href:"/lesson/"+page+"/view/"+tab+"/"+set+"-"+item.suffix,
              t:item.title,s:doc.line,w:.12});
            rank=1.6;
          }
        }
        if(d.text===query)rank=.65;
        else if(d.tags.includes(query))rank=d.focused ? .75 : .85;
        else if(d.aid && /^(atomatoflames|nwkraft|av1ate|cigars|gumps|tvmdc|imsafe|abcde|5cs|3p)$/.test(d.aid) &&
          words.includes(d.aid))rank=1.6;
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
        figures.push({k:"Diagram",href:"/teach/"+d.path,t:d.question,s:doc.description,w:rank});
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
