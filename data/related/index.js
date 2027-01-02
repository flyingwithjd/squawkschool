// Split the large first stage at Airport Operations. A student reading one
// unit needs only this slice, regardless of where the answers lead.
import { LESSONS } from "../catalog.js?v=026efb1c50";

export async function questionsFor(key) {
  const id = key.split("/")[0];
  const stage = LESSONS[id]?.stage;
  // These units moved between stages and keep their original slice.
  const kept = { ad1: "cross-country", fl8: "decisions", wx3: "operations" }[id];
  const group = kept || (stage === 1
    ? (["gl1","fw1","fl1","gl2","vs1","gl3","fl2","fl3"].includes(id) ? "foundations" : "operations")
    : stage === 2 ? "decisions" : "cross-country");
  const { default: questions } = await import(`./${group}.js?v=026efb1c50`);
  return questions[key];
}
