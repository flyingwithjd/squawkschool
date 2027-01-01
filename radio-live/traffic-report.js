
// Distinguish a current outside sighting from a different aircraft, a
// screen target, a previous sighting, or a quotation. The original parser
// still has to verify the ID, type, position, runway, and any readback.
const electronics=/\b(?:electronic(?:ally)?|i pad|i phone|synthetic vision|(?:navigat(?:ion|or)|moving map|traffic|flight|aviation|nav) app|avionics|instruments?|symbol|diamond (?:on|with)|phone|glass(?: panel)?|traffic page|m f d|e f b|t ?c ?a ?s|a d s b|traffic monitor|radar return|track on|on my gps)\b/;
const notOurTarget=/\b(?:a different|wrong (?:one|target|aircraft|airplane|plane)|not (?:him|her|them|that|the one)|something|somebody|someone|some traffic|another one|another (?:aircraft|plane|airplane|pilot)|other one|a car|truck|building|mountain|road|town|lake|city|tower|runway|field|airport|lights|beacon|ground|terrain|water tower|wind ?sock|river|airfield|traffic light)\b/;
const relayed=/\b(?:(?:didn t|did not|never) (?:say|call|report|mean)|(?:wasn t|not) (?:me|us) (?:calling|saying|reporting)|in sight of|i heard|we heard|hearing someone|heard (?:someone|him|her|them|the)|on the radio|told|said|says|saying|calling (?:us|out)|(?:she|he|they|pilot|guy|traffic|airplane|aircraft) (?:just )?(?:called|reported|reports|ha[sv]|see)|(?:has|have|sees?|got|lost) (?:us|me)|(?:according|listening) to)\b/;
const hypothetical=/\b(?:if|when|might|may|(?:we|i) d be|(?:can t|cannot) (?:promise|guarantee)|not (?:positive|sure|certain)|was i|did (?:you|i|we)|am i|is (?:this|it|the|that|your|there)|are (?:we|you)|almost|supposed|once|need to|do (?:i|we|you)|should|will be|we ll|i ll|going to|about to|seems?|would|thought|believe|think|think so|probably|maybe|convinced|can t tell|not convinced|unless|used to|would like|meant to|expect(?:ing)?|intend|not sure|unsure|wish|might be|doubt|uncertain|suppose|can(?:not| t) (?:say|confirm)|by mistake|nearly|verify|whether|confused)\b/;
const mistaken=/\b(?:wrong|something|someone|somebody|a different|other one|not (?:that|the one|him|her|them))\b/;
const obscured=/\b(?:(?:wing|strut|cowl(?:ing)?|nose) (?:is |s )?(?:now )?(?:blocking|hiding|obscuring) (?:her|him|them|it|the traffic)|(?:gone|went|disappeared|slipped|dropped|ducked) (?:under|underneath|behind|below) (?:the |my |our )?(?:(?:left|right) )?(?:wing|strut|nose|cowl(?:ing)?|tail))\b/;
const past=/\b(?:ago|until|earlier|previously|had|did have|saw|used to|was|were|before|for a second|at first|last (?:turn|time))\b/;
const gone=/\b(?:disappeared|went out of (?:sight|view)|out of sight now|(?:it s|he s|she s|they re|now it s) gone|not (?:able to )?(?:maintain|keep)|can(?:not| t) (?:maintain|keep)|unable to (?:maintain|keep)|any ?more|no longer|not (?:now|any longer)|nothing now|just lost|lost (?:sight|visual|contact|track|my visual|him|her|it|the traffic|them)|until (?:just|a|the) (?:moment|second|minute|last|now)|now (?:we don t|i don t|negative contact|i can t|we can t))\b/;
const absent=/\b(?:isn t (?:in sight|visible)|aren t (?:in sight|visible)|not (?:in sight|visible|visual|seeing)|can(?:not| t) (?:see|find|locate)|no (?:sign|contact|joy|luck|eyes|visual)|not (?:quite|yet) in sight|neither of us (?:see|has|can see)|but (?:i|we) (?:still )?(?:don t|can t|cannot)(?: now)?$|negative (?:visual|contact)|unable to (?:see|pick|make|locate)|don t (?:see|have)|haven t (?:seen|been able|found|picked)|not able to see|still (?:searching|looking))\b/;
const scanning=/\b(?:looking for|watch(?:ing)? for|searching|check(?:ing)? for|(?:working|trying) to (?:find|see|spot|pick|locate)|waiting for (?:that |the )?(?:plane|aircraft|traffic|airplane|him|her|them) to come into view|an eye out|a lookout|scan(?:ning)?|trying to get a visual|negative on the traffic)\b/;
const doubt=/\b(?:never|unable|negative|lost|not|no|could|would|missed|blind|nothing|can t|don t|haven t|cannot|no longer|no joy|still looking|anymore|looking for|couldn t|can t see|wasn t|isn t)\b/;
const movement=/\b(?:taxi|hold short|cancel|stop|cross|depart|number|following|follow|behind|going around|go around|land|landing|base|downwind|final|approach|cleared|continue|traffic in the area|at (?:the )?runway)\b/;
const directObject="(?:him|her|them|(?:the |your |that )?(?:traffic|aircraft|plane|airplane))";
const direct=new RegExp("\\b(?:(?:see|seeing|have|got|spotted|acquired|regained|found|looking (?:straight|right) at|picked up|eyes on|visual (?:with|on|contact with)) "+directObject+"|"+directObject+" (?:is |s )?(?:in (?:sight|view)|visual|in plain view)|picked "+directObject+" up visually)\\b");
const outside=/\b(?:visually|with (?:my|our) (?:own )?eyes|out(?: of)? (?:the |our |my )?(?:(?:right|left|side) )?(?:window|windshield)|outside|in plain view|visual contact with)\b/;
const declared=/\b(?:in sight|in view|see|spotted|picked|have eyes on|got eyes on|visual|looking right at|looking straight at|regained|acquired|visually|seeing|found)\b/;
const current=/\b(?:again|now|regained|back in (?:view|sight)|this time)\b/;
const clearRecovery=/\b(?:but |and )?(?:now )?(?:(?:we|i) (?:have |see |can see |ve (?:got )?|do see )?|(?:have |got |see )?)(?:him|her|them|(?:the |that )?(?:traffic|aircraft|plane|airplane))(?: is| s)? (?:back )?(?:in sight|visually|out(?:side| the window))(?: (?:now|again))?$/;
// Extra information can be affirmative only if it explicitly includes
// the called traffic. Naming the field alone never counts for sequencing.
const airAndField=/\b(?:(?:traffic|aircraft|airplane|plane|him|them|her) (?:in sight )?(?:as well as|and|plus) (?:the )?(?:airport|field)(?: in sight)?|(?:field|airport) (?:in sight )?(?:as well as|and|plus) (?:the )?(?:traffic|aircraft|him|her|them)(?: in sight)?)$/;
const pairView=/^(?:(?:we|i) (?:see|have|ve got|can see|have both)|got|have)\b.*\bin sight\b/;
const visual=p=>p.act==="visual"||p.act==="radarSight"&&p.sight==="sighted";
const valid=x=>Number.isFinite(x)&&x>=0&&x<=1;
function searchingStart(words){
  return /\b(?:looking for|negative contact|i couldn t|we couldn t|lost (?:him|her|it|them))\b/.test(words);
}
function scoreOf(estimate){
  return estimate&&valid(estimate.score)&&valid(estimate.current)&&valid(estimate.margin)&&
    estimate.score>=.68&&estimate.margin>.36?estimate.best:null;
}

