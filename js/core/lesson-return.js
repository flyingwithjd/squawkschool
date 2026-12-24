// An activity link may name a course page, never an arbitrary return URL.
// Only explicit lesson launches load this index. Resolve against the school
// module rather than the activity, which may sit several folders deeper.
import pages from "../../data/pageindex.js?v=d1044e3f4b";

export function lessonReturn(value) {
  if(typeof value!=="string" || !/^[a-z0-9-]+\/[a-z0-9-]+$/i.test(value))return null;
  const [lesson,page]=value.split("/");
  if(!Array.isArray(pages.lessons[lesson]))return null;
  const section=pages.lessons[lesson].find(([key])=>key===page);
  if(!section)return null;
  return {href:new URL("../../#/lesson/"+value,import.meta.url).href, title:section[2] || section[1]};
}
