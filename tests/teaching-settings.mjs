// A classroom question and its first picture should describe the same case.
// Check the rendered instruments, including two lessons that share a model.
import assert from "node:assert/strict";
import {diagramTest, navigateSchool} from "./viz-driver.mjs";

const url=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,press,fit})=>{
  // Cover both clean deep links and long runs of in-app navigation. A burst
  // of 80 visits makes over 100 history writes in WebKit’s 10-second window.
  let visits=0;
  const visit=async(key,selector,expected)=>{
    if(visits++ % 30 === 0)await p.goto(url+"/teach/"+key);
    else await navigateSchool(p, "/teach/"+key);
    const page=key.split("/").slice(0,2).join("/");
    await p.locator(`.teaching .teach-links a[href^="/lesson/${page}"]`).waitFor();
    const f=p.locator(".teaching "+selector+":visible").first();
    await f.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    if(expected)await check(f,expected);
    return f;
  };
  const check=async(f,pattern)=>{
    const pictures=f.locator("svg[aria-label]:visible,canvas.flight-scene[aria-label]:visible");
    await pictures.first().waitFor();
    const labels=await pictures.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("aria-label")).join(" "));
    assert.match(labels,pattern,p.url()+" · "+labels);
  };
  const button=(f,name)=>press(f.getByRole("button",{name,exact:true}));

  await visit("fl11/ua",".unusual-lab",/40° left bank, pitch 15° down/);
  await visit("fl11/t180",".lost-horizon",/Calm.*090°.*heading 270°.*1.65 NM south/);
  const tac=await visit("gl14/charts",".sectional",/terminal area chart at 1:250,000/);
  await press(tac.locator('[data-v="sec"]'));
  await check(tac,/sectional at 1:500,000/);
  await visit("gl14/plan",".chart-log",/Leg 2 from Lake to Bridge/);
  const lost=await visit("gl14/lost",".chartrd",/Estimate position/);
  assert.match(await lost.innerText(),/railroad and highway crossing/);
  await visit("gl15/poslights",".aspect-lights",/180°.*green.*red/);
  await visit("gl17/types",".oxygen-types",/High G.*Reduced circulation/);
  await visit("gl17/hv",".hvx",/High cabin at 13,000 ft/);
  await visit("gl17/ears/2",".sinus",/Toothache.*Maxillary sinus/);
  await visit("gl17/sd/2",".turn-sense",/Straight.*Left turn.*turn ends/);
  const eye=await visit("gl17/eyes",".scanb",/Block 6.*behind the post/);
  await button(eye,"Lean left");
  await check(eye,/Traffic ahead and to the right/);
  await visit("gl17/stress",".attention",/Radio fixation/);
  await visit("gl17/dehyd",".crew-choice",/cold field.*wet passenger/);
  await visit("gl17/med/2",".basicmed",/1 passenger.*Authorized for 8/);
  const tablet=await visit("gl16/risk",".risk-lab");
  assert.equal(await tablet.locator("h3").innerText(),"Tablet shuts down");
  await button(tablet,"Add current paper charts");
  assert.equal(await tablet.locator(".rm-action").innerText(),"Show original plan");

  const crossing=await visit("gl4/row",".rowv");
  assert.equal(await crossing.locator('[data-v="conv"]').getAttribute("aria-pressed"),"true");
  await press(crossing.locator('[data-v="head"]'));
  assert.equal(await crossing.locator('[data-v="head"]').getAttribute("aria-pressed"),"true");
  await visit("gl3/vortex",".wake-flow",/3 kt from left/);
  const wake=await visit("wx3/wake",".wake-flow",/Both land.*beyond the jet/);
  await button(wake,"Go-around");
  const jet=wake.getByRole("slider",{name:"Jet position"});
  for(const t of [0,32,45,72,100]){
    await jet.fill(String(t));
    await fit(wake,44);
    await check(wake,t<46?/Wake trails the jet/:/Wake can settle/);
  }
  await button(wake,"Both land");
  assert.ok(await jet.isHidden());
  await button(wake,"Crosswind");
  assert.equal(await wake.getByRole("slider",{name:"Crosswind"}).count(),1);
  await visit("gl3/left",".prop-effects",/descending blade/i);
  await visit("gl3/drag",".drag-cost",/62 knots/);
  const wb=await visit("gl5/calc",".wb-lab");
  const taxi=wb.getByRole("slider",{name:"Start + taxi",exact:true});
  assert.equal(await taxi.inputValue(),"4");
  const takeoffWeight=wb.locator(".wb-points b").first();
  assert.match(await takeoffWeight.innerText(),/2,554 lb/);
  await taxi.fill("8");
  assert.match(await takeoffWeight.innerText(),/2,550 lb/);
  await button(wb,"Sample");
  assert.equal(await taxi.inputValue(),"4");
  const exit=await visit("ap3/hold",".hm");
  const slide=exit.getByRole("slider",{name:"Exit replay"});
  assert.equal(await slide.getAttribute("aria-valuetext"),"Mains past");
  for(const y of [273,340,365,366,392,351]){
    await slide.fill(String(y));
    assert.equal(await exit.locator(".taxi-cue").textContent(),y>365?"Tail clear":"Keep moving");
  }
  await button(exit,"Zoom out to the full view");
  assert.ok(await slide.isHidden());

  const attitude=await visit("gl1/insts",".instp");
  const gauge=id=>attitude.locator('[data-v="'+id+'"] .ip-read');
  await gauge("vsi").getByText("+500 fpm").waitFor();
  assert.equal(await gauge("ai").innerText(),"5° up");
  await button(attitude,"Slow descent");
  await gauge("vsi").getByText("-400 fpm").waitFor();
  assert.equal(await gauge("ai").innerText(),"5° up");
  assert.equal(await gauge("asi").innerText(),"60 KIAS");
  assert.equal(await gauge("tach").innerText(),"1,600 RPM");
  await fit(attitude);
  const oil=await visit("gl2/oilcool",".enggauges");
  assert.equal(await oil.getByRole("combobox",{name:"Engine situation"}).inputValue(),"sender");
  assert.equal(await oil.getAttribute("data-reading"),"sender");
  const review=await visit("gl2/koel/2",".inop-check");
  assert.match(await review.innerText(),/Standby attitude indicator · Day VFR/);
  await button(p.locator(".switch-lesson-view"),"Equipment list");
  const choice=p.locator(".teaching .koel");
  assert.equal(await choice.locator("select").inputValue(),"ai");
  await press(choice.locator('[data-v="ifr"]'));
  assert.match(await choice.locator(".ko-result").innerText(),/Required for this flight/);
  await choice.locator("select").selectOption("pos");
  await button(p.locator(".switch-lesson-view"),"If it fails");
  assert.match(await review.innerText(),/Position lights · Day IFR/);

  const field=await visit("gl5/perf",".field-distance",/full flaps.*1,460 ft total.*1,900 ft available/);
  await button(field,"Hold this case");
  await button(field,"Flaps up");
  await check(field,/flaps up.*1,971 ft total.*-71 ft margin/);
  assert.match(await field.locator(".pf-compare").textContent(),/511 ft farther/);
  await fit(field);
  await button(field,"Reset");
  await check(field,/full flaps.*1,460 ft total/);
  assert.ok(await field.locator(".pf-compare").isHidden());
  await visit("wx4/eff",".field-distance",/2,975 ft total.*25 ft margin/);
  const plain=await visit("wx1/perf",".field-distance",/9 kt tailwind.*3,248 ft total.*-248 ft margin/);
  assert.equal(await plain.locator('[aria-label="Compare runways"]').count(),0);

  const turns=/60° bank.*2\.00 G.*68 knots indicated/;
  const bank=await visit("gl3/load",".load-factors",turns);
  await button(bank,"0°");
  await check(bank,/0° bank.*48 knots indicated/);
  await visit("gl5/stallchart",".load-factors",turns);
  await visit("fl3/stall",".load-factors",/45° bank/);
  await visit("gl3/lift/2",".expt",/chord \+4°.*flight path -6°/);
  const bearing=await visit("gl14/vor/2",".expt",/radial 060°.*240° TO/);
  await button(bearing,"Outbound");
  await check(bearing,/radial 060°.*060° FROM/);
  const wind=await visit("gl14/wind",".wind-diagram",/Heading 090°, track 107°/);
  await button(wind,"Correct for wind");
  await check(wind,/Heading 076°, track 090°/);
  await visit("gl14/calc",".e6b-face",/24 NM in 16 min.*90 kt/);
  await visit("gl14/gps/3",".dme-triangle",/Constant range.*at 0 kt/);
  const valley=await visit("gl7/local",".local-wind",/Mountain breeze.*downslope/);
  await button(valley,"Ridge");
  await check(valley,/West wind.*danger to the east/);
  await visit("gl7/cloud/2",".cloud-field",/Towering cumulus/);
  const fog=await visit("gl7/fog",".fogt",/Radiation fog/);
  await button(fog,"Advection");
  await check(fog,/Advection fog/);
  await visit("gl7/ts",".tsl",/Dissipating/);
  const ice=await visit("gl7/ice/2",".ice-shapes",/Clear ice/);
  await button(ice,"Rime");
  await check(ice,/Rime ice/);
  const front=await visit("gl7/front/2",".front-chart",/15Z. Warm front west.*OVC025/);
  await button(front,"18Z");
  await check(front,/18Z. Warm front west.*OVC006/);

  const arm=await visit("gl5/terms",".bag-arm",/15 pound bag is 100 inches/);
  assert.match(await arm.innerText(),/0\.45 in/);
  const gauges=await visit("gl2/fuellim",".fuel-tab",/24 usable.*Float at the stop/);
  await button(gauges,"Full");
  await check(gauges,/26\.5 usable.*about 24 gallons/);
  const fuel=await visit("gl2/mixture",".mixture",/50 degrees Fahrenheit below peak. Rich/i);
  await button(fuel,"50° lean");
  await check(fuel,/50 degrees Fahrenheit below peak. Lean/i);
  const envelope=await visit("gl2/catlim",".vg");
  assert.equal(await envelope.locator('[aria-label="Weight"] .on').textContent(),"2,200 lb");
  await button(envelope,"Utility");
  assert.equal(await envelope.locator('[aria-label="Weight"] .on').textContent(),"2,200 lb");

  const stat=await visit("gl2/pitot",".pitot-lesson");
  assert.equal(await stat.locator('[aria-label="Flight point"] .on').textContent(),"Back down");
  assert.equal(await stat.locator('[aria-label="Source"] .on').textContent(),"Static blocked");
  assert.match(await stat.locator(".ps-gauges").innerText(),/90 kt/);
  await button(stat,"Below");
  assert.match(await stat.locator(".ps-profile").textContent(),/4,300 ft/);
  const passenger=await visit("gl11/current",".currency",/Passengers/);
  assert.match(await passenger.locator("h3").innerText(),/Still need night/);
  await button(passenger,"Day trip");
  assert.match(await passenger.locator("h3").innerText(),/Day requirement met/);
  await visit("rg1/solo/2",".solo-route",/32 NM.*beyond 25/);
  await visit("gl9/kinds",".landing-choice",/Forced landing on a runway/);
  await visit("gl9/safety",".impact-energy",/75 mph.*2\.25/);
  await visit("gl9/eft/2",".turn-cost",/64 seconds.*half circle/);
  await visit("gl13/vsi",".rate-lag",/12 seconds. Actual \+10 fpm, VSI \+260 fpm/);
  await visit("gl13/gyro",".gyro-lab",/20° right.*rotor axis stays vertical/);
  await visit("gl13/aihi",".attitude-lab",/Bank 20° right/);
  const climb=await visit("gl13/block",".pitot-lesson");
  assert.equal(await climb.locator('[aria-label="Flight point"] .on').textContent(),"Climb");
  assert.equal(await climb.locator('[aria-label="Source"] .on').textContent(),"Static blocked");
  await visit("gl9/fire",".em-flow",/scorched smell.*panel/);
  await visit("gl9/ctrl",".em-flow",/right flap is down.*rolls left/);
  await visit("gl9/systems",".em-flow",/descent.*altimeter reads too high/);
  const heat=await visit("gl2/heat",".cabinheat",/Heat valve shut.*Vents and windows open.*Exposure suspected/);
  assert.equal(await heat.locator('[aria-label="Cabin heat"] .on').textContent(),"Off");
  await button(heat,"Reset example");
  await check(heat,/Intact muffler/);
  await visit("gl17/mot/2",".cabinheat",/Crack in muffler.*Exhaust entering/);
  await visit("ap1/num",".runway-ends",/Runway 18 on 183° magnetic/);
  await visit("ap5/bcn",".airport-lighting",/Medium intensity/);
  await visit("gl15/land/2",".airport-lighting",/1 white.*3 red/);
  await visit("gl15/def",".nightclock",/19:45.*19:30.*20:00/);

  const stripes=await visit("ap2/elem",".rwy-plan");
  assert.equal(await stripes.locator("select").inputValue(),"12");
  await press(stripes.locator('[aria-label="Markings"] [data-v="thresh"]'));
  assert.equal(await stripes.locator('[aria-label="Markings"] .on').getAttribute("data-v"),"thresh");
  const arrows=await visit("ap2/disp",".rwy-plan");
  assert.equal(await arrows.locator('[aria-label="Markings"] .on').getAttribute("data-v"),"disp");
  await visit("wx2/wca",".wind-lab",/Course 360°.*Wind 090°/);
  await visit("fl6/rect",".track-scene",/S-turns/);
  await visit("fl3/slow",".foil-lab",/14 degrees.*Near the peak/);

  const scan=await visit("fl11/cp",".scan-panel");
  for(const [name,read] of [["alt","4,700 ft"],["hi","120°"],["tc","No turn"],["vsi","+200 fpm"]])
    assert.equal(await scan.locator(`[data-v="${name}"] .ip-read`).textContent(),read);
  const compass=await visit("gl13/compass",".compass-lab");
  assert.equal(await compass.locator('[aria-pressed="true"]').first().innerText(),"Read cards");
  const chart=await visit("gl14/charts/2",".sectional-find");
  assert.equal(await chart.locator("select option:checked").textContent(),"Eastbound · obstacle");
  await button(chart,"Show me");
  assert.match(await chart.innerText(),/3,888 ft MSL.*216 ft/);
  for(const [key,tab] of [["gl5/runway","Uphill"],["gl6/how","Tailwind"],["gl13/asi/2","Headwind"],["rg3/alc","At 10 h"]]){
    const example=await visit(key,".worked-example");
    assert.equal(await example.locator('.worked-choice [aria-pressed="true"]').innerText(),tab);
  }

  await visit("vs1/dial",".vspd",/40 KIAS.*Stall speed/);
  const dial=await visit("vs1/marked",".vspd",/95 KIAS.*85 KIAS/);
  const margin=dial.locator(".vs-margin");
  assert.match(await margin.innerText(),/10 kt over/);
  await button(dial,"10°");
  await check(dial,/95 KIAS.*110 KIAS/);
  assert.match(await margin.innerText(),/15 kt below/);
  await button(dial,"83 kt");
  await button(dial,"Past 10° to full");
  await check(dial,/83 KIAS.*85 KIAS/);
  assert.match(await margin.innerText(),/2 kt below/);
  await button(dial,"Limit");
  assert.ok(await margin.isHidden());
  const weight=await visit("vs1/dial/1/va",".vspd",/100 KIAS.*105 KIAS/);
  assert.match(await weight.locator(".vs-margin").innerText(),/5 kt below VA/);
  await button(weight,"2,200 lb");
  await check(weight,/100 KIAS.*98 KIAS/);
  assert.match(await weight.locator(".vs-margin").innerText(),/2 kt over VA/);
  await button(weight,"1,900 lb");
  await check(weight,/100 KIAS.*90 KIAS/);
  await button(weight,"Show VA");
  await check(weight,/90 KIAS.*maneuvering/);
  await visit("gl2/limits",".vspd",/105 KIAS.*maneuvering/);
});
