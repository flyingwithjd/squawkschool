// Split the large first stage at Airport Operations. A student reading one
// unit needs only this slice, regardless of where the answers lead.
import { LESSONS } from "../catalog.js?v=0307e35d86";

export async function questionsFor(key) {
  const id = key.split("/")[0];
  const stage = LESSONS[id]?.stage;
  const group = stage === 1
    ? (["gl1","fw1","fl1","gl2","vs1","gl3","fl2","fl3"].includes(id) ? "foundations" : "operations")
    : stage === 2 ? "decisions" : "cross-country";
  const { default: questions } = await import(`./${group}.js?v=0307e35d86`);
  return questions[key];
}
