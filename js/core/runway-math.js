// Use whole numbers so the two-digit trick also works when it needs a carry.
// Putting +2 first on 19 avoids asking a beginner to juggle a negative value.
export function runwayPair(n) {
  const up = n <= 18;
  const other = up ? n + 18 : n - 18;
  const ops = up ? "+ 20 − 2" : n === 19 ? "+ 2 − 20" : "− 20 + 2";
  return { other, math: `${n} ${ops} = ${other}` };
}

// A single strip has no letter. A parallel strip always requires an explicit
// choice, even for center. Never seed it with the letter from the question.
export function runwayFields(end) {
  const side=end.match(/[LCR]$/)?.[0];
  const fields=[{
    label:side?"Number":"Runway number", name:"Runway number", value:parseInt(end,10), min:1, max:36, digits:2,
    error:"Enter a runway number from 1 to 36."
  }];
  if(side)fields.push({
    label:"Letter", value:side, options:["L","C","R"], typedSuffix:true,
    names:["L, left","C, center","R, right"], error:"Choose L, C or R for the other end."
  });
  return fields;
}
