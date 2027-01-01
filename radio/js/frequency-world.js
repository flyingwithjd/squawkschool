// The simulation clock is independent of speech recognition and UI. A
// seed controls the initial traffic picture. The radio and the aircraft
// then respond to the student's actual calls and to one another.
import {airportById,radioFleet,conditions} from "../data/frequency-calls.js?v=54a36a9c61";
import {createAirport} from "../data/airports.js?v=54a36a9c61";
import {buildCallsign,canAbbreviate} from "./callsign.js?v=54a36a9c61";
import {flightFrame,point,TrackedAircraft,takeoffTrack,downwindInterval} from "./frequency-motion.js?v=54a36a9c61";
import {inboundStart,assignEntry,startApproach} from "./frequency-arrivals.js?v=54a36a9c61";
import {AirChannel} from "./frequency-channel.js?v=54a36a9c61";
import {LocalTraffic,leadTraffic,runwayBlock,beforeExitTurn,turningOff} from "./frequency-traffic.js?v=54a36a9c61";
import {readPilot,intention,turnSide,addressedTraffic} from "./frequency-pilot.js?v=54a36a9c61";

const landingClearance={full:"land",option:"option",tng:"touch",low:"low",stopgo:"stopGo"};
const turningClearance={full:"baseFull",option:"baseOption",tng:"baseTouch",low:"baseLow",stopgo:"baseStopGo"};
const landing=p=>["downwind","base","final"].includes(p);
function stream(seed){
  let n=seed>>>0;
  return ()=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    return n/4294967296;
  };
}
function different(cs,a){
  if(a.tail===cs.body||cs.shortChars===a.tail.slice(-3))return false;
  return canAbbreviate({...cs,body:"0"+cs.body},[a]);
}
export function createFrequency(options={}){return new FrequencyWorld(options);}
export class FrequencyWorld{
  constructor(options,Traffic=LocalTraffic,Channel=AirChannel){
    const {field="KSQM",seed=Math.floor(Math.random()*0xffffffff),start="arrival",tail="N198TX",type="Skyhawk",density="busy"}=options;
    const f=this.field=options.fieldSpec||airportById(field);
    this.cs=buildCallsign(tail,type,f.id);
    this.airport=options.airfield||createAirport(f.id);
    this.frame=options.flightFrame||flightFrame(f,this.airport);
    this.start=(f.metro||options.mission==="taxi-in"||options.mission==="free")&&start==="clear"?"clear":["arrival","hold","ramp","inbound"].includes(start)?start:"arrival";
    this.station=f.tower?["ramp","clear"].includes(this.start)?"ground":"tower":"ctaf";
    this.seed=seed>>>0;
    this.random=stream(seed);
    this.density=density;
    this.mix=options.mix||["final","slow","final","around","final","rollout","open","final"][Math.floor(this.random()*8)];
    // A single-exit airport has no alternate turnoff for an arriving
    // aircraft. Start it on final while the learner occupies the exit.
    if(this.start==="clear"&&!f.metro&&this.mix==="rollout")this.mix="final";
    if(!options.mix&&f.tower&&this.start==="hold"&&this.seed%4===0)this.mix="departing";
    this.squawkAssigned=f.tower&&this.start==="ramp"&&this.seed%3===1;
    this.code="1200";
    this.info=Math.floor(this.random()*conditions.length);
    // Live flights draw an observation before selecting an operating
    // runway. Preserve the shared lesson clock and its original reports.
    if(f.report)this.info=f.report.info;
    const report=f.report||conditions[this.info];
    const dir=f.report?report.wind:parseInt(f.rw,10)*10+(report.wind-320);
    this.weather={atisWord:report.word,atisCode:report.word[0],windDir:dir,windSpeed:report.speed,
      wind:{dir,speed:report.speed},visibility:10,ceiling:4500};
    this.fleet=(options.fleet||radioFleet).filter(a=>different(this.cs,a));
    for(let i=this.fleet.length-1;i>0;i--){
      const j=Math.floor(this.random()*(i+1));
      [this.fleet[i],this.fleet[j]]=[this.fleet[j],this.fleet[i]];
    }
    this.now=0;
    this.revision=0;
    this.calls=0;
    this.retries=0;
    this.laps=0;
    this.touches=0;
    this.passes=0;
    this.notes=[];
    this.timers=[];
    this.planes=new Map();
    this.runway=this.slot=null;
    this.air=new Channel(this);
    this.traffic=new Traffic(this,options);
    const frame=this.frame;
    const p=this.start==="clear"?{...frame.exit}:this.start==="arrival"?{...point(-65,frame.down,1000),hdg:(frame.hdg+180)%360}:frame[this.start]||point(0,0,2500);
    this.own=new TrackedAircraft(this,null,p,this.start==="arrival"?"downwind":this.start);
    if(this.start==="inbound")inboundStart(this);
    else if(this.start==="arrival")this.beginDownwind();
    else this.expect(this.start==="clear"?"clear":this.start==="hold"?"departure":"ramp");
    this.traffic.start();
  }
  get freq(){return this.station==="ground"?this.airport.freqs.ground.freq:this.field.freq;}
  get label(){return this.station==="ctaf"?"CTAF":this.station==="tower"?"Tower":"Ground";}
  get finishPlan(){return this.plan==="option"?this.optionPlan:this.plan;}
  get canChoose(){
    return !!this.accepted&&this.plan==="option"&&(["base","downwind"].includes(this.own.phase)||
      this.own.phase==="final"&&this.own.remaining>13&&this.frame.finalMiles(this.own.p)>.32);
  }
  chooseOption(plan){
    if(!this.canChoose||!["full","tng","stopgo","low"].includes(plan))return false;
    this.optionPlan=plan;
    if(this.own.phase==="final")this.updateFinal();
    this.changed();
    return true;
  }
  get runwayName(){return this.runway==="own"?"Your aircraft":this.planes.get(this.runway)?.actor.call;}
  get nextChannel(){return this.station==="ground"?"Tower 118.1":"Ground 121.7";}
  get blocked(){return runwayBlock(this,this.own,true);}
  get ahead(){return leadTraffic(this);}
  get downwindAhead(){
    return this.own.phase==="downwind" && [...this.planes.values()].some(a=>
      a.phase==="downwind" && a.arrivalOrder<this.downAt && a.p.u>this.own.p.u);
  }
  changed(){this.revision++;}
  note(title,text){
    this.notes.push({time:this.now,title,text});
    if(this.notes.length>60)this.notes.shift();
    this.changed();
  }
  after(seconds,fn){this.timers.push({time:this.now+seconds,fn});}
  // Advance without auto-consuming the radio. Browser and test clock
  // decide the exact duration of each transmission. No wall-clock timers.
  tick(dt){
    while(dt>1e-6 && !this.done){
      const step=Math.min(.15,dt);
      dt-=step;this.now+=step;
      // Don't charge a missed report when a pilot/controller exchange
      // has taken up the reporting window. A squelch gap is not a turn.
      this.quiet=this.air.busy?0:(this.quiet||0)+step;
      if(this.quiet>=4.5)this.hadOpening=true;
      if(this.quiet>1)this.replyTime=(this.replyTime||0)+step;
      const due=this.timers.filter(t=>t.time<=this.now);
      this.timers=this.timers.filter(t=>t.time>this.now);
      for(const t of due)t.fn();
      for(const a of [...this.planes.values()])a.update(step);
      this.own.update(step);
      if(this.done)return;
      this.air.sweep();
      if(this.pending && (this.pending.expires<this.now || this.pending.valid&&!this.pending.valid())){
        const old=this.pending;
        this.pending=null;
        old.expired?.();
        this.changed();
      }
      this.traffic.update();
      this.monitor();
    }
  }
  resetResponseTime(){
    this.quiet=this.replyTime=0;
    this.hadOpening=false;
  }
  expect(name){
    this.pending=null;
    this.air.drop("order");
    this.air.drop("correction");
    this.need=name;
    this.resetResponseTime();
    if(name!=="listen" && name!=="tune" && this.now>0){
      const timed=["overhead","threeFinal","oneFinal","crosswind","base","final","go"].includes(name);
      this.air.reserve(timed?4.8:2.8);
    }
    this.repair=null;
    this.air.lastOwn=null;
    this.changed();
  }
  // A busy controller can queue a necessary handoff behind several
  // readbacks. Keep it until sent, superseded or no longer applicable.
  // Use a timeout only when there is a fallback or an explicit lifetime.
  order(key,need="listen",{valid,begin,end,delay=.65,priority=6,expired,life=expired?32:Infinity}={}){
    if(this.done)return;
    this.expect("listen");
    const station=this.station;
    const q=this.air.put(station+"."+key,{delay,priority,life,tag:"order",valid:()=>this.station===station && (!valid||valid()),begin:()=>{
      this.pending=null;
      this.need=need;
      this.resetResponseTime();
      this.repair=null;
      begin?.();
      this.changed();
    },end:()=>{end?.();this.changed();}});
    q.expired=expired;
    this.pending=q;
    this.changed();
  }
  aside(key,{repeat=false,slow=false}={}){
    if(this.station==="ctaf")return;
    const station=this.station,need=this.need;
    const q=this.air.put(station+"."+key,{delay:.65,priority:7,tag:"correction",repeat,
      valid:()=>this.station===station && this.need===need,life:repeat?Infinity:12});
    q.slow=slow;
  }
  repeat(slow=false,automatic=false){
    const last=this.air.lastOwn;
    if(this.pending)return;
    if(last && last.station===this.station && (!last.valid||last.valid())){
      this.aside(last.key.slice(last.key.indexOf(".")+1),{repeat:true,slow});
      if(!automatic)this.note("Clarification","You asked for a repeat. "+this.label+" restated your current instruction.");
      return;
    }
    if(this.reportOne||this.need==="oneFinal")this.aside("final");
    else if(this.need==="threeFinal"||this.own.phase==="straightIn")this.aside("reportThree");
    else if(this.own.phase==="approaching")this.aside("enterPattern");
    else if(this.own.phase==="lined")this.aside(this.standby?"notReady":"waitInPosition");
    else if(landing(this.own.phase)&&this.accepted&&this.slot==="own")this.aside(landingClearance[this.plan]);
    else if(this.need==="departure")this.aside("checkReady");
    else if(this.need==="ramp"||this.need==="report"||this.need==="clear")this.aside("position");
    else this.aside("standby");
  }
  tune(){
    if(this.need!=="tune"||!this.field.tower||this.own.phase==="rollout")return false;
    if(!this.air.tune(this.station==="ground"?"tower":"ground"))return false;
    this.contact=false;
    this.expect(this.station==="tower"?"departure":"clear");
    return true;
  }
  // The UI can ask for a non-mutating interpretation before submitting a
  // low-confidence transcript. Never change the student's chosen intent.
  snapshot(){
    const traffic=p=>p&&{actor:p.actor,phase:p.phase};
    // Remember who was on each CTAF leg at push-to-talk. By the
    // last word of a question a different aircraft can be on final.
    const addressees=!this.field.tower&&new Map([...this.planes].map(([id,a])=>
      [id,{id,actor:a.actor,phase:a.phase}]));
    return {...this,addressees,own:{phase:this.own.phase,p:this.own.p},air:{short:this.air.short,lastOwn:this.air.lastOwn},
      entry:this.entry&&{...this.entry},lead:traffic(this.lead),ahead:traffic(this.ahead),finishPlan:this.finishPlan,canChoose:this.canChoose};
  }
  preview(text,voice=false){return readPilot(this.air.atKey||this,text,voice,this.interpret);}
  send(text,{voice=false,model}={}){
    text=String(text||"").trim().slice(0,490);
    if(!text||this.done||this.air.active)return {busy:true};
    const start=this.air.atKey;
    const parsed=this.preview(text,voice,model);
    if(start?.addressees&&(parsed.act==="query"||parsed.act==="askPilot"))
      parsed.recipient=addressedTraffic(parsed,start.addressees,start.runway)?.id??null;
    const entry=this.air.transmit(text);
    // A timely report is still a good call if someone cleared the runway
    // while the pilot was speaking. Never act on a superseded clearance.
    // A turn onto base, for example, doesn't cancel a landing
    // clearance. Finish copying the same instruction across the turn.
    const sameOrder=start?.air.lastOwn&&start.air.lastOwn===this.air.lastOwn&&start.need===this.need&&this.need!=="listen";
    if(start && !sameOrder && (start.need!==this.need || start.own.phase!==this.own.phase || start.question!==this.question) &&
      !["wind","query","repeat"].includes(parsed.act) && !this.requestStillApplies?.(start,parsed) &&
      !(parsed.act==="go"&&(landing(this.own.phase)||this.own.phase==="around"))){
      entry.changed=true;
      if(!parsed.issue){
        entry.act=parsed.act;
        this.calls++;
        if(["base","final","answer"].includes(parsed.act))this.traffic.hear(start.own.phase);
      }
      this.note("While you transmitted","Traffic or your position changed during that call. Use the latest instruction and check your position.");
      this.repair=null;
      if(parsed.issue){
        // Keep the original discrepancy for review without asking for
        // a repeat of an instruction that is no longer in force.
        entry.hint=parsed.hint;
        return {act:"updated",changed:true,issue:true,hint:parsed.hint};
      }
      return {act:"updated",changed:true};
    }
    const fail=(hint,reply)=>{
      if(!this.pending)this.onReadbackError?.(parsed);
      this.repair=hint;
      this.resetResponseTime();
      this.retries++;
      entry.hint=hint;
      if(reply==="short"&&this.station==="ground"&&this.own.phase==="hold"&&this.need==="switch"){
        this.order("short","groundHold",{priority:9,delay:.2});
        this.repair=hint;
      }else if(reply==="negativeTakeoff" && this.station==="tower" && this.own.phase==="hold" && this.need!=="hold"){
        // A pilot who assumes runway entry must be able to comply with
        // the corrective instruction, even before declaring a departure.
        this.release();
        this.waiting=false;
        this.standby=!this.depart;
        this.askDeparture=false;
        this.order("correctShort","hold",{priority:9,delay:.2});
        this.repair=hint;
      }else if(!this.pending && this.field.tower){
        if(reply)this.aside(reply);
        else if(this.air.lastOwn)this.repeat(false,true);
        else this.aside("again");
      }
      this.changed();
      return {issue:true,hint};
    };
    if(parsed.issue)return fail(parsed.hint,parsed.reply);
    this.repair=null;
    this.air.drop("correction");
    const {act,plan,depart}=parsed;
    entry.act=act;
    const w=this,f=w.field,own=w.own,frame=w.frame;
    const tower=f.tower;
    if(this.handleCall?.(parsed,entry)){
      this.calls++;
      this.changed();
      return parsed;
    }
    switch(act){
      case "repeat":
        // Give the pilot a fresh response window after clarification,
        // even if they requested the repeat late on an extended downwind.
        this.resetResponseTime();
        this.repeat(parsed.slow);break;
      case "wind":this.aside("wind"+this.info);break;
      case "query":{
        const target=addressedTraffic(parsed,this.planes,this.runway);
        if(parsed.direct)this.note("Shared frequency","Include the airport name so pilots at nearby fields know the call is local.");
        if(this.traffic.position(target))this.note("Position check","You called "+target.actor.call+" for its current position.");
        else this.note("No reply","Nobody answered that position request. Keep looking and listening. Silence doesn’t mean the runway is clear.");
        break;
      }
      case "inbound":
        this.plan=plan;
        if(!tower)startApproach(this);
        else if(!parsed.atis)this.order("check"+this.info,"entryWeather");
        else assignEntry(this);
        break;
      case "getWeather":
        this.gettingWeather=true;
        this.note("ATIS","You told "+this.label+" you didn’t have the current information. Check the letter and call back.");
        this.order("roger",this.need);
        break;
      case "entryWeather":this.gettingWeather=false;assignEntry(this);break;
      case "entryInstruction":startApproach(this);break;
      case "threeFinal":{
        const first=this.need==="threeFinal";
        if(plan&&plan!==this.plan){this.plan=plan;this.updateFinal();}
        this.reported=true;
        this.reportOne=false;
        if(first && runwayBlock(this,this.own)&&own.remaining>35)this.requestOne();
        else this.offerLanding(true);
        break;
      }
      case "continueOne":
        this.reportOne=true;
        this.expect("listen");
        break;
      case "giveSpace":
        this.note("Spacing","You told the other pilot you would stay outside for the merge.");
        this.expect("listen");
        break;
      case "overhead":case "on45":
        this.expect("listen");
        if(plan)this.plan=plan;
        break;
      case "taxiRequest":
        this.progressive=parsed.progressive;
        if(!parsed.atis)this.order("code"+this.info,"atis");
        else this.taxiClearance();
        break;
      case "atis":this.gettingWeather=false;this.taxiClearance();break;
      case "progressive":
        this.progressive=true;
        this.note("Progressive taxi","You asked Ground to break the route into individual turns.");
        if(own.phase==="clear")this.order("parkFirst","park");
        else this.taxiClearance();
        break;
      case "limit":
        this.expect("listen");
        own.taxi("taxi",frame.rampOut,10,()=>{own.place("foxtrot");this.taxiClearance();});
        break;
      case "yieldGround":this.expect("listen");this.taxiWait=true;break;
      case "released":this.finish("Outside the pattern");break;
      case "second":
        this.expect("listen");
        own.taxi("taxi",[point(frame.hold.u-24,frame.lane)],30,()=>{own.place("mike");this.taxiClearance();});
        break;
      case "via":case "last":this.taxiToHold();break;
      case "groundHold":
        this.order(this.squawkAssigned?"towerCode":"tower","switch");
        break;
      case "switch":
        if(this.squawkAssigned)this.code="4263";
        this.expect("tune");
        break;
      case "vfr":
        this.code="1200";
        this.note("Squawk VFR","You acknowledged the change to 1200 and stayed on Tower.");
        this.expect("listen");
        break;
      case "yield":
        this.traffic.position(this.ahead);
        this.note("Holding short","You told traffic you’re staying behind the hold line.");
        break;
      case "depart":
        if(!tower){
          if(this.blocked){
            this.traffic.position(this.ahead||this.planes.get(this.runway));
            return fail("Stay short. Look for the landing or departing traffic, then make a fresh departure call when clear.");
          }
          this.depart=depart;
          this.launch();
        }else if(!depart){
          // A controller can ask for the direction with the clearance if
          // there is room. With traffic, establish the plan first.
          if(!this.blocked&&!this.arrivalSoon()&&!this.departureUntil&&this.seed%2){
            this.askDeparture=true;
            this.departureInstruction();
          }else this.order("direction","direction");
        }
        else{
          this.depart=depart;
          this.departureInstruction();
        }
        break;
      case "hold":
        this.expect("listen");
        this.waiting=true;
        this.waitUntil=this.now+1.8;
        break;
      case "lineup":{
        if(this.slot!=="own"||this.blocked||this.arrivalSoon()){
          this.release();
          this.order("correctShort","hold");
          break;
        }
        if(this.pilot){this.pilot.ground.arm("lineup");break;}
        this.runway="own";
        this.expect("listen");
        this.note("Line up and wait","Tower authorized runway entry. You stopped on the centerline to wait for a separate takeoff clearance.");
        own.move("entering",[point(frame.hold.u,frame.center),frame.line],8,()=>{
          own.place("lined");
          own.hdg=frame.hdg;
          this.readyAt=Math.max(this.departureUntil||0,this.now+2.4);
        },"align");
        break;
      }
      case "checkDeparture":
        if(this.need==="takeoff")this.repeat();
        else if(own.phase==="lined")this.aside(this.standby?"notReady":"waitInPosition");
        else if(this.need==="lineup"||this.need==="hold")this.repeat();
        else this.aside("checkReady");
        break;
      case "inPosition":
        this.expect("readyAgain");
        break;
      case "readyAgain":
        this.standby=false;
        this.expect("listen");
        this.readyAt=Math.max(this.departureUntil||0,this.now+.5);
        break;
      case "more":{
        if(own.phase==="lined"){
          this.standby=true;
          this.note("Holding in position","You told Tower you needed more time. The runway is still occupied.");
          this.order(this.need==="takeoff"?"cancelInPosition":"notReady","inPosition");
          break;
        }
        const hadClearance=this.slot==="own" && this.need==="takeoff";
        this.release();
        this.waiting=false;
        this.depart=null;
        this.askDeparture=false;
        this.note("Extra time","You asked for time. Tower will wait for a fresh readiness call.");
        if(hadClearance){this.standby=true;this.order("cancel","hold");}
        else if(this.need==="lineup"||this.need==="hold"){
          this.standby=true;
          this.order("cancelLineUp","hold");
        }else this.order("moreTime","departure");
        break;
      }
      case "takeoff":
        if(this.slot!=="own"||this.blocked){
          this.stopDeparture();
          return fail("The departure window closed. Hold short and listen for Tower.");
        }
        if(this.askDeparture){
          this.askDeparture=false;
          this.depart=depart;
          if(depart==="closed"){this.departureInstruction();break;}
        }
        this.launch();
        break;
      case "pattern":{
        const turn=this.need==="cross";
        this.expect("listen");
        this.patternAck=true;
        if(own.phase==="around")this.goReported=true;
        if(turn&&own.phase==="climb")this.crosswind(true);
        break;
      }
      case "crosswind":this.expect("listen");break;
      case "leaving":
        this.expect("listen");
        this.leftCall=true;
        break;
      case "report":
        this.reported=true;
        this.plan=plan||this.plan||null;
        if(tower){
          if(!this.plan)this.order("downwindPlan","intend");
          else this.sequence(parsed.sight);
        }else{
          this.expect("listen");
          this.traffic.hear(own.phase);
          this.question=null;
        }
        break;
      case "plan":
        if(plan!==this.plan && this.plan)this.note("Change of plan","You changed from "+intention(this.plan)+" to "+intention(plan)+".");
        this.plan=plan;
        if(plan!=="full")this.short=false;
        this.accepted=false;
        if(tower){
          if(own.phase==="downwind"&&!this.sequenced)this.sequence();
          else this.offerLanding();
        }else{
          this.traffic.hear(own.phase);
          this.question=null;
        }
        break;
      case "chooseOption":
        if(!this.chooseOption(plan))return fail("You’ve reached final. If you’re unable to continue, go around.");
        this.aside("changeAck");
        break;
      case "checkLanding":
        if(this.slot==="own"&&this.accepted)this.aside(landingClearance[this.plan]);
        else this.aside("negativeLand");
        break;
      case "visual":this.followVisual();break;
      case "search":
        this.note(parsed.lost?"Lost sight":"Negative contact","Tower took over the spacing and will call your base.");
        this.extendDownwind();
        break;
      case "extendRequest":
        this.note("Longer downwind","You made more room for the airplane ahead.");
        if(tower)this.extendDownwind(23);
        else{this.extra=Math.min((this.extra||0)+18,48);this.expect("listen");this.traffic.hear(own.phase);this.question=null;}
        break;
      case "short":
        if(!this.reported){this.reported=true;this.plan=plan||"full";}
        if(this.plan==="full"&&own.p.u<frame.end && !runwayBlock(this,own)){
          this.short=true;
          this.note("Short approach","The runway was available. Tower approved your request.");
          this.offerLanding();
        }else{
          this.note("Short approach","Tower couldn’t fit a short approach into the present sequence.");
          this.extendDownwind(12,"cannotShort");
        }
        break;
      case "amendFollow":
      case "follow":
        this.expect("listen");
        // "Number two, follow … continue" has already been read back.
        // Leave the channel open for the lead aircraft's exit report.
        this.continuing=this.sequenced=true;
        this.following=true;
        this.checkAt=this.now+3;
        // If the readback spanned the normal base turn, don't fly a
        // whole extra downwind segment after the sequence is confirmed.
        if(this.free&&own.phase==="downwind"&&own.p.u>=frame.turnAt&&this.canFollowToBase())this.base();
        break;
      case "extend":
        this.expect("listen");
        this.extending=this.sequenced=true;
        this.checkAt=this.now+3;
        break;
      case "continue":
        this.expect("listen");
        this.continuing=this.sequenced=true;
        this.checkAt=this.now+4;
        break;
      case "land":
        if(this.slot!=="own")return fail("The runway assignment has changed. Listen for Tower.");
        this.expect("listen");
        this.accepted=this.sequenced=true;
        this._turnNow=this.callBase;
        this.extending=false;
        break;
      case "go":
        if(own.phase!=="around")this.goAround("pilot");
        this.expect("listen");
        this.goReported=true;
        if(tower)this.order("goAck","pattern");
        else this.traffic.hear("around");
        break;
      case "base":case "final":case "answer":
        if(plan&&plan!==this.plan){
          this.note("Change of plan","You let everyone know you intend a "+intention(plan)+".");
          this.plan=plan;
        }
        this.expect("listen");
        this.traffic.hear(own.phase);
        this.question=null;
        break;
      case "exit":
        this.exitAck=true;
        this.expect(own.phase==="clear"?"tune":"listen");
        break;
      case "clear":
        if(tower)this.order("park","park");
        else this.park();
        break;
      case "park":this.park();break;
      default:throw Error("Unhandled pilot act "+act);
    }
    this.calls++;
    this.changed();
    return parsed;
  }
  release(){
    if(this.slot==="own")this.slot=null;
    if(this.runway==="own")this.runway=null;
  }
  taxiConflict(){
    return [...this.planes.values()].find(a=>a.phase==="rollout"||a.phase==="clear"||
      a.phase==="parking" && a.age<11 || a.phase==="final" && a.remaining<28);
  }
  taxiClearance(){
    const p=this.own.phase,conflict=this.taxiConflict();
    this.taxiWait=false;
    if(p==="ramp"){
      if(this.progressive){this.order("first","first");return;}
      if(conflict){
        this.note("Taxi limit","An arrival needs "+this.field.exit+" to exit. Ground split your taxi route.");
        this.order("limit","limit");
      }else this.order("taxi","via");
    }else if(p==="foxtrot"){
      if(conflict){
        this.expect("listen");this.taxiWait=true;
        if(conflict.phase==="rollout"||conflict.phase==="clear"){
          this.order("yield-"+conflict.id,"yieldGround",{
            valid:()=>this.planes.get(conflict.id)===conflict&&["rollout","clear"].includes(conflict.phase),
            expired:()=>{this.taxiWait=true;}
          });
        }
        return;
      }
      if(this.progressive)this.order("second","second");
      else this.order("proceed","proceed");
    }else if(p==="mike")this.order("last","last");
  }
  taxiToHold(){
    this.expect("listen");
    const plane=this.own,f=this.frame;
    const route=plane.phase==="ramp"?[f.turn,...f.toHold]:f.toHold;
    const time=plane.phase==="mike"?9:plane.phase==="ramp"?44:35;
    const atHold=()=>{
      plane.place("hold");
      if(this.taxiOnly)this.finish("Taxi complete");
      else if(this.field.tower)this.order(this.squawkAssigned?"towerCode":"tower","switch");
      else this.expect("departure");
    };
    const enter=()=>{
      if([...this.planes.values()].some(p=>["hold","ready","joining"].includes(p.phase)||p.phase==="rolling"&&p.age<5)){
        this.taxiQueue=true;
        this.after(2,enter);
        return;
      }
      this.taxiQueue=false;
      plane.move("taxi",f.toHold,8,atHold);
    };
    if(this.pilot){plane.taxi("taxi",route,time,atHold);return;}
    if(plane.phase==="mike"){enter();return;}
    plane.move("taxi",[...route.slice(0,-2),point(f.hold.u-24,f.lane)],time-8,enter);
  }
  arrivalSoon(){
    return this.ahead?.phase==="base" || [...this.planes.values()].some(a=>a.phase==="downwind"&&!a.spacingDeparture&&a.remaining<16);
  }
  departureInstruction(){
    this.waiting=this.standby=false;
    const lined=this.own.phase==="lined";
    const block=this.blocked || this.arrivalSoon();
    if(block){
      if(lined){this.stopDeparture();return;}
      const kind=block==="occupied"?"shortBusy":block==="departing"?"shortDepart":this.ahead?.remaining<14?"shortIn":"short";
      this.order(kind,"hold",{valid:()=>!!(this.blocked||this.arrivalSoon()),expired:()=>this.departureInstruction()});
      this.note("Departure delay","Tower held you short for "+(this.runwayName||this.ahead?.actor.call||"other traffic")+".");
      return;
    }
    // Only use LUAW behind a known departure, with no inbound traffic,
    // on an unoccupied, visible runway. This exercise never issues a
    // conditional runway entry or clears someone to land over a lineup.
    const canLineUp=()=>!this.blocked && !this.arrivalSoon() && !this.ahead &&
      ![...this.planes.values()].some(p=>["arriving","downwind","around"].includes(p.phase));
    if(!lined && this.departingLead && this.now<this.departureUntil){
      if(this.departureUntil-this.now>13 && canLineUp()){
        this.slot="own";
        this.order("lineup-"+this.departingLead.id,"lineup",{
          valid:()=>this.slot==="own"&&this.now<this.departureUntil-9&&canLineUp(),
          expired:()=>{this.release();this.departureInstruction();}
        });
      }else{
        this.expect("listen");
        this.waiting=true;
        this.waitUntil=this.departureUntil;
      }
      return;
    }
    this.slot="own";
    const side=turnSide(this,this.depart);
    const key=this.askDeparture?"clearAndAsk":this.depart==="closed"?"clearClosed":side==="left"?"clearLeft":side?"clearRight":"clearStraight";
    // A clearance that never aired cannot be cancelled. Recheck the
    // situation first. An issued clearance uses stopDeparture instead.
    this.order(key,"takeoff",{valid:()=>!this.blocked && this.slot==="own",
      expired:()=>{this.release();this.departureInstruction();}});
  }
  stopDeparture(){
    if(this.own.phase==="lined"){
      this.standby=true;
      this.order(this.need==="takeoff"?"cancelInPosition":"notReady","inPosition",{priority:9,delay:.2});
      return;
    }
    if(this.own.phase!=="hold")return;
    this.release();
    this.waiting=false;
    this.order("stop","hold",{priority:9,delay:.25});
    this.note("Clearance cancelled","An arrival closed the gap before you rolled. Tower cancelled the takeoff clearance.");
  }
  launch(){
    const p=this.own;
    this.takingOff=true;
    this.expect("listen");
    this.waiting=false;
    this.runway=this.slot="own";
    this.note("Departure",this.depart==="closed"?"You’re staying in "+this.field.side+" traffic.":"You’re leaving the pattern "+(this.depart==="straight"?"straight out.":this.depart+"bound."));
    takeoffTrack(p,()=>this.climb());
  }
  climb(){
    this.takingOff=false;
    this.release();
    const p=this.own,f=this.frame;
    const closed=this.depart==="closed";
    p.move("climb",[f.climbOut],13,()=>this.departureEnd(closed));
    if(!closed&&this.field.tower&&this.code!=="1200")this.order("squawkVFR","vfr",{delay:5.6});
    if(closed&&this.field.tower){
      this.upwind=[...this.planes.values()].some(a=>a.phase==="joiningDownwind"||a.phase==="crosswind"||a.phase==="arriving"&&(a.joinedPattern||a.remaining<25));
      this.order(this.upwind?"extendUp":"downwind",this.upwind?"extendUp":"reportNext",{delay:4.5});
    }
  }
  departureEnd(closed){
    const p=this.own,f=this.frame;
    if(!closed){this.leavePattern();return;}
    if(!this.upwind){this.crosswind();return;}
    // Tower promised to call the turn. Keep flying upwind while the
    // frequency is busy or the pilot asks for a repeat. A timer alone
    // must never put the airplane on crosswind.
    this.crossReadyAt=this.now+5;
    const stopAt=f.end+3.5*f.nm;
    p.move("climb",[point(f.baseUp-.32*f.nm,f.center,1000),point(-stopAt,f.center,1000)],150,()=>{
      this.finish("Upwind instruction incomplete",true);
    });
  }
  crosswind(wide=false){
    this.crossReadyAt=null;
    const w=this,p=w.own,f=w.frame;
    if(!this.field.tower)this.expect("crosswind");
    const path=f.crossFrom(p.p,wide);
    p.move("crosswind",path,21,()=>{
      if(this.need==="crosswind")this.missed("crosswind");
      const course=wide?[point(p.p.u,f.down,1000),f.join.at(-1)]:f.join;
      const interval=downwindInterval(w,p,29);
      p.move("joiningDownwind",course,interval,()=>this.beginDownwind());
    });
  }
  leavePattern(){
    const p=this.own,f=this.frame;
    this.outbound=true;
    if(!this.field.tower)this.expect("leaving");
    const route=f.flyOut(this.depart);
    p.move("outbound",route,f.outboundSeconds(p.p,route,39),()=>{
      if(this.field.tower){
        // Leave a real response window for a sign-off. Do not cut off
        // a transmission or leave while the student is reading it back.
        const release=()=>{
          if(this.done||this.need!=="released")return;
          if(this.air.busy||!this.hadOpening)this.after(2,release);
          else this.finish("Outside the pattern");
        };
        this.order("released","released",{end:()=>this.after(16,release)});
      }
      else{
        if(!this.leftCall)this.missed("departure from the pattern");
        this.finish("Clear of the pattern");
      }
    });
  }
  beginDownwind(arriving=false){
    const p=this.own,f=this.frame;
    Object.assign(this,{reported:false,lead:null,following:false,extending:false,continuing:false,
      goReported:false,sequenced:false,accepted:false,short:false,extra:0,callBase:false,_turnNow:false,upwind:false,
      question:null,plan:arriving?this.plan:null,optionPlan:"full",turnAfter:0,checkAt:0,spacing:false,shortFinal:false});
    this.laps++;
    this.expect("report");
    this.flyDownwind(f.turnAt,52);
  }
  canFollowToBase(){
    // Acknowledging "follow, continue" leaves the base turn to the
    // pilot. Keep the airplane in sequence while the lead lands. Only
    // an explicit extension makes it wait for Tower to call the turn.
    const lead=this.ahead,rolling=this.planes.get(this.runway);
    const room=!rolling||rolling.phase==="rollout"&&rolling.remaining<14;
    return this.continuing&&!this.extending&&!this.downwindAhead&&room&&
      (!lead||lead.phase==="final"&&!lead.slow&&lead.remaining<7)&&
      (this.need==="listen"||this.need==="land");
  }
  flyDownwind(end,seconds){
    const p=this.own,f=this.frame;
    const fly=()=>{
      const lead=this.ahead;
      if(!this.field.tower&&(this.downwindAhead||lead?.phase==="base"&&lead.remaining>4)){
        // Don't cut inside a slower pilot on an extended downwind.
        if(!this.spacing)this.note("Spacing","You extended downwind to let the airplane ahead finish the turn onto base.");
        this.spacing=true;
        p.move("downwind",[point(p.p.u+55,f.down,1000)],10,fly);
        return;
      }
      if(!this.field.tower||this.accepted||this.canFollowToBase()){this.base();return;}
      // Continue straight through a delayed readback. If the exchange
      // never takes place, pause for a fresh circuit instead of inventing
      // an authorization or orbiting the aircraft through other traffic.
      const waitingForTower=this.pending||this.need==="listen"&&this.sequenced;
      // Time spent listening to someone else's readback is not an
      // opportunity to respond. Accumulate only usable gaps since the
      // latest instruction and allow the pilot to finish transmitting.
      const unanswered=!waitingForTower&&!this.air.busy&&this.quiet>=4.5&&
        (this.replyTime>=24||f.range(p.p)>3.65);
      if(unanswered && p.p.u>f.end+(this.sequenced||this.need==="land"?830:350)){
        this.note("Unfinished approach","Your downwind continued without a response to Tower. If you’re unsure, ask Tower to repeat the instruction.");
        this.finish("Approach incomplete",true);return;
      }
      // An aircraft extending behind a queue should not catch the
      // traffic in front, or run out of exercise before its base call.
      p.move("downwind",[point(p.p.u+(this.extending?106:125),f.down,1000)],22,fly);
    };
    this.downAt=this.now;
    // Preserve the gap established on crosswind when an aircraft in
    // front is already extending for a third airplane.
    const prior=[...this.planes.values()].filter(b=>b.phase==="downwind"&&b.p.u>p.p.u);
    const duration=Math.max(seconds,...prior.map(b=>b.remaining+18));
    p.move("downwind",[point(end,f.down,1000)],duration,fly);
  }
  sequence(sight){
    if(this.downwindAhead){this.extendDownwind();return;}
    const a=this.ahead;
    this.lead=a;
    if(a){
      if(sight==="sighted"){this.followVisual();return;}
      if(sight==="searching"){this.extendDownwind();return;}
      if(a.phase==="final"&&a.remaining<13){this.offerLanding(true);return;}
      const phase=a.phase;
      this.order((phase==="base"?"trafficBase-":"traffic-")+a.id,"traffic",{
        valid:()=>this.ahead===a && a.phase===phase && (phase!=="final"||a.remaining>=13),expired:()=>this.sequence()});
    }else this.offerLanding();
  }
  followVisual(){
    const a=this.lead;
    if(!a||!(a.phase==="final"||a.phase==="base")){this.sequence();return;}
    if(a.phase==="final"&&a.remaining<10){
      // The traffic may be on the runway by the time a follow instruction
      // is finished. Do not ask the student to follow it through touchdown.
      this.note("Visual contact","You spotted "+a.actor.call+" on short final. Listen for the landing clearance.");
      this.offerLanding(true);return;
    }
    this.note("Visual contact","Tower sequenced you behind "+a.actor.call+". You still need a landing clearance.");
    const phase=a.phase;
    this.order((phase==="base"?"followingBase-":"follow-")+a.id,"follow",{
      valid:()=>a.phase===phase&&this.lead===a&&(phase!=="final"||a.remaining>=10),
      expired:()=>{if(a.phase==="final")this.followVisual();else this.offerLanding();}});
  }
  extendDownwind(seconds=0,key="extend"){
    this.following=false;
    this.accepted=false;
    this.short=false;
    this.release();
    this.turnAfter=Math.max(this.now+seconds,this.downAt+52+(seconds?11:0));
    this.order(key,"extend");
  }
  offerLanding(keepSpacing=false){
    if(!landing(this.own.phase))return;
    const base=this.own.phase==="downwind"&&!!this.extending;
    const block=runwayBlock(this,this.own);
    if(this.downwindAhead||base&&this.ahead&&this.ahead.phase==="base"){
      if(!this.extending)this.extendDownwind();
      else{this.expect("listen");this.checkAt=this.now+2;}
      return;
    }
    if(block){
      if(base||this.continuing){
        this.expect("listen");this.checkAt=this.now+2;return;
      }
      if(!keepSpacing&&this.ahead&&this.own.phase==="downwind"&&!this.following){this.sequence();return;}
      const rolling=this.planes.get(this.runway);
      const key=rolling&&turningOff(this.frame,rolling)?"exiting":this.runway?"occupied":"waitLand";
      this.order(key,"continue",{valid:()=>!!runwayBlock(this,this.own)&&(!rolling||this.runway===rolling.id),expired:()=>this.offerLanding()});
      return;
    }
    this.slot="own";
    const plan=this.plan||"full";
    const key=this.short?"shortOK":base?turningClearance[plan]:
      this.lead&&plan==="full"?"landAfter":landingClearance[plan];
    this.callBase=base;
    this.order(key,"land",{priority:this.own.phase==="final"?8:6,valid:()=>this.slot==="own" && !runwayBlock(this,this.own) && landing(this.own.phase),
      begin:()=>{
        this.lead=null;this.following=false;
        // A busy frequency can delay the clearance to short final.
        // Ease the compressed clock toward 60 knots for the readback.
        // The airplane keeps flying. A conflict still forces a go-around.
        // In Live the reply window starts at the end of the real radio
        // recording. Budget for a complete transmission and readback.
        const cap=this.field.ops?40:20;
        if(this.own.phase==="final")this.easeFinal(cap);
      },
      expired:()=>{this.release();this.offerLanding();}});
  }
  reactToTraffic(event,a){
    if(!this.field.tower)return;
    if(event==="around" && this.lead===a && this.own.phase==="downwind"){
      this.lead=null;
      this.note("Go-around",a.actor.call+" went around. Tower is revising your sequence.");
      if(this.extending||this.need==="extend"||this.pending?.key.endsWith(".extend"))return;
      this.order("aheadAround","continue",{priority:7});
    }
    if(event==="clear" && (this.lead===a||this.waiting||this.continuing||this.extending)){
      this.note("Runway clear",a.actor.call+" exited at "+this.field.exit+".");
    }
  }
  questionFrom(a,phase){
    if(this.own.phase!==phase)return;
    this.question={actor:a,phase,speaker:a.actor.call};
    this.air.reserve(3);
    this.changed();
  }
  missed(leg){
    if(this.air.keyed && this.air.atKey?.need===this.need){this.expect("listen");return;}
    if(this.hadOpening){
      this.note("Missed call","You passed the "+leg+" reporting point. Check your position and use the next call.");
      this.passes++;
    }else{
      this.note("Frequency busy","There was no clear gap for your "+leg+" call. Keep listening and use your current position.");
    }
    this.expect("listen");
  }
  base(){
    const p=this.own,f=this.frame;
    if(!this.field.tower && !this.reported){
      this.missed("downwind");
      this.plan||="full";
    }
    this.question=null;
    if(!this.field.tower)this.expect("base");
    const course=f.baseFrom(p.p,this.short);
    p.move("base",course,this.short?17:24,()=>{
      if(!this.field.tower){
        if(this.need==="base")this.missed("base");
        this.expect("final");
      }
      this.question=null;
      const length=25+Math.min(19,Math.max(0,p.p.u-f.corner)/7);
      const route=f.finalFrom(p.p,this.finishPlan==="low");
      p.move("final",route,length,()=>this.touchdown());
      // Tower may have started the landing clearance on base. Apply
      // the same readback time as a clearance started on final.
      if(this.field.ops&&this.field.tower&&this.need==="land"&&!this.accepted)this.easeFinal(40);
    });
  }
  requestOne(){
    this.order("final","continueOne",{
      valid:()=>this.own.phase==="final"&&this.own.remaining>30,
      expired:()=>{if(this.own.phase==="final")this.offerLanding(true);}
    });
  }
  easeFinal(cap){
    // Reduce only simulated time compression. Never extend past
    // real-time travel at 60 kt from the current position to touchdown.
    const a=this.own;
    if(a.remaining>=cap)return;
    const seconds=Math.min(cap,(a.p.u-this.frame.touch)*60/this.frame.nm);
    if(seconds>a.remaining+.25)this.updateFinal(seconds);
  }
  updateFinal(seconds=this.own.remaining){
    // Rebuild only the remaining part of final if the student
    // changes an option to or from a low approach.
    const p=this.own,f=this.frame;
    const route=f.finalFrom(p.p,this.finishPlan==="low");
    if(route.length)p.move("final",route,seconds,()=>this.touchdown());
  }
  touchdown(){
    this.straightFinal=false;
    const p=this.own,f=this.frame;
    const block=runwayBlock(this,p);
    if(block||this.field.tower&&(!this.accepted||this.slot!=="own")){
      this.goAround(block||"clearance");return;
    }
    if(this.need==="final")this.missed("final");
    this.question=null;
    this.expect("listen");
    const plan=this.finishPlan;
    if(this.plan==="option")this.note("The option","You chose a "+intention(plan)+" under the option clearance.");
    this.slot="own";
    if(plan==="low"){
      this.note("Low approach","You stayed airborne over the runway and continued in the pattern.");
      this.depart="closed";
      p.move("low",[point(-45,f.center,205)],9,()=>this.climb());
      return;
    }
    this.runway="own";
    if(plan==="stopgo"){
      this.note("Stop and go","You came to a complete stop on the runway before the next takeoff.");
      this.depart="closed";
      this.touches++;
      p.move("braking",[point(f.touch-73,f.center)],10,()=>{
        p.place("stopped");
        this.after(4.5,()=>p.move("rolling",[point(-45,f.center)],11,()=>this.climb(),"roll"));
      },"brake");
      return;
    }
    if(plan==="tng"){
      this.note("Touch and go",this.afterTouch&&this.afterTouch!=="closed"?"You rolled into the departure you arranged on downwind.":"You continued around the pattern. Other traffic kept moving during the landing.");
      this.touches++;
      this.depart="closed";
      p.move("rolling",[point(-45,f.center)],11,()=>this.climb());
      return;
    }
    this.exitTurn=true;
    this.exitAck=false;
    p.move("rollout",f.toExit,21,()=>{
      this.release();
      p.place("clear");
      if(this.field.tower){
        if(this.exitAck)this.expect("tune");
        else if(!["exit","exitOnly"].includes(this.need)){
          this.exitTurn=false;
          this.order("handoff","exit");
        }
      }else this.expect("clear");
    },"brake");
    if(this.field.tower)this.order("exit","exit",{delay:1.5,priority:7,valid:()=>beforeExitTurn(f,p)});
  }
  goAround(reason,offset=[]){
    if(!landing(this.own.phase))return;
    const p=this.own,f=this.frame;
    this.release();
    this.straightFinal=this.reportOne=false;
    this.lead=this.question=null;
    this.accepted=false;
    this.plan=null;
    this.note("Go-around",reason==="pilot"?"You discontinued the approach. Rejoin "+this.field.side+" traffic and reassess the new sequence.":
      reason==="exit"?"Traffic was still blocking the only available runway exit. You’re going around.":
      reason==="clearance"&&this.field.tower?"You reached short final without a confirmed landing clearance.":"Traffic made the approach unavailable. You’re going around.");
    const height=Math.max(f.climbOut.ft,p.p.ft);
    const fly=p.phase==="downwind"?f.baseFrom(p.p).map(q=>({...q,ft:height})):
      p.phase==="base"?[point(p.p.u,f.center,height)]:offset;
    const time=p.phase==="downwind"?60:p.phase==="base"?44:32;
    p.move("around",[...fly,{...f.climbOut,ft:height}],time,()=>{
      if(!this.goReported)this.missed("go-around");
      this.crosswind();
    });
    if(this.field.tower && reason!=="pilot")this.order(this.runway?"go":"goSpacing","go",{priority:10,delay:0});
    else this.expect("go");
  }
  park(){
    this.expect("listen");
    this.own.taxi("parking",this.frame.toPark,15,()=>{
      this.own.place("parked");
      this.finish("Back at the ramp");
    });
  }
  finish(title,incomplete=false){
    this.done={title,incomplete};
    this.changed();
  }
  monitor(){
    const p=this.own,tower=this.field.tower;
    if(this.taxiWait && !this.taxiConflict()&&this.need==="listen"&&!this.pending)this.taxiClearance();
    if(tower&&p.phase==="hold"){
      if(this.need==="takeoff" && this.blocked){this.stopDeparture();return;}
      if(this.waiting && this.waitUntil<=this.now&&!this.blocked&&!this.arrivalSoon()){
        if(this.standby){this.standby=this.waiting=false;this.expect("departure");}
        else this.departureInstruction();
      }
    }
    if(tower&&this.upwind&&p.phase==="climb"&&this.crossReadyAt!=null&&this.now>=this.crossReadyAt&&
       this.need==="listen"&&!this.pending&&!this.air.busy&&!this.changeTo&&
       ![...this.planes.values()].some(a=>a.phase==="around"||a.phase==="crosswind")){
      this.crossReadyAt=null;
      this.order("cross","cross");
    }
    if(tower&&p.phase==="lined"){
      if(this.need==="takeoff" && this.blocked){this.stopDeparture();return;}
      if(!this.pending&&!this.standby&&this.need==="listen"&&this.now>=this.readyAt&&!this.blocked&&!this.arrivalSoon())this.departureInstruction();
    }
    if(p.phase==="downwind"){
      if(tower){
        if(this.pending)return;
        if((this.need==="traffic"||this.need==="follow") && this.lead && !["base","final"].includes(this.lead.phase)){
          this.note("Traffic changed","The airplane you were looking for is no longer on approach. Tower updated the instruction.");
          this.offerLanding();return;
        }
        if(this.need==="listen" && !this.accepted && this.sequenced && this.now>=this.checkAt){
          if(this.extending&&this.now<this.turnAfter)return;
          if(this.following&&this.lead&&["final","base"].includes(this.lead.phase))return;
          if(!runwayBlock(this,p)||!this.continuing&&!this.extending)this.offerLanding();
        }
        if(this.accepted&&(this._turnNow||this.short&&p.p.u>this.frame.end-46))this.base();
      }else if(p.remaining<.35 && this.extra){
        const seconds=this.extra;
        this.extra=0;
        p.move("downwind",[point(p.p.u+seconds*5,this.frame.down,1000)],seconds,()=>this.base());
      }
    }
    if(p.phase==="final"&&this.air.keyed&&p.remaining<=5&&p.track&&!p.track.flare){
      // The exercise normally compresses time. On a late transmission
      // let the last few seconds run at approach speed (~60 knots). A
      // go-around called before touchdown can finish before the wheels
      // touch. The airplane keeps moving even if the mic stays keyed.
      const seconds=(p.p.u-this.frame.touch)*60/this.frame.nm;
      if(seconds>p.remaining+.25)this.updateFinal(Math.min(seconds,p.remaining+6));
      p.track.flare=true;
    }
    if(p.phase==="final"&&this.straightFinal){
      // Let a call started on time finish. Never coach a stale "three
      // mile final" as the aircraft reaches the threshold.
      const nm=(p.p.u-this.frame.end)/this.frame.nm;
      if(!this.air.keyed && this.need==="threeFinal" && nm<2.45){
        this.missed("three-mile final");
        this.requestOne();
      }
      if(!this.air.keyed && this.need==="continueOne" && nm<=1){
        this.missed("one-mile readback");
        this.reportOne=true;
      }
      if(this.reportOne && nm<=1){
        this.reportOne=false;
        // On the last mile a saturated frequency may need to fit a
        // position report, clearance and readback. Ease time compression
        // without pausing the aircraft while it waits for an opening.
        if(this.field.ops)this.easeFinal(50);
        else if(this.field.metro)this.easeFinal(40);
        this.expect("oneFinal");
      }
      if(!this.air.keyed && this.need==="oneFinal" && nm<.45){
        this.missed("one-mile final");
        this.goAround("clearance");
        return;
      }
    }
    if((p.phase==="final"||p.phase==="base") && tower && this.continuing&&!this.accepted&&!this.pending &&
       this.need==="listen" && this.now>=this.checkAt && (p.phase==="base"||p.remaining>14) && !runwayBlock(this,p))this.offerLanding(true);
    // When the approach slows, nine seconds to touchdown can already
    // be over the numbers. Use distance to the threshold as well.
    if(p.phase==="final"&&(p.remaining<9||this.frame.finalMiles(p.p)<=.12)){
      const block=runwayBlock(this,p);
      const readingBack=this.need==="land"&&this.air.keyed&&this.air.atKey?.need==="land"&&
        this.frame.finalMiles(p.p)>.12&&p.remaining>5;
      // A normal readback can still be in progress at the exercise's
      // decision point. Never extend through a conflict or the threshold.
      if(block||tower&&!this.accepted&&!readingBack)this.goAround(block||"clearance");
    }
  }
}
