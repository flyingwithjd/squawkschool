// Summit's taxiway centerlines, turn radii and hold lines share the
// north-ramp route grid. All coordinates are aligned with Runway 32.
import {drawGates} from "./airline-chart.js?v=3cd1d0f8c5";
import {groundStands} from "./pavement.js?v=3cd1d0f8c5";
import {ends} from "./runways.js?v=3cd1d0f8c5";
import {dispatchPads} from "./metro-traffic.js?v=3cd1d0f8c5";
import {curve,point} from "../radio/js/frequency-motion.js?v=3cd1d0f8c5";
import {clearedPath} from "./metro.js?v=3cd1d0f8c5";
import {box,line,dot,lamp,runway,runwayArt,hold,signBoard,signFade,ink,clamp,facilities,boardWidth} from "./aerodrome.js?v=3cd1d0f8c5";
import {secondary as r,taxiGrid as g,north,metroLanes,runwayHolds,strips} from "./fields.js?v=3cd1d0f8c5";

const yellow="#ffd25b",asphalt="#354955",tw=10.5;
const vertical=[r.u,r.east],middle=(r.bottom+r.top)/2;
function runwayModel(rw,width,half,connectors,intersections){
  const art=runwayArt(rw,half,width,width===17?25:35);
  return {...art,width,tw,half,y:0,connectors,intersections};
}
export function metroPlan(p){
  const [left,right,parallel]=p.secondary;
  const connect=id=>runwayHolds.filter(t=>t.strip.id===id).map(t=>
    t.horizontal?{x:middle-t.along,side:t.side}:{x:t.along,side:t.side});
  p.intersections=vertical;
  p.driveBoxes=[...mesh.drives,footprint(p.rampIn),footprint(p.bayPath.map(q=>[q.u,q.v]))];
  p.connectors=connect("32L");
  p.pair=[left,right].map((rw,i)=>runwayModel(rw,17,(r.bottom-r.top)/2,connect(i?"5R":"5L"),[middle-r.parallel,middle-p.y]));
  p.parallelStrip=runwayModel(parallel,22,r.end,connect("32R"),vertical);
  p.signs=signPlan(p);
}

// These stands are scenery. Parked aircraft are dim and never acquire
// an active traffic label, callsign or radio channel.
export const terminalStands=[
  [185,-366,0],[234,-366,0],[201,-313,Math.PI],[252,-313,Math.PI]
];
function terminal(c,k,gates){
  const stripe=Math.max(.32,.63/k);
  // The angled outer edge stays inside the airport perimeter.
  line(c,[[154,-369],[164,-377,174,-377],[242,-377],[269,-348],[269,-301],[154,-301],[154,-369]],"#354955",1);
  c.fillStyle="#475e69";c.fill();
  const building=(u,v,w,h)=>{
    box(c,u+4,v+5,w,h,"#07152270",1);
    box(c,u,v+2,w,h+2,"#283e49",1);
    box(c,u,v,w,h,"#5e7988",1);
    box(c,u+1,v+1,w-2,2,"#839ba4");
    if(k>.6)for(let x=4;x<w-6;x+=9){
      box(c,u+x,v+h-3,6,1.2,"#9eb3b9");
      box(c,u+x,v+5,5,4,"#486575");
    }
  };
  building(166,-396,80,17);
  building(193,-308,gates?36:71,13);
  building(211,-313,gates?17:27,10);
  // Apron lead-in, movement-area boundary and parking bays.
  line(c,[[g.J,g.D],[157,g.D]],asphalt,tw);
  line(c,[[g.J,g.D],[255,g.D]],yellow,stripe);
  if(k<=.7)return;
  for(const x of [154,154.95])line(c,[[x,g.D-5.2],[x,g.D+5.2]],yellow,.31,x===154?[1.3,.6]:[]);
  for(const v of [-351,-324])line(c,[[175,v],[260,v]],"#d1dee180",.35,[3,2]);
  for(const [x,y,heading] of terminalStands){
    if(gates&&y===-313&&x>230)continue;
    const t=heading?1:-1;
    line(c,[[x-9,g.D],[x,g.D,x,g.D+9*t],[x,y+5*t]],yellow,stripe*.78);
    line(c,[[x-9,y-8*t],[x-9,y+8*t],[x+9,y+8*t],[x+9,y-8*t]],"#dce6e891",.34);
    line(c,[[x-2.3,y+5*t],[x+2.3,y+5*t]],yellow,stripe);
    if(k>1.4)for(const i of [0,1,2])box(c,x-7+i*3,y+9*t,2.1,.9,"#e6e8deb0");
  }
}

