// The exam and unrestricted review entry points accept any question.
// A lesson or targeted practice set uses the same engine with a smaller bank.
import { QUESTIONS } from "../../data/index.js?v=826de2cfe4";
import { quizFor } from "./quiz-engine.js?v=826de2cfe4";

export { choiceOrder } from "./quiz-engine.js?v=826de2cfe4";
export { allLabel } from "./practice.js?v=826de2cfe4";
export const { session, practiceSet } = quizFor(QUESTIONS);
