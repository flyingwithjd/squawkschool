// PHAK 8. A coordinated turn is calculated from TAS and bank in level
// flight. The two off-center examples exaggerate differences for comparison.
// No flight director or pitch/bank information comes from the turn gyro.
import {slider,chips} from "./base.js?v=9607af86fd";
import {h} from "../core/util.js?v=9607af86fd";
import {tc} from "./round-gauges.js?v=9607af86fd";
import {weatherWindow} from "./weather-window.js?v=9607af86fd";
import {tailView,edge,steel,pine,hangar,shadow} from "./drafting.js?v=9607af86fd";
import {box,line,path,label,many,dim,ink,gold,blue} from "./plot.js?v=9607af86fd";

const degrees=180/Math.PI,kt=1852/3600;
export const standardBank=tas=>Math.atan(3/degrees*tas*kt/9.80665)*degrees;
export function steady(tas,bank,coord,dir){
  const factor=coord==="slip" ? .8 : coord==="skid" ? 1.2 : 1;
  const rate=9.80665*Math.tan(bank/degrees)/(tas*kt)*degrees*factor;
  const ball=coord==="coord"?0:coord==="slip"?dir:-dir;
  return {rate:rate*dir,roll:bank*dir,ball};
}
const turnName=s=>s>0?"Right":"Left";
const angle=v=>v.toFixed(1)+"°";
const tenth=v=>Math.round(v*10)/10;

function picture({rate,roll,ball},taxi){
  const bank=roll?angle(Math.abs(roll))+" "+turnName(roll).toLowerCase():"Wings level";
  const wing=taxi?
    path("M201 102H353V141H201Z",edge,.8,"#1e3042")+
    path("M201 109H353M201 123H353",steel,1)+
    path("M201 136H353",gold,1.45)+
    hangar(316,98,.93)+hangar(224,98,.88):
    path("M201 93L219 88 235 97 254 94 278 100 295 90 333 95 353 84V141H201Z",steel,.9,"#1e3641")+
    path("M201 130L237 109 296 113 353 100M231 141L255 111M320 141L296 113",edge,1)+
    many(5,i=>pine(315+8*i,128+i, .56+i%3*.15));
  return box(201,9,152,132,"#16304a",edge,5)+wing+
    line(201,99,353,99,blue,1,"5 5")+
    tailView(277,taxi?119:92,roll,.444)+
    label(277,26,taxi?"TAXI CHECK":"ACTUAL BANK",dim,"middle",13)+
    label(277,50,bank,ink,"middle",17)+
    box(201,148,152,49,shadow,edge,5)+
    label(277,164,"BALL",dim,"middle",13)+label(277,188,ball?turnName(ball):"Centered",ball?gold:ink,"middle",17)+
    line(0,207,360,207,edge)+
    label(12,230,taxi?"TURN":turnName(rate).toUpperCase()+" TURN",dim,"start",13)+
    label(111,231,taxi?turnName(rate):angle(Math.abs(rate))+"/s",gold,"start",18)+
    line(190,215,190,235,edge)+
    label(204,230,taxi?"BALL":"90° TURN",dim,"start",13)+
    label(347,231,taxi?"Outside":Math.round(90/Math.abs(rate))+" s",ink,"end",18);
}
export function mount(host,{draft={}}={}){
  const {F,draw,svg}=weatherWindow(host,"turn-lab","Turn coordinator",246,"PHAK 8");
  let dir=draft.dir??1,speed=draft.speed??"90",condition=draft.condition??"coord";
  const buttons=F.ctrl;
  chips(buttons,[["-1","Left turn"],["1","Right turn"]],String(dir),k=>{dir=+k;render();},{label:"Direction"});
  chips(buttons,[["90","90 KTAS"],["120","120 KTAS"],["taxi","Taxi"]],speed,k=>{speed=k;render();},{label:"True airspeed or taxi"});
  const mix=chips(buttons,[["slip","Slip"],["coord","Coordinated"],["skid","Skid"]],condition,k=>{condition=k;render();},{label:"Coordination"});
  const bank=slider(buttons,{label:"Bank",min:5,max:20,step:.1,value:draft.bank??tenth(standardBank(90)),fmt:angle,oninput:render});
  const reset=h("button",{type:"button",class:"chip standard-rate"},"Set standard rate");
  reset.addEventListener("click",()=>{
    mix.set(condition="coord");
    bank.set(tenth(standardBank(+speed)),false);
    render();
  });
  buttons.append(reset);
  function render(){
    Object.assign(draft,{dir,speed,condition,bank:bank.value});
    const taxi=speed==="taxi";
    mix.el.hidden=bank.el.hidden=reset.hidden=taxi;
    const data=taxi?{rate:2*dir,roll:0,ball:-dir}:steady(+speed,bank.value,condition,dir);
    const {rate,ball}=data;
    const direction=turnName(dir).toLowerCase();
    const side=ball?turnName(ball).toLowerCase():"centered";
    const target=bank.value===tenth(standardBank(+speed));
    const title=taxi?"Check both indications":condition==="skid"?"Skid · ball outside":condition==="slip"?"Slip · ball inside":
      target?"Standard rate · coordinated":"Coordinated turn";
    const detail=taxi?`In a ${direction} taxi turn the miniature airplane turns ${direction}. The ball moves ${side}, toward the outside of the turn on level pavement. Check for free movement before flight.`:
      condition==="coord"?(target?"The low wing is on the standard-rate mark. At 3° per second, a 90° turn takes 30 seconds. Change speed and watch the rate change at the same bank.":
        `The ball is centered. At ${speed} KTAS, a level standard-rate turn would need about ${angle(standardBank(+speed))} of bank. Use Set standard rate to compare.`):
      condition==="slip"?`The turn is too slow for this bank. To coordinate at the same bank, ease in ${side} rudder toward the ball. In an intentional slip you may want that ball off center.`:
      `The turn is too fast for this bank. Ease off the excess ${direction} rudder to center the ball. A stall in a skid can turn into a spin. Go around if the approach becomes unstable.`;
    const description=taxi?`${turnName(dir)} taxi turn. Ball ${side}.`:
      `${turnName(dir)} turn at ${speed} knots true, ${angle(bank.value)} bank, ${angle(Math.abs(rate))} per second. Ball ${side}. 90 degrees takes about ${Math.round(90/Math.abs(rate))} seconds.`;
    draw(picture(data,taxi),description,title,detail,taxi?"The taxi turn is illustrative. Check the instrument as you make a normal turn.":"Steady, level turns. Slip and skid rates and ball travel are illustrative. Times exclude rolling in and out.");
    const face=tc(rate,ball);
    for(const [k,v] of Object.entries({x:5,y:8,width:190,height:190,"aria-hidden":"true"}))face.setAttribute(k,v);
    svg.append(face);
  }
  render();
  return F;
}
