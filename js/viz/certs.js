// ARROW is a memory aid. The examples deliberately omit official forms,
// seals, real registrations and owner data. The pilot inspects each field.
import { htmlScene } from "./kit.js?v=c7741bf882";
import { h, s } from "../core/util.js?v=c7741bf882";
import { revealInPlace } from "./reveal-in-place.js?v=c7741bf882";
import { recordArt } from "./record-art.js?v=c7741bf882";

const papers = [
  ["A","Airworthiness","standard"],
  ["R","Registration","registration"],
  ["R","Radio license","radio"],
  ["O","Operating limits","limits"],
  ["W","Weight & balance","balance"]
];
const docs = {
  standard: {
    name:"Airworthiness certificate", tag:"Standard · White", focus:0,
    rows:[
      ["Registration","N•••AB","Match the marks","Compare the registration on the certificate with the marks on the airplane. They must identify the same aircraft.","14 CFR 91.203(a)"],
      ["Make and model","Cessna 172S","Match the airplane","Read the model carefully. A manual for another 172 variant may give different limits or procedures.","PHAK 9"],
      ["Serial number","172S · Sample","Check the serial number","Compare it with the airframe data plate. A registration can change during the airplane’s life.","PHAK 9"],
      ["Category","Normal / Utility","Read the limitations","A category listed here is only the first check. The airplane’s weight, center of gravity and loading determine which operating limits apply today.","PHAK 9 · 14 CFR 91.9"],
      ["Basis","Approved design","Two checks","Confirm conformity to the approved design including changes. Then decide if the aircraft is in condition for safe operation. A certificate alone cannot show how the airplane looks today.","14 CFR 3.5, 91.7"],
      ["Duration","Conditional","Check the records","A standard certificate normally has no fixed expiration. U.S. registration, compliant maintenance and alterations, and the certificate’s status all matter. Check the log in the next view.","14 CFR 21.181(a)"],
      ["Display","Cabin entrance","Where to find it","Look at the cabin or cockpit entrance. Passengers or crew must be able to read the certificate there.","14 CFR 91.203(b)"]
    ]
  },
  special: {
    name:"Airworthiness certificate", tag:"Special · Pink", focus:1,
    rows:[
      ["Registration","N•••CD","Match the marks","This is a separate example. Verify that the registration marks identify the aircraft you’re inspecting.","14 CFR 91.203(a)"],
      ["Purpose","Experimental","Look beyond the color","Read the category or purpose and the limitations. Experimental, restricted and light-sport are examples. A special flight permit is another kind of special certificate.","14 CFR 21.175"],
      ["Limitations","See attached","Find the restrictions","The attached operating limitations for this experimental aircraft are part of its authorization. Check what operations they permit before flying.","14 CFR 91.9, 91.319 · PHAK 9"],
      ["Duration","Check terms","Read the dates","Duration depends on the kind of special certificate. For example, a special flight permit is valid for the period specified in the permit.","14 CFR 21.181"],
      ["Display","Cabin entrance","Same display rule","Look for the certificate at the cabin or cockpit entrance where passengers or crew can read it.","14 CFR 91.203(b)"]
    ]
  },
  registration: {
    name:"Aircraft registration", tag:"First R", focus:4,
    rows:[
      ["Registration","N•••AB","Compare the numbers","Match the aircraft marks and the airworthiness certificate. This sample masks the digits.","14 CFR 91.203(a)"],
      ["Aircraft","Cessna 172S","Verify the airframe","Compare the manufacturer, model and serial number against the airplane you’re taking.","PHAK 9"],
      ["Owner","Example club","Check for changes","The certificate is evidence of registration. A transfer of ownership can invalidate it before the printed expiration date.","14 CFR 47.41"],
      ["Issued","Mar 14, 2026","Start with the month","Use the last day of March as your starting point when checking a normal seven-year term.","14 CFR 47.40"],
      ["Expires","Mar 31, 2033","Seven years","A March 2026 issue normally runs through the last day of March 2033. The owner can apply for renewal in the six months before expiration.","14 CFR 47.40"],
      ["Location","On board","Check before boarding","Carry the current registration aboard. Temporary authority using a second application copy is conditional, time limited and restricted to U.S. operations.","14 CFR 91.203(a), 47.31(c)"]
    ]
  },
  radio: {
    name:"Radio station license", tag:"Second R", focus:0,
    rows:[
      ["Domestic VHF","Voluntary","Usually licensed by rule","For this U.S. trainer, carriage is voluntary and both flights and communications are domestic. In that case the FCC generally requires no individual aircraft station license.","47 CFR 87.18(b)"],
      ["International","Check license","Change the destination","Fly to Canada or make international communications and the domestic exception no longer fits. Verify the aircraft’s FCC station license before you go.","47 CFR 87.18(b)"],
      ["Pilot","Separate check","Who uses the radio?","The radio station license belongs to the aircraft. Check the pilot’s operator permit requirements separately, especially for international flying.","47 CFR 87.89(d)(4)"]
    ]
  },
  limits: {
    name:"Operating limitations", tag:"O · Limits", focus:0,
    rows:[
      ["Flight manual","Section 2","Use the right handbook","For this trainer, open the approved flight manual to section 2. Check the airplane’s serial number, current revisions and supplements for installed equipment.","14 CFR 91.9 · PHAK 9"],
      ["Markings","Airspeed arcs","Read the dial","On this round airspeed indicator the white arc ends at 85 KIAS, the full-flap limit. Look up limits for other settings in this airplane’s manual.","C172S POH Sec 2 · PHAK 8"],
      ["Placards","Fuel grade","Look at the filler","Compare the grade at the filler with the fuel being delivered. The placards and markings are part of the operating limits.","14 CFR 91.9 · PHAK 9"]
    ]
  },
  balance: {
    name:"Weight and balance", tag:"W · Sample data", focus:1,
    rows:[
      ["Basic empty weight","1,680 lb","Start with this airplane","Use current equipment and loading records for this individual airplane. Similar trainers can have different empty weights.","PHAK 10"],
      ["Empty arm","39.8 in","Where it balances","The empty center of gravity in this example lies 39.8 inches aft of the reference datum. Adding people, bags or fuel can move it.","PHAK 10"],
      ["Empty moment","66,864 lb-in","Check the multiplication","Multiply 1,680 lb by 39.8 in to get 66,864 lb-in. Add each load’s moment, then divide the total moment by the loaded weight to find the new arm.","PHAK 10"],
      ["Record","Current revision","Check the revision","An equipment change can alter both empty weight and balance. Start with the latest data for the airplane and check the loaded result against its limits.","AFH 2 · PHAK 10"]
    ]
  }
};

