// Pattern study plates. Draw the two circuits in one local frame, with
// the arrival from the right. Mirror positions, never numbers or text.
// Each call starts at its actual leg. Requests have no authorized turn.
import {gold,blue,mint,warn,paper,art,aircraft,runway,label,draw,fill,group,pos,flip,track,arrow,dot,many} from "./call-art.js?v=6800e5bb3c";
import {pathReplay} from "./call-motion.js?v=6800e5bb3c";

const top=94,bottom=239;
const downwind=new Set(["close_abeam","early_dw_30","after_orbit","dw_mid","dw_30","dw_ext","dw_30_ext","extend_30","extend_28r"]);
const upwind=new Set(["dep_axis","go_around","upwind_28r","upwind_30","extended_upwind"]);
const glyph=(x,y,h,scale=.59)=>aircraft(x,y,h,scale,blue,false);
const boundary=(d)=>draw(d,"#538099",2,"6 8");
const field=(r,left)=>{
  const lane="M144 222V202Q144 190 156 190H324Q336 190 336 202V222M206 190V222M260 190V169";
  const hangar=group(pos(236,153),fill("M-6 -5H67V28H-6Z","#2e4351")+
    many(3,i=>group(pos(i*21,0),fill("M2 3H19V20H2Z","#152735")+fill("M0 0H17V16H0Z","#55697b")+
      fill("M0 0H17V7H0Z","#7a91a3")+draw("M1 7H16","#b3c7d8",1))));
  return flip(left,fill("M100 219Q100 210 112 210H127V191Q127 176 142 176H217L229 139H308L320 174Q352 174 352 194V210H368Q380 210 380 221V257Q380 268 371 268H110Q100 268 100 257Z","#1a3339")+
    draw(lane,"#43576b",12)+draw(lane,"#deb765",1.6)+hangar+
    many(3,i=>group(pos([144,206,336][i],213),draw("M-7 -3H7M-7 -1H7","#ffcf53",1.25)+draw("M-7 1.5H7M-7 4H7","#ffcf53",1.25,"2.4 3.1"))))+
    runway(r,bottom,!left,left?171:111,258);
};

function trafficLayer(traffic,left,following){
  const X=x=>left?540-x:x;
  // Keep the label on the same side of the circuit as the traffic.
  function marker(x,y,h,tx,ty,name,dx=0,dy=-19){
    const endY=ty>y?ty-17:ty+8;
    return draw(`M${X(x+dx)} ${y+dy}L${X(tx)} ${endY}`,blue,1.5)+
      glyph(X(x),y,left?-h:h)+label(X(tx),ty,name,blue,16);
  }
  return (traffic||[]).map(({nodeId:n})=>{
    if(/^hs_/.test(n))return marker(336,188,180,350,149,"Holding short");
    if(/^clear_/.test(n))return marker(206,187,0,169,143,"Clear");
    if(/^dw_/.test(n))return marker(333,top,90,380,150,"Downwind",0,19);
    if(/^cross/.test(n))return marker(56,157,0,116,132,"Crosswind");
    if(/^rwy_/.test(n))return marker(263,bottom,270,213,138,"On runway");
    if(n==="ramp")return marker(205,182,90,163,142,"On ramp");
    if(/^upwind|^dep_straight/.test(n))return marker(55,bottom,270,147,147,"Climbing");
    if(n==="short_fin"||/^final/.test(n)){
      const x=n==="short_fin"?403:n==="final_28r"?428:/[34]mi/.test(n)?501:461;
      const what=following?"No. 1":n==="short_fin"?"Short final":n.match(/_(\d)mi/)?.[1];
      const text=what?.length===1?what+" NM final":what||"On final";
      return track(`M${X(Math.min(x+55,539))} 239H${X(x)}`,blue,false,2.5)+
        marker(x,bottom,270,420,169,text);
    }
    return "";
  }).join("");
}

