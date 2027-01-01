// Help with a transmission is separate from reading back a clearance.
// The caller checks the aircraft, station and most recent addressed turn.
// Match the entire remaining request so a runway, route or restriction
// cannot be swallowed by an incidental "lost" or "couldn't copy".
const problem=[
  /^(?:you (?:are|re|were)|youre|your (?:radio|transmission) (?:is|was)|the radio (?:is|was)) (?:really |still )?(?:cutting (?:in and )?out|breaking up)(?: on (?:me|us))?$/,
  /^(?:think )?(?:you|(?:your|the) (?:radio|call|transmission|last(?: transmission)?)) (?:cut (?:out|off)|broke up|(?:got|was) stepped on)(?: on (?:me|us))?$/,
  /^(?:(?:there (?:s|is|was)|all (?:i|we) (?:hear|heard) is|heard|got|hearing|getting|receiving|have) )?(?:(?:a lot of|too much|some|nothing but|just) )?static(?: (?:in|on|over) (?:the |my |our )?(?:radio|headset|frequency|last (?:call|transmission)))?$/,
  /^(?:(?:may|might) have |think (?:i|we) )?(?:misread|misunderstood)(?: (?:you|it|that|the (?:instruction|clearance|route)|(?:the |your )?last(?: call| transmission)?))?$/,
  /^(?:think (?:i|we) )?(?:read|heard|got|copied) (?:it|that|the last one) wrong$/,
  /^(?:don t|do not) think (?:i|we) (?:read|heard|got|copied) (?:it|that|the last one) right$/,
  /^(?:never|haven t|have not) (?:got|received|copied|heard|understood)(?: (?:it|that|anything|you|the (?:route|instructions)|(?:the |your |that )?last(?: one| call| transmission)?))?$/,
  /^(?:not (?:hearing|getting|receiving)|(?:cannot|can t|can not|couldn t|could not|didn t|did not) (?:hear|get|copy|understand|catch))(?: (?:it|that|anything|(?:any|all) of (?:it|that)|every(?:thing| word)|you|the (?:whole thing|route|instructions)|(?:the |your |that )?last(?: one| call| transmission)?))?$/,
  /^(?:just )?missed (?:it|that|(?:a|the) transmission|(?:the )?(?:beginning|end|first half|last part|last transmission))$/,
  /^(?:got|copied|heard|caught) (?:the )?(?:start|beginning|end|first (?:part|half)|last (?:part|half)) only$/,
  /^(?:say|read|give (?:me|us)) (?:it|that|the (?:first|last) part) (?:once more|one more time|again)$/
];
export function missedCall(request,ground){
  const s=request.replace(/^(?:sorry |pardon me )?(?:(?:we|i) )?/,"");
  return problem.some(re=>re.test(s))||ground&&(
    /^(?:(?:i|we) )?(?:missed|(?:couldn t|could not|didn t|did not) (?:hear|get|copy|catch)) (?:the |your |those )?(?:taxiways?|taxi (?:route|instructions))$/.test(s)||
    /^(?:say|read|repeat) (?:again )?(?:all |the )?(?:taxiways?|taxi (?:route|instructions))(?: again)?$/.test(s)||
    /^(?:(?:give (?:me|us)|say|read|repeat) (?:the |that )?(?:last (?:part|half)|first half)|(?:say|read|repeat) (?:the |that )?first part)$/.test(s)||
    /^(?:only )?(?:got|copied|heard|caught) (?:the )?(?:first|last) (?:one|two|three)(?: taxiways?| turns?)?$/.test(s)
  );
}

