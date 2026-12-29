// A deliberately unusual Day 1 example that includes all six legend colors.
// The same forecast stays behind an observation, so students can compare
// the type of information each source contributes. NWSI 10-512 §§2–3.
import {chips,row} from "./base.js?v=0df2eb1fd4";
import {pxScene,T,L,C,P,R,INK} from "./kit.js?v=0df2eb1fd4";
import {h} from "../core/util.js?v=0df2eb1fd4";

const ink="#0b1522",amber="#ffca5b";
// Unit square, north up. Label positions are checked against the polygons.
export const zones=[
  {code:"TSTM",name:"General storms",color:"#c1e9c1",edge:"#437043",pin:[50,70.5],
   points:[[14,-1],[100,-1],[100,18],[93,30],[86,42],[80,56],[81,65],[71,73],[63,85],[57,94],[44,98],[35,88],[29,75],[27,62],[22,55],[16,40],[6,29],[9,13]],
   why:"The pale green area carries at least a 10% chance of general thunderstorms. Even a storm below severe thresholds can bring lightning, violent gusts and turbulence."},
  {code:"MRGL",name:"Marginal",color:"#73af72",edge:"#306635",pin:[24,17],
   points:[[25,-1],[93,-1],[94,13],[86,25],[77,40],[76,51],[67,62],[58,65],[49,64],[37,57],[31,45],[23,32],[15,25],[17,11]],
   why:"Isolated severe storms are possible. Even one on your only way home could block the return."},
  {code:"SLGT",name:"Slight",color:"#f6f67f",edge:"#787719",pin:[47,53],
   points:[[32,-1],[85,-1],[84,15],[73,32],[71,46],[63,57],[53,59],[39,55],[35,42],[29,32],[22,26],[29,13]],
   why:"A more organized severe threat can affect a limited area. Slight describes the regional outlook. An individual storm can still be intense."},
  {code:"ENH",name:"Enhanced",color:"#eac17c",edge:"#a46721",pin:[55,34],
   points:[[44,-1],[80,-1],[78,15],[69,30],[66,44],[59,50],[52,49],[43,40],[37,32],[34,24],[41,11]],
   why:"Greater coverage or intensity of severe storms is possible. Read the timing discussion for both the outbound and return legs."},
  {code:"MDT",name:"Moderate",color:"#ed8582",edge:"#ae3838",pin:[45,21],
   points:[[51,0],[69,2],[74,8],[70,22],[59,28],[48,29],[39,24],[43,14]],
   why:"A substantial severe weather episode is possible. The forecast can involve many severe storms or a smaller number of especially intense ones."},
  {code:"HIGH",name:"High",color:"#ff8cff",edge:"#a5339f",pin:[60,13],
   points:[[54,6],[64,6],[69,10],[66,17],[60,21],[52,18],[50,13]],
   why:"Reserved for rare, especially dangerous outbreaks. This training example includes all five numbered categories to show the full scale."}
];
export const direct=[[8,43],[92,43]],via=[direct[0],[50,87],direct[1]];
const report="C reports TSRA at 18Z";
export function mount(host,{initial}={}){
  const category=mode=>mode==="direct"?3:0;
  let mode=initial?.mode==="via"?"via":"direct",sel=category(mode);
  const S=pxScene(host,{cls:"cvo",heading:true,corners:{tl:"Practice · Day 1",tr:"13Z to 12Z +1"}},draw);
  const {F}=S;
  const modes=chips(row(F.ctrl),[["direct","Direct"],["via","Via C"],["report","18Z report"]],mode,k=>{
    mode=k;
    sel=category(k);
    key.set(zones[sel].code);
    S.redraw();
  },{label:"Compare routes and reports"});
  modes.el.classList.add("cvo-modes");
  const key=chips(row(F.ctrl),zones.map(z=>[z.code,z.code]),zones[sel].code,code=>{
    sel=zones.findIndex(z=>z.code===code);
    S.redraw();
  },{label:"Inspect an outlook category"});
  key.el.classList.add("cvo-legend");
  for(const [i,b] of [...key.el.children].entries()){
    const z=zones[i];
    b.style.setProperty("--key",z.color);
    b.setAttribute("aria-label",z.code+" · "+z.name);
    b.append(h("small",{},(i?i+" · ":"")+z.name));
  }
  function draw(g,W,H){
    const detour=mode!=="direct",later=mode==="report",small=W<370;
    const k=W/100,v=H/100;
    const path=pts=>"M"+pts.map(([x,y])=>(x*k).toFixed(1)+","+(y*v).toFixed(1)).join("L");
    R(g,0,0,W,H,{fill:"#1a3042"});
    // Distant shoreline, rivers and county boundaries are deliberately quieter than the forecast.
    for(const [i,z] of zones.entries()) {
      P(g,path(z.points)+"Z",{stroke:z.edge,fill:z.color,w:i===sel?2.3:1});
    }
    for(const list of [
      [[0,9],[21,9],[21,38],[36,38],[36,32],[81,32],[81,18],[100,18]],
      [[0,73],[28,73],[29,51],[61,51],[62,86],[77,86],[77,101]],
      [[38,0],[37,16],[58,17],[57,32]],[[0,38],[21,38],[22,73],[20,100]],
      [[74,32],[74,64],[91,64],[91,79],[100,78]],[[36,38],[36,51]],
      [[89,0],[90,18]],[[44,51],[43,65],[41,81],[41,100]]
    ])P(g,path(list),{stroke:"#354557",op:.48,w:.75});
    for(const list of [
      [[25,0],[30,13],[36,22],[39,30],[33,37],[34,41],[39,48],[37,52],[40,56],[37,59],[37,62],[33,68],[35,74],[32,77],[31,88],[25,93],[23,100]],
      [[93,-1],[88,7],[81,12],[81,17],[74,21],[71,29],[69,36],[62,40],[61,44],[56,55],[51,60],[43,59],[37,62]],
      [[100,50],[87,61],[85,66],[76,72],[75,85],[72,89],[64,94],[63,100]]
    ])P(g,path(list),{stroke:"#4383ae",w:1.1,op:.72});
    for(const [x,y] of [[13,16],[18,52],[46,36],[16,68],[86,41],[69,51],[88,70],[72,78],[34,28],[78,26],[89,11],[26,81],[54,67],[30,56],[57,25],[27,38]]){
      C(g,x*k,y*v,1.85,{fill:ink,sw:.6,stroke:INK,op:.67});
    }
    const line=path(detour?via:direct);
    P(g,path(detour?direct:via),{w:1.8,stroke:ink,dash:"3 5",op:.57});
    P(g,line,{stroke:ink,w:5});
    P(g,line,{stroke:amber,w:2.4});
    const label=(x,y,t,col,sz=12,bezel)=>{
      const w=t.length*(sz*.63)+12;
      R(g,x-w/2,y-11,w,22,{rx:5,sw:1.2,stroke:bezel,fill:ink,op:.98});
      T(g,x,y,t,{size:sz,weight:650,fill:col,anchor:"middle",base:"middle"});
    };
    for(const [i,z] of zones.entries()){
      const [x,y]=z.pin;
      if(sel===i) label(x*k,y*v,z.code,z.color,small?11:13,z.color);
      else T(g,x*k,y*v,i?String(i):"T",{anchor:"middle",base:"middle",weight:750,fill:ink,size:small?13:15});
    }
    for(const [i,[x,y]] of via.entries()){
      const c=i===1;
      C(g,x*k,y*v,6,{fill:ink,stroke:INK,sw:1.7});
      L(g,x*k-2,y*v+2,x*k+2,y*v-2,{stroke:INK,w:1.8});
      label(x*k,y*v+(c?-23:22),["A","C","B"][i],INK);
    }
    if(later){
      const x=via[1][0]*k,y=via[1][1]*v;
      C(g,x,y,10,{sw:2.7,stroke:"#a61d38"});
      L(g,x+9,y+5,x+26,y+13,{stroke:"#a61d38",w:2});
      label(x+53,y+13,"TSRA","#ffac99",13,"#ff938a");
    }
    const z=zones[sel];
    const focus=detour?"The route via C crosses only the light green area.":"The direct route reaches Enhanced risk south of the outbreak’s highest risk.";
    const why=later?"C reports a thunderstorm with rain. The pale green forecast and that report can both be right. Stay on the ground and reassess.":
      detour?"Via C avoids every numbered risk area. Before committing to the detour, check what C reports at 18Z.":
      "The line from A to B crosses the orange area. A friend suggests stopping at C to stay south of the severe threat. Check the detour.";
    S.el.setAttribute("aria-label","Example Day 1 outlook valid 13Z to 12Z the next day. "+focus+(later?" "+report+".":"")+" Selected "+z.name+".");
    F.caption(later?"18Z observation":detour?"Via C · TSTM":"Direct · 3 ENH",later?"TSRA at C":detour?"Outside the numbered areas":"Enhanced risk on the route");
    F.explain(why+" <strong>"+z.code+" · "+z.name+".</strong> "+z.why+' <span class="src">AWH 27.17.1 · NWSI 10-512</span>');
  }
  return {destroy:()=>F.destroy()};
}
