import {DIGITS_WORD,PHONETIC} from "../radio/js/callsign.js?v=b64da88581";
import {COMPOUND_NUMS,WORD_TO_DIGIT} from "../radio/js/radio-lexicon.js?v=b64da88581";
import {repeatedIdentifier} from "./replies.js?v=b64da88581";

// Use a complete alternate reading of an ID that was actually spoken.
// A runway, frequency, number, negative or instruction can never be
// manufactured from the roster. A distant call may be a different pilot.
const symbols=new Map([
  ...DIGITS_WORD.map((d,i)=>[d.toLowerCase(),String(i)]),
  ...Object.entries(PHONETIC).map(([c,t])=>[t.toLowerCase().replace("-",""),c]),
  ["nine","9"],["juliet","J"],["whisky","W"],["alpha","A"]
]);
export const asID=t=>tokenize(t).map(t=>symbols.get(t)||"?").join("");
const tokenize=t=>t.toLowerCase().replace(/\bx[ -]ray\b/g,"xray").replace(/[,!.?]/g," ").trim().split(/\s+/);
const prefix=new Set("skyhawk cessna piper warrior cherokee archer mooney bonanza diamond skylane cirrus pitts november".split(" "));
const introduction=(words,i)=>prefix.has(words[i])||words[i]==="jet"&&words[i-1]==="vision"||words[i]==="star"&&words[i-1]==="twin";
const protect=/^(?:no|not|yes|affirmative|affirm|negative|unable|correction|runway|maintain|climb|descend|miles?|left|right|center|cross|crossing|cleared|hold|holding|short|wait|enter|takeoff|land|landing|stop|go|around|turn|heading|feet|altitude|point|decimal|level|hundred|thousand|squawk|tower|ground|departure|approach|traffic|ready|behind|out|in|above|below|for|to|too|oh)$/;
const filler=/^(?:uh|um|ah|the|a|an|or|day|like)$/;
const operational=/^(?:cancel|disregard|notam|hold|taxi|taxiing|turning|climbing|descending|continue|going|missed|rolling|final|downwind|crosswind|base|entering|taking|leaving|inbound|outbound|overhead|at|on|off|via|behind|follow|following|with|clear|and|line|up|stand|by|back|return|request|stop|full|caution|give|way|after|before|lost|emergency|mayday|pan|again|repeat|say|call|field|remain|expect|pattern|extend|wait|run|runup|vfr|ifr|option|touch|sight|frequency|negative|north|south|east|west)$/;

export function radioIDs(world){
  const w=world.air.atKey||world,allowed=new Set([w.cs.body]);
  if(w.air.short||w.station==="ctaf")allowed.add(w.cs.shortChars);
  for(const a of world.planes.values()){
    if(a===world.own||!a.actor?.tail||a.actor.airline||a.radio?.station&&a.radio.station!==w.station)continue;
    allowed.add(a.actor.tail);
    if(a.radio?.short||w.station==="ctaf")allowed.add(a.actor.tail.slice(-3));
  }
  return allowed;
}

// Never take a suffix out of a longer registration. An intact identifier
// (including traffic on the same channel) has priority over every alternate.
function locate(words,ids){
  const idsFound=[];
  for(let start=0;start<words.length;start++){
    if(!/^\d$/.test(symbols.get(words[start])))continue;
    const before=words[start-1];
    if(symbols.has(before)&&before!=="november")continue;
    const labelled=introduction(words,start-1);
    let body="";
    for(let i=start;i<Math.min(start+5,words.length)&&symbols.has(words[i]);i++){
      body+=symbols.get(words[i]);
      if(!ids.has(body)||body.length<3)continue;
      // All-digit IDs need an explicit make, model or November. A bare
      // heading, squawk, runway or altitude is never a roster match.
      if(!/^\d+[A-Z]{1,2}$/.test(body)&&!(labelled&&/^\d+$/.test(body)))continue;
      if(symbols.has(words[i+1]))continue;
      if(!labelled&&(start!==0&&i+1!==words.length||protect.test(before)))continue;
      idsFound.push({start,end:i+1,body,labelled});
    }
  }
  return idsFound;
}