export function mount(host, {draft = {}} = {}) {
  const { F, body } = htmlScene(host, {cls:"certs"});
  let {paper=0, special=false} = draft;
  const fields=h("div",{class:"cp-fields",role:"group","aria-label":"Fields on the example"});
  const note=h("div",{class:"cp-note","aria-live":"polite","aria-atomic":"true"});
  const label=text=>h("span",{class:"cp-tag"},text);
  const detail=s("svg",{viewBox:"0 0 344 125",role:"img"});
  const title=h("h3",{});
  const kind=label("");
  const tabs=papers.map(([letter,name],i)=>h("button",{type:"button","aria-label":letter+" · "+name,onclick(){
    if(i===paper)return;
    paper=i;
    delete draft.field;
    draw();
  }}, h("b",{},letter),h("span",{},name)));
  const styles=["Standard","Special"].map((text,i)=>h("button",{type:"button",onclick(){
    if(special===!!i)return;
    special=!!i;
    delete draft.field;
    draw();
  }},text));
  const types=h("div",{class:"cp-types",role:"group","aria-label":"Type of certificate"},styles);
  body.append(h("div",{class:"cp-tabs",role:"group","aria-label":"Explore the ARROW papers"},tabs),
    h("div",{class:"cp-heading"},title,types),
    h("div",{class:"cp-columns"},
      h("section",{class:"cp-sample"},h("div",{class:"cp-line"},kind,label("Sample")),fields),
      h("div",{class:"cp-aside"},h("div",{class:"cp-outline"},detail),note)));
  function draw(){
    body.dataset.reading = papers[paper][2];
    tabs.forEach((tab,i)=>tab.setAttribute("aria-pressed",String(i===paper)));
    types.hidden=paper!==0;
    styles.forEach((btn,i)=>btn.setAttribute("aria-pressed",String(special===!!i)));
    const key=paper===0&&special?"special":papers[paper][2];
    const doc=docs[key];
    body.classList.toggle("cp-pink",paper===0&&special);
    title.textContent=doc.name;
    kind.textContent=doc.tag;
    function pick(i){
      Object.assign(draft,{paper,special,field:i});
      const [name,value,head,ex,ref]=doc.rows[i];
      detail.innerHTML=recordArt(key,i,value);
      const readings=Array.from(detail.querySelectorAll("text"),el=>el.textContent);
      detail.setAttribute("aria-label",key==="limits"&&i===1?"White arc to 85 KIAS":
        Array.from(new Set([name,value,...readings])).join(" · "));
      Array.from(fields.children).forEach((btn,j)=>btn.setAttribute("aria-pressed",String(j===i)));
      note.replaceChildren(label(name),h("h4",{},head),h("p",{},ex),h("span",{class:"src"},ref));
    }
    fields.replaceChildren(...doc.rows.map(([key,value],i)=>h("button",{type:"button",onclick:()=>{
      pick(i);
      if(body.clientWidth<=650)revealInPlace(detail.parentElement.parentElement,{focus:null});
    }},h("span",{},key),h("b",{},value))));
    pick(draft.field ?? doc.focus);
  }
  draw();
  return {destroy(){F.destroy();}};
}