// Ground and the map share the same staging positions. Victor's two
// aprons flank November, leaving a clear taxiway between them.
const [papaX,papaY]=dispatchPads["5L"][1];
const [victorWest,victorY]=dispatchPads["23R"][1];
const victorStands=[victorWest,2*g.N-victorWest];
function victorPath(x){
  const hold=x<g.N?r.u+r.stop:r.east-r.stop;
  return curve([point(x,victorY),point(x,g.V),point(hold,g.V)]).points.map(q=>[q.u,q.v]);
}

// Build the fillets, intermediate limits and lights from the same
// taxiways that the controller and route tracer use. This is calculated
// once per field, never inside the animation loop.
function network(){
  const along=metroLanes.filter(([,x,,x2])=>x===x2);
  const across=metroLanes.filter(([,x,,x2])=>x!==x2);
  const turns=[],vias=[],nodes=[],edges=[],stops=[],lights=[],roads=[];
  for(const [a,x,y0,,y1] of along)for(const [b,x0,y,x1] of across){
    if(x<x0||x>x1||y<y0||y>y1)continue;
    const horizontal=[-1,1].filter(s=>s<0?x>x0:x<x1);
    const vertical=[-1,1].filter(t=>t<0?y>y0:y<y1);
    nodes.push({x,y,a,b,horizontal,vertical});
    for(const s of horizontal)for(const t of vertical)
      turns.push([[x+s*9,y],[x,y,x,y+t*9]]);
    // Keep a short dashed intermediate line on each entering side.
    for(const s of horizontal){
      const d=x===g.M&&y===g.B?18:10;
      stops.push([x+s*d,y,true]);
    }
    for(const t of vertical)stops.push([x,y+t*10,false]);
  }
  const apronLinks=[
    [[-38,-148],[-38,g.B-9],[-38,g.B,-29,g.B]],
    // The short westbound lead stops just before the 23L hold.
    [[-38,g.B-6],[-38,g.B,-44,g.B]],
    ...[-40,8,54,106].map(x=>[[x,-430],[x,g.C]]),
    ...victorStands.map(victorPath),
    [[g.N,-113],[g.N,-122,g.N-10,-126],[-174,-130]],
    [[g.L,g.P],[-371,-176]]
  ];
  for(const {id,ramp,join,bay} of groundStands()){
    apronLinks.push([ramp,join]);
    vias.push({id,path:bay.map(p=>[p.u,p.v])});
  }
  for(const [id,x,y,x2,y2] of metroLanes){
    const side=x===x2,dx=side?0:1,dy=side?1:0,length=x2-x+y2-y;
    roads.push([[x,y],[x2,y2]]);
    const trim=(a,b)=>nodes.some(n=>n.x===a&&n.y===b)?9:0;
    const start=trim(x,y),end=trim(x2,y2);
    edges.push([[x+dx*start,y+dy*start],[x2-dx*end,y2-dy*end]]);
    for(let d=10;d<length-6;d+=10){
      const u=x+d*dx,v=y+d*dy;
      if(nodes.some(n=>Math.hypot(n.x-u,n.y-v)<12)||
        strips.some(t=>t.axis==="u"?Math.abs(t.at-u)<14:Math.abs(t.at-v)<16)||
        runwayHolds.some(h=>Math.hypot(h.u-u,h.v-v)<3)||
        apronLinks.some(link=>link.some(q=>Math.hypot(q[0]-u,q[1]-v)<12))||
        id==="A"&&v<north.v+20||id==="S"&&v>-170||id==="P"&&Math.abs(u-papaX)<16||
        vias.some(({path})=>path.some(q=>Math.hypot(q[0]-u,q[1]-v)<14)))continue;
      for(const s of [-1,1])lights.push([u+dy*s*6,v+dx*s*6]);
    }
  }
  const drives=[...apronLinks,...vias.map(b=>b.path)].map(footprint);
  return {roads,edges,turns,apronLinks,nodes,stops,lights,vias,drives};
}
function footprint(path){
  const x=[],y=[];
  for(const part of path)for(let i=0;i<part.length;i+=2){x.push(part[i]);y.push(part[i+1]);}
  const l=Math.min(...x),t=Math.min(...y);
  return [l-6,t-6,Math.max(...x)-l+12,Math.max(...y)-t+12];
}
const mesh=network();
const pads=[
  [g.A-49,north.v-17,138,35],[-57,-439,217,23],
  ...victorStands.map(x=>[x-10,victorY-9,20,19]),[papaX-12,papaY-9,24,18],
  [g.S-40,-169,80,28],[-55,-169,72,30],[g.M-26,24,53,19],
  [g.K-21,16,38,18],[g.W-12,-184,23,15],[-23,g.Z-8,30,16],[-23,g.R-8,30,16],
  [-193,-139,28,16],[-384,-183,25,17]
];
for(const s of groundStands())pads.push([s.ramp[0]-12,s.ramp[1]-7,24,14]);

