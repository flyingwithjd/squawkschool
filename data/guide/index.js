// Both the lesson and a completed study session use these page keys.
// Keep the recap independent of the lesson renderer and its citations.
import { LESSONS } from "../catalog.js?v=9f2f476199";
import { loadPart } from "../../js/core/util.js?v=9f2f476199";

export function loadGuide(id) {
  if (typeof id !== "string" || !Object.hasOwn(LESSONS, id)) throw new Error("Unknown lesson.");
  return loadPart(import.meta.url, `./${id}.js`);
}
