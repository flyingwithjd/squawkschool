// The controller flies every circuit in a runway-relative frame. Paint
// the airport in a single fixed frame. Only the projection between them
// changes, never a taxiway, threshold number, ramp or compass direction.
import {point,flightFrame,curve} from "../radio/js/frequency-motion.js?v=b64da88581";
import {libertyEnds,libertyMid,libertyStrips,north,taxiGrid as g,secondary as r,airportById} from "./fields.js?v=b64da88581";

const center=-42;
const mid=(r.top+r.bottom)/2;
const west=r.u,east=r.east;
export const coordinates={
  // Physical center, hold, clear of pavement, departing stand & turn,
  // run-up bay, arrival apron lead-in, optional alternate exit.
  "32L":[[0,center],[g.M,-76],[g.F,-76],[-38,-148],[-38,g.B],[g.M-43,-114],null,[g.G,-76]],
  "32R":[[0,r.parallel],[g.S,r.parallel-35],[g.E,r.parallel-35],[171,-310],[171,g.T],[g.S-43,g.T+15],
    [[g.E,g.T],[g.E,g.D],[167,g.D],[184,-354]],[g.J,r.parallel-35]],
  "14R":[[0,center],[g.K,-76],[g.H,-76],[-372,g.B-23],[g.L,g.B],[-311,g.B-16],
    [[g.H,g.B],[-38,g.B],[-38,-149]],[g.G,-76]],
  "14L":[[0,r.parallel],[g.K,r.parallel-35],[g.E,r.parallel-35],[-372,g.T-23],[g.L,g.T],[-311,g.T-16],
    [[g.E,g.T],[g.E,g.D],[167,g.D],[184,-354]]],
  "5L":[[west,mid],[west-35,g.R],[west-35,g.P],[g.K-28,9],[g.K,9],[g.K-16,50],
    [[g.K,g.P],[g.L,g.P],[g.L-21,g.P-21]]],
  "5R":[[east,mid],[east-35,g.R],[east-35,g.B],[g.N-28,9],[g.N,9],[g.N-16,50],
    [[g.N,g.B],[g.N,-122],[g.N-24,-130]]],
  "23R":[[west,mid],[west-35,g.Z],[west-35,g.P],[g.K-28,-382],[g.K,-382],[g.K-16,-436],
    [[g.K,g.P],[g.L,g.P],[g.L-21,g.P-21]]],
  "23L":[[east,mid],[east-35,g.Z],[east-35,g.B],[g.N-28,-382],[g.N,-382],[g.N-16,-436],
    [[g.N,g.B],[g.N,-122],[g.N-24,-130]]]
};

export function projection(f){
  const offset=f.ops.heading-parseInt(f.baseRw)*10;
  const c=Math.round(Math.cos(offset*Math.PI/180)),s=Math.round(Math.sin(offset*Math.PI/180));
  const y=f.tower?center:0;
  const liberty=f.id==="KSQM"&&libertyEnds[f.rw];
  const [u,v]=f.metro?coordinates[f.rw][0]:[0,liberty?liberty.line.v:y];
  const toChart=p=>point(u+c*p.u-s*(p.v-y),v+s*p.u+c*(p.v-y),p.ft);
  const fromChart=p=>point(c*(p.u-u)+s*(p.v-v),y-s*(p.u-u)+c*(p.v-v),p.ft);
  return {toChart,fromChart};
}

// A tangent S-curve lets the airplane roll into a bay without backing up
// to join the last leg, even on reciprocal and crossing runway flows.
function bayTrack(bay,lane,start,along){
  const x=along==="u",axis=x?"u":"v",other=x?"v":"u";
  const direction=Math.sign(bay[axis]-start[axis]);
  const reach=Math.min(23,Math.abs(start[axis]-bay[axis])-10);
  return Array.from({length:49},(_,i)=>{
    const t=(i-24)/24;
    const ease=.5+.5*Math.cos(Math.max(0,Math.abs(t)-.15)*Math.PI/.85);
    return {...point(0,0),[axis]:bay[axis]+direction*t*reach,[other]:lane+(bay[other]-lane)*ease};
  });
}

function libertyLayout(rw,project){
  const points=libertyEnds[rw];
  const at=p=>({...project(p),hdg:p.hdg});
  const nodes={hs_28r:at(points.hold),clear_f:at(points.exit),rwy_28r_lu:at(points.line),
    ramp:at(points.ramp),twy_b_w:at(points.turn),runup:at(points.bay)};
  return {nodes,angle:points.line.hdg-270,end:250,length:4800,deltaCenter:project(point(0,libertyMid)),
    bayPath:points.bayPath.map(project),visitorPark:points.visitorPark.map(project),
    toHold:points.toHold.map(project),golf:null};
}

