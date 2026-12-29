// The exam and unrestricted review entry points accept any question.
// A lesson or targeted practice set uses the same engine with a smaller bank.
import { QUESTIONS } from "../../data/index.js?v=dacae2cad9";
import { quizFor } from "./quiz-engine.js?v=dacae2cad9";

export { choiceOrder } from "./quiz-engine.js?v=dacae2cad9";
export { allLabel } from "./practice.js?v=dacae2cad9";
export const { session, practiceSet } = quizFor(QUESTIONS);
