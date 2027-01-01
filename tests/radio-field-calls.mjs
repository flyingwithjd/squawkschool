// node tests/radio-field-calls.mjs
// Set RADIO_URL=http://127.0.0.1:8765/radio/ to also exercise the cockpit in Chrome.
// Handwritten simulated transmissions use the real mission specs. The classroom
// regression is verbatim. Variants test comprehension, not recommended phraseology.
// FAA AIM 4-1-9, 4-2-3, 4-2-4, 4-2-9, 4-3-18 and 4-4-7.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { AIRPORTS } from "../radio/data/airports.js";
import { MISSION_CATALOG } from "../radio/data/missions.js";
import { situations } from "../radio/data/situations.js";
import { buildCallsign } from "../radio/js/callsign.js";
import { evaluateTransmission } from "../radio/js/evaluator.js";
import { replayTranscripts } from "./fixtures/radio-transcripts.mjs";

const callsign = buildCallsign("N172SP", "Skyhawk");
const weather = { atisCode: "B", atisWord: "Bravo", altimeter: "30.02", windDir: 280, windSpd: 9 };
const tail = "one seven two sierra papa";
const reply = "three thousand one seven two sierra papa";
const first = "Liberty tower, Skyhawk " + tail + ", twelve miles east with Bravo, inbound full stop";
const field = body => "Squawk Field traffic, Skyhawk " + tail + ", " + body + ", Squawk Field";

const errors = [];
let good = 0, bad = 0;
function exercise(id) {
  const meta = [...MISSION_CATALOG, ...situations].find(m => m.id === id);
  const ctx = { callsign, weather, airport: AIRPORTS[meta.airportId], voice: true };
  // Fix the altitude and heading for short drills without modifying an answer key.
  const random = Math.random;
  let steps;
  try {
    Math.random = () => 0.3;
    steps = meta.build(callsign, weather, "real").steps;
  } finally {
    Math.random = random;
  }
  return (step, accept, reject = []) => {
    const spec = steps.find(s => s.id === step)?.evalSpec;
    assert.ok(spec, id + " / " + step);
    function check(text, expected) {
      const result = evaluateTransmission(text, spec, ctx);
      if (expected) good++;
      else bad++;
      if (result.passed !== expected) {
        errors.push([step, expected ? result.missingCritical : "false accept", text]);
      }
    }
    accept.forEach(text => check(text, true));
    reject.forEach(text => check(text, false));
  };
}

const reportBase=exercise("radio-base-report");
reportBase("base-report-1", [
  "Will report right base Two Sierra Papa", "Will call you turning right base 2SP",
  "2SP we'll report when on base", "Wilco 2SP", "Report base 2SP",
], [
  "You'll call our base 2SP", "Tower has my base 2SP", "On right base 2SP",
  "2SP turning right base", "We won't report right base 2SP", "2SP reporting base",
  "Wilco left base 2SP", "Wilco final 2SP",
]);
reportBase("base-report-2", [
  "2SP right base", "On base 2SP",
], [
  "Wilco 2SP", "Will report right base 2SP", "Left base 2SP", "Downwind 2SP",
  "You have my base 2SP", "We will turn right base 2SP",
]);
exercise("radio-base")("base-1", [
  "Youll call our base 2SP", "Extend downwind you have my base 2SP",
], [
  "Extending downwind we'll report base 2SP", "Extend downwind will call you turning right base 2SP",
  "Well report base extending downwind 2SP", "Wilco 2SP", "Extending downwind turning base now 2SP",
]);

exercise("radio-entry-ksqm")("entry-ksqm-2", [
  "Midfield Skyhawk 172SP", "Skyhawk 172SP midfield right downwind",
], [
  "Skyhawk 172SP we will report midfield", "Skyhawk 172SP approaching midfield",
  "Skyhawk 172SP right downwind", "Skyhawk 172SP almost midfield",
]);
exercise("radio-entry-ksqm")("entry-ksqm-0", [
  first + " " + reply,
  first + " 3,000 172SP",
], [
  first,
  first + " four thousand " + tail,
]);