function pavement(c,p,k){
  const stripe=clamp(.86/k,.34,1.7);
  for(const [x,y,w,h] of pads){
    box(c,x,y,w,h,"#465c68",2);
    if(k>1.6)for(let u=x+7;u<x+w;u+=7)box(c,u,y,.076,h,"#21394788");
  }
  terminal(c,k,p.gates);
  const connections=[...mesh.apronLinks,p.rampIn];
  const bays=[...mesh.vias.map(b=>b.path),p.bayPath.map(q=>[q.u,q.v])];
  c.lineCap=c.lineJoin="round";
  for(const path of [...mesh.roads,...mesh.turns,...connections,...bays])line(c,path,asphalt,tw);
  drawGates(c,k,p.gates);
  if(k>1.4){
    for(const [x,y] of mesh.lights)lamp(c,x,y,k,"#74caff");
    for(const x of [g.A-32,g.A-16,g.A+16,g.A+32,g.A+48,g.A+64]){
      line(c,[[x-6,north.v],[x-6,north.v-14],[x+6,north.v-14],[x+6,north.v]],"#ebf6fb79",.24);
      line(c,[[x,north.v-11],[x,north.v-1]],yellow,.24);
    }
  }
  c.lineCap="butt";
  for(const path of [...mesh.edges,...mesh.turns,...connections,...bays])line(c,path,yellow,stripe);
  if(k>1.12){
    for(const [u,edge] of [[g.A,north.v+18],[-38,-138]])
      for(const v of [edge,edge+.78])line(c,[[u-tw/2,v],[u+tw/2,v]],yellow,.32,v===edge?[]:[1.51,.58]);
    for(const [x,y,horizontal] of mesh.stops){
      if(runwayHolds.some(h=>Math.hypot(x-h.u,y-h.v)<6))continue;
      line(c,horizontal?[[x,y-5],[x,y+5]]:[[x-5,y],[x+5,y]],yellow,.33,[1.42,.67]);
    }
  }
}

