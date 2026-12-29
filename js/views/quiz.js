// The exam and unrestricted review entry points accept any question.
// A lesson or targeted practice set uses the same engine with a smaller bank.
import { QUESTIONS } from "../../data/index.js?v=9f2f476199";
import { quizFor } from "./quiz-engine.js?v=9f2f476199";

export { choiceOrder } from "./quiz-engine.js?v=9f2f476199";
export { allLabel } from "./practice.js?v=9f2f476199";
export const { session, practiceSet } = quizFor(QUESTIONS);
