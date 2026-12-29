// The exam and unrestricted review entry points accept any question.
// A lesson or targeted practice set uses the same engine with a smaller bank.
import { QUESTIONS } from "../../data/index.js?v=f818a7bc6f";
import { quizFor } from "./quiz-engine.js?v=f818a7bc6f";

export { choiceOrder } from "./quiz-engine.js?v=f818a7bc6f";
export { allLabel } from "./practice.js?v=f818a7bc6f";
export const { session, practiceSet } = quizFor(QUESTIONS);
