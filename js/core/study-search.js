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
// Everyday student questions. These rules read only the query, so the
// generated practice cues keep their vocabulary. A rule applies when every
// word left over is ordinary question wording or belongs to that subject.
// A more specific question (“cold front”, “radio license”) falls through.
const wordSet = text=>new Set(text.split(/\s+/).filter(Boolean));
const chatter = wordSet(`a an the i im ive id me my myself we us our you your youre it its they them their
  someone somebody anyone people person one he she his her this that these those there theres here
  am is are was were be being been do does did done dont doesnt didnt isnt arent cant cannot wont shouldnt
  can could should would will shall may might must have has had having got gotta gonna
  what whats why whys how hows when whens where wheres which who whos if whether
  to of in on at for from with without by about into onto over under up out off as than then so and or but
  not no yes too very really actually just still even ever also only any some all much many more most
  ok okay alright fine safe safely allowed legal legally permitted able possible dangerous bad good right
  need needs needed require required requires requirement requirements rule rules regulation regulations reg
  get gets getting go goes going take takes taking taken make makes made happen happens happened
  feel feeling feels felt while during before after since until till now today tomorrow yesterday
  fly flies flying flew flown flight flights flier flyer pilot pilots airplane airplanes plane planes
  aircraft aeroplane cessna 172 172s skyhawk small private faa us aviation air sky midair
  tell know learn understand explain show help please mean means meaning thing things stuff way
  long time times soon early late first start starting become becoming be use using used
  cause causes caused causing reason reasons handle deal avoid prevent fix matter important
  often ever able else exactly kind sort bit little lot lots maybe probably generally
  typically usually normally generally average exactly approximately roughly about around`);

const LIC="(?:licen[cs]es?|certificates?|certification)";
const PPL="(?:(?:private |student )?pilots? (?:licen[cs]es?|certificates?|certification|ticket)|(?:private|student|flying|flight) licen[cs]es?|ppl|licen[cs]es?)";
const TRAIN="(?:"+PPL+"|flight (?:school|training|lessons?)|flying (?:school|lessons?)|pilot (?:school|training)|ground school|learn(?:ing)? (?:how )?to fly|becom(?:e|ing) (?:a )?pilot|be(?:ing)? a pilot|get(?:ting)? (?:my |your |a )?wings)";
const PAX="(?:passengers?|pax|friends?|family|wife|husband|spouse|partner|girlfriend|boyfriend|kids?|children|parents|mom|dad|people|someone|somebody|riders?|guests?)";
const NIGHT="(?:night|nighttime|night time|after dark|in the dark|at dark|after sunset|after sundown)";
const ENG="(?:engine|motor)";
const DEAD="(?:quits?|quitting|dies|died|dead|dying|stops?|stopped|stopping|fails?|failed|failing|failure|cuts? out|conks? out|conked out|gives? out|gave out|goes out|went out|went dead|is out|out|shuts? (?:off|down)|stalls?|stalled|seizes?|seized|loses power|lost power)";
const DRINK="(?:hangovers?|hungover|hung over|drunk|drinking|drank|drinks?|alcohol|beers?|wine|booze|buzzed|tipsy|intoxicated|dui|dwi)";
const MEDS="(?:medications?|medicines?|meds|drugs?|pills?|prescriptions?|benadryl|antihistamines?|decongestants?|nyquil|dayquil|advil|tylenol|ibuprofen|aspirin|painkillers?|pain killers?|antidepressants?|antibiotics?|adderall|melatonin|sleeping pills?|marijuana|cannabis|weed|cbd)";
const SICK="(?:sick|sickness|ill|illness|unwell|flu|influenza|covid|fever|infection|headache|migraine|under the weather|not feeling (?:well|good|great)|(?:a|the|my|head|chest|common|bad|slight|mild) cold|colds|have cold|had cold|cold symptoms)";
const NOSE="(?:congest(?:ed|ion)|stuffy|stuffed up|runny nose|blocked nose|sinus(?:es)?|allerg(?:y|ies)|hay ?fever|ear ?ache|ear infection|ears? (?:hurt|hurts|hurting|pop|popping|blocked|clogged|pain)|(?:pop|clear) (?:my |your )?ears|blocked ears?)";
const STUDENT="(?:student|solo|trainee)";
const re=s=>new RegExp("\\b(?:"+s+")\\b");
const any=s=>new RegExp("\\b(?:"+s+")\\b","g");