const arrival = exercise("sqr-arrival");
arrival("inbound-approach", [
  "Squawk approach, Cessna " + tail + " is twelve miles to your east, five thousand five hundred, with Bravo, inbound for a full stop",
  "Squawk Approach, November 172SP, 12 NM east at 5,500, inbound to land, information Bravo",
], [
  "Squawk approach, Cessna " + tail + " twelve miles west, five thousand five hundred, Bravo, inbound full stop",
  "Squawk approach, Cessna " + tail + " twelve miles east, five thousand, Bravo, inbound full stop",
]);
arrival("inbound-tower", [
  "Squawk tower good afternoon Skyhawk " + tail + " twelve miles due east at fifty five hundred coming in to land",
]);
arrival("approach-code", [
  "Squawking four two six three " + tail,
  "Squawk four two six two correction four two six three " + tail,
], [
  "Squawking four two three six " + tail,
  "Squawk four two six three correction four two six two " + tail,
]);
arrival("readback-entry", [
  "We will join the right hand downwind for two eight right and call you midfield " + tail,
], [
  "Report midfield left downwind runway two eight right " + tail,
  "Right downwind two eight left report midfield " + tail,
]);
arrival("readback-extend", [
  "We will extend our downwind negative contact " + tail,
  "Continuing the downwind looking for him " + tail,
  "We will continue right downwind looking " + tail,
  "Extending the right downwind, we have the Cherokee in sight " + tail,
  "Youll call our base two Sierra Papa we have that traffic in sight as well",
  "Extending downwind still looking Skyhawk Two Sierra Papa",
  "Extending downwind looking for Cherokee Two Sierra Papa",
  "You'll call my base negative contact two Sierra Papa",
], [
  "We'll call our base, traffic in sight Two Sierra Papa",
  "Ill call my base, extending downwind, still looking Two Sierra Papa",
  "Extending downwind we will report right base still looking Two Sierra Papa",
  "Youll call our base two Sierra Papa",
  "Extend downwind negative contact traffic in sight " + tail,
]);
arrival("readback-land", [
  "Two eight right cleared to land " + tail,
  "Skyhawk two Sierra Papa, cleared to land runway two eight left, correction two eight right",
], [
  "Confirm cleared to land runway two eight right " + tail,
  "Not cleared to land runway two eight right " + tail,
  "Cleared to land two eight right one eight two sierra papa",
  "Cleared to land runway two eight right correction two eight left " + tail,
]);
arrival("readback-point-seven", [
  "Over to ground point seven " + tail,
  "Ground one two one point seven " + tail,
], [
  "Ground point niner " + tail,
  "Ground point seven one eight two sierra papa",
]);

const taxi = exercise("sqr-holdshort-hs1");
taxi("readback-hs28r", [
  "Two eight left via Bravo then Foxtrot we will hold short two eight right " + tail,
  "Taxi to runway two eight left via bravo fox trot holding short of runway two eight right Skyhawk two sierra papa",
], [
  "Two eight left via foxtrot bravo hold short of two eight right " + tail,
  "Two eight left via bravo foxtrot hold short of two eight right then cross two eight right " + tail,
  "Taxi to runway two eight left via bravo foxtrot hold short of runway two eight left " + tail,
]);
taxi("readback-cross28r", [
  "Crossing two eight right on fox trot alpha to two eight left switching tower one one eight point one " + tail,
], [
  "Cross two eight right at Charlie, Alpha to two eight left, tower one one eight point one Skyhawk " + tail,
  "Cross two eight right at Foxtrot, Alpha to two eight left, tower one one eight point two Skyhawk " + tail,
]);
taxi("readback-luaw", [
  "Line up and wait two eight left " + tail,
], [
  "Two eight left line up and wait cleared for takeoff " + tail,
]);
taxi("readback-luaw-to", [
  "Two eight left cleared for takeoff " + tail,
], [
  "Runway two eight left not cleared for takeoff " + tail,
]);
taxi("check-in-departure", [
  "Squawk departure Cessna " + tail + " out of seven hundred for three thousand",
  "Squawk departure Skyhawk " + tail + " climbing through seven hundred feet",
], [
  "Squawk departure Skyhawk " + tail + " climbing through eight hundred feet",
  "Squawk departure Skyhawk " + tail + " descending through seven hundred feet",
]);

const inbound = exercise("sqf-inbound");
inbound("ctaf-10mi", [
  field("ten miles to the northeast at forty five hundred inbound to join the forty five for right downwind runway three zero"),
  field("10 NM NE, 4,500 feet, joining the right downwind for runway 30"),
], [
  field("ten miles to the northwest at forty five hundred inbound right downwind runway three zero"),
  field("ten miles northeast at forty five hundred inbound left downwind three zero"),
]);
inbound("ctaf-downwind", [
  field("midfield right downwind for runway three zero full stop"),
], [
  field("on the left downwind runway thirty"),
]);
inbound("ctaf-base", [
  field("turning right hand base for runway thirty"),
], [
  field("turning left base for runway three zero"),
  field("turning right base for runway one two"),
]);
inbound("ctaf-final", [
  field("turning short final three zero for a full stop"),
], [
  field("short final three zero for a full stop touch and go"),
  field("two mile final for runway one two full stop"),
]);
inbound("ctaf-clear", [
  field("is off runway three zero at Alpha two"),
  field("clear of three zero on Alfa two taxiing back to the ramp"),
  field("vacated runway 30 at A2"),
], [
  field("is not yet clear of runway three zero on Alpha two"),
  field("is off runway three zero at Alpha"),
  field("is off runway three zero at Alpha three"),
  field("clear of three zero taxiing back to the ramp"),
]);
exercise("sqf-first-flight")("ctaf-depart", [
  field("taking off three zero staying right closed"),
], [
  field("departing three zero for left closed traffic"),
]);
exercise("sqf-busy-saturday")("ctaf-sequence", [
  field("right downwind for three zero number two behind the Bonanza"),
]);
exercise("sqf-teardrop")("td-call-mid", [
  field("crossing overhead at one thousand five hundred for a teardrop to join the right downwind three zero"),
], [
  field("crossing overhead at two thousand five hundred for a teardrop to join the right downwind three zero"),
]);
exercise("radio-vector")("vector-1", [
  "Heading one eight zero climb and maintain three thousand five hundred " + tail,
], [
  "Heading one niner zero climbing to three thousand five hundred Skyhawk " + tail,
  "Heading one eight zero climbing to four thousand five hundred Skyhawk " + tail,
]);