// Bravo, Echo and Juliet are through crossings as well as runway
// exits. Keep the straight line and add the curved lead-off only on
// the exit side, coming from the direction that can actually use it.
const turnouts=runwayHolds.map(h=>{
  const {twy,strip,along,side}=h;
  const across=runwayHolds.some(t=>t.twy===twy&&t.strip===strip&&t.side!==side);
  const left=along-strip.start,right=strip.end-along;
  const turns=[-1,1].filter(s=>{
    if((s<0?left:right)<40)return false;
    if(!across||left<=39||right<=39)return true;
    return side<0&&ends.KSQX.some(e=>e.rw===(s>0?strip.id:strip.opposite)&&(e.off===twy||e.early===twy));
  });
  return {...h,across,turns};
});
function paintLimits(c,p,k){
  // Higher-priority runway markings continue through runway crossings.
  for(const [i,u] of vertical.entries()){
    c.save();c.translate(u,middle);c.rotate(-Math.PI/2);
    runway(c,p.pair[i],k);c.restore();
  }
  c.save();c.translate(0,r.parallel);runway(c,p.parallelStrip,k);c.restore();
  runway(c,p,k);
  if(k<.42)return;
  const stripe=clamp(.8/k,.32,1.4);
  for(const {u,v,side,horizontal,dist,across,turns} of turnouts){
    c.save();c.translate(u,v);c.rotate(horizontal?side*Math.PI/2:side<0?0:Math.PI);
    const start=horizontal?10:12,turn=horizontal?side:-side;
    if(across)line(c,[[0,dist-start],[0,dist+.5]],yellow,stripe);
    for(const s of turns)line(c,[[0,dist-start],[0,dist,s*turn*start,dist]],yellow,stripe);
    if(k>1.45)for(const s of [-1,1])line(c,[[s*1.03,-11.6],[s*1.03,-2.1]],yellow,.26,[1.42,.62]);
    hold(c,{tw},{x:0,y:0},k);
    c.restore();
  }
}


// Face the next junction as seen from the cockpit. The board describes
// all available turns, independently of the route that Ground assigned.
// At a crossing, AIM 2-3-10 permits two arrows beside the same letter.
const approaches=new Set(["taxi","ramp","junction","clear","parking","joining"]);
export function junctionBoard(w){
  const a=w.own;
  if(!approaches.has(a.phase))return;
  const p=w.frame.toChart(a.p);
  const q=(a.hdg-w.chartFrame.angle)/90;
  if(Math.abs(q-Math.round(q))>.27)return;
  const [du,dv]=[[0,-1],[1,0],[0,1],[-1,0]][(Math.round(q)+8)%4];
  let node,dist=84,offset=0,behind=84;
  for(const j of mesh.nodes){
    const x=j.x-p.u,y=j.y-p.v,d=x*du+y*dv;
    const side=Math.abs(x*dv-y*du);
    if(d>dist||side>3)continue;
    if(d<1){behind=Math.min(behind,1-d);continue;}
    if(!(du?j.horizontal:j.vertical).includes(-du-dv))continue;
    node=j;dist=d;offset=side;
  }
  if(!node)return;
  const current=du?node.b:node.a,other=du?node.a:node.b;
  const turns=du?node.vertical:node.horizontal;
  const dir=turns.length===2?"both":turns[0]===dv-du?"left":"right";
  const faces=[["loc",current],["dir",other,dir]];
  if(dir==="left")faces.reverse();
  const strength=signFade(Math.min((84-dist)/15,(dist-1)/9,behind/9,(3-offset)/2,
    (.27-Math.abs(q-Math.round(q)))/.16));
  return {node,du,dv,faces,strength,key:[node.x,node.y,du,dv,Math.round(strength*100)].join(",")};
}