export function circuitGraphic(scene,call){
  const {node,nodeId:id,step,traffic,example:text}=call;
  const {name,focus}=step.study,r=scene.airport.activeRunway;
  const left=scene.airport.id==="KSQA",hand=left?"Left":"Right",tower=call.channel.short!=="CTAF";
  const X=x=>left?540-x:x,mirror=s=>flip(left,s);
  const ext=/ext/.test(id),down=downwind.has(id),up=upwind.has(id),base=/base/.test(id),cross=/cross/.test(id),entry=/45/.test(id);
  const request=/\b(?:request|verify|confirm|check(?:ing)?)\b/i.test(text);
  const around=/go(?:ing)? around/i.test(text);
  const occupied=traffic?.some(t=>t.nodeId.startsWith("rwy_"));
  const follow=/following|number two/i.test(text);
  const extend=/extend(?:ing)? (?:left |right )?(?:downwind|upwind)/i.test(text)||/extending to follow/i.test(text);
  const leave=/leaving|departing (?:the )?pattern|bound departure|departure to|departing straight/i.test(text);
  const clear=/\bcleared\b/i.test(text)&&!request;
  const turnBase=/turn(?:ing)? (?:right |left )?base|^right base|^left base/i.test(text)||id==="extend_30";
  const short=/short approach/i.test(text)&&!request||id==="short_base";
  const toCross=up&&/(?:left|right) (?:closed traffic|crosswind)/i.test(text)&&!extend&&!request;
  const landing=!around&&!request&&!follow&&!extend&&!leave&&(clear||!tower&&/full stop|touch and go|low approach/i.test(text));
  const full=/cleared to land|full stop/i.test(text);
  const touch=/touch and go/i.test(text),stop=/stop and go/i.test(text),low=/low approach/i.test(text);
  const tone=clear?mint:blue;
  const side=hand.toLowerCase(),flight=down?side+" downwind":cross?side+" crosswind":base?side+" base":entry?"45° entry":up?"upwind":"final";
  const location=flight[0].toUpperCase()+flight.slice(1);
  const altitude=node.altFt.toLocaleString("en-US")+" ft AGL";
  const radius=short?405:ext||id==="wide_base"?496:470;
  const toBase=`H${radius-46}Q${radius} 94 ${radius} 140V174`;
  const toFinal=`V193Q${radius} 239 ${radius-46} 239H${short?363:389}`;
  const turnCross="Q35 239 35 187V149Q35 94 95 94H171";
  const ghost="M109 239Q56 239 56 185V148Q56 94 111 94H424Q470 94 470 140V193Q470 239 424 239H369";
  let x,y,h,path,route="",tip,animation="",kind="circuit",detail=focus,cue=gold;
  const pathAt=(d)=>`M${x} ${y}${d}`;
  if(entry){
    x=221;y=75;h=135;
    path="M175 29L226 80Q240 94 260 94H367";
    tip=[361,94,90];
    animation="M221 75L226 80Q240 94 260 94H355";kind="flight";
    detail=hand+" downwind";
  }else if(down){
    x=id==="early_dw_30"?135:id==="close_abeam"?337:ext?385:240;
    y=top;h=90;
    const end=extend||leave?529:Math.min(509,x+100);
    path=`M${Math.max(80,x-122)} 94H${(turnBase||landing)?x:end}`;
    tip=[end-8,94,90];
    if((turnBase||landing)&&!request){
      route=pathAt(toBase+(landing?toFinal:""));
      tip=landing?[short?363:391,bottom,270]:[radius,170,180];
      if(!follow&&!occupied)animation=landing?pathAt(toBase+"V193"):route;
    }else if(extend||leave){
      animation=pathAt("H497");
      if(extend){detail=tower?"Tower calls base":"Extend for traffic";kind="extend";}else kind="depart";
    }
  }else if(cross){
    x=56;y=151;h=0;
    path="M102 239Q56 239 56 185V151";
    route=pathAt(leave?"V50":"V149Q56 94 111 94H186");
    tip=leave?[56,58,0]:[182,94,90];
    if(!request)animation=pathAt(leave?"V82":"V149Q56 94 111 94H167");
  }else if(base){
    x=radius;y=165;h=180;
    path=`M${x-86} 94H${x-46}Q${x} 94 ${x} 140V165`;
    route=pathAt(toFinal);
    tip=[short?363:391,bottom,270];
    if(!occupied&&!request)animation=pathAt(`V193Q${x} 239 ${x-46} 239H${short?363:406}`);
  }else if(up){
    x=toCross?78:68;y=around&&occupied?265:bottom;h=270;
    path=around&&occupied?"M480 239C393 239 373 265 333 265H15":`M119 239H${toCross?78:14}`;
    if(toCross){route=pathAt(turnCross);tip=[166,94,90];animation=route;}
    else tip=[19,y,270];
    if(extend)detail=tower?"Tower calls crosswind":"Extend for traffic";
  }else{
    x=id==="short_fin"?411:/mi/.test(id)?488:447;y=bottom;h=270;
    path=`M540 239H${x}`;
    route=around?pathAt("H18"):pathAt("H378");
    tip=[around?36:381,y,270];
    if(around){kind="around";animation=pathAt("H59");detail="Climb on runway heading";cue=warn;}
    if(occupied)detail="Continue · no clearance";
  }
  if(leave&&/north|south/i.test(text))detail=(request?"Request ":"Depart ")+(/northeast/i.test(text)?"northeast":/northwest/i.test(text)?"northwest":"southeast");
  // A clearance and a report at the same spot should never be identical.
  // A graphic for a request ends on the current leg, without a landing.
  if(focus===location)detail=leave?"Leave the pattern":extend?"Extend":touch?"Touch and go":full?"Full stop":"Stay in pattern";
  if(clear&&full&&focus==="Land")detail="Cleared to land";
  if(follow&&!clear&&!extend)detail="No. 2 · continue";
  if(clear&&follow)detail="No. 2 · cleared to land";
  if(clear)cue=mint;
  if(request)cue=blue;
  const approach=(down||base||!up&&!entry&&!cross)&&landing&&!occupied;
  let destination="";
  if(approach){
    if(low||touch||stop){
      destination=track("M294 239H174",tone,true,3.8)+arrow(176,bottom,270,tone);
      if(!low)destination+=dot(292,bottom,tone);
      if(stop)destination+=draw("M260 231V247M268 231V247",tone,4);
    }else if(full)destination=dot(292,bottom,tone);
  }
  const caption=around?"Go around":entry?"45° entry":location;
  const context=entry?boundary("M58 94H424Q470 94 470 140V193Q470 239 424 239H369"):boundary(ghost);
  const indicator=route?tone:gold;
  const routeArt=mirror(context+boundary("M369 239H544")+destination+
    track(path,gold,false,4.6)+(route?track(route,around?gold:tone,true,4.3):"")+
    arrow(...tip,around?gold:indicator,1.06));
  const trafficArt=trafficLayer(traffic,left,follow);
  const plane=aircraft(X(x),y,left?-h:h,.85);
  const replay=animation?pathReplay(animation,{flip:left,kind,time:kind==="flight"?3800:4800,scale:.85}):"";
  const summary=label(19,34,caption,gold,21,"start")+
    group("translate(0 0)",label(520,34,altitude,paper,18,"end"),'data-call-altitude=""')+
    '<rect x="0" y="298" width="540" height="62" fill="#0a1724"/>'+draw("M0 298H540","#354860",1.3)+
    label(19,336,(left?"":"← ")+"RWY "+r+(left?" →":""),paper,18,"start",0)+
    label(521,336,detail,cue,detail.length>27?16:18,"end",0);
  const desc=`${location}, ${altitude}, Runway ${r}. ${detail}.`;
  return art(name,desc,field(r,left)+group("translate(0 0)",routeArt+trafficArt+plane+replay+summary,'data-pattern="'+flight+'"'));
}
