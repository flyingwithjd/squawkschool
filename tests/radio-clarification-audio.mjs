// Local recognition smoke test using synthetic snippets from Squawk School.
// Feed the shipped worker PCM only. This tests decoding independently of the
// lesson grader and is not a measure of accuracy on real student voices.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { phrases } from "../radio/data/phrases.js";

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
const { chromium } = createRequire(import.meta.url)("playwright-core");
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || (process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.goto(process.env.RADIO_URL || "http://127.0.0.1:8765/radio/");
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
    for (const set of sets) {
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
  assert.deepEqual(transcripts, calls.map(call => call.join(" ")));
  console.log("Recognized all five synthetic calls, including changed altitude and registration");
} finally {
  await browser.close();
}