// Survey all the verges once. Reserve the largest footprint each board
// can ever need, including approach arrows. Panning, zooming and passing
// a junction must never send a sign to the far side of the pavement.
function signPlan(p){
  const bars=runwayHolds.map(({u,v,horizontal})=>horizontal?[u-3,v-6,6,12]:[u-6,v-3,12,6]);
  const stops=mesh.stops.map(([u,v,horizontal])=>horizontal?[u-2,v-6,4,12]:[u-6,v-2,12,4]);
  const boards=[],boxes=[...bars,...stops];
  const free=(x,y,w,h)=>{
    const hits=(u,v,r,s)=>x<u+r&&x+w>u&&y<v+s&&y+h>v;
    return !boxes.some(b=>hits(...b))&&!metroLanes.some(([,a,b,d,e])=>hits(a-6,b-6,d-a+12,e-b+12))&&
      !strips.some(t=>t.axis==="u"?hits(t.at-10,t.start,20,t.end-t.start):hits(t.start,t.at-12,t.end-t.start,24))&&
      !pads.some(b=>hits(...b))&&!p.driveBoxes.some(b=>hits(...b));
  };
  const put=(faces,h,candidates,extra={})=>{
    for(const scale of [1,.92,.84,.76,.68]){
      const size=h*scale;
      const width=extra.node?2.72*size:boardWidth(size,faces);
      for(const [x,y,anchor="center"] of candidates){
        const left=x-(anchor==="left"?0:anchor==="right"?width:width*.5);
        const bounds=[left-size*.15,y-size*.63,width+size*.3,size*1.48];
        if(!free(...bounds))continue;
        boxes.push(bounds);
        boards.push({x:left+width/2,y,size,faces,...extra});
        return true;
      }
    }
    return false;
  };
  let leaving;
  for(const marker of runwayHolds){
    const {u,v,twy,side,horizontal,strip}=marker;
    // Just as at Liberty, the overhead panel names the painted ends
    // from screen left to right on either side of the same runway.
    // The airport's physical sign still follows the taxiing pilot.
    // A taxiway running horizontally approaches a vertical runway.
    const painted=strip.id==="32L"?p:p.parallelStrip;
    const rwy=!horizontal&&marker.rwy.includes("-")?
      painted.endIds.map(end=>end.name).join("-"):marker.rwy;
    // Only the sign facing the actual exit shows its reverse face.
    const reverse=p.exitId===twy&&[strip.id,strip.opposite].includes(p.active)
      &&Math.sign((horizontal?p.exit.u:p.exit.v)-strip.at)===side;
    if(reverse)leaving=marker;
    const options=[];
    // The lower / right verge stays clear of the Follow control even
    // on the shortest phone map when positioned at the holding line.
    for(const dir of horizontal?[1,-1]:[-1,1]){
      if(horizontal){
        for(const dist of [dir<0?12.2:13.5,17.5,22])for(const shift of [3,0,8,14])options.push([u+side*shift,v+dir*dist]);
      }else{
        for(const shift of [4,0,8,-4,-8])
          options.push([u-dir*9,v+side*shift,dir<0?"left":"right"]);
      }
    }
    const extra={mandatory:true,reverse:reverse?twy:null};
    if(!put([["loc",twy],["rw",rwy]],8.5,options,extra)){
      // Whiskey has a narrow verge between Kilo and the crossing
      // runway. Preserve the red inscription, split off the location.
      put([["rw",rwy]],4.4,options,extra);
      put([["loc",twy]],7.5,options);
    }
  }
  if(leaving){
    const {side,horizontal,strip,along}=leaving;
    const from=strip.id===p.active?1:-1;
    const options=[9,14,19].map(d=>horizontal?
      [strip.at+side*11.5,along+from*d,side>0?"left":"right"]:
      [along+from*d,strip.at+side*15,from>0?"left":"right"]);
    put([["dir",p.exitId,p.off]],5.4,options);
  }
  for(const node of mesh.nodes){
    const {x,y,a,b,vertical,horizontal}=node;
    const verge=(dv,du)=>{
      const options=[];
      for(const dist of [13,17,22,27])for(const dir of [dv,-dv])for(const side of [du,-du])
        options.push([x+side*9,y+dir*dist,side<0?"right":"left"]);
      return options;
    };
    const dx=horizontal.at(-1),dy=vertical[0];
    put([["loc",a]],7.4,verge(dy,-dx),{node});
    put([["loc",b]],7.4,verge(-dy,dx),{node});
  }
  put([["loc","A"]],7,[[g.A-13,north.v+26,"right"]]);
  return {bars,stops,boards};
}
function signs(c,p,k,exit,boxes,board,controls){
  const m=c.getTransform(),left=-m.e/m.a,right=(c.canvas.width-m.e)/m.a;
  const top=-m.f/m.d,bottom=(c.canvas.height-m.f)/m.d;
  const nearby=(x,y,pad)=>x+pad>=left&&x-pad<=right&&y+pad>=top&&y-pad<=bottom;
  const {bars,stops,boards}=p.signs;
  for(const b of bars)if(nearby(b[0],b[1],12))boxes.push(b);
  // A thin leader can cross a painted junction dash. Keep the labels
  // themselves off the paint, and never cross a runway hold bar or sign.
  if(k>1.1)for(const b of stops)if(nearby(b[0],b[1],12))boxes.push([...b,false,true]);
  if(k<=.68)return;
  const red=signFade((k-.68)/.38),detail=signFade((k-1.04)/.56);
  const direction=board?.faces.find(([kind])=>kind==="dir");
  for(const {x,y,size,faces,mandatory,node,reverse} of boards){
    if(!nearby(x,y,30)||(!detail&&!mandatory))continue;
    const h=Math.min(size,Math.max(3.6,(mandatory?18:16)/k));
    const active=node&&board?.node===node&&direction?.[1]===faces[0][1]?board.strength:0;
    const draw=(x,faces,opacity)=>{
      const b=signBoard(c,x,y,h,faces,"center",{k,controls,opacity});
      if(b)boxes.push(b);
    };
    const back=reverse&&exit===reverse;
    const face=back?[...faces.slice(0,-1),["boundary",""]]:faces;
    // Keep the taxiway letter pinned while its approach arrow fades in.
    draw(x,face,mandatory?red:detail);
    if(active){
      const shift=direction[2]==="left"?-.43:direction[2]==="right"?.43:0;
      draw(x+shift*h,[direction],detail*active);
    }
  }
  if(k>1.55){
    const opacity=c.globalAlpha;
    c.globalAlpha=opacity*signFade((k-1.55)/.45);
    ink(c,"NORTH RAMP",g.A+40,north.v+9,3.5,"#e1ebefdf");
    ink(c,"EAST RAMP",g.S+20,-150,3.4,"#e1ebefdf");
    ink(c,"WEST RAMP",-373,-117,2.15,"#e1ebefdf");
    c.globalAlpha=opacity;
    for(const {x,y} of mesh.nodes)if(nearby(x,y,6))boxes.push([x-6,y-6,12,12]);
  }
}
export function drawMetro(c,p,k,exit,board,controls=[]){
  const boxes=[];
  c.save();
  pavement(c,p,k);
  paintLimits(c,p,k);
  facilities(c,p,k);
  signs(c,p,k,exit,boxes,board,controls);
  c.restore();
  return boxes;
}

