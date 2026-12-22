export default {
  sections: [
    { id: "learn", label: "Six sign types · AIM 2-3-7", title: "Airport sign colors and types",
      body: `<p>The taxi sign says B. Is that where you are or where you’re going? Check the colors and look for an arrow. Airports use six kinds of signs.</p>
<ul><li><strong>White on red.</strong> A mandatory instruction marks a limit. Two numbers such as <code>15-33</code> identify the thresholds to your left and right. At the beginning of the takeoff runway you may see one number. A circle with a bar means no entry for aircraft.</li>
<li><strong>Yellow on black.</strong> A location sign confirms your surface. A yellow B means you’re on Bravo. A yellow 22 means you’re on Runway 22.</li>
<li><strong>Black on yellow.</strong> Look for a taxiway letter and arrow for direction, a place and arrow for a destination, or local information such as a frequency. A picture of hold lines is a special location sign at a boundary.</li>
<li><strong>White on black.</strong> A runway distance remaining sign reads in thousands of feet. A white 3 indicates about 3,000 ft of landing runway ahead. Check usable distances and restrictions separately. <span class="src">AIM 2-3-7 to 2-3-13</span></li></ul>
<p><strong>“Hold short of the Runway 15 approach area.”</strong> Look for a red sign marked <strong>15-APCH</strong> beside the yellow hold marking. You can still be on a taxiway with no runway pavement ahead. Keep the entire airplane short of the line until ATC lets you proceed. A tall tail here could interfere with a landing airplane. <span class="src">PHAK Appendix C · AIM 2-3-5, 2-3-8</span></p>
<p><strong>Leaving a protected area.</strong> A red ILS sign identifies the hold for the critical area. If told to hold short of it, stop before the yellow ladder and wait for clearance. On exit, a black ladder on yellow can help you recognize that boundary from the other side. For a runway, look for two solid bars <em>above</em> two dashed rows on yellow. The dashes are nearest you on the pavement. Cross until the last part of the airplane is past the applicable marking. Stay clear of any other runway and advise ATC if space is tight. <span class="src">AIM 2-3-9 · AC 150/5340-18H Fig 1-11</span></p>`,
      viz: { type: "signs", opts: { mode: "learn" } },
      kdr: { k: "Airport signs and their meaning.", d: "Use signs to taxi to the correct runway.", r: "Wrong-runway departures; incursions.", codes: ["PA.II.D.K3", "PA.II.D.S7", "PA.II.D.R2"] } },
    { id: "drill", label: "Meaning and action drill", title: "Airport sign drill",
      body: `<p><strong>“Taxi via Bravo, Charlie.”</strong> Picture a black B flanked by a left turn onto A and a right turn onto C. Say your next turn out loud. “On Bravo, Charlie turns right.” If the signs don’t fit your instructions, stop clear of the conflict and ask.</p>
<p>Read the branches clockwise from the first one on your left. In an array like this, left turns appear left of the black location panel. Straight and right turns appear to its right. Direction signs normally stand on the left before the junction. A runway exit sign sits on the side of the exit. <span class="src">AIM 2-3-10</span></p>
<p><strong>One arrow, two destinations.</strong> Look for a dot between runway numbers. <code>← 22•27</code> means both routes begin to the left. They can split later. A destination sign always has an arrow. <span class="src">AIM 2-3-11</span></p>
<p>What each sign asks of you depends on where you are. At a runway hold with the tower operating, hold short unless ATC clears you to enter or cross. At a nontowered airport check the runway and both approaches, announce your intentions and ensure separation. <span class="src">AIM 2-3-5 · AIM 2-3-8</span></p>`,
      viz: { type: "signs", opts: { mode: "drill" } },
      kdr: { k: "Mandatory, location and direction signs.", d: "Respond correctly to each sign.", r: "Misreading a sign at a complex intersection.", codes: ["PA.II.D.K3", "PA.II.D.S8"] } },
  ],
};

export const reasoning = {
  "learn": {
    question: "How can three signs all say 22 and mean different things?",
    why: "Yellow numerals on black identify Runway 22 under you. Black numerals with an arrow on yellow point along a route toward 22. White numerals on red mark a mandatory instruction at a boundary.",
    change: "A white 2 on black passes your wing during rollout on 22. What changed?",
    answer: "You just passed a distance sign indicating about 2,000 ft remaining. Confirm your stopping limit separately, especially if you have accepted LAHSO.",
    find: "runway sign color, location vs destination, runway distance remaining, red yellow black, taxi signs, taxiway location sign, location and direction signs",
    source: "AIM 2-3-8 · AIM 2-3-9 · AIM 2-3-11 · AIM 2-3-13",
  },
  "drill": {
    question: "How do you find the next turn without trying to read a whole line of signs at once?",
    why: "Start with the black location panel. In the multi-branch example, look to its left for the left turn and its right for the right turn. Match the arrow and letter with your clearance and the airport diagram.",
    change: "Your clearance says Bravo then Charlie. The black B panel is flanked by A to your left and C to your right. Does that clear you to cross 15 on Charlie?",
    answer: "Turn right onto Charlie if the way is clear. Hold short of 15 unless you have an explicit crossing clearance. If you’re unsure, stop and ask Ground.",
    find: "taxiway sign array, left and right arrows, direction signs, runway crossing, readable taxi instructions, taxiway direction sign, taxi route arrows",
    source: "AIM 2-3-10 · AIM 4-3-18",
  },
};