// Order matters: narrower subjects come before broader ones.
// [subject, pages, extra wording allowed, wording also required]
const intents = [
  // Health
  [DRINK,"gl17/alc rg3/alc","carry carrying take bring aboard board along",PAX],
  ["hangovers?|hungover|hung over","gl17/alc rg3/alc ad1/fit","morning next day night last wait hours"],
  [DRINK,"gl17/alc rg3/alc","wait waiting hours hour hrs limit limits bottle throttle morning next day night last few couple one two three glass glasses bottle cup after before between since had have 8 12 24 blood level bac"],
  ["(?:cold|allergy|flu|cough) (?:medicine|medication|meds|remedy|remedies|pills?|tablets?)|"+MEDS,"gl17/alc ad1/fit rg3/alc","wait waiting hours days over counter otc prescribed prescription list approved disqualifying while on off"],
  [NOSE,"gl17/ears ad1/fit","nose head pain pressure seasonal descent descending climb climbing landing descent"],
  ["air ?sick(?:ness)?|motion sick(?:ness)?|car ?sick|nause(?:a|ous|ated)|throw(?:ing)? up|vomit(?:ing)?|puk(?:e|ing)|queasy","gl17/mot","passenger passengers feel getting stop"],
  ["dizz(?:y|iness)|light ?headed|vertigo|disoriented|disorientated","gl17/sd gl17/hv gl17/hyp","feel passenger turn turning clouds"],
  [SICK,"ad1/fit gl17/ears gl17/alc","little bit mild slight feeling recovering over"],
  ["tired|sleepy|exhausted|exhaustion|drows(?:y|iness)|fatigue|fatigued|lack of sleep|no sleep|little sleep|didnt sleep|not enough sleep|sleep deprived|sleep deprivation|insomnia","gl17/stress ad1/fit","sleep slept hours night last well enough"],
  ["stress(?:ed)?(?: out)?|anxious|anxiety|nervous|upset|angry|emotional|scared|afraid","gl17/stress ad1/fit gl17/hv","overwhelmed worried"],
  ["dehydrat(?:ed|ion)|thirsty|heat ?stroke|hungry","gl17/dehyd","water drink drinking hot"],
  ["(?:scuba|diving|dive|dived|dove)(?: diving)?","gl17/dcs","wait waiting hours after trip"],
  ["smok(?:ing|er|ers)|cigarettes?|vap(?:e|ing)","gl17/types gl15/vision","affect effect"],
  ["sun ?glasses|shades|polarized","gl17/eyes gl15/vision","wear wearing best kind type polarized lenses"],
  ["(?:eye)?glasses|spectacles|contact lenses|contacts|corrective lenses|prescription lenses|20 20|2020|eyesight|(?:bad|poor|perfect|good) (?:vision|eyes)|vision (?:requirements?|test|standards?)|colou?r ?blind(?:ness)?|near ?sighted|far ?sighted|astigmatism|lasik","gl17/classes gl17/med gl17/eyes","wear wearing wears perfect vision eye eyes test standards standard medical pass fail"],
  ["diabet(?:es|ic)|adhd|depression|asthma|epilepsy|seizures?|heart (?:condition|attack|disease|problems?)|high blood pressure|blood pressure|disabilit(?:y|ies)|disabled|medical (?:condition|conditions|history|issues?|problems?)|disqualif(?:y|ies|ied|ying|ication)|health (?:conditions?|issues?|problems?)","gl17/classes gl17/med","conditions condition pass fail medical type 1 2 high"],
  ["medicals?(?: certificate| exam| examination| check| checkup| test)?|physical(?: exam)?|doctor|doctors|health check","gl17/med gl17/classes rg1/elig gl1/begin","class third 3rd second first student solo expire expires expiration last lasts valid pass fail exam certificate months years old age basicmed obtain apply license licence certificate before"],
  ["oxygen","gl2/oxygen gl17/hyp","altitude high supplemental mask required"],

  // Training and certificates
  ["(?:split|splitting|share|sharing|chip in|cover|pay|pays|paying|paid)(?: for| me| the| my)?(?: (?:half|cost|costs|expenses?|fuel|gas|bill|rental|flight))?","gl11/priv gl1/certs","cost costs expenses expense fuel gas bill rental money half pro rata passengers passenger friends friend with me for",PAX+"|costs?|expenses?|fuel|gas"],
  ["(?:get|be|getting|being) paid|paid to fly|(?:make|earn|making|earning) money|charge (?:people|passengers|money|for)|fly(?:ing)? for (?:hire|money|pay|work)|compensation","gl11/priv gl1/certs","money commercial job work passengers"],
  ["costs?|costing|expensive|price|prices|pricing|pricey|afford|affordable|cheap|cheapest|budget|money|spend|tuition|fees?|how much (?:is|are|for|will)","gl1/begin gl1/cert","total typical save cheaper earn obtain dollars per hour hours hourly way",TRAIN+"|^(?:how much (?:does it|is it|will it) cost to fly|cost (?:of|to) fly(?:ing)?)$"],
  ["how old|too old|too young|old enough|young enough|minimum age|maximum age|max age|min age|age (?:limit|limits|requirements?|restriction)|(?:what|which|at what) age|youngest|oldest|\\d\\d years? old|at (?:age )?\\d\\d","rg1/elig gl1/cert gl1/certs","solo student license licence certificate training lessons school years year old age limit minimum maximum kids teenagers teen teenager"],
  ["(?:types?|kinds?|levels?|different|classes) of (?:"+PPL+"|certificates?|ratings?)|(?:commercial|sport|recreational|airline|atp) (?:pilots? )?"+LIC,"gl1/certs gl1/cert","different various list hours earn obtain"],
  ["(?:expire|expires|expiration|expiry|renew|renewal|renewing|lapse|lapses|valid|last)","gl11/current rg1/elig","ever years months does once",PPL],
  ["student (?:pilots? )?(?:licen[cs]e|certificate|permit)|learners? permit|learners? licen[cs]e","rg1/elig gl1/begin gl1/cert","apply applying obtain earn iacra"],
  ["hours|hrs","gl11/exp gl1/cert gl11/course","minimum total training solo dual cross country night",PPL+"|flight hours|flying hours|check ?ride"],
  ["log(?:ging|ged)? (?:my |your |the )?(?:flight )?(?:time|hours|flights?)|log ?books?|pic time","gl11/log gl11/current","record keep track"],
  [PPL,"gl1/cert gl1/begin gl11/exp gl11/course gl1/certs","hours hrs hour months weeks years days minimum total earn earning obtaining receive qualify process steps step path hard difficult easy finish complete completing achieve fast quickly quick"],
  ["becom(?:e|ing) (?:a )?pilot|(?:learn|learning|learnt|learned) (?:how )?to fly|flight (?:school|training|lessons?)|flying (?:school|lessons?)|pilot training|how many (?:flight |flying )?hours|(?:hard|difficult|easy) to (?:learn|fly)","gl1/cert gl1/begin gl11/exp gl11/course","hard difficult easy hard months weeks years hours hrs minimum total finish complete steps start begin beginning"],
  ["(?:written|knowledge|faa|theory) (?:test|exam|examination)","gl11/course gl1/cert","pass passing score fail questions hard study prepare valid expire expires last lasts"],
  ["check ?ride|practical (?:test|exam)|flight (?:test|exam)|oral exam","gl11/course gl1/cert","pass passing fail prepare examiner hard"],
  ["(?:stay|staying|keep|keeping|remain|get|getting|be) (?:current|legal)|currency|recency|rusty|havent flown|not flown|out of practice","gl11/current","passengers night landings years months while"],
  ["(?:change|changed|changing|update|new)(?: of| my| your)? address|(?:i|ive|just|recently) moved","gl11/current","faa notify tell inform report house home recently"],
  ["(?:allowed|able|permitted) to do|privileges?|limitations?|restrictions?|cant do|cannot do|can not do","gl11/priv gl1/certs","certificate license licence",
    "private"],
  [STUDENT+"|alone|by myself|on my own","rg1/lim gl11/current","carry carrying take bring bringing along aboard ride rides give with come",PAX],
  [NIGHT,"rg1/solo rg1/lim gl15/def","",STUDENT],
  ["solo(?:ing)?|fly(?:ing)? (?:alone|by myself|on my own)","rg1/solo gl11/presolo gl1/cert","hours hrs endorsement signed sign off ready student soon"],
  ["(?:allowed|able|permitted) to do|limitations?|restrictions?|limits|cant do|cannot do|can not do","rg1/lim rg1/solo","student solo",STUDENT],

  // Passengers and night
  [NIGHT,"gl11/current gl15/def","carry carrying take bring along landings landing currency current rules",PAX],
  ["seat ?belts?|safety belts?|shoulder harness(?:es)?|harness|buckle up","fl1/crm rg3/eq gl9/safety","wear wearing worn passengers passenger on fasten"],
  ["brief(?:ing)? (?:my |your |the )?passengers?|passenger briefing|tell (?:my |your )?passengers?","fl1/crm gl16/sa","safety"],
  ["(?:carry|carrying|take|taking|bring|bringing|fly|flying|have|having)(?: along| with)?(?: (?:a|my|your|some|any|other|the))? "+PAX+"|"+PAX+" (?:currency|rules?|requirements?|limits?)|(?:fly|flying|flight) with (?:a |my |your )?"+PAX+"|"+PAX+" (?:come|ride|fly) (?:along|with)|how many "+PAX,"gl11/current gl11/priv rg1/lim","carry take bring have along aboard board ride rides up landings landing limits limit number once licensed certificate license licence"],
  ["(?:give|giving) (?:\\w+ )?(?:a )?rides?|rides? (?:to|for)","gl11/priv gl11/current","friends people family passengers"],
  ["(?:land|landing|landings|approach)","gl15/land gl15/illus","",NIGHT],
  ["(?:take ?off|taking off|depart(?:ure)?)","gl15/climb gl15/ground","",NIGHT],
  [ENG+" "+DEAD+"|"+DEAD+" "+ENG+"|engine failure|emergency","gl15/emerg em1/fly","",NIGHT],
  ["(?:equipment|gear|lights?|flashlight|need|needed|required|bring)","gl15/equip rg3/eq","equipment gear",NIGHT],
  ["(?:see|seeing|vision|eyes|look)","gl15/vision gl15/illus","better well",NIGHT],
  ["(?:plan|planning|route|altitude)","gl15/route gl15/prep","trip cross country",NIGHT],
  [NIGHT,"gl15/def gl15/prep gl11/current","begin begins beginning end ends count counts considered defined definition officially log logging operations ops vfr hours training experience"],

  // Trouble in flight
  ["(?:lost|losing|lose) (?:my |the |our )?(?:radio|comms?|communications?)|radios? (?:fails?|failed|failure|dies|died|dead|quits?|quit|stops?(?: working)?|stopped(?: working)?|breaks?|broke|broken|is broken|is dead|is out|out|goes out|went out|isnt working|not working|doesnt work|wont work)|(?:broken|dead|no|failed) radio|no comms?","rc1/lost ap6/gun gl4/radar","working tower towered airport land landing"],
  ["(?:lost|losing|lose) (?:my |the |our )?gps|gps (?:fails?|failed|failure|dies|died|quits?|stops?(?: working)?|out|goes out|is wrong|wrong)","gl14/gps gl14/gpsuse gl14/lost","working"],
  ["ipad|tablet|foreflight|efb|phone|iphone","gl14/gpsuse gl14/gps gl16/work","navigate navigation navigating instead paper charts chart rely"],
  ["(?:get|gets|getting|got|am|im|are|being|become|becoming|were|youre|feel) lost|lost|dont know where (?:i am|you are)|cant find (?:my way|the airport|where)|find my way","gl14/lost mn1/nav","procedure procedures completely navigate navigation"],
  ["(?:take ?off|taking off|took off|lift ?off|rotation|climb ?out|departure|departing|runway)","gl9/eft em1/to","right just shortly immediately low turn back return",ENG+" (?:\\w+ )?"+DEAD+"|loss of power|lose power|lost power"],
  ["(?:rough|sputtering|sputters?|misfiring|coughing) "+ENG+"|"+ENG+" (?:is )?(?:runs?|running|ran|sounds?) rough(?:ly)?|"+ENG+" (?:sputters?|sputtering|misfir\\w+)|partial (?:engine )?(?:power|power loss|failure)|(?:losing|lost|loses) (?:some )?power","gl9/partial gl9/systems","some"],
  [ENG+" (?:suddenly |just |has |completely )?"+DEAD+"|(?:dead|failed) "+ENG+"|(?:lose|loses|lost|losing|loss of) (?:engine )?power|power (?:loss|failure|out)|(?:engine|motor) out","em1/fly fl6/emer em1/restart","cruise cruising altitude suddenly just completely glide land landing procedure procedures steps working"],
  ["(?:run|ran|running|runs) out of (?:fuel|gas)|out of (?:fuel|gas)|empty tanks?","em1/fly gl2/fuel rg3/fuel",""],
  ["(?:declare|declaring|call|calling|report)(?: an| for)? (?:emergency|help|mayday)|emergency (?:call|frequency|code|squawk)|mayday|call for help|ask for help","gl9/help rc1/lost","radio atc tower"],
  ["emergenc(?:y|ies)","em1/fly gl9/help gl9/kinds","procedure procedures steps general"],
  ["(?:smoke|smoky|fire|flames?|burning)","gl9/fire em2/elec em2/eng","smell smelling smells catches catch caught on","cockpit|cabin|engine|panel|electrical|dashboard|on fire|catches fire|caught fire|in flight|while flying"],
  ["^(?:an? )?(?:engine |cabin |electrical )?fire$","gl9/fire em2/eng em2/elec",""],
  ["(?:battery|alternator|electrical|electrics|electricity)(?: system)? (?:dies|died|dead|fails?|failed|failure|quits?|out|goes out|problem|problems|is dead)|(?:dead|flat|failed) (?:battery|alternator)|(?:lose|lost|losing) (?:electrical|electric) power","em2/chg gl9/systems gl2/elec","power system"],
  ["(?:fl(?:y|ew|ying)|enter(?:ed|ing)?|go|went|going|stuck|caught|end up|ended up) (?:accidentally )?(?:in|into|inside) (?:a |the |some )?(?:clouds?|imc)|(?:lose|lost|losing) (?:sight of )?(?:the )?horizon|cant see (?:the )?(?:ground|horizon|outside)","gl9/imc fl11/t180","accidentally accident by vfr"],
  ["(?:land|landing|crash|crashing)(?:ing)? (?:on|in|into) (?:the |a )?(?:water|lake|ocean|sea|river)|ditch(?:ing)?|water landing","gl9/terrain gl9/kinds",""],
  ["(?:crash|emergency|forced) land(?:ing)?|land(?:ing)? in a field|where (?:to|do i|should i|can i|would i) land (?:in an emergency|if)","gl9/terrain em1/pattern em1/forced gl9/kinds","emergency survive best place"],
  ["(?:report|reporting|notify|tell)(?:ing)? (?:an |a |the )?(?:accident|incident|crash)|(?:accident|incident|crash) report(?:ing)?","gl11/ntsb gl11/asrs","ntsb faa"],

  // How flying works
  ["(?:how|why) (?:do|does|can|did) (?:an? |the )?(?:airplanes?|planes?|aircraft|wings?) (?:actually )?(?:fly|stay (?:up|in the air)|get off the ground)|(?:makes?|keeps?) (?:an? |the )?(?:airplanes?|planes?|aircraft) (?:fly|(?:stay )?(?:up|in the air))|(?:how|why) (?:airplanes?|planes?|aircraft) fly|(?:creates?|generates?|produces?|makes?) lift","gl3/newton gl3/forces gl1/aero","stay wings wing heavy"],
  ["flaps?","gl2/secctl gl1/parts","purpose function extend lower put down deploy wing wings"],
  ["rudders?|ailerons?|elevators?|yoke|(?:rudder )?pedals?|flight controls|control surfaces?|steering wheel","gl2/primary gl1/parts gl1/axes","purpose function foot control"],
  ["trim(?: tab| wheel)?","gl2/secondary gl2/secctl","purpose function"],
  ["(?:turn|turns|turning|bank|banking)","fl2/turn gl2/primary gl1/axes","left",
    "^(?:how (?:do|does|can|to) (?:i |you |we )?(?:an? |the )?(?:(?:airplanes?|planes?|aircraft) )?(?:turn|bank)|what makes)"],
  ["how fast|top speed|max(?:imum)? speed|cruise speed|cruising speed","gl5/cruise vs1/table gl1/c172","speed"],
  ["how high|(?:max|maximum|highest) altitude|altitude limit","gl5/speeds gl10/rules gl2/oxygen","vfr without"],
  ["(?:what|which) altitude|how high should","gl10/rules gl14/xc","vfr choose pick cruise cruising"],
  ["how far (?:can|does|will)|range","gl5/cruise gl14/calc","tank full fuel gas one",
    "^(?:how far (?:can|does|will|could)|(?:what is |whats )?(?:the )?(?:max(?:imum)? )?range)"],
  ["how low|(?:min|minimum|lowest) (?:safe )?altitude","rg3/alt","houses cities city towns buildings vfr"],
  ["(?:recover|recovering|recovery|get out|getting out|escape|fix|correct)(?: of| from)?(?: an?| the)? stalls?|stall recovery|stalls?","fl3/stall gl3/lift fl10/poweroff","procedure procedures steps wing wings"],
  ["spins?","fl3/spin fl10/spin","recover recovery recovering get out procedure procedures enter"],
  ["(?:bounc(?:e|ed|es|ing)|balloon(?:s|ed|ing)?|float(?:s|ed|ing)?|porpois(?:e|ed|ing))(?: (?:on|during|a|the|my) )*(?: landings?)?|hard landings?|bad landings?|rough landings?","fl8/faults fl4/dec","landing land landings flare"],
  ["(?:land|landing)","fl8/stab vs1/approach","smooth smoothly better properly steps normal",
    "^(?:how (?:do|does|can|should|to)|learn(?:ing)? (?:how )?to|tips)"],
  ["(?:take ?off|taking off)","fl8/normal","steps normal","^(?:how (?:do|does|can|should|to)|learn(?:ing)? (?:how )?to)"],
  ["(?:what|which|how fast)(?: speed| airspeed)?(?: should| do| to)?(?: i| you| we)?(?: fly| be| use| approach)? (?:on|for|during) (?:final|approach|landing)|approach speed|landing speed","vs1/approach fl8/stab","approach"],
  ["how (?:much|long)(?: of)?(?: a| is)?(?: the)? runway|runway length","gl5/perf gl5/runway","take off takeoff land landing"],
  ["go ?arounds?|going around","fl4/exec fl4/dec","perform execute procedure steps"],
  ["steep turns?","fl9/fly fl9/forces","perform procedure steps"],
  ["aerobatics?|acrobatics?|barrel rolls?","rg3/ops gl2/catlim","perform"],
  ["(?:enter|entering|join|joining|entry)(?: the| a)?(?: traffic)? pattern|(?:traffic )?pattern entry","gl4/entry ap7/entry gl4/legs",""],
  ["(?:which|what) runway|runway (?:choice|selection)|(?:choose|pick|select|choosing|picking) (?:a |the |which )?runway","ap7/rwy wx1/comp","land landing take off takeoff active best"],
  ["right of way|who goes first|who yields|who has priority","gl4/row","other another"],
  ["(?:avoid|avoiding|hit|hitting|collide|colliding|collision|collisions|crash into|spot|spotting|see)(?: with| into)? (?:other |another |an )?(?:airplanes?|planes?|aircraft|traffic)|mid ?air collisions?","gl4/see gl17/eyes gl4/row","other"],
  ["(?:how much|max|maximum|too much) (?:weight|baggage|luggage|stuff|cargo)|weight limit|too heavy|overweight|overloaded","gl5/calc gl5/effects gl5/terms","carry bring hold put load loaded"],
  ["(?:what|which) (?:kind|type|sort|grade) of (?:fuel|gas)|(?:fuel|gas) (?:type|types|grade|grades)|(?:what|which) (?:fuel|gas)|car gas|mogas|auto gas","gl2/fuel gl2/refuel","put burn burns run runs on"],
  ["(?:check|checking|inspect|inspecting|do|look at) before (?:a |each |every |the )?(?:fly|flying|flight|takeoff|take off)|pre ?flight|walk ?around","gl1/walk rg3/pre fl1/pre","inspection check checks checklist"],
  ["(?:broken|inoperative|inop|not working|doesnt work|isnt working)","gl11/inop gl2/koel","something equipment instrument instruments gauge gauges part parts"],
  ["(?:documents?|paperwork|papers|identification)","rg2/docs gl11/priv rg1/elig","carry bring onboard board aboard keep with"],

  // Weather and airspace
  ["(?:thunder)?storms?|lightning|thunder","gl7/ts gl8/adv gl8/outlook","far away distance close near stay through around weather miles"],
  ["bumpy|bumps|choppy|turbulen(?:ce|t)|rough (?:air|ride|flight)","gl7/local wx3/mech vs1/va","ride air dangerous crash"],
  ["fog|foggy|mist","gl7/fog gl10/wx","forms? form forming weather morning"],
  ["rain|raining|rainy|snow|snowing|hail|sleet","gl7/precip gl7/ts","weather heavy light through"],
  ["(?:too )?windy|too much wind|(?:max|maximum|how much) wind|wind limits?|strong winds?|high winds?|gusty","wx1/lim gl16/mins gl16/pave ad1/pave","land landing take off takeoff day weather"],
  ["icing|ice","gl7/ice gl2/icing gl7/precip","conditions wing wings on structural"],
  ["(?:through|in|into|above|over|near|around) (?:the |a )?clouds?|cloudy","gl10/wx gl9/imc gl8/catgame","vfr weather day"],
  ["(?:bad|poor) weather|weather (?:minimums?|mins|requirements?|limits?)|weather (?:is )?(?:good|ok|safe)(?: enough)?|(?:good|ok) enough weather|minimum visibility|how much visibility","gl10/wx gl8/catgame gl16/mins gl16/pave","vfr"],
  ["weather","gl8/brief gl8/self gl8/sources gl7/stab","check checking find look forecast report reports briefing before where"],
  ["(?:class )?[bcd]|bravo|charlie|delta","gl10/classes gl10/rules","airspace enter entering entry permission clearance into through need call",
    "class [bcd]|bravo|charlie|delta"],
  ["airspace","gl10/overview gl10/classes gl10/chart","classes class types kinds different controlled"],
  ["no fly zones?|restricted (?:areas?|airspace|zones?)|prohibited (?:areas?|airspace)|tfrs?|stadiums?","gl10/other gl10/sua","where find check"],
  ["speed limits?","gl10/rules gl2/limits","airspace"],
  ["(?:radio|radios)","rc1/tech rc1/call","talk talking speak speaking communicate say calls call",
    "talk|speak|communicat|say|use|using|how"],
  ["(?:sectional|vfr|aviation|aeronautical) (?:charts?|maps?)|sectionals?|(?:read|reading) (?:a |the )?(?:chart|map)","gl14/charts gl10/chart","read reading symbols"],
  ["navigat(?:e|ion|ing)|find (?:my|your|the|their) way","gl14/plan gl14/charts gl14/gps","without gps"],
].map(([subject,pages,extra,needs])=>({
  subject:re(subject), strip:any(subject), pages:pages.split(" "), extra:wordSet(extra),
  needs:needs&&re(needs), drop:needs&&any(needs)
}));

