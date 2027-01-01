// PHAK 2, Figures 2-19 and 2-20. The blocks show competing demands,
// not a measurement of human capacity. Flying and scanning always stay.
import {chips} from "./base.js?v=9342e66129";
import {h} from "../core/util.js?v=9342e66129";
import {weatherWindow} from "./weather-window.js?v=9342e66129";
import {fields} from "./flight-window.js?v=9342e66129";
import {aircraft,edge,metal,ridges,shadow,steel} from "./drafting.js?v=9342e66129";
import {path,box,line,dot,label,many,ink,gold,blue,red,green,dim} from "./plot.js?v=9342e66129";

const jobs=[
  ["chart","Field chart","Before start",0],
  ["passenger","Brief cabin","Before start",0],
  ["freq","Stage radios","In cruise",1],
  ["weather","Get ATIS","Late cruise",1],
];
const phases=["Ground","Cruise","Arrival"];
const basic=[2,3,5], limit=8;
const aircraftView=traffic=>
  box(0,0,360,122,"#0f2336","none",0)+ridges(44,22)+fields(201,44,true)+
  (traffic?aircraft(102,45,62,0,false).repeat(2)+
    box(40,5,124,23,shadow,gold)+label(102,21,"Traffic left",gold,"middle",14)+
    path("M102 28V32",gold,1.25):
    box(18,5,154,23,shadow,edge)+label(95,21,"Normal arrival",ink,"middle",14))+
  // The view is through the windshield. A narrow glare shield closes the
  // bottom edge so that the timing bars never compete with the terrain.
  path("M0 0H8L38 108H0ZM360 0H352L322 108H360Z",edge,1,shadow)+
  path("M0 115Q80 98 127 102Q133 94 140 94H220Q227 94 233 102Q280 98 360 115V128H0Z",steel,1.35,shadow)+
  path("M12 115L75 107 127 105M348 115L285 107 233 105M141 98H219",edge,.95)+
  box(161,99,38,16,"#18283c",edge,3)+line(180,100,180,109,metal,1.3)+
  many(5,i=>line(165+i*7.5,103,165+i*7.5,106,i===2?gold:steel,1.25));

function chart(counts,traffic,tasks){
  const x=93, step=21, end=x+limit*step;
  const spare=limit-counts[2];
  const margin=spare<0?-spare+" over":spare>0?spare+" spare":"at limit";
  return aircraftView(traffic)+box(0,119,360,137,shadow,"none",0)+line(0,119,360,119,edge)+
    label(11,140,"Arrival · "+margin,spare<0?red:spare>0?green:gold,"start",15)+
    label(end,140,"Limit "+limit,gold,"middle",14)+
    many(3,i=>{
      const y=152+i*31;
      return label(11,y+15,phases[i],i===2?ink:dim,"start",15)+
        many(11,j=>{
          const active=j<counts[i], over=j>=limit;
          const call=traffic&&i===2&&active&&j>=counts[i]-2;
          const task=tasks[i][j-basic[i]];
          const c=!active?edge:over?red:call?gold:j<basic[i]?steel:blue;
          const fill=!active?"#102032":over?"#743c35":call?"#5c4628":j<basic[i]?"#395574":"#287099";
          const left=x+j*step+2;
          return box(left,y,step-4,20,fill,c,2)+
            (call?dot(left+8.5,y+10,3.8,c,shadow):task?label(left+8.5,y+15,task,ink,"middle",15):"");
        })+label(341,y+15,counts[i],counts[i]>limit?red:ink,"middle",15);
    })+
    line(end,144,end,242,gold,1.7)+path(`M${end-4} 144h8l-4 5Z`,gold,.8,gold);
}

export function mount(host,{initial={}}={}){
  const {F,draw}=weatherWindow(host,"workload","Room for traffic",246,"PHAK 2");
  const grid=h("div",{class:"task-grid"});
  F.ctrl.append(h("span",{class:"label"},"Move work earlier"),grid);
  const jobsAt=jobs.map(([key,name,phase],i)=>{
    const choice=chips(grid,[[key,(i+1)+". "+name]],null,render,{label:name,toggle:true});
    const button=choice.el.firstElementChild;
    button.append(h("small",{},phase));
    return choice;
  });
  const extra=chips(F.ctrl,[["traffic","Traffic call"]],initial.traffic?"traffic":null,render,{label:"Change the arrival",toggle:true});
  const flag=h("span");
  extra.el.firstElementChild.append(flag);
  function render(){
    const busy=!!extra.value, tasks=phases.map(()=>[]);
    jobsAt.forEach(({value},i)=>{
      tasks[value?jobs[i][3]:2].push(i+1);
    });
    const loads=basic.map((n,i)=>n+tasks[i].length);
    if(busy)loads[2]+=2;
    flag.textContent=busy?"On":"Off";
    const spare=limit-loads[2];
    const headline=spare<0?"Arrival over the limit":!spare?"No room to spare":
      busy?"Room to look for traffic":"Room for another demand";
    const reason=busy?"Tower calls traffic to your left. Keep flying, scan and report whether you see it. The two dotted blocks show the extra demand.":
      tasks[2].length?"Gray blocks include flying the airplane. Move a numbered task earlier and follow its block. Turn on the traffic call to test your plan.":
      "You’ve prepared the arrival early. Turn on the traffic call and watch where the extra work lands.";
    const tip=spare<=0?"If you’re falling behind, fly first, drop optional tasks and ask ATC for time or help. The limit is illustrative.":
      "Keep checking for changes to the runway, weather and clearance. Use the airplane’s checklist at the proper time. These blocks are illustrative.";
    const summary=phases.map((name,i)=>name+" "+loads[i]).join(", ")+". Example limit "+limit+". ";
    const schedule=tasks.map((list,i)=>list.length?phases[i]+" tasks — "+list.map(n=>jobs[n-1][1]).join(", ")+". ":"").join("");
    draw(chart(loads,busy,tasks),summary+headline+". "+schedule+(busy?"Traffic ahead on the left.":"Normal arrival."),headline,reason,tip);
  }
  render();
  return F;
}
