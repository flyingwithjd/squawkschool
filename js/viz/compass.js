// AIM 4-3-6 and 2-3-3. Track a physical strip as the direction reverses.
// Keep the compass fixed to magnetic north, including after a change of end.
import {answerEntry} from "../core/answer-entry.js?v=f818a7bc6f";
import {runwayPair,runwayFields} from "../core/runway-math.js?v=f818a7bc6f";
import {frame,chips,slider} from "./base.js?v=f818a7bc6f";
import {s,h} from "../core/util.js?v=f818a7bc6f";
import {responsive} from "./phone.js?v=f818a7bc6f";
import {many,group,label,line,box,dot,grid,arrow,ink,blue,gold,dim} from "./plot.js?v=f818a7bc6f";
import {edge,steel,ice,shadow,halo} from "./drafting.js?v=f818a7bc6f";
import {paintNumber} from "./number-paint.js?v=f818a7bc6f";

export const rwyNum = heading=>Math.round((heading%360+360)%360/10)||36;
const fmt=h=>String(h%360||360).padStart(3,"0")+"°";
const card=h=>["north","northeast","east","southeast","south","southwest","west","northwest"][Math.round(h/45)%8];
const letters={"1":[""],"2":["L","R"],"3":["L","C","R"]};
const reverse=side=>({L:"R",C:"C",R:"L","":""})[side];
const opposite=h=>(h+180)%360||360;
function rose(){
  return grid(0,0,360,254,16,11)+dot(124,127,98,"#0b1825",edge)+
    many(72,j=>group(line(0,-98,0,j%18===0?-86:j%6===0?-89:j%2===0?-93:-96,j%6===0?ice:steel,j%6===0?1.6:1),124,127,j*5))+
    label(124,21,"N",ink)+label(124,244,"S",ink)+label(11,132,"W",ink)+label(236,132,"E",ink)+
    box(251,0,109,254,shadow,"none",0)+line(251,0,251,254,edge)+line(262,127,349,127,edge);
}
function strip(number,other,x,chosen){
  const c=chosen?ink:"#96b4d0",w=/[LCR]/.test(number) ? .246 : .32;
  const len=/[LCR]/.test(number)?22:37;
  return group(box(-14,-69,28,138,chosen?"#303a40":"#1b3043",chosen?gold:steel,1)+
    line(0,-len,0,len,c,1.25,"5 4")+
    many(2,i=>group(many(6,k=>line(-10+(k>2?2:0)+3.6*k,-67,-10+(k>2?2:0)+3.6*k,-61,c,1.6)),0,0,i*180))+
    paintNumber(number,0,58,0,w,c)+paintNumber(other,0,-58,180,w,c)+
    (chosen?arrow(0,88,0,72,gold,2,7)+halo(0,-77,10,gold):""),x,0);
}
function readout(name,hdg,y,top,c){
  return label(305,y+26,top,c,"middle",14)+label(305,y+63,name,c,"middle",31)+
    label(305,y+88,fmt(hdg),ink,"middle",16)+label(305,y+109,card(hdg),dim,"middle",14);
}
export const mount=responsive(build);
function build(host,opts,ph,saved){
  let hdg=saved.hdg??opts.initial?.heading??opts.hdg??274;
  const F=frame(host,{heading:true,cls:"capin principle runway-ends",corners:{tl:"Magnetic north up",tr:"AIM 4-3-6"}});
  const svg=s("svg",{class:"full",viewBox:"0 0 360 254",role:"img"},F.stage);
  const sliderH=slider(F.ctrl,{label:"Magnetic heading",min:1,max:360,value:hdg,fmt,oninput:v=>{hdg=v;reset();}});
  const sets=chips(F.ctrl,[["1","Single"],["2","L / R"],["3","L / C / R"]],saved.par??(opts.map==="lr"?"2":"1"),v=>{
    updateSides();reset();opts.onConfig?.(v);
  },{label:"Parallel runways"});
  const side=chips(F.ctrl,[["L","Left"],["C","Center"],["R","Right"]],saved.side??"L",reset,{label:"Follow one strip"});
  function updateSides(){
    const options=letters[sets.value];
    side.el.hidden=sets.value==="1";
    side.enable(options);
    if(!options.includes(side.value))side.set("L");
  }
  updateSides();
  const flip=h("button",{class:"chip",type:"button"},"Other end");
  const quizButton=h("button",{class:"chip",type:"button"},"Quiz me");
  const row=h("div",{class:"quizrow"});
  const actions=h("div",{class:"end-actions"},flip,quizButton);
  F.ctrl.append(actions,row);
  let quiz=saved.quiz;
  function render(){
    const suffix=sets.value==="1"?"":side.value;
    const n=rwyNum(hdg),m=rwyNum(opposite(hdg)),a=n+suffix,b=m+reverse(suffix),all=letters[sets.value];
    svg.innerHTML=rose()+group(all.map((s,i)=>strip(n+s,m+reverse(s),(i-(all.length-1)/2)*35,s===suffix)).join(""),124,127,hdg)+
      readout(a,hdg,0,"Approach",gold)+readout(b,opposite(hdg),127,"Opposite",blue);
    svg.setAttribute("aria-label",`Runway ${a} on ${fmt(hdg)} magnetic, ${card(hdg)}. From the opposite direction the same strip is ${b} at ${fmt(opposite(hdg))}. ${all.length} runway${all.length===1?"":"s"}.`);
    const tie=hdg%10===5;
    F.explain(`<b>${a} ↔ ${b}</b> · <span class="rwy-math">${runwayPair(n).math}</span><p>${tie?fmt(hdg)+" is halfway between two headings, so either "+rwyNum(hdg-1)+" or "+n+" is possible. Here the number rounds up. Use the published designation.":(n===36?"Near magnetic north, use 36.":"Round "+fmt(hdg)+" to the nearest ten degrees. Drop the last zero to get "+n+".")+" A half-turn changes the number by 18."}${suffix?" Read left to right on approach. "+(suffix==="C"?"Center stays center.":"Left and right switch when you turn around."):""}</p>`);
  }
  function exploring(visible){
    sliderH.el.hidden=sets.el.hidden=!visible;
    side.el.hidden=!visible||sets.value==="1";
    flip.textContent=visible?"Other end":"Back to compass";
    quizButton.textContent=quiz?"New question":"Quiz me";
    F.corner("tl",visible?"Magnetic north up":"View on approach");
  }
  function reset(){quiz=null;row.hidden=true;row.replaceChildren();exploring(true);render();}
  flip.addEventListener("click",()=>{
    if(quiz&&!quiz.answer){reset();return;}
    hdg=opposite(hdg);
    if(sets.value!=="1")side.set(reverse(side.value));
    sliderH.set(hdg,false);
    reset();
  });
  quizButton.addEventListener("click",()=>{
    // Don't start with either end of the strip that was just visible.
    const previous=quiz?.n??rwyNum(hdg);
    const pool=Array.from({length:36},(_,i)=>i+1).filter(n=>(n-previous)%18!==0);
    const n=pool[Math.floor(Math.random()*pool.length)],right=n*10;
    const poolSides=letters[sets.value];
    const s=quiz?poolSides[Math.floor(Math.random()*poolSides.length)]:sets.value==="1"?"":side.value;
    quiz={n,s,right:s?runwayPair(n).other+reverse(s):String(right),draft:{}};
    showQuiz();
    row.scrollIntoView({block:"nearest"});
  });
  function showQuiz(){
    const {n,s,answer,right}=quiz;
    exploring(!!answer);
    row.hidden=false;
    row.replaceChildren(h("p",{},s?`What’s the other end of Runway ${n}${s}?`:`What approximate magnetic heading does Runway ${n} indicate?`));
    function feedback(v){
      const miss=!s?"Check the heading.":parseInt(v,10)===parseInt(right,10)?"Check the letter.":v.at(-1)===right.at(-1)?"Check the number.":"Check both parts.";
      F.explain(`<b>${v===right?"Correct.":miss}</b> ${s?`${runwayPair(n).math}. ${n}${s} becomes ${right}. ${s==="C"?"Center stays center.":"Left and right swap."}`:`Add a zero to the number. Runway ${n} points about ${fmt(+right)} magnetic. For the other end, ${runwayPair(n).math}.`}`);
    }
    function respond(v){
      quiz.answer=v;
      exploring(true);
      hdg=n*10;
      if(s)side.set(s);
      sliderH.set(hdg,false);
      render();
      feedback(v);
      quizButton.focus({preventScroll:true});
      F.explainEl.scrollIntoView({block:"nearest"});
    }
    const fields=s?runwayFields(right):[{
      label:"Heading (°)",value:+right,min:1,max:360,digits:3,
      error:"Enter a heading from 001° to 360°. Use 360° for north."
    }];
    row.append(answerEntry(fields,(_,v)=>respond(v.join("")),quiz.draft));
    if(answer)feedback(answer);
    else {
      // Avoid showing an unrelated strip while the learner predicts.
      const name=n+(s||"");
      svg.innerHTML=grid(0,0,360,254,16,11)+box(104,-4,152,268,"#223446",steel)+
        line(109,0,109,254,ink,2)+line(251,0,251,254,ink,2)+
        many(8,i=>line(121+(i>3?10:0)+i*15.5,191,121+(i>3?10:0)+i*15.5,242,ink,8))+
        paintNumber(name,180,172,0,s ? .92:1.42,ink)+line(180,0,180,s?26:60,ink,3,"22 12")+
        label(48,111,"Runway",dim)+label(48,151,name,gold,"middle",23)+
        label(308,111,s?"Other end":"Heading",dim)+label(308,151,"?",gold,"middle",26);
      svg.setAttribute("aria-label",`On approach to Runway ${name}. Predict the ${s?"opposite end":"magnetic heading"}.`);
      F.explain(s?"<p>Enter the number and choose the letter to see both ends on the compass.</p>":"<p>Enter the heading to the nearest ten degrees.</p>");
    }
  }
  F.explainEl.setAttribute("aria-live","polite");
  render();
  if(quiz)showQuiz();else row.hidden=true;
  return {snapshot:()=>({hdg,par:sets.value,side:side.value,quiz}),destroy:()=>F.destroy()};
}
