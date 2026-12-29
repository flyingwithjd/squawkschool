// Training examples from the FAA OTC guide. The comparison always starts at
// the last dose. A minimum wait and an initial ground trial are distinct.
import {packageArt} from "./health-art.js?v=9f2f476199";
import {chips} from "./base.js?v=9f2f476199";
import {weatherWindow} from "./weather-window.js?v=9f2f476199";
import {line,box,label,many,ink,dim,gold,blue} from "./plot.js?v=9f2f476199";
import {edge,shadow,steel} from "./drafting.js?v=9f2f476199";
const cases={
  label:["Label only","Unknown",0,"Look past the brand name","The package says every four to six hours. For an applicable NO GO medicine the FAA’s general example uses the longer interval. Five times six gives 30 hours. You still need every active ingredient to know if a longer wait applies."],
  first:["Product A","Diphenhydramine",60,"Twice the label calculation","Diphenhydramine is a sedating antihistamine. The FAA lists a minimum of 60 hours after the last dose. Counting five six-hour intervals would miss another 30 hours."],
  second:["Product B","Chlorpheniramine",120,"The same label interval, a different wait","The FAA lists a minimum of five days after the last dose of chlorpheniramine. This sedating antihistamine can have long-lasting effects even if you feel alert."]
};
function figure(key){
  const [,drug,wait]=cases[key],x=h=>18+h*2.7;
  return packageArt(drug,!!wait)+line(0,123,360,123,edge,1)+
    label(18,145,"Five intervals",dim,"start",14)+label(342,145,"30 h",blue,"end",15)+
    box(18,153,324,10,shadow,edge,2)+many(5,i=>box(x(6*i),153,15,10,"#386788",blue,1))+
    (wait?["first","second"].map((k,i)=>{
      const [,name,limit]=cases[k],active=k===key,y=185+i*36;
      return label(18,y,name,active?ink:dim,"start",14)+
        label(342,y,i?"5 days":"60 h",active?gold:dim,"end",15)+
        box(18,y+8,324,10,shadow,edge,2)+box(18,y+8,x(limit)-18,10,active?"#765835":"#21364b",active?gold:steel,2)+
        line(x(30),y+5,x(30),y+21,blue,1.4);
    }).join(""):label(18,185,"FAA drug-specific wait",dim,"start",14)+label(342,185,"Check first",gold,"end",15)+
      [193,229].map(y=>box(18,y,324,10,shadow,edge,2)+many(32,i=>line(19+i*10,y+9,26+i*10,y+1,edge,.9))).join("")+
      label(18,221,"Which active ingredient?",dim,"start",14))+
    many(6,i=>line(x(i*24),240,x(i*24),246,steel,1)+label(x(i*24),262,i,ink,"middle",14))+
    label(180,283,"Days after last dose",dim,"middle",14);
}
export function mount(host,{initial={}}={}){
  const {F,draw}=weatherWindow(host,"med-otc","Cold remedies",292,"FAA OTC guide");
  const product=chips(F.ctrl,Object.entries(cases).map(([k,[name]])=>[k,name]),initial.product??"label",render,{label:"Example package"});
  function render(){
    const k=product.value,[,drug,,title,why]=cases[k];
    const bars=k==="label"?"Check each ingredient before inferring a wait.":"Five intervals give 30 hours. FAA minimums are 60 hours for diphenhydramine and five days for chlorpheniramine.";
    draw(figure(k),"Four to six hours between doses. Active ingredient "+drug+". "+bars,title,why,
      "These examples can’t clear you to fly. Check the illness, every ingredient, side effects and the separate ground trial for new medicines with an aviation medical examiner.");
  }
  render();
  return F;
}