const directions=[
  /^(?:(?:this is |it s )?(?:our |my )?first (?:visit|time) (?:here|at (?:the|this) (?:field|airport))|(?:have |ve )?never been (?:here|to this (?:field|airport))(?: before)?|(?:got |a little |all )turned around)$/,
  /^give (?:me|us) (?:the |that )?first (?:part|turn|leg|taxiway)(?: (?:of|on) (?:the|that) (?:route|taxi))?$/,
  /^(?:(?:a (?:little|bit)|still) )?confused(?: (?:here|about (?:the|that|this) (?:taxi )?(?:route|last turn|turn)))?$/,
  /^(?:(?:a (?:little|bit)|still|pretty) unfamiliar|unfamiliar|(?:not|aren t|am not) (?:too |at all |very |really )?familiar)(?: (?:here|with (?:(?:the|your|this|these|that|those) )?(?:airport|field|place|taxiways?|route)(?: here)?))?$/,
  /^(?:(?:think (?:i am|i m|im|we are|we re|were) |still |a (?:little|bit) )?lost(?: here| on the ground)?|(?:new to (?:this|the) (?:airport|field)|new here)|(?:not sure|don t know) (?:which way to go|where (?:i am|we are)))$/,
  /^(?:help (?:us|me) with|(?:(?:need|could use) (?:a little |some )?help (?:with|finding))) (?:the |these |those )?(?:taxi|taxiways?|taxi route|runway)$/,
  /^(?:(?:could|can) (?:i|we) (?:have|get)|give (?:me|us)|need|could use|request(?:ing)?) (?:a little |some )?(?:taxi )?directions(?: (?:out|to the runway))?$/,
  /^(?:(?:can|could) we )?(?:split|break) (?:this|that|it|(?:those|these|the|that) (?:taxi )?(?:instructions|route)|(?:this|that) one) (?:up|down)$/
];
export const groundHelp=request=>directions.some(re=>re.test(request));
export const partSlower=request=>/^(?:say|read|repeat|give (?:me|us)) (?:the |that )?(?:first|last) (?:part|half)(?: again)? (?:a (?:bit|little) )?(?:slower|(?:more )?slowly)$/.test(request);

// A report about another pilot is not a request for progressive taxi.
// Leave legitimate questions about who was addressed to the repeat logic.
const thirdParty=/\b(?:(?:someone|somebody) else|(?:the |that |other |another )?(?:aircraft|airplane|plane|pilot|cherokee|piper|skyhawk|cessna|bonanza|mooney|cirrus|jet|traffic)(?: (?:in front|ahead|behind)(?: of)?(?: us| me)?)?|he|she|they) (?:just |is |was |are |also )?(?:wants?|needs?|asked|asking|requested|requesting|lost|confused)\b/;
const cancelHelp=/\b(?:(?:disregard|cancel|withdraw|skip)(?: (?:that|the|our|my))?(?: request)?(?: for)?|no need for|(?:not|don t|dont|do not|won t|wont|will not|didn t|didnt|did not) (?:want|need|ask for|asking for|request|requesting)) (?:any |the |a )?(?:progressive|help|assistance|directions|step by step|guidance)\b/;
const cancelRepeat=/\b(?:no need (?:for|to)|no (?:thank you|thanks) (?:for|on)(?: the)?|(?:disregard|cancel)(?: (?:our|my|the|that) request for)?|(?:don t|dont|do not) (?:need|want)(?: you)?(?: to)?|no|don t|dont|do not) (?:a )?(?:repeat|(?:say|read) (?:that |it |the route )?again|reread)\b/;
export function checkHelp(p,text){
  if(p.issue||p.incursion||!text||text.length>490)return p;
  const guidance=p.act==="taxiHelp"||p.act==="progressive"||p.progressive;
  if(!guidance&&p.act!=="repeat")return p;
  const words=text.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  if(guidance&&(thirdParty.test(words)||cancelHelp.test(words)||/\bdo you (?:want|need) (?:any |some )?(?:help|assistance)\b/.test(words)))
    return {issue:true,hint:"Your taxi instructions are unchanged. Ask Ground for progressive taxi if you need directions."};
  if(!guidance&&cancelRepeat.test(words))
    return {issue:true,hint:"Read back the assignment when ready. Ask for the part you missed if needed."};
  return p;
}