function change(best,other,target){
  let lo=0,ri=other.length,bi=best.length;
  while(lo<ri&&lo<bi&&other[lo]===best[lo])lo++;
  while(ri>lo&&bi>lo&&other[ri-1]===best[bi-1]){ri--;bi--;}
  if(lo<target.start||ri>target.end||ri-lo>1||bi-lo>1||ri===lo&&bi===lo)return;
  const heard=lo<bi?best[lo]:"";
  if(heard&&(symbols.has(heard)||protect.test(heard)||prefix.has(heard)||/\d/.test(heard)||
    /^(?:never|denied|permission|misread|misunderstood|assigned|unfamiliar|\w+n['’]?t)$/.test(heard)||
    operational.test(heard)||Object.hasOwn(WORD_TO_DIGIT,heard)||Object.hasOwn(COMPOUND_NUMS,heard)))return;
  // A call sign on its own may be a legitimate shorter registration.
  // Do not extend it or fill in the type or a missing first digit.
  const inside=lo>target.start&&ri<target.end;
  if(!heard||!inside)return;
  // A prefix or suffix error could be a different complete registration.
  // Never add a missing digit, even between two other matching digits.
  if(ri!==lo&&!/^[A-Z]$/.test(symbols.get(other[lo])))return;
  if(ri===lo&&!filler.test(heard))return;
  if(!target.labelled&&target.body.length<4)return;
  return {heard,extra:lo===ri};
}

// Combine independent timings of the same complete reading. Disagreement
// about anything outside the registration is not a corrective signal.
export function proposals(best,beams,ids){
  if(!beams?.length||!best||!ids?.size||best.length>490)return [];
  const b=tokenize(best);
  if(b.includes("correction")||locate(b,ids).length)return [];
  const max=Array(beams[0].scores.length).fill(0);
  for(const row of beams)row.scores.forEach((p,i)=>max[i]=Math.max(max[i],p));
  const ranked=[];
  let highest=0;
  for(const {text,scores} of beams){
    const mass=scores.reduce((s,p)=>s+p,0);
    highest=Math.max(mass,highest);
    if(text===best||!text)continue;
    const words=tokenize(text),hits=locate(words,ids);
    if(hits.length!==1)continue;
    const hit=hits[0],edit=change(b,words,hit);
    if(!edit)continue;
    const ratios=scores.map((p,i)=>max[i]?p/max[i]:0);
    const peak=Math.max(...ratios),support=ratios.filter(p=>p>=.035).length;
    ranked.push({text,body:hit.body,hit,edit,mass,peak,support,passes:max.length});
  }
  for(const item of ranked)item.relative=item.mass/Math.max(1e-8,highest);
  return ranked.sort((a,b)=>b.mass-a.mass);
}

// The word-pair scores can drop "double" between two digits even when
// most of the acoustic evidence favors the longer reading. Require the
// same *entire* transmission on two timings, different only at that
// word in a labeled ID. A roster match has no vote in this comparison.
const countWord=/\b(?:double|triple) /;
function countEvidence(best,beams){
  if(!best||best.length>490||!beams?.some(r=>countWord.test(r.text))||
     /\b(?:double|triple|correction|negative|unable|mayday|emergency|pan pan|go(?:ing)?[ -]?around)\b/i.test(best))return;
  const n=beams[0].scores.length;
  if(n<2)return;
  const votes=new Float64Array(n);
  let alt,base=0,top=0;
  for(const {text,scores} of beams){
    const total=scores.reduce((a,b)=>a+b,0);
    top=Math.max(top,total);
    if(text===best){base+=total;continue;}
    if(!countWord.test(text)||text.replace(countWord,"")!==best||!repeatedIdentifier(text))continue;
    if(alt&&alt!==text)return;
    alt=text;
    for(let i=0;i<n;i++)votes[i]+=scores[i]||0;
  }
  if(!base||!alt||votes.filter(v=>v>=.05).length<2)return;
  const mass=votes.reduce((a,b)=>a+b,0),peak=Math.max(...votes);
  if(mass>base&&mass>=.95*top&&peak>=.35)return {text:alt};
  // The two timings suggest different registrations. If the shorter
  // one matches the student, request identification instead of guessing.
  if(mass>=.3*base&&peak>=.15)return {uncertain:true};
}

// A partial match is never sufficient. Two timings must independently
// support the complete alternate. A second possible speaker vetoes it.
export function selectCall(best,beams,ids){
  if(!ids?.size)return best;
  const counted=countEvidence(best,beams);
  if(counted)return counted.text||best;
  const picks=proposals(best,beams,ids);
  const first=picks[0];
  if(!first||first.support<2||first.relative<.35||first.peak<.45)return best;
  if(picks.some(r=>r.body!==first.body))return best;
  return first.text;
}

// One timing can lose the second "eight" in "eight eight Bravo".
// A strong competing registration is grounds to ask, never to fill in
// or remove a digit. Use the same address position and phonetic ending.
function numericAddresses(text){
  const words=tokenize(text),codes=words.map(t=>symbols.get(t)||"?").join("");
  const out=[];
  for(const m of codes.matchAll(/\d{1,6}[A-Z]{0,2}/g)){
    const id=m[0],i=m.index,lead=words[i-1],end=i+id.length;
    if(id.length<3||symbols.has(words[end])||symbols.has(lead)&&lead!=="november")continue;
    const labelled=introduction(words,i-1);
    if(!labelled&&/^\d+$/.test(id))continue;
    const at=labelled?lead:!i?"first":end===words.length?"last":null;
    if(at)out.push({id,at,start:i,closing:end===words.length});
  }
  return out;
}

// A parking-location or ATIS question gives Ground another turn to
// confirm the caller. Allow that question when the actual transcript
// contains one explicit, complete ID. Never resolve two introductions,
// a correction, or a readback using the expected registration.
export function canAskForTaxiDetails(w,text,p){
  if(w.station!=="ground"||w.need!=="ramp"||w.own.phase!=="ramp"||
     p.act!=="groundStart"||p.atRamp&&p.atis||
     /\b(?:correction|sorry|i mean|i meant|make that|double|triple)\b/i.test(text))return false;
  const words=tokenize(text),addresses=numericAddresses(text);
  if(addresses.length!==1||addresses[0].id!==w.cs.body||
     !introduction(words,addresses[0].start-1))return false;
  return !words.some((_,i)=>i!==addresses[0].start-1&&introduction(words,i)&&
    /^\d/.test(symbols.get(words[i+1])));
}

// A second acoustic reading can ask for identification, never supply
// one. Compare only if multiple timings hear the same extra digit in
// a complete group. Ignore mixed speakers and a leading "for" or "to"
// without a type prefix. No need to penalize a slower one-pass phone.
function conflictingGroup(id,at,own,groups,votes){
  if(!groups||groups.length<2)return false;
  let other,count=0;
  for(const list of groups){
    if(list?.length!==1)continue;
    const {id:alt,score}=list[0];
    if(!votes.has(alt)||!(score>=.4)||own.has(alt)||alt.length!==id.length+1)continue;
    if(at==="last"&&/^[24]/.test(alt)&&alt.slice(1)===id)continue;
    if(![...alt].some((d,i)=>/\d/.test(d)&&alt.slice(0,i)+alt.slice(i+1)===id))continue;
    if(other&&other!==alt)return false;
    other=alt;
    count++;
  }
  return count>groups.length/2;
}
// A lost “I mean” or “was that for” can leave two introductions on
// one clearance. Require an identified caller followed by another type
// or November, plus a separate acoustic group. A clipped apology with
// a second sign-off also needs clarification. Never pick between them.
const reportsOther=/\b(?:traffic|in sight|in view|visual|negative contact|follow|following|give way|giving way|yielding|watching|looking|after|ahead|behind|beside|alongside|next to|passing|exiting|waiting|holding|ready (?:for|four)|see|spotted|on (?:the |short |left |right )?(?:base|final|downwind|runway))\b/;
// The audio decoder sometimes drops the short “in” from “we have
// November ... in sight”. This is only for assessing speaker identity.
const sightReport=/\b(?:i|we) (?:have|ve got)\b.*\bsight\b/;
function twoIntroductions(text,own,groups){
  if(!groups.some(list=>list?.length>1)&&!/\bsorry\b/.test(text))return false;
  if(!/\b(?:cleared|line up|taxi)\b/.test(text)||/\b(?:i mean|i meant|make that)\b/.test(text)||
     sightReport.test(text))return false;
  const report=text.replace(/\bno traffic\b/g,"");
  const words=tokenize(text),codes=words.map(w=>symbols.get(w)||"?").join("");
  for(const id of own){
    const i=codes.indexOf(id);
    if(i<=0||!introduction(words,i-1))continue;
    const end=i+id.length;
    const next=words.findIndex((w,k)=>k>=end&&introduction(words,k));
    if(next<0)continue;
    const link=words.slice(end,next).join(" ");
    if(/\b(?:via|taxiway|short of|information|atis)\b/.test(link))continue;
    // A clipped restart (“make ... Skyhawk ...”) between two IDs can
    // sound like “make traffic”. Retain all other traffic-report cues.
    const restart=/^(?:(?:uh|um|sorry|no|wait) )?make(?: [a-z]+)?$/.test(link);
    if(reportsOther.test(restart?report.replace(/\btraffic\b/g,""):report))continue;
    if(/\b(?:is|has|just|taxiing|departing|rolling|lining up|turning|crossing)\b/.test(words.slice(next+1).join(" ")))continue;
    const tail=codes.slice(next+1);
    if(own.has(tail.match(/^\d+[A-Z]{1,2}/)?.[0]))continue;
    if(words.slice(end,next).includes("sorry")&&/\d[A-Z]{1,2}$/.test(tail))return true;
    if(!/^\d/.test(tail))continue;
    for(const list of groups){
      const at=list?.findIndex(hit=>hit.id===id&&hit.score>=.6);
      if(at>=0&&list.slice(at+1).some(hit=>hit.score>=.6&&hit.id.length<=5&&!own.has(hit.id)))return true;
    }
  }
  return false;
}
// In a noisy readback the word decoder may only keep the first of two
// registrations. Independently listen for the pilot's complete address
// followed by another digit group with the same phonetic ending. We can
// ask for a repeat, never use this evidence to change the registration.
function additionalID(text,id,own,groups){
  if(!groups||groups.length<2||!/\b(?:cleared|line up|taxi)\b/.test(text))return false;
  if(sightReport.test(text)||/\b(?:traffic|in sight|following|follow|behind|give way|giving way|yielding|looking|watching|visual|waiting for|holding for)\b/.test(text))return false;
  const ending=id.match(/[A-Z]+$/)?.[0];
  if(!ending)return false;
  let support=0;
  for(const list of groups){
    if(!list||list.length<2)continue;
    const first=list.findIndex(hit=>hit.id===id&&hit.score>=.6);
    if(first<0)continue;
    if(list.slice(first+1).some(hit=>hit.score>=.6&&!own.has(hit.id)&&
       hit.id.length<=5&&hit.id.match(/[A-Z]+$/)?.[0]===ending))support++;
  }
  return support>=2&&2*support>=groups.length;
}
// If a clearance is followed by the pilot's ID and an unexplained
// number, check whether multiple timings heard "correction" in between.
// Match the actual trailing digits. A correction of a runway, heading,
// exit or other instruction is never an identity change here.
function possibleCorrection(text,{id,start},beams){
  const words=tokenize(text);
  if(!/\b(?:cleared|line up|taxi)\b/.test(words.slice(0,start).join(" ")))return false;
  const tail=words.slice(start+id.length);
  if(tail.length>7||tail.some(t=>operational.test(t)||/^(?:exit|exiting|taxiway)$/.test(t)||
    (protect.test(t)&&!/^(?:left|right)$/.test(t))))return false;
  const end=asID(tail.join(" ")).match(/\d{2,5}$/)?.[0];
  if(!end)return false;
  const votes=new Float64Array(beams[0].scores.length);
  for(const row of beams){
    if(!row.text.includes("correction"))continue;
    const [prior,rest]=row.text.split(/\bcorrection\b/);
    if(!rest||!asID(prior).endsWith(id)||!asID(rest).endsWith(end))continue;
    row.scores.forEach((p,i)=>votes[i]+=p);
  }
  return votes.filter(x=>x>=.03).length>=2;
}
export function disputedDigits(text,beams,own,groups,endings){
  const n=beams?.[0]?.scores?.length;
  if(!own?.size||!(n>=2)||!text||text.length>490||/\b(?:correction|mayday|emergency|pan pan|go(?:ing)?[ -]?around)\b/i.test(text))return false;
  if(groups?.length===n&&twoIntroductions(text,own,groups))return true;
  const hits=numericAddresses(text).filter(p=>own.has(p.id));
  if(hits.length!==1)return false;
  if(countEvidence(text,beams)?.uncertain)return true;
  const {id,at,closing}=hits[0],votes=new Map();
  if(n===groups?.length&&additionalID(text,id,own,groups))return true;
  if(!closing&&possibleCorrection(text,hits[0],beams))return true;
  // Multiple timings must hear a substantial untranscribed tail after
  // the same sign-off. A mid-sentence ID leaves room for other numbers.
  if(closing&&endings?.length===n&&endings.filter(word=>symbols.get(word)===id.at(-1)).length>n/2)return true;
  for(const row of beams){
    const matches=numericAddresses(row.text).filter(p=>p.at===at);
    if(matches.length!==1)continue;
    const alt=matches[0].id;
    if(alt!==id){
      if(own.has(alt)||alt.length!==id.length+1)continue;
      if(![...alt].some((c,i)=>/\d/.test(c)&&alt.slice(0,i)+alt.slice(i+1)===id))continue;
      // A trailing "for" or "to" before an unlabeled call sign.
      if(at==="last"&&/^[24]/.test(alt)&&alt.slice(1)===id)continue;
    }
    if(!votes.has(alt))votes.set(alt,new Float64Array(n));
    const score=votes.get(alt);
    for(let i=0;i<n;i++)score[i]+=row.scores[i]||0;
  }
  const best=votes.get(id);
  if(!best)return false;
  // Both acoustic heads have to support the same competing address.
  if(n===groups?.length&&conflictingGroup(id,at,own,groups,votes))return true;
  const sum=a=>a.reduce((x,y)=>x+y,0);
  for(const [alt,score] of votes){
    if(alt===id)continue;
    const wins=score.filter((p,i)=>p>best[i]&&p>.085).length;
    // “Niner” can produce both “niner” and “nine” in one decode. Only
    // disregard a six-character alternative if every independent digit
    // group hears the exact spoken ID and the combined word votes agree.
    const doubled=[...alt].some((c,i)=>c===alt[i-1]&&/\d/.test(c)&&alt.slice(0,i)+alt.slice(i+1)===id);
    if(alt.length===6&&doubled&&sum(best)>sum(score)&&groups?.length===n&&
        groups.every(g=>g?.length===1&&g[0].id===id&&g[0].score>=.98))continue;
    if(wins>=2&&sum(score)>=.5*sum(best))return true;
    if(wins&&Math.max(...score)>=.45&&sum(score)>=.4*sum(best)&&doubled)return true;
  }
  return false;
}

// When the existing readback check already needs identification, name an
// actual conflicting aircraft. A traffic report or question is not an ID.
// Do not infer any action, clearance, aircraft type or replacement text.
export function explainIdentity(world,text,result){
  if(!result.issue||result.reply!=="sayFull"||!text||text.length>490||
    /\b(?:follow\w*|behind|correction|in sight|about|ahead|give way|talking to|was that|is that|for us)\b|\?/i.test(text))return result;
  const w=world.air.atKey||world;
  const words=tokenize(text);
  const ids=radioIDs(world);
  ids.add(w.cs.shortChars);
  const hits=locate(words,ids);
  if(hits.length!==1||!hits[0].labelled)return result;
  const id=hits[0].body;
  if(id===w.cs.body||id===w.cs.shortChars)return result;
  const planes=[...world.planes.values()].filter(a=>a.actor?.tail===id||
    a.radio?.short&&a.actor?.tail?.slice(-3)===id);
  if(planes.length!==1)return result;
  return {...result,hint:"That ID matches "+planes[0].actor.call+". Use “"+w.cs.fullSpoken+"” for your aircraft."};
}
