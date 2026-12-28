// A retry should make the calculation easier to reason through without
// solving it for the learner. The worked solution stays one tap away.
const minutes="Divide the distance to your chosen field by its groundspeed, then multiply the hours by 60.";
const speed="Take the distance flown between the two fixes. Divide by elapsed hours, or multiply by 60 and divide by elapsed minutes.";
const prompts={
  payload:{
    weight:"Sum the weights in the lb column. The rear row already includes both passengers. Taxi fuel is already out of the table.",
    balance:"Use the revised loading sheet. Divide the sum of the moments by the revised total weight. Round at the very end.",
    margin:"Use total distance over 50 ft. Apply the tailwind multiplier first, then apply the school margin to that new distance.",
    ceiling:"The three digits after BKN give hundreds of feet above the reporting airport. Add the field elevation to get MSL.",
    landing:"Use the leg you selected. Convert that time to hours, multiply by gallons per hour, then subtract from fuel at the checkpoint."
  },
  headwind:{
    reserve:"Use the day VFR time requirement at normal cruise. The pilot’s personal landing goal is a separate limit.",
    speed,
    estimate:"Use the verified fuel at the checkpoint. Divide the remaining miles by the revised speed and subtract the resulting fuel burn.",
    time:minutes
  },
  lights:{length:"Start with the full runway length. Only subtract the distance already behind your chosen starting point."},
  bridge:{speed,elapsed:minutes},
  weather:{
    age:"Compare the clock with the time the mosaic was assembled. Convert both UTC readings to minutes before subtracting.",
    scan:"Start with the original radar scan and end with the current aircraft time. Product assembly happened between those two events.",
    use:"The question asks for fuel burned. Find the hours to the new field and multiply by gallons per hour."
  },
  records:{due:"Find the next time in service using the last compliance entry plus its interval. Then subtract current time in service."},
  ridge:{
    da:"Find how much hotter it is than standard at the field. Multiply the difference by the given factor and add it to pressure altitude.",
    gain:"Start at pass elevation plus the planned buffer. Subtract your departure elevation to find the climb required.",
    recheck:"Use the rate for the window you chose. Include any climbing time over the basin and the time until the checkpoint.",
    eta:minutes
  },
  airspace:{
    edge:"Add both distances to the near edge. At 120 kt you cover two miles each minute. Takeoff delay changes the clock time only.",
    arrival:minutes
  },
  panel:{correct:"Match configuration to the manual. Use the sign in that row and begin with the reading after switching sources.",eta:minutes},
  night:{gate:"The stabilization gate is a height above the field. Your altimeter shows an altitude above mean sea level."},
  forecast:{depth:"Find the top of the cold air in MSL. Its lower boundary here is the airport elevation in the same units."},
  modes:{turn:"Find the smaller angle between the current vector and the desired track. Calm wind means no extra drift correction here.",
    clock:"Use the distance to the buffer along the current vector. At 120 kt you cover two miles each minute."}
};
export function retryHint(id,q,pick) {
  if(q.options) return q.options[pick].why;
  if(q.key==="balance"&&Math.abs(pick-q.answer)<.11)
    return "Keep the full result of moment divided by weight. Look at the hundredths digit to round directly to tenths. Rounding twice can change the answer.";
  if(q.key==="weight"&&Math.abs(pick-q.answer)===6)
    return "One gallon weighs 6 lb. Check whether the fuel row already accounts for the gallon used for start and taxi.";
  if(q.key==="margin"&&Math.abs(pick-q.answer*1.45/1.5)<.01)
    return "Adding the percentages misses part of the margin. Apply the school factor to the distance after correcting for wind.";
  if (id==="capstone") {
    if(q.key==="heading")return "Start with true course. Add a right correction or subtract a left one. Stay in true degrees.";
    if(q.key==="tripfuel")return "Use both planned legs. Divide by groundspeed before multiplying by hourly burn. Start with the fuel at takeoff.";
    id="payload";
  }
  if(q.answer>0&&Math.abs(pick*60-q.answer)<.001&&q.unit==="min")
    return "That looks like the travel time in hours. Convert it to minutes.";
  return prompts[id]?.[q.key]||"Check which numbers belong to this leg and which units the answer uses.";
}
