// A small check can mix owners. A page assignment, an ID prefix and a
// question's owner do not always agree. Use the same catalog as the queue.
import { QUESTIONS } from "../catalog.js?v=f818a7bc6f";
import { loadPart } from "../../js/core/util.js?v=f818a7bc6f";

export async function loadQuestions(ids) {
  const owners = new Set();
  for (const id of ids) {
    if (typeof id !== "string" || !Object.hasOwn(QUESTIONS,id)) throw Error("Unknown question.");
    owners.add(QUESTIONS[id].lesson);
  }
  const groups = await Promise.all([...owners].map(unit=>loadPart(import.meta.url,`./${unit}.js`)));
  const bank = Object.assign(Object.create(null), ...groups.map(group=>group.default));
  // Keep the reading in place if a device has a stale or incomplete set.
  for (const id of ids) if (!bank[id]) throw Error("Missing question "+id);
  return bank;
}
