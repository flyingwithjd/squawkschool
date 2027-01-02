// Plain lesson names for students. Internal codes such as GL1 stay in the data.
import { LESSONS, ORDER } from "../../data/catalog.js?v=c2f8d58401";

export const lessonNumber = id => ORDER.indexOf(id) + 1;
export const lessonTag = id => { const n = lessonNumber(id); return n ? "Lesson " + n : "Lesson"; };
