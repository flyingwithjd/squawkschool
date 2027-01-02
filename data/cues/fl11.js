// Cue revisions for fl11. Format: ./apply.js
export default {
  ua: { tips: ["On Panel 3, match the bank with the turn and the speed and altitude trends. Then diagnose Panels 1 and 2."] },
  t180: { ask: "With clear air and safe terrain behind you, you turn 180° from 090° at 100 kt true airspeed and 10° bank. What heading should you reach? Why could a one-minute timer be misleading?",
    answer: "Finish on 270°. A minute assumes standard rate, 3° per second, as in the 172S handbook’s timed turn after an instrument failure. At 100 kt true airspeed and 10° of bank this example takes about 93 seconds. Cross-check attitude, heading, turn rate, altitude and airspeed. Wind can move you off the original ground track.",
    tips: ["See where the completed turn ends in calm air. Try 5° bank, then wind from the north, and compare the time and the offset."] },
};