export function trafficReview({body,p,estimate,question,recheck,reject,device,protectedTerms,radar,named}){
  const reading=scoreOf(estimate);
  const yes=visual(p),prior=reading==="lost";
  if(yes&&/\b(?:have|got) it\b/.test(body)&&!declared.test(body))return reject;
  const screen=device||electronics.test(body);
  const secondary=/\b(?:he|she|they|copilot|instructor|student|passenger|pilot) (?:has|have|sees?|can see)\b/.test(body);
  const endingNegative=/\b(?:negative (?:contact|visual)(?: (?:on our end|for us|now|on my end))?|(?:i|we) (?:still )?(?:can t|cannot|don t|do not|can not|(?:am|re) still looking))$/.test(body);
  if(!protectedTerms&&!movement.test(body)&&endingNegative&&secondary&&
      !/\b(?:if|when|report|say|said|says|should|might|would|asked|as soon|verify|can you|did you|is it)\b/.test(body)){
    const q=recheck("negative contact");
    if(q.act==="search"||q.act==="radarSight"&&q.sight==="searching")return q;
    if(yes)return reject;
  }
  if(!screen&&!protectedTerms&&!question&&p.act!=="follow"){
    const last=updatedContact(body);
    if(last==="seen"&&reading==="seen"&&estimate.current>=.85){
      const q=recheck("traffic in sight");
      if(visual(q))return q;
    }
    if(last==="lost"||last==="search"){
      const q=recheck(last==="lost"?"lost sight of traffic":"negative contact");
      if(q.act==="search"||q.act==="radarSight"&&q.sight==="searching")return q;
    }
  }
  const quoted=relayed.test(body),possible=hypothetical.test(body)&&
    !/^(?:we re|i m|we are|i am) going to (?:keep |continue )?(?:looking|watching|scanning|searching)(?: (?:out )?for (?:him|her|them|it|the traffic))?$/.test(body)&&
    !/^(?:(?:we|i) (?:ll|will) |will )(?:keep|continue) (?:the |an |a )?(?:eye out|scan|lookout|search|looking)/.test(body);
  // Preserve a runway and type already checked by the flight engine.
  const assigned=yes&&!screen&&!quoted&&!possible&&!question&&!doubt.test(body)&&
    (named&&/\bon (?:short )?(?:final|base|downwind)\b.*\bin sight\b/.test(body)||
     /^(?:traffic )?in sight(?: (?:on|for|at|off)\b.*)?$/.test(body));
  const plusField=!quoted&&!possible&&!screen&&!question&&!protectedTerms&&!doubt.test(body)&&
    airAndField.test(body)&&pairView.test(body)&&!movement.test(body)&&
    !notOurTarget.test(body.replace(/\b(?:field|airport)\b/g,""))&&reading==="seen"&&estimate.current>.94;
  const other=notOurTarget.test(body)&&!assigned&&!plusField;
  const thirdPerson=/\b(?:he|she|they|instructor|copilot|passenger|other pilot|the other airplane|the pilot) (?:has|have|can see|sees?|spotted|found|saw)\b/.test(body);
  if(yes&&thirdPerson&&!absent.test(body))return reject;
  const hidden=obscured.test(body);
  const compound=protectedTerms||movement.test(body.replace(obscured," "));
  const clock=when=>/\b(?:o ?clock|at (?:my|your|our) (?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve))\b/.test(when);
  const gated=question&&!/^can confirm /.test(body)&&!/\bneither of us has\b/.test(body);
  const present=direct.test(body)&&declared.test(body)||plusField||
    /^(?:we|i)(?: re| are| m| am)? (?:both )?visual with (?:the )?other traffic$/.test(body)||
    /^(?:yes |affirmative |roger )?(?:that )?traffic (?:is )?spotted(?: now)?$/.test(body);
  const latest=body.split(/\b(?:but|now|however|at first|earlier)\b/).filter(s=>s.trim()).at(-1)?.trim()||body;
  const again=(past.test(body)||screen||absent.test(body))&&current.test(body)&&
    clearRecovery.test(body)&&present&&!doubt.test(latest)&&!scanning.test(latest)&&!gone.test(latest);
  const stillSeeing=/\b(?:still (?:see|have) (?:him|her|them|the traffic)(?: in sight)?|still visual)$/.test(body)&&
    /\b(?:in sight|visual|see|seen)\b/.test(body)&&!doubt.test(body);
  const acquiredNow=/\b(?:now|again|back in sight)\b/.test(body)&&
    /\b(?:(?:i|we) (?:have|see|can see|ve got) (?:him|her|them|the traffic) in sight|(?:he|she|it|they|the traffic|that airplane) (?:s|is|re|are) back in sight)(?: now| again)?$/.test(body)&&
    !/\b(?:promise|not sure|until|said|will|if|wrong|about to|trying to say|starting to say|call|report|guess|probably|might|not (?:that|them|him|her)|wish|pretend|before (?:i|we)|should|didn t say)\b/.test(body)&&
    (searchingStart(body)||gone.test(body)||past.test(body));
  const transition=(again||acquiredNow||stillSeeing)&&reading==="seen"&&estimate.score>.90;
  const view=outside.test(body)&&present&&!/\b(?:not|no|nothing|only) (?:with|out|outside|visual|visually|out the window)\b/.test(body);
  const simultaneous=screen&&present&&/\b(?:see|in sight|watching)\b.*\b(?:even )?without (?:the |my |our )?(?:screen|tablet|display|ipad)$/.test(body)&&
      !doubt.test(body)&&reading==="seen"&&estimate.current>.97||
    screen&&view&&!doubt.test(body.replace(/\bnot (?:just|only)\b/," "))&&/\b(?:both|as well|too|also|in addition|and now|not (?:just|only)|and out|and visually)\b/.test(body);
  const contradicts=reading&&reading!=="seen"&&estimate.current<.12;
  if(yes&&(quoted||gated||possible||other&&!compound||mistaken.test(body)))return reject;
  if(p.act==="follow"&&hidden&&!compound&&!other&&!quoted&&!possible&&!gated){
    const q=recheck("lost sight of traffic");
    return q.act==="search"?q:reject;
  }
  if(p.act==="follow"&&declared.test(body)&&(quoted||screen&&!simultaneous||possible||absent.test(body)||gone.test(body)))return reject;
  if(!p.issue&&!yes&&p.act!=="search"&&p.act!=="radarSight")return;
  if(other||quoted||gated||possible){
    if(yes&&(thirdPerson||!compound||!present||!clock(body)&&contradicts))return reject;
    return;
  }
  if(compound){
    if(yes&&(thirdPerson||screen&&!simultaneous||gone.test(body)||absent.test(body)||contradicts&&!assigned&&!clock(body)))return reject;
    return;
  }
  const lost=hidden||gone.test(body)||prior&&/\b(?:gone|slipped|dropped|disappear(?:ed)?|can t|cannot|isn t|no longer|out of|had|loss|lost)\b/.test(body);
  const searching=absent.test(body)||reading==="search"&&scanning.test(body);
  if(!transition&&(lost||searching)){
    const q=recheck(lost?"lost sight of traffic":"negative contact");
    if(q.act==="search"||q.act==="radarSight"&&q.sight==="searching")
      return {...q,tip:lost?"Report lost sight promptly so the controller can adjust spacing.":q.tip};
    return yes?reject:undefined;
  }
  if(thirdPerson||screen&&!simultaneous&&!transition)return reject;
  if(yes&&!transition&&(past.test(body)||contradicts||scanning.test(body)))return reject;
  if(contradicts||!present&&!acquiredNow||reading!=="seen"||estimate.current<.85)return;
  if(!(transition||simultaneous)&&
      (doubt.test(body.replace(/\bno (?:trouble|problem|difficulty) (?:seeing|spotting)\b/," "))||past.test(body)||scanning.test(body)||screen))return;
  if((!yes||transition||simultaneous||/^can confirm /.test(body))&&!/\b(?:will|expect|until|supposed|plan|if|when|thought)\b/.test(body)){
    const q=recheck("traffic in sight");
    if(radar?q.act==="radarSight"&&q.sight==="sighted":q.act==="visual")return q;
  }
}

