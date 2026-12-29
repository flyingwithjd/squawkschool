// One observation at a time, plotted both ways. FAA-H-8083-28B,
// figures 25-10, 25-12 through 25-16. Values are for practice.
import {chips} from "./base.js?v=826de2cfe4";
import {weatherWindow} from "./weather-window.js?v=826de2cfe4";
import {path,line,dot,box,group,many,label,ink,dim,gold,blue,red,green} from "./plot.js?v=826de2cfe4";

const data={
  "15Z":{temp:68,dew:51,wind:15,cloud:"Broken",ceiling:110,vis:10,slp:"110",trend:12},
  "18Z":{temp:59,dew:57,rain:true,wind:25,cloud:"Overcast",ceiling:18,vis:3,slp:"086",trend:24}
};
const height=n=>(n*100).toLocaleString("en-US")+" ft";
const pressure=n=>(1000+Number(n)/10).toLocaleString("en-US",{minimumFractionDigits:1})+" mb";

function plot(obs,aviation,decode){
  const {temp,dew,wind,cloud,ceiling,vis,slp,trend}=obs;
  const rain=obs.rain;
  const shaft=group(path("M0 -16V-91M0 -91L32 -79"+(rain?"M0 -79L32 -67M0 -67L16 -61":"M0 -79L16 -73"),ink,3),180,128,-30);
  const sym=dot(180,128,16,ink,ink,2)+
    (rain?"":path("M180 128V114A14 14 0 0 0 166 128Z","none",0,"#0d1b2b"));
  const sky=shaft+sym+label(128,100,temp,ink,"middle",24)+
    (rain?dot(121,128,4,blue)+dot(135,128,4,blue):"")+
    box(202,73,61,36,"#382d1c",gold,6)+label(232,100,aviation?ceiling:slp,gold,"middle",25)+
    (aviation?label(180,176,vis,green,"middle",23):
      label(128,172,dew,green,"middle",23)+label(223,136,"−"+trend,ink,"middle",21)+line(248,121,261,135,red,3));
  // Keep leaders outside the glyphs. The same highlighted position changes meaning.
  const tag=(x,y,key,value,at="start",c=dim)=>label(x,y-1,key,dim,at,14.4)+label(x,y+22,value,c,at,16.5);
  const notes=path("M88 43H112L127 53 M79 91H106 M198 141L235 178H246",dim,1)+
    tag(12,25,"330° true",wind+" kt","start",ink)+tag(12,82,"Temp",temp+"°F","start",ink)+
    tag(348,174,"Sky cover",cloud,"end",ink)+path("M263 91H290L312 64",gold,1.6)+
    tag(348,28,aviation?"Ceiling AGL":"Sea level",aviation?height(ceiling):pressure(slp),"end",gold)+
    (rain?label(12,133,"Light rain",blue,"start",16):"")+
    (aviation?tag(12,186,"Visibility",vis+" SM","start",green)+path("M103 193H119L159 168",green):
      tag(12,186,"Dew point",dew+"°F","start",green)+path("M99 190L114 177",green)+
      tag(348,121,"3 hours","−"+(trend/10).toFixed(1)+" mb","end",red)+line(266,131,272,131,red));
  return many(15,i=>line(i*26,0,i*26,224,"#1e31466b"))+
    many(9,i=>line(0,8+i*26,360,8+i*26,"#1e31466b"))+
    sky+(decode?notes:"");
}

export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"station","Station plot",224,"AWH 25");
  let time=initial?.time==="18Z"?"18Z":"15Z";
  let chart=initial?.chart==="aviation"?"aviation":"general",mode="read";
  function show(){
    const aviation=chart==="aviation", decode=mode==="labels", late=time==="18Z";
    const obs=data[time], {temp,dew,wind,cloud,ceiling,vis,slp,trend}=obs;
    const symbol=aviation?ceiling:slp;
    const raw=`${time}. ${aviation?"Aviation":"General"} surface analysis. Staff toward 330 degrees true with ${late?"two full barbs":"a full barb"} and a half barb. ${late?"Solid circle, two dots left":"Three-quarter filled circle"}. Upper left ${temp}. Upper right ${symbol}. `+
      (aviation?`Below ${vis}.`:`Lower left ${dew}. Right minus ${trend} with a descending line.`);
    const key=aviation?`${symbol} × 100 = ${height(ceiling)} AGL. The number below the circle gives ${vis} statute miles of visibility.`:
      `Restore the leading 10 and the decimal in ${symbol} to get ${pressure(slp)}. Pressure fell ${(trend/10).toFixed(1)} mb in three hours.`;
    const now=`Wind from 330° true at ${wind} kt. ${cloud} sky${late?" with light rain":""}. Temperature ${temp}°F${aviation?".":", dew point "+dew+"°F."}`;
    draw(plot(obs,aviation,decode),decode?raw+" "+key+" "+now:raw,
      decode?(aviation?"Ceiling in hundreds of feet":"Sea-level pressure in tenths of mb"):
        `What does ${symbol} tell you?`,
      decode?key:`You’re looking at a ${aviation?"WPC aviation":"general land"} station plot at ${time}. Identify the gold number, then read the wind and sky cover.`,
      decode?now:(late?"Try both charts. What has changed since 15Z?":"Switch charts. Same station, same weather. Then check your reading with Labels."));
  }
  chips(F.ctrl,[["general","General"],["aviation","Aviation"]],chart,v=>{chart=v;show();},{label:"Surface analysis format"});
  chips(F.ctrl,Object.keys(data),time,v=>{time=v;show();},{label:"Observation time in UTC"});
  chips(F.ctrl,[["read","Read"],["labels","Labels"]],mode,v=>{mode=v;show();},{label:"Station plot key"});
  show();
  return F;
}
