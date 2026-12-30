// Local recognition smoke test using synthetic snippets from Squawk School.
// The worker receives PCM only. Pass --flights to also grade its transcripts
// against complete flight examples. --corpus audits every distinct example
// (P7_VOICE selects the pilot). --situations runs the recorded examples of
// short drills with and without a type after ATC abbreviates. The student
// could use different phrasing, hardware and mic levels.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { phrases } from "../radio/data/phrases.js";
import { course, practiceCases } from "../radio/data/school.js";
import { recordings } from "../radio/data/recordings.js";
import { prepareBank, recordedLine } from "../radio/js/recordings.js";
import { createAirport, randomWeather } from "../radio/data/airports.js";
import { runwayPlan } from "../radio/data/runways.js";
import { buildCallsign, DIGITS_TTS, PHONETIC } from "../radio/js/callsign.js";
import { spokenPilotCall } from "../radio/js/phraseology.js";
import { pilotVoices, voiceParts } from "../radio/js/voice-pack.js";
import { evaluateTransmission } from "../radio/js/evaluator.js";
import { collectP7Corpus, normalizeP7Text } from "./radio-p7-corpus.mjs";
import { repairPilotSpeech } from "../radio/js/radio-lexicon.js";

const calls = [
  ["municipal tower", "skyhawk one seven two sierra papa", "twelve miles", "east", "with information bravo", "inbound full stop"],
  ["three thousand", "one", "seven", "two", "sierra", "papa"],
  ["three thousand", "one", "eight", "two", "sierra", "papa"],
  ["four thousand", "one", "seven", "two", "sierra", "papa"],
  ["squawk field traffic", "skyhawk one seven two sierra papa", "ten miles", "northeast", "at",
    "four thousand five hundred", "inbound right downwind", "runway three zero", "squawk field"],
];
const files = calls.map(call => call.map(phrase => {
  assert.ok(phrases.pilot[phrase], phrase);
  return phrases.pilot[phrase];
}));
const expected = calls.map(call => call.join(" "));
// Use the exact readbacks the two International taxi exercises present.
// This covers all five runways and the transition from Right to Center.
const cs = buildCallsign("N172SP");
for (const id of ["international-hotel", "international-taxi"]) {
  const mission = course.find(m => m.id === id);
  const ap = createAirport(mission.airportId, {crosswindBank: mission.crosswindBank});
  const run = runwayPlan(ap.id).scenario(mission.build(cs, randomWeather(ap.id, ap)));
  const steps = run.steps.filter(s => ["taxi-limit", "crossing-clearance", "center-clearance"].includes(s.id));
  assert.equal(steps.length, mission.crosswindBank ? 2 : 3);
  for (const step of steps) {
    const text = spokenPilotCall(step.hint, cs);
    for (const voice of Object.keys(pilotVoices)) {
      const clips = voiceParts(text, "pilot", voice);
      assert.ok(clips?.length, text);
      files.push(clips);
      expected.push(text.toLowerCase().replace(/[.,]/g, "").replace(/\balfa\b/g, "alpha"));
    }
  }
}
const readbacks = [];
if (process.argv.includes("--flights")) {
  for (const id of ["county-go-around", "twin-departure-gap", "liberty-full-stop", "regional-revision",
    "international-correction", "international-lahso", "international-cargo",
    "international-verify", "international-alignment"]) {
    const mission = course.find(m => m.id === id);
    const airport = createAirport(mission.airportId, {crosswindBank: mission.crosswindBank});
    const weather = {...randomWeather(airport.id, airport), atisWord:"Delta", atisCode:"D"};
    const run = runwayPlan(airport.id).scenario(mission.build(cs, weather));
    const steps = run.steps.filter(s => s.hint && s.evalSpec);
    assert.ok(steps.length, id + " has no example transmissions");
    for (const step of steps) {
      const text = spokenPilotCall(step.hint, cs);
      for (const voice of Object.keys(pilotVoices)) {
        const clips = voiceParts(text, "pilot", voice);
        assert.ok(clips?.length, text);
        readbacks.push({index:files.length, name:[id,step.id,voice].join(" / "), spec:step.evalSpec, airport, weather});
        files.push(clips);
      }
    }
  }
}
const samples = new Map();
if (process.argv.includes("--corpus")) {
  const voice = process.env.P7_VOICE || "pilot";
  assert.ok(Object.hasOwn(pilotVoices, voice), voice);
  for (const turn of collectP7Corpus()) {
    const clips = voiceParts(turn.spoken, "pilot", voice);
    assert.ok(clips?.length, turn.id);
    const key = clips.join(" ");
    if (!samples.has(key)) {
      samples.set(key, {index:files.length, turns:[]});
      files.push(clips);
    }
    samples.get(key).turns.push(turn);
  }
}
const recorded = new Map();
if (process.argv.includes("--situations")) {
  const situations = new Set(practiceCases.map(m=>m.id));
  const corpus=collectP7Corpus();
  const turns = corpus.filter(t=>t.id.startsWith("practice/") && situations.has(t.scenario));
  assert.equal(new Set(turns.map(t=>t.scenario)).size, situations.size);
  const guidance=corpus.filter(t=>t.id.startsWith("progressive"));
  for(const key of ["progressiveInitial","canProgressive","crossOnly"])assert.ok(guidance.some(t=>t.spec[key]),key);
  const returning=corpus.filter(t=>t.id.startsWith("course/") && t.scenario==="regional-to-twin");
  assert.equal(returning.length,15);
  turns.push(...guidance,...returning);
  const voices = process.env.P7_VOICE ? [process.env.P7_VOICE] : Object.keys(pilotVoices);
  for (const voice of voices) {
    assert.ok(Object.hasOwn(pilotVoices,voice),voice);
    const index = new URL("../radio/audio/"+recordings[voice]+".json",import.meta.url);
    const bank = prepareBank(voice,JSON.parse(readFileSync(index,"utf8")));
    for (const turn of turns) {
      const {callsign,abbrevAllowed} = turn.context;
      const variants = new Set([turn.spoken]);
      if (abbrevAllowed) variants.add(turn.spoken.toLowerCase().replace(callsign.abbrevTts.toLowerCase(),callsign.slangTts));
      for (const words of variants) {
        const clips = recordedLine(bank,words,"pilot");
        assert.ok(clips?.length,voice+" / "+turn.id+" / "+words);
        const key = clips.join(" ");
        if (!recorded.has(key)) {
          recorded.set(key,{index:files.length,voice,turns:[]});
          files.push({recorded:clips});
        }
        recorded.get(key).turns.push(turn);
      }
    }
  }
}
const { chromium } = createRequire(import.meta.url)("playwright-core");
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || (process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.goto(process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html");
  const transcripts = await page.evaluate(async sets => {
    const worker = new Worker("./asr/p1/worker.mjs", { type: "module" });
    const post = message => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Recognition timeout")), 30000);
      worker.onerror = event => reject(new Error(event.message));
      worker.onmessage = ({ data }) => {
        if (data.progress != null) return;
        clearTimeout(timer);
        if (data.error) reject(new Error("Worker failed on " + (message.id ?? "initialization")));
        else resolve(data);
      };
      worker.postMessage(message);
    });
    await post({ init: true });
    const context = new OfflineAudioContext(1, 1, 16000);
    const results = [];
    const player = sets.some(set=>set.recorded) && await import("./js/voice-pack.js");
    for (const set of sets) {
      if (set.recorded) {
        // Assemble snippets exactly as in Hear example, with one short
        // lead-in and no artificial gaps between a runway and the ID.
        const line = await player.composeVoice(context,set.recorded,new AbortController().signal);
        const pcm = new Float32Array(line.length+6000);
        pcm.set(line.getChannelData(0),2850);
        results.push((await post({id:results.length+1,pcm})).text);
        continue;
      }
      const clips = await Promise.all(set.map(async file => {
        const audio = await fetch("./audio/" + file + ".mp3");
        return (await context.decodeAudioData(await audio.arrayBuffer())).getChannelData(0);
      }));
      // 200 ms of silence at each end, 40 ms between clips.
      const pcm = new Float32Array(clips.reduce((n, clip) => n + clip.length + 640, 6400));
      let offset = 3200;
      for (const clip of clips) {
        pcm.set(clip, offset);
        offset += clip.length + 640;
      }
      const result = await post({ id: results.length + 1, pcm });
      results.push(result.text);
    }
    worker.terminate();
    return results;
  }, files);
  assert.deepEqual(transcripts.slice(0,expected.length), expected);
  if (recorded.size) {
    const errors=[];
    for (const {index,voice,turns} of recorded.values()) for (const turn of turns) {
      const text=repairPilotSpeech(transcripts[index],turn.context.airborneCTAF);
      const result=evaluateTransmission(text,turn.spec,{...turn.context,positionReport:turn.kind==="transmit"});
      if (result.score!==100) errors.push([voice,turn.id,text,result.missingCritical,result.polishTips]);
    }
    assert.deepEqual(errors,[]);
    console.log(recorded.size,"distinct practice recordings recognized and accepted");
  }
  console.log("Recognized", expected.length, "synthetic calls including altitude, registration and both International taxi routes");
  for (const {index,name,spec,airport,weather} of readbacks) {
    const result = evaluateTransmission(transcripts[index], spec, {airport,weather,callsign:cs,voice:true});
    assert.ok(result.passed, name+" / "+transcripts[index]+" / "+result.missingCritical.join(", "));
  }
  if (readbacks.length) console.log(readbacks.length, "synthetic flight examples passed grading");
  if (samples.size) {
    // Report exact first readings separately. Repeated prompts across
    // sessions reuse the same audio, but each turn has its own grading spec.
    // Check these independently of grading, including repeated runway
    // digits, parallel sides and the order of phonetic taxiway letters.
    const digit = "(?:" + DIGITS_TTS.join("|") + ")";
    const identifiers = new RegExp("\\b(?:" + [
      "butler county","twin star","liberty","squawk","regional","international",
      "runway " + digit + "(?: " + digit + ")?(?: left| center| right)?",
      ...Object.values(PHONETIC).map(normalizeP7Text),
    ].join("|") + ")\\b", "g");
    let exact=0, accepted=0, total=0;
    for (const {index,turns} of samples.values()) {
      const heard = transcripts[index], target = normalizeP7Text(turns[0].spoken);
      if (heard===target) exact++;
      else console.log("Mismatch",turns[0].id,JSON.stringify({target,heard}));
      assert.deepEqual(heard.match(identifiers),target.match(identifiers),turns[0].id+" / "+heard);
      for (const {id,spec,context} of turns) {
        const text=repairPilotSpeech(heard,context.airborneCTAF);
        const res=evaluateTransmission(text,spec,context);
        total++;
        if (res.passed) accepted++;
        else console.log("Review",id,heard,res.missingCritical);
      }
    }
    console.log(exact,"of",samples.size,"exact first readings.",accepted,"of",total,"turns accepted by grader.");
  }
} finally {
  await browser.close();
}
