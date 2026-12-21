export default {
  sections: [
    { id: "learn", label: "Six sign types · AIM 2-3-7", title: "Airport sign colors and types",
      body: `<p>Airports use six kinds of signs. Start with the colors, then read the words, numbers or symbol.</p>
<ul><li><strong>White on red</strong> marks a mandatory instruction. Look for a holding position or a no-entry symbol.</li>
<li><strong>Yellow on black</strong> identifies the runway or taxiway you’re on.</li>
<li><strong>Black on yellow</strong> can give a direction, a destination or information. A diagram of a pavement marking on yellow is a boundary sign, a type of location sign you see as you exit.</li>
<li><strong>White on black</strong> gives landing runway distance remaining in thousands of feet. <span class="src">AIM 2-3-7 to 2-3-13</span></li></ul>
<p><strong>“Hold short of the Runway 15 approach area.”</strong> Look for a red sign marked <strong>15-APCH</strong> beside the yellow hold marking. You can still be on a taxiway with no runway pavement ahead. Keep the entire airplane short of the line until ATC lets you proceed. A tall tail here could interfere with a landing airplane. <span class="src">PHAK Appendix C · AIM 2-3-5, 2-3-8</span></p>
<p><strong>Crossing out.</strong> The yellow runway safety area boundary sign with a black hold-line symbol faces you on exit. Keep moving until the whole airplane, including the tail, is beyond the applicable runway holding position. Stop before entering any other runway. If the space looks too short, tell the tower. <span class="src">PHAK 14 · AIM 2-3, 4-3</span></p>`,
      viz: { type: "signs", opts: { mode: "learn" } },
      kdr: { k: "Airport signs and their meaning.", d: "Use signs to taxi to the correct runway.", r: "Wrong-runway departures; incursions.", codes: ["PA.II.D.K3", "PA.II.D.S7", "PA.II.D.R2"] } },
    { id: "drill", label: "Meaning and action drill", title: "Airport sign drill",
      body: `<p>Name the meaning of each sign before you taxi past it. The drill shows one sign at a time and four choices. Getting them right without hesitating is the goal.</p>
<p>What each sign asks of you depends on where you are. At a runway holding position with the tower operating, hold short unless ATC has cleared you onto or across the runway. At a nontowered airport, make sure the runway and its approaches are clear first.</p>
<p>A direction sign’s arrows show the turn onto each taxiway, and it normally stands on the left before the intersection. A destination sign always has an arrow and names a place, such as APRON, FUEL or a runway. The yellow runway boundary sign faces the runway. As you exit, make sure the whole airplane is past the holding position marking. Black runway distance remaining signs count the landing runway left, in thousands of feet. <span class="src">AIM 2-3-8 to 2-3-13</span></p>`,
      viz: { type: "signs", opts: { mode: "drill" } },
      kdr: { k: "Mandatory, location and direction signs.", d: "Respond correctly to each sign.", r: "Misreading a sign at a complex intersection.", codes: ["PA.II.D.K3", "PA.II.D.S8"] } },
  ],
};