// At field scale, keep the grid of four runways visible behind the
// aircraft. Labels can use the open infield or a longer leader line.
export function runwayBounds(p,project){
  const areas=[[-r.end,r.parallel-11,r.end,r.parallel+11],
    [-p.half,p.y-p.width/2,p.half,p.y+p.width/2],
    ...vertical.map(x=>[x-9,r.top,x+9,r.bottom])];
  return areas.map(([u,v,maxU,maxV])=>{
    const [x,y]=project({u,v}),[right,end]=project({u:maxU,v:maxV});
    return {x,y,w:right-x,h:end-y};
  });
}

// A dotted, acknowledged route is distinct from the yellow paint. Never
// extend it through the end of a clearance or over a runway hold bar.
export function drawClearance(c,w,project,k,diagram=false){
  if(k<(diagram?.18:.42))return;
  const points=clearedPath(w);
  if(points.length<2)return;
  const projected=points.map(project);
  const [x,y]=projected.at(-1);
  c.save();c.lineCap="round";c.lineJoin="round";
  const small=k<.42;
  line(c,projected,"#082331b0",small?3.2:4.2);
  line(c,projected,"#9de5ff",small?1.8:2.2,small?[3,3]:[5,5]);
  dot(c,x,y,small?2.4:3.6,"#102532","#9de5ff",small?1.3:1.8);
  c.restore();
}

