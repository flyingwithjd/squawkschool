import { visitState } from "../core/navigation.js?v=ca0d48736e";
import { h, loadPart } from "../core/util.js?v=ca0d48736e";

import { revealStudyPanel } from "./studyhelp.js?v=ca0d48736e";

// The optional practice stays inside the reading. Keep its controls, art
// and example bank out of the first load, including on a direct lesson link.
export function mathPractice(topics,review=false,heading,pageKey) {
  const head=heading || h("summary",{},h("span",{class:"label"},"Mental math"),
    h("span",{},topics.length>1?topics.length+" shortcuts to try":topics[0].title));
  const container=h("div",{class:"math-box"});
  const details=h("details",{class:"math-inline"},head,container);
  let mounted=false;
  details.ontoggle=async()=>{
    if(!details.open)return;
    if(mounted)return revealStudyPanel(details);
    mounted=true;
    try{
      const {mountMath}=await loadPart(import.meta.url,"./mental-math.js?v=ca0d48736e");
      if(details.isConnected){
        container.replaceChildren();
        const session=pageKey?((visitState().mathPages ||= {})[pageKey] ||= {}):undefined;
        mountMath(container,topics,{review,session});
      }
      else mounted=false;
    }catch{
      mounted=false;
      container.replaceChildren(h("p",{},"Couldn’t open this exercise. Close it and try again, or continue reading."));
    }
    revealStudyPanel(details);
  };
  return details;
}
