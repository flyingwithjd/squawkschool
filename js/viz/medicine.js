// Training examples from the FAA OTC guide. The comparison always starts at
// the last dose. A minimum wait and an initial ground trial are distinct.
import {chips} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {line,path,box,dot,label,many,group,ink,dim,gold,blue} from "./plot.js?v=c7741bf882";
import {edge,shadow,steel,metal} from "./drafting.js?v=c7741bf882";
const cases={
  label:["Label only","Unknown",0,"Look past the brand name","The package says every four to six hours. For an applicable NO GO medicine the FAA’s general example uses the longer interval. Five times six gives 30 hours. You still need every active ingredient to know if a longer wait applies."],
  first:["Product A","Diphenhydramine",60,"Twice the label calculation","Diphenhydramine is a sedating antihistamine. The FAA lists a minimum of 60 hours after the last dose. Counting five six-hour intervals would miss another 30 hours."],
  second:["Product B","Chlorpheniramine",120,"The same label interval, a different wait","The FAA lists a minimum of five days after the last dose of chlorpheniramine. This sedating antihistamine can have long-lasting effects even if you feel alert."]
};
function packageArt(ingredient,known){
  const carton=path("M17 16L31 8H99L87 16Z",metal,1,"#29445d")+
    path("M17 16H87V96H17Z",steel,1,"#1b3045")+
    path("M87 16L99 8V87L87 96Z",steel,1,shadow)+path("M88 30L99 22V38L88 46Z",steel,.7,"#695134")+
    box(17,30,70,16,"#785732",gold,0)+path("M32 32V44M26 38H38",ink,3)+
    many(4,i=>line(47,34+i*3,81-i%2*5,34+i*3,ink,1))+
    many(8,i=>line(25,56+i*4,76-i%3*6,56+i*4,steel,1))+
    box(21,51,58,14,known?"#ffcd691c":"#153654",gold,2);
  const pack=group(box(-28,-19,56,38,"#213a55",metal,3)+many(6,i=>{
    const x=-18+i%3*18,y=-9+Math.floor(i/3)*18;
    return dot(x,y,7,shadow,edge,1)+dot(x-1,y-1,5.25,"#7797b7",metal,1)+line(x-4,y+2,x+2,y-4,shadow,.7);
  }),70,92,-12);
  return carton+pack+path("M79 51L121 25M79 65L121 82",gold,1)+
    box(121,12,224,90,shadow,edge,5)+label(135,34,"Active ingredient",dim,"start",14)+
    label(135,55,ingredient,gold,"start",17)+line(135,67,330,67,edge,.9)+
    label(135,88,"Interval",dim,"start",14)+label(330,88,"4–6 hours",ink,"end",15);
}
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
export function mount(host){
  const {F,draw}=weatherWindow(host,"med-otc","Cold remedies",292,"FAA OTC guide");
  const product=chips(F.ctrl,Object.entries(cases).map(([k,[name]])=>[k,name]),"label",render,{label:"Example package"});
  function render(){
    const k=product.value,[,drug,,title,why]=cases[k];
    const bars=k==="label"?"Check each ingredient before inferring a wait.":"Five intervals give 30 hours. FAA minimums are 60 hours for diphenhydramine and five days for chlorpheniramine.";
    draw(figure(k),"Four to six hours between doses. Active ingredient "+drug+". "+bars,title,why,
      "These examples can’t clear you to fly. Check the illness, every ingredient, side effects and the separate ground trial for new medicines with an aviation medical examiner.");
  }
  render();
  return F;
}
