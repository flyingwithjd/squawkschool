// Three AWC frames from the same minute, extracted at native size from
// FAA-H-8083-28B, figs 24-18, 24-20 and 24-24. The original legends stay
// intact. Overlays live in the lesson so the archive is usable on its own.
import {h} from "../core/util.js?v=0307e35d86";
import {frame, chips} from "./base.js?v=0307e35d86";

export const channels = {
  visible: {
    name:"Visible", page:331, figure:"24-18",
    alt:"Sunlight reflects off a bright cloud mass over the northern Plains at A and a bright band offshore near California at B.",
    key:["Dark","Reflected light","Bright"],
    question:"Can brightness alone tell you which cloud is higher?",
    choices:["A","B","No"], right:2,
    reason:"Sunlight tells you how reflective the clouds are. A bright patch could be low stratus or a much higher cloud. Compare the same spots in infrared."
  },
  infrared: {
    name:"Infrared", page:332, figure:"24-20",
    alt:"The cloud mass at A is deep blue. The deck at B is orange. In this image blue is colder and orange is warmer.",
    key:["Colder","Top temperature","Warmer"],
    question:"Which cloud has the colder top in this image?",
    choices:["A","B","Same"], right:0,
    reason:"A is blue and much colder. Its top is likely higher than B’s orange top. A warm, low cloud can blend into the surface. Check reports for the base."
  },
  vapor: {
    name:"Water vapor", page:334, figure:"24-24",
    alt:"Green and purple near A, gray near B. The offshore cloud pattern seen in the visible image is difficult to distinguish.",
    key:["Colder","Moisture aloft","Warmer"],
    question:"Can you read a surface ceiling at A or B here?",
    choices:["A","B","Neither"], right:2,
    reason:"This channel mainly samples moisture aloft. The deck off California nearly disappears. Look for a local observation and pilot reports before judging ceilings."
  }
};
const handbook="https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf#page=";
const asset=id=>new URL(`../../assets/weather/20190719-1636z-${id}.webp`,import.meta.url).href;

export function mount(host,{draft={}}={}) {
  const F=frame(host,{cls:"sat-look",heading:true,corners:{tl:"Archive · 19 Jul 2019",tr:"1636Z"}});
  const frames=new Map();
  const field=h("div",{class:"sat-map"});
  const photos=h("div",{class:"sat-image"});
  const pins=["A","B"].map(k=>h("span",{class:"sat-pin sat-"+k,"aria-hidden":"true"},h("b",{},k)));
  const key=h("div",{class:"sat-legend"});
  const source=h("a",{class:"sat-source",target:"_blank",rel:"noopener"});
  const imageLink=h("a",{class:"sat-full",target:"_blank",rel:"noopener"},"Full image ↗");
  const error=h("div",{class:"sat-missing",hidden:true});
  field.append(photos,...pins,error);
  F.stage.append(field,key);
  const channel=chips(F.ctrl,Object.entries(channels).map(([id,info])=>[id,info.name]),draft.current||"visible",show,{label:"Satellite channel"});
  const prompt=h("h3");
  const row=h("div",{class:"sat-response",role:"group"});
  const feedback=h("p",{class:"sat-reason","aria-live":"polite","aria-atomic":"true"});
  const results=draft.choices ||= new Map();
  const buttons=[0,1,2].map(i=>h("button",{type:"button",class:"chip",onclick(){
    results.set(channel.value,i);
    judge();
  }}));
  row.append(...buttons);
  F.ctrl.append(prompt,row,feedback);
  F.explainEl.style.display="block";
  F.explainEl.append(h("div",{class:"sat-credits"},source,imageLink));
  function judge(){
    const c=channels[channel.value], chosen=results.get(channel.value);
    buttons.forEach((button,i)=>{
      button.textContent=c.choices[i];
      button.setAttribute("aria-pressed",String(i===chosen));
      button.classList.toggle("on",i===chosen);
    });
    // Keep the markers on the original pixels. Highlight the selected
    // cloud even if two guesses lead to the same explanation.
    pins.forEach((pin,i)=>pin.classList.toggle("selected",i===chosen));
    if(chosen===undefined)feedback.textContent="A is over the northern Plains. B is off the California coast.";
    else feedback.replaceChildren(h("strong",{},chosen===c.right?"Right. ":"Look again. "),c.reason);
  }
  function show(id){
    draft.current=id;
    const c=channels[id];
    if(!frames.has(id)){
      const image=h("img",{alt:c.alt});
      const failed=()=>{
        if(channel.value===id){
          error.textContent="Image unavailable. "+c.alt;
          error.hidden=false;
        }
      };
      image.addEventListener("error",failed);
      frames.set(id,{image,failed});
      image.src=asset(id);
    }
    const {image,failed}=frames.get(id);
    error.hidden=true;
    photos.replaceChildren(image);
    if(image.complete&&!image.naturalWidth)failed();
    field.dataset.band=id;
    key.dataset.band=id;
    key.replaceChildren(...c.key.map(t=>h("span",{},t)));
    source.href=handbook+c.page;
    source.textContent="NOAA / AWC · FAA Fig. "+c.figure+" ↗";
    imageLink.href=asset(id);
    prompt.textContent=c.question;
    row.setAttribute("aria-label",c.question);
    judge();
  }
  show(channel.value);
  return F;
}
