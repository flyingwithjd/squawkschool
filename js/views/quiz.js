// The exam and unrestricted review entry points accept any question.
// A lesson or targeted practice set uses the same engine with a smaller bank.
import { QUESTIONS } from "../../data/index.js?v=9342e66129";
import { quizFor } from "./quiz-engine.js?v=9342e66129";

export { choiceOrder } from "./quiz-engine.js?v=9342e66129";
export { allLabel } from "./practice.js?v=9342e66129";
export const { session, practiceSet } = quizFor(QUESTIONS);