// The physical location signs become less than a pixel high on the
// smallest airport diagrams. Use horizontal taxiway IDs in screen space.
// Keep them off the junctions, aircraft and end labels. No selected route
// is exposed before the student's readback.
export function taxiLabels(c,{W,H,avoid},project,k,overlap,diagram=true){
  const low=diagram?.10:.35;
  if(k<=low||k>=1.55)return;
  const size=11+2*signFade((k-.20)/.09)+2*signFade((k-.38)/.12),d=size/2,margin=d+2;
  const opacity=c.globalAlpha,zoom=signFade((k-low)/.06)*signFade((1.55-k)/.45);
  let strength=zoom;
  const add=(id,u,v,xoff=0,yoff=0)=>{
    const [cx,cy]=project({u,v});
    const x=cx+xoff-d,y=cy+yoff-d;
    const b={x,y,w:size,h:size};
    let gap=Math.min(x,y,W-x-size,H-y-size);
    for(const o of avoid){
      if(overlap(o,b))return;
      gap=Math.min(gap,Math.max(o.x-x-size,x-o.x-o.w,o.y-y-size,y-o.y-o.h));
    }
    if(gap<=0)return;
    c.globalAlpha=opacity*strength*signFade(gap/5);
    box(c,x,y,size,size,"#08131afa",1.6);
    c.strokeStyle="#f4c557c0";c.lineWidth=.76;
    c.beginPath();c.roundRect(x+.45,y+.45,size-.9,size-.9,1.4);c.stroke();
    ink(c,id,x+d,y+d+.3,size-1.4,yellow,"center",'"IBM Plex Mono",monospace',600);
    avoid.push(b);
  };
  const mid=(g.C+g.D)/2;
  add("A",g.A,mid,-margin);
  add("C",g.L+29,g.C,0,-margin);
  add("D",g.A+35,g.D,0,margin);
  const offset=(-margin-4)*signFade((k-.31)/.14);
  for(const id of ["L","K","N"])add(id,g[id],mid,offset);
  for(const id of ["E","J"])add(id,g[id],g.D+29,offset);
  add("B",(g.J+g.M)/2,g.B,0,-margin-4);
  add("M",g.M,g.B,margin+4,-margin);
  add("T",206,g.T,0,margin+3);
  add("S",g.S,-177,margin+4,0);
  add("P",g.L+34,g.P,0,margin+4);
  add("Z",g.L+42,g.Z,0,-margin-3);
  add("R",g.L+37,g.R,0,margin+3);
  if(k>.33){
    strength=zoom*signFade((k-.33)/.09);
    for(const id of ["K","N","L"])add(id,g[id],-132,-margin-4);
    for(const id of ["E","J"])add(id,g[id],-133,margin+4);
    add("V",g.N-26,g.V,0,margin+3);
    add("W",g.W,-174,margin,0);
    add("T",g.L+37,g.T,0,-margin-4);
    add("B",g.L+37,g.B,0,margin+3);
    add("R",g.N+29,g.R,0,margin+4);
    add("Z",g.N+29,g.Z,0,-margin-4);
    for(const id of ["C","D","B"])add(id,14,g[id],0,-margin-4);
    strength=zoom*signFade((k-.56)/.09);
    if(k>.56)for(const id of ["F","G","H"])add(id,g[id],-78,margin+5);
  }
  c.globalAlpha=opacity;
}