// This fixture replaces speech decoding only. The page must still request the
// missing altitude, keep the first transmission and process the PTT reply.
async function checkCockpit(base) {
  const { chromium } = createRequire(import.meta.url)("playwright-core");
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || (process.platform === "darwin"
      ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const pageErrors = [];
    page.on("pageerror", e => pageErrors.push(e.message));
    page.setDefaultTimeout(6000);
    await replayTranscripts(page);
    await page.route("**/radio/audio/**/*.{mp3,ogg}", route => route.abort());
    await page.addInitScript(() => {
      // Seed zero draws 3,000 ft on the first Liberty Tower check-in.
      Math.random = () => 0;
      localStorage.setItem("sqs.access", "1");
      localStorage.setItem("sqs.radio.v1", JSON.stringify({
        mode: "learn", inputMode: "ptt", light: true, tail: "N172SP", runways: { field: 30, tower: 28 },
      }));
      speechSynthesis.speak = utterance => {
        utterance.onstart?.();
        setTimeout(() => utterance.onend?.(), 10);
      };
    });
    async function transmit(text, confidence = 0.96) {
      await page.evaluate(([text, confidence]) => {
        window.heard = text;
        window.localResult = { confidence };
      }, [text, confidence]);
      await page.locator("#fs-ptt-btn").click({ delay: 100 });
    }
    const tower = new URL("?flight=radio-entry-ksqm", base).href;
    await page.goto(tower);
    await page.waitForSelector("#fs-ptt-btn");
    assert.equal(await page.evaluate(() => window.__rd.step.evalSpec.altitude), 3000);
    const libertyCall=first.replace("twelve miles east","twelve miles southeast");
    await transmit(libertyCall);
    await page.waitForFunction(() => window.__rd.state.partial);
    assert.equal(await page.evaluate(() => window.__rd.state.attempts.length), 0);
    await transmit(reply);
    await page.waitForFunction(() => window.__rd.state.attempts.length > 0);
    const attempt = await page.evaluate(() => window.__rd.state.attempts.at(-1));
    assert.equal(attempt.passed, true, JSON.stringify(attempt.checks));
    await page.waitForSelector("#fs-continue-btn");

    // Verify that an uncertain first call gets a review and a confirmed
    // partial still cannot lend its callsign to a bad follow-up.
    await page.goto(tower);
    await transmit(libertyCall, 0.40);
    await page.waitForSelector(".fs-review-call");
    assert.equal(await page.evaluate(() => !!window.__rd.state.partial), false);
    await page.locator("#fs-type-form button[type=submit]").click();
    await page.waitForFunction(() => window.__rd.state.partial);
    for (const text of ["three thousand", "three thousand one eight two sierra papa", "four thousand " + tail]) {
      await transmit(text);
      await page.waitForSelector(".fs-review-call");
      assert.equal(await page.inputValue("#fs-type-in"), text);
      assert.equal(await page.evaluate(() => window.__rd.state.attempts.length), 0);
      assert.equal(await page.locator("#fs-continue-btn").count(), 0);
    }
    await transmit(reply);
    await page.waitForSelector("#fs-continue-btn");
    assert.equal(await page.evaluate(() => window.__rd.state.attempts.length), 1);

    await page.goto(new URL("?flight=sqf-inbound", base).href);
    await transmit("Twin Star traffic, Skyhawk "+tail+", ten miles to the northeast at forty five hundred inbound for right downwind runway three zero, Twin Star");
    await page.waitForSelector("#fs-continue-btn");
    assert.deepEqual(pageErrors, []);
    console.log("Mobile cockpit altitude clarification and CTAF arrival passed");
  } finally {
    await browser.close();
  }
}

if (process.env.RADIO_URL) await checkCockpit(process.env.RADIO_URL);
if (errors.length) console.error(errors);
assert.equal(errors.length, 0, "Unexpected field call grades");
console.log(good + " accepted and " + bad + " rejected field calls matched expectations");
