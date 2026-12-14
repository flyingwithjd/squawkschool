// Original examples at the same fictional field as the Radio trainer.
// Keep the words, segment playback and offline synthesis inventory together.
export const examples = [
  ["in", "10 miles out", "One zero miles south, three thousand five hundred, inbound for landing"],
  ["dw", "Entering downwind", "Entering left downwind Runway Two Seven, full stop"],
  ["base", "Turning base", "Turning left base Runway Two Seven, full stop"],
  ["fin", "Final", "Final Runway Two Seven, full stop"],
  ["clr", "Clear of runway", "Clear of Runway Two Seven on Alfa"],
  ["dep", "Departing", "Departing Runway Two Seven, straight out"]
];

export function callParts(leg, name = "Skyhawk One Seven Two Sierra Papa") {
  const position = examples.find(([id])=>id===leg)[2];
  return ["Squawk Field traffic", name, position, "Squawk Field"];
}
