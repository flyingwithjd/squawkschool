// The exam and unrestricted review entry points accept any question.
// A lesson or targeted practice set uses the same engine with a smaller bank.
import { QUESTIONS } from "../../data/index.js?v=ca0d48736e";
import { quizFor } from "./quiz-engine.js?v=ca0d48736e";

export { choiceOrder } from "./quiz-engine.js?v=ca0d48736e";
export { allLabel } from "./practice.js?v=ca0d48736e";
export const { session, practiceSet } = quizFor(QUESTIONS);