function metroLayout(f,airport,project){
  const coords=coordinates[f.rw];
  const [[x,y],entry,leave,stand,join,pad,parking,early]=coords;
  const cross=x!==0,strip=airport.runways.find(runway=>runway.ends.includes(f.rw));
  const at=p=>project(point(...p));
  const hold=at(entry),exit=at(leave),ramp=at(stand),turn=at(join);
  const hdg=airport.rotDeg;
  const heading=(a,b)=>(Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI+hdg+360)%360;
  const approaching=cross?[x,entry[1]]:[entry[0],y];
  hold.hdg=heading(entry,approaching);
  exit.hdg=(f.ops.heading+(f.ops.hand==="right"?90:270))%360;
  ramp.hdg=heading(stand,join);
  const line={...point(hold.u-12,center),hdg:f.ops.heading};
  const bayPath=bayTrack(point(...pad),cross?join[0]:join[1],point(...join),cross?"v":"u").map(project);
  const turnToHold=cross?[join[0],entry[1]]:[entry[0],join[1]];
  const nodes={hs_28r:hold,clear_f:exit,rwy_28r_lu:line,ramp,twy_b_w:turn,runup:at(pad)};
  return {nodes,angle:f.ops.heading-270,end:cross?(r.bottom-r.top)/2:r.end,length:strip.footLength,
    deltaCenter:at([0,-137.5]),golf:early?at(early):null,visitorPark:parking?.map(at),
    earlyPark:f.rw==="32R"?[[g.J,g.T],[g.J,g.D],...parking.slice(2)].map(at):null,
    bayPath:f.rw==="32L"?undefined:bayPath,toHold:[at(turnToHold),hold]};
}
function reciprocalLayout(f,airport,project){
  const at=(u,v)=>project(point(u,v));
  const tower=f.tower;
  const y=tower?center:0,lane=tower?-96:-56;
  const end=tower?250:210,entry=tower?-225:-195;
  const exit=at(tower?120:85,y-34),hold=at(entry,y-(tower?34:32));
  const ramp=at(tower?150:-75,tower?-148:-112);
  const turn=point(ramp.u,2*y-lane);
  const line={...point(hold.u-12,y),hdg:f.ops.heading};
  hold.hdg=ramp.hdg=(airport.rotDeg+180+360)%360;
  exit.hdg=(f.ops.heading+270)%360;
  const nodes={ramp,runup:at(tower?-182:-158,lane-(tower?18:16)),
    [tower?"twy_b_w":"twy_a_w"]:turn,[tower?"hs_28r":"hs_30"]:hold,
    [tower?"clear_f":"clear_mid"]:exit,[tower?"rwy_28r_lu":"rwy_30_lu"]:line};
  // The outbound aircraft waits short of Delta at exit.u - 14.
  // Vacating traffic needs the other side of the junction to reach
  // the second entrance, even with the ramp in the opposite quadrant.
  const gate=exit.u+24;
  // Aim for the near stand. On 6/12 the driveway approaches from the
  // other side, so the far stand would cut across a departing pilot.
  const stand=ramp.u+Math.sign(gate-ramp.u)*18;
  const visitorPark=[point(exit.u,turn.v),point(gate,turn.v),point(gate,turn.v+14),point(stand,ramp.v-6)];
  return {nodes,angle:f.ops.heading-270,end,visitorPark,golf:null};
}
function alternateApron(f,airport){
  // The other end has its own run-up bay. At Liberty it also has
  // a separate driveway and visitor entrance next to Delta.
  const y=f.tower?center:0;
  const rev=p=>point(-p.u,2*y-p.v);
  const reverse={...f,rw:f.tower?"14":f.id==="KSQT"?"12":"6"};
  reverse.ops={heading:parseInt(reverse.rw)*10};
  const layout=f.id==="KSQM"?libertyLayout("14R",rev):reciprocalLayout(reverse,airport,rev);
  const frame=flightFrame(reverse,airport,layout);
  const path=curve([frame.exit,...frame.visitorPark].map(rev));
  const lane=rev(frame.turn).v;
  let lead=path.points.findIndex(q=>q.v<lane-.03);
  const drive=path.points.slice(Math.max(0,lead-1)).map(q=>[q.u,q.v]);
  return {bayPath:frame.bayPath.map(rev),ramp:rev(frame.ramp),drive};
}
export function liveFrame(f,airport){
  const {fromChart,toChart}=projection(f);
  const liberty=f.id==="KSQM"&&libertyEnds[f.rw];
  const layout=liberty?libertyLayout(f.rw,fromChart):f.metro?metroLayout(f,airport,fromChart):
    f.rw!==f.baseRw?reciprocalLayout(f,airport,fromChart):null;
  const frame=flightFrame(f,airport,layout);
  // Leave the entire aircraft symbol behind the two solid stripes,
  // even in the compact approach view on a phone.
  if(!layout)frame.hold.v=f.tower?-76:-32;
  const base=airportById(f.id);
  const mapLayout=liberty?libertyLayout("32L",p=>p):
    f.metro?metroLayout({...base,ops:{heading:320}},airport,p=>p):null;
  const chart=!liberty&&f.rw===f.baseRw?frame:flightFrame(base,airport,mapLayout);
  if(liberty){
    chart.liberty=frame.liberty=libertyStrips;
    chart.down=toChart(point(0,frame.down)).v;
  }
  if(f.metro){
    chart.secondary=frame.secondary=r;
    frame.north={...fromChart(north),hdg:north.hdg};
  }
  if(!f.metro)chart.reciprocal=alternateApron(f,airport);
  chart.active=f.rw;
  chart.mapPoint=toChart;
  chart.deltaCenter=toChart(frame.deltaCenter);
  // The circuit is flown relative to the active runway and traffic side.
  // The map and inset use these bounds even for a vertical runway.
  const extent=[point(-frame.baseUp,frame.center),point(frame.baseUp,frame.center),
    point(-frame.baseUp,frame.down),point(frame.baseUp,frame.down)].map(toChart);
  Object.assign(frame,{fromChart,toChart});
  return {frame,chart,extent};
}
export function groundStands(){
  return Object.entries(coordinates).filter(([id])=>id!=="32L").map(([id,c])=>{
    const cross=c[0][0]!==0;
    return {id,ramp:c[3],join:c[4],arrival:c[6],cross,
      bay:bayTrack(point(...c[5]),c[4][cross?0:1],point(...c[4]),cross?"v":"u")};
  });
}
