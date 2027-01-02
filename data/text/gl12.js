// Original practice decisions. No test score is required to continue.
export default {
  goals: [
    ["gl8/taf","Change the return time","Move my arrival across a TAF change group. Mark which conditions might apply at each time and explain when I’d change plans."],
    ["gl10/wx","Check cloud clearance","Take the same weather into a different airspace class. Look up the visibility and cloud clearance I need and compare them with my own limits."],
    ["gl12/how","Keep a way out","Sketch the valley and a lowering cloud base with my instructor. Mark my last comfortable turn-around point and a safer alternative."],
  ],
  sections: [
    { id: "what", label: "Stage 2 review · AWH 24, 27 · 14 CFR 91.155", title: "Will the weather hold?",
      body: `<p>It’s 2200Z on the 12th. The tower will be open and Class D airspace active throughout your flight. You plan to return at 0100Z on the 13th. The airport forecast (TAF) is valid through 1200Z on the 13th.</p>
<p>You have one line of that forecast, <code>TEMPO 1223/1302 3SM BR BKN009</code>. Could those temporary conditions affect your arrival? What else would you need to know before delaying two hours to 0300Z?</p>`,
      viz: { type: "worked", opts: { example: "gl12/what" } },
      body2: `<p>For this basic VFR arrival below the clouds, check each limit separately. You need at least 3 SM flight visibility and, when reported, at least 3 SM ground visibility for landing. The ceiling must be at least 1,000 ft above the airport. In Class D, stay 500 ft below, 1,000 ft above and 2,000 ft horizontally from clouds. Check actual conditions before committing to the arrival.</p>
<p><strong>Read across midnight.</strong> The first two digits in <code>1223</code> give the day and the next two give the hour. The temporary window runs from 2300Z on the 12th to 0200Z on the 13th. Mist could reduce visibility to 3 SM, with broken clouds at 900 ft. That ceiling is too low.</p>
<p><strong>Check the update.</strong> The new forecast includes <code>FM130200 12006KT 2SM BR OVC014</code>. From 0200Z on the 13th, expect wind from 120° at 6 kt, visibility 2 SM in mist and an overcast ceiling at 1,400 ft. The higher ceiling still leaves a visibility problem for 0300Z. <a href="/lesson/gl10/wx">Check VFR weather minimums →</a></p>`,
      kdr: {"k": "A TEMPO group marks a window for temporary changes. Match your arrival to the UTC day and hour.", "d": "The update gives 2 SM in mist and a 1,400 ft ceiling at 0300Z. Which condition rules out a basic VFR landing in Class D if it occurs?", "r": "Conditions can stay poor after TEMPO ends. Check the prevailing forecast and current observations.", "codes": ["PA.I.C.K2", "PA.I.C.R1"]} },
    { id: "how", label: "One change · PHAK 2, 12 · 14 CFR 91.119, 91.155", title: "Could you take a lower route?",
      body: `<p>Low visibility rules out your destination. A friend suggests a valley route to another airport. Assume good visibility and a level cloud base at 4,500 ft above mean sea level (MSL). For this exercise, treat the whole route as Class E down to the surface. On a real route away from airports, Class E usually begins 700 or 1,200 ft above the ground, with Class G below it. <span class="src">AIM 3-2-6</span></p>
<p>You plan to fly level at 3,800 ft MSL. The valley floor rises from 1,800 ft MSL to a ridge at 3,600 ft MSL. How much room is left over the ridge? Could you climb enough while staying at least 500 ft below cloud?</p>`,
      viz: { type: "worked", opts: { example: "gl12/how" } },
      body2: `<p>An airport reports ceiling height <strong>above that airport</strong>. Add its elevation to put that height on an MSL scale. For example, a ceiling 1,500 ft above a field at 3,000 ft MSL puts the base there at 4,500 ft MSL. Conditions over hills can differ sharply. The 500 ft gap below cloud is a weather minimum. It tells you nothing about safe terrain clearance.</p>
<p><strong>This route doesn’t work.</strong> At 3,800 ft you’d cross the ridge with 200 ft to spare. The highest you can go and stay 500 ft below cloud is 4,000 ft, which leaves 400 ft. Suppose the area around the ridge is neither congested nor sparsely populated. Then §91.119 requires at least 500 ft above the surface, so no altitude satisfies both rules. Even over sparsely populated land, where the 500 ft applies to people and structures, you’d still need enough height for an emergency landing without undue hazard below. Choose another route, and know where you’d turn around while you still have room. <span class="src">14 CFR 91.119, 91.155</span> <a href="/lesson/rg3/alt">Review minimum safe altitudes →</a></p>`,
      kdr: {"k": "Add field elevation to the reported ceiling to get the cloud base in feet MSL over that airport.", "d": "At 500 ft below the 4,500 ft MSL cloud base, how much room remains above the 3,600 ft MSL ridge?", "r": "Clouds can cover a pass while the nearby airport stays clear. Check the route and room to turn back.", "codes": ["PA.I.D.K2", "PA.I.D.R3"]} },
  ],
};

export const reasoning = {
  "what": {
    question: "A forecast shows TEMPO 1223/1302, from 2300 UTC on the 12th to 0200 UTC on the 13th. Should you expect three straight hours of the temporary weather?",
    why: "No. In this NWS forecast, each change can last up to an hour. Together they’re expected to last less than 90 minutes of the three-hour window. You can’t tell which minutes will be affected. If the change would close off the arrival, plan for it before leaving.",
    change: "The airport is clear at 2250Z on the 12th. The forecast includes TEMPO 1223/1302 3SM BR BKN009. Does the clear report rule out a low ceiling at 2340Z?",
    answer: "No. The observation precedes the forecast window. An arrival at 2340Z falls inside it. Check the latest observations and forecast, and leave enough time and fuel to use another airport or stay put.",
    find: "taf date change,tempo duration,midnight zulu,vfr arrival,temporary visibility,forecast versus observation",
    source: "AWH 27.4.2.10.2 · NWSI 10-813 App. B §2.9.3 · 14 CFR 91.155",
  },
  "how": {
    question: "You’re following a valley at a steady altitude. The cloud base stays level, but the ground rises. How can you run out of room even before you reach the ridge?",
    why: "The altimeter and cloud base can stay constant while the ground rises. The space between ground and cloud has to accommodate obstacles, required clearances and room to maneuver. A turn needs space across the valley as well.",
    change: "Assuming Class E down to the surface, a ridge rises to 4,100 ft MSL. With a 4,500 ft MSL cloud base, could a climb clear the ridge while keeping 500 ft below cloud?",
    answer: "No. In this Class E example the highest altitude that preserves that gap is 4,000 ft MSL. That is already below the ridge, even before allowing any terrain clearance. Choose a different route before entering.",
    find: "cloud clearance over a ridge,ceiling agl to msl,terrain clearance,valley escape route,turnaround point",
    source: "14 CFR 91.155 · 14 CFR 91.119 · PHAK 2",
  },
};