function plainIntent(raw) {
  for(const rule of intents){
    if(!rule.subject.test(raw)||(rule.needs&&!rule.needs.test(raw)))continue;
    let rest=raw.replace(rule.strip," ");
    if(rule.drop)rest=rest.replace(rule.drop," ");
    if(rest.split(" ").every(w=>!w||chatter.has(w)||rule.extra.has(w)))return rule.pages;
  }
}

// “Can you tell me about stalls?” and “How does an altimeter work?” ask
// for the same subject as the bare term.
const wrappers = [
  /^(?:please |hey )?(?:(?:can|could|would|will) you |i (?:want|wanna|need|would like) to |id like to |help me |let me |i (?:dont|do not|cant) |im confused (?:by|about) )?(?:please )?(?:tell me|teach me|show me|explain|describe|learn|know|read|understand|find out|talk)(?: to me)?(?: more)?(?: about| on)? (.+)$/,
  /^(?:what (?:should|do|must) i (?:need to )?know about|whats|what exactly (?:is|are)|what (?:is|are) meant by|(?:info|information|lesson|lessons|basics|intro|introduction|overview|guide) (?:on|about|to|of|for)|meaning of|definition of|define) (.+)$/,
  /^(?:how (?:does|do|did|is|are)|why (?:does|do|is|are)|what (?:does|do|is|are)|whats) (.+?) (?:actually |really )?(?:work|works|do|does|used for|for|mean|means|stand for|important|matter|happen|happens|occur|form|forms|function)$/,
  /^(?:what causes|what is the (?:purpose|point|definition|meaning|function) of|whats the (?:purpose|point|definition|meaning|function) of|(?:purpose|causes?|basics|function) of|why (?:do|does) (?:i|we|you|pilots|planes|airplanes) (?:need|use|have)) (.+)$/,
  /^(?:how (?:do|can|should|would) (?:i|you|we|pilots) |how to )?(?:use|perform|execute|prevent|avoid|calculate|compute|figure out|work out|find|determine|read|interpret|recognize|identify) (.+)$/,
  /^(.+?) (?:explained|explanation|meaning|definition|basics|overview|101|for beginners|for dummies)$/
];
function plainSubject(raw) {
  for(const pattern of wrappers){
    const hit=pattern.exec(raw);
    if(hit)return hit[1].replace(/^how (.+?) (?:works?|forms?|happens?)$/,"$1").replace(/^(?:a|an|the|some|my|your) /,"").replace(/ (?:please|exactly|anyway)$/,"");
  }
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
  const byPage=new Map(),terms=new Map(),population=new Map(),authored=new Set(),aids=new Set();
  function add(page,phrase) {
    if(!terms.has(page))terms.set(page,[]);
    terms.get(page).push(phrase);
  }
  for(const [phrase,keys] of topics)for(const key of keys)add(key,phrase);
  for(const [path,[question,aliases]] of Object.entries(rows)){
    if(due())await pause();
    const parts=path.split("/"), [id,sid]=parts, page=id+"/"+sid;
    const text=normalize(question),tags=aliases.split(",").map(normalize);
    authored.add(text);
    for(const tag of tags)authored.add(tag);
    const [prompt,...tokens]=labelWords([text,...tags]);
    const words=new Set(tokens.flat());
    const keys=tokens.map(tokens=>tokens.join(" ")).filter(Boolean);
    if(!byPage.has(page))byPage.set(page,[]);
    const focused=parts.length===4;
    // A focused MN1 topic lists its name first. Plain words such as
    // “flaps” need a letter question before we can infer a memory aid.
    const aid=id==="mn1"&&focused?tags[0].replace(/ /g,""):"";
    if(aid)aids.add(aid);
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
  const byWord=new Map(),bySize=new Map();
  for(const [page,items] of Object.entries(practice))for(const item of items){
    if(due())await pause();
    const [size,text]=item.split("|");
    const terms=(text||size).split(" ");
    const cue={page,length:Number(size),count:terms.length,weight:terms.reduce((n,t)=>n+weight(t),0)};
    if(!bySize.has(cue.length))bySize.set(cue.length,[]);
    bySize.get(cue.length).push(terms);
    for(const term of terms){
      if(!byWord.has(term))byWord.set(term,[]);
      byWord.get(term).push(cue);
    }
  }
  const ranker=(query,canonical,raw=query)=>{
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
  // A pasted practice question or an authored diagram phrase keeps its
  // own destination. Other short questions may use everyday wording.
  ranker.plain=(query,raw,lookup)=>{
    if(raw.length>90||authored.has(query))return;
    const pages=plainIntent(raw), subject=pages?null:plainSubject(raw);
    const found=pages||(subject&&lookup(subject));
    if(!found?.length)return;
    const letters=memoryWords(raw);
    for(const aid of aids)if(letterLookup(letters,aid))return;
    const words=new Set(concepts(query));
    if(bySize.get(query.length)?.some(terms=>terms.every(t=>words.has(t))))return;
    return found;
  };
  // When a wordy question finds nothing, try again with only its subject.
  ranker.trim=(query,raw,lookup)=>{
    if(raw.length>120||!raw.includes(" ")||authored.has(query))return;
    const kept=raw.split(" ").filter(w=>!chatter.has(w)&&!filler.has(w));
    const short=kept.join(" ");
    if(short.length>3&&short!==query&&(kept.length>1||lookup(short)?.length))return short;
  };
  return ranker;
}