// Require an explicit last clause before changing the report in one turn.
const searchWords="(?:negative (?:contact|visual)|no (?:joy|contact|visual)|(?:(?:still )?(?:looking|searching|watching)(?: (?:out )?for (?:you|him|her|them|it|(?:(?:that|the|your) )?(?:traffic|airplane|aircraft)))?)|(?:i|we) (?:don t|cannot|can t) see (?:him|you|them|the traffic))";
const acquiredWords="(?:(?:(?:we|i) (?:have |ve )?)?(?:got |have )?(?:you|him|her|them|it|(?:(?:that|the|your) )?(?:traffic|airplane|aircraft))(?: s| is)? (?:back )?in sight|(?:i|we) (?:can )?see (?:him|her|them|you|(?:that|the) (?:traffic|aircraft|airplane))|eyes on (?:him|her|you|them)|visual with (?:you|him|her|them|the traffic))";
const lossWords="(?:(?:(?:i|we) (?:ve |have )?)?(?:lost (?:sight of )?(?:you|him|her|them|it|the traffic)|lost (?:sight|visual)|no longer (?:have|see) (?:you|him|her|them|it|the traffic)(?: in sight)?)|he (?:just )?(?:disappeared|went out of sight))";
const change=(a,b)=>new RegExp("^(?:(?:all right|yes|okay|roger|thanks|we re|i m|we are|i am|was|i was|we were) )*"+a+" (?:(?:and|but|hang on|there|wait|sorry|okay|oh|now|again|great|yes|earlier|well|uh|no wait|there he is) )*"+b+"(?: (?:right now|now|again|thanks))?$");
const acquiredThenLost=change(acquiredWords,lossWords),acquiredThenSearching=change(acquiredWords,searchWords);
const searchThenAcquired=change(searchWords,acquiredWords),lostThenAcquired=change(lossWords,acquiredWords);
export function updatedContact(body){
  if(acquiredThenLost.test(body))return "lost";
  if(acquiredThenSearching.test(body))return "search";
  if(searchThenAcquired.test(body)||lostThenAcquired.test(body))return "seen";
}