// Screen-space tags stay tied to the threshold, even when a departure
// and the waiting aircraft occupy the same corner of a phone chart.
// Never move a label laterally into the neighboring parallel's lane.
export function stripLabels(c,layout,project,k,compact,overlap,p,airport=false){
  if(!airport&&(k<.105||k>1.65))return;
  const {W,H,avoid}=layout;
  const size=compact?10.3:11.5;
  const ends=p.secondary?strips.flatMap(({id,opposite,axis,at,start,end})=>axis==="u"?
    [[id,at,end,1,true],[opposite,at,start,-1,true]]:[[id,end,at,1],[opposite,start,at,-1]]):
    (p.upper?[p,p.upper]:[p]).flatMap(r=>r.endIds.map(({name,sign})=>[name,p.half*sign,r.y,sign]));
  const place=(id,u,v,side,vertical)=>{
    const [x,y]=project({u,v});
    if(x<0||y<0||x>W||y>H)return;
    const selected=id===p.active;
    const w=id.length*size*.65+9+(selected?12:0),h=size+6;
    const opts=[];
    const limit=p.secondary?(vertical?r.east-r.u:(p.y-r.parallel)*.9)*k*.43:
      p.upper?(p.y-p.upper.y)*k*.39:Math.max(56,p.width*k*.5+h);
    for(const gap of [5,8,9,10,12,17]){
      for(const d of [0,5,-5,10,-10,15,-15,20,-20]){
        if(Math.abs(d)>limit)continue;
        opts.push(vertical?[x+d,y+side*(h/2+gap)]:[x+side*(w/2+gap),y+d]);
      }
    }
    // Single-runway fields stretch to both edges of the chart. A short
    // leader links the end to a label above/below the threshold instead.
    if(!vertical&&(selected||!p.secondary)){
      for(const dist of [h+3,h+1,h+10,2*h,2.6*h,3.2*h,p.width*k*.5+h]){
        if(dist>limit)continue;
        const cx=clamp(x,w/2+4,W-w/2-4);
        for(const d of [0,-12*side,-24*side])opts.push([cx+d,y+dist],[cx+d,y-dist]);
      }
    }
    for(const [px,py] of opts){
      const b={x:Math.round(px-w/2),y:Math.round(py-h/2),w,h};
      if(b.x<3||b.y<3||b.x+w>W-3||b.y+h>H-3||avoid.some(o=>overlap(o,b,2)))continue;
      const dx=clamp(x,b.x+3,b.x+w-3),dy=clamp(y,b.y+3,b.y+h-3);
      if(Math.hypot(dx-x,dy-y)>7||Math.abs(vertical?x-px:y-py)>6)
        line(c,[[x,y],[dx,dy]],selected?"#ffbf5e":"#a6b9c9",1.05);
      box(c,b.x,b.y,w,h,selected?"#ffbf5e":"#0c1a26fa",3.5);
      ink(c,id,b.x+w/2+(selected?5:0),b.y+h/2+.15,size,selected?"#201903":"#eff5ff","center",'"IBM Plex Mono",monospace',selected?700:500);
      if(selected){
        c.save();c.translate(b.x+8,b.y+h/2);
        c.rotate(vertical?side>0?0:Math.PI:side>0?-Math.PI/2:Math.PI/2);
        line(c,[[0,4],[0,-4]],"#31220c",1.5);
        line(c,[[-3,-.5],[0,-4],[3,-.5]],"#31220c",1.5);
        c.restore();
        layout.tools.push(b);
      }
      avoid.push(b);return;
    }
  };
  place(...ends.find(([id])=>id===p.active));
  if(k>.18||p.upper&&airport)for(const end of ends)if(end[0]!==p.active)place(...end);
}
