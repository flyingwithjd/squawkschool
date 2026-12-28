// Both the lesson and a completed study session use these page keys.
// Keep the recap independent of the lesson renderer and its citations.
import { LESSONS } from "../catalog.js?v=0e62e41bda";
import { loadPart } from "../../js/core/util.js?v=0e62e41bda";

export function loadGuide(id) {
  if (typeof id !== "string" || !Object.hasOwn(LESSONS, id)) throw new Error("Unknown lesson.");
  return loadPart(import.meta.url, `./${id}.js`);
}