// A pilot may reply to another pilot between scheduled position reports.
// A short receipt does not change spacing, legs, or runway priority.
export function ctafContact(w,c){
  if(w.field.tower||!w.free||w.station!=="ctaf"||w.question||w.need!=="listen"||
      !["downwind","base","upwind","crosswind","approaching"].includes(w.own.phase)||
      c.unsafe||c.rolling||c.ready||c.plan||c.ask||c.wrongSide||!w.planes.size)return;
  const body=c.words.replace(/^(?:twin star|butler(?: county)?) traffic /,"")
    .replace(/ (?:twin star|butler(?: county)?)(?: traffic)?$/,"")
    .replace(/\b(?:thank you|thanks|roger|okay|alright|all right|uh|um|sir)\b/g," ")
    .replace(/\s+/g," ").trim();
  if(!body||body.length>140)return;
  const result=updatedContact(body);
  const pattern=/^(?:(?:we|i) (?:m |am |re |are |ll |will |ve |have |can )?)?(?:still |now |just |also |be )*(?:(?:got|see|have|spotted|visual with|eyes on) (?:you|him|her|them|(?:the |that )?traffic)(?: in sight)?|(?:we ve got |i ve got |have |got |see )?(?:(?:the |that )?(?:airplane|traffic)|you|him|her|them) (?:is )?in sight|traffic spotted)(?: now| too| as well)?$/;
  const scan=/^(?:(?:we|i) (?:m |am |re |are |ll |will )?)?(?:(?:still |be |keep )*(?:looking|watching|searching)(?: (?:out )?for (?:you|him|her|them|(?:that |the )?(?:(?:downwind|crosswind|departing|midfield|landing|inbound|outbound|upwind) )?traffic))?|negative contact|no joy|no visual)$/;
  if(!(result||pattern.test(body)||scan.test(body)))return;
  return c.verified(c.facility,{act:"trafficNote"});
}
