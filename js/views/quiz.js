// The exam and unrestricted review entry points accept any question.
// A lesson or targeted practice set uses the same engine with a smaller bank.
import { QUESTIONS } from "../../data/index.js?v=c2f8d58401";
import { quizFor } from "./quiz-engine.js?v=c2f8d58401";

export { choiceOrder } from "./quiz-engine.js?v=c2f8d58401";
export { allLabel } from "./practice.js?v=c2f8d58401";
export const { session, practiceSet } = quizFor(QUESTIONS);
