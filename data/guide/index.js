// Both the lesson and a completed study session use these page keys.
// Keep the recap independent of the lesson renderer and its citations.
import { LESSONS } from "../catalog.js?v=f818a7bc6f";
import { loadPart } from "../../js/core/util.js?v=f818a7bc6f";

export function loadGuide(id) {
  if (typeof id !== "string" || !Object.hasOwn(LESSONS, id)) throw new Error("Unknown lesson.");
  return loadPart(import.meta.url, `./${id}.js`);
}
