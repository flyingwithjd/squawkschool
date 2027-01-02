export default {
  sections: [
    { id: "learn", label: "Six sign types · AIM 2-3-7", title: "Airport sign colors and types",
      body: `<p>Read an airport sign by its colors first, then look for an arrow. Airports use six types of signs. These four color combinations help you sort them out.</p>
<ul><li><strong>White on red.</strong> A mandatory instruction marks a limit. Two numbers such as <code>15-33</code> identify the thresholds to your left and right. At the beginning of the takeoff runway you may see one number. A circle with a bar means no entry for aircraft.</li>
<li><strong>Yellow on black.</strong> A location sign confirms your surface. A yellow B means you’re on Bravo. A yellow 22 means you’re on Runway 22. Look for a yellow border too.</li>
<li><strong>Black on yellow.</strong> A direction sign pairs a taxiway letter with an arrow. A destination sign points toward a runway or place such as the fuel ramp. An information sign might give a frequency or warn of an area the tower can’t see. A drawing of hold lines is a special location sign at a boundary.</li>
<li><strong>White on black.</strong> A runway distance remaining sign reads in thousands of feet. A white 3 indicates about 3,000 ft of landing runway ahead. <span class="src">AIM 2-3-7 to 2-3-13</span></li></ul>
<p><strong>Holds away from the runway.</strong> A red <strong>15-APCH</strong> sign marks the hold for the Runway 15 approach area, and a red ILS sign marks the hold for the ILS critical area. The <a href="/lesson/ap3/hold">marking beside an approach sign</a> may be four lines or a ladder, so match the sign to the instruction. Hold there until ATC lets you proceed. <span class="src">PHAK Appendix C · AIM 2-3-5, 2-3-8 · AC 150/5340-1M</span></p>
<p><strong>Leaving a protected area.</strong> Boundary signs show the hold marking in black on yellow. For a runway, two solid bars sit <em>above</em> two dashed rows, the way the lines look from the runway side. For an ILS critical area, the sign shows a ladder. You’re clear once the last part of the airplane has passed the marking. <span class="src">AIM 2-3-9 · AC 150/5340-18H Fig 1-11</span></p>`,
      viz: { type: "signs", opts: { mode: "learn" } },
      kdr: { k: "Yellow letters on black identify your taxiway. Black letters and arrows on yellow point to connecting taxiways.", d: "Three signs read 22. One has yellow numbers on black, one has black numbers and an arrow on yellow, one has white numbers on red. Which marks your location, a route or a limit?", r: "A white number on black can look like a runway number. It shows thousands of feet remaining.", codes: ["PA.II.D.K3", "PA.II.D.S7", "PA.II.D.R2"] } },
    { id: "drill", label: "Sign drill · AIM 2-3-10", title: "Airport sign drill",
      body: `<p><strong>“Taxi via Bravo, Charlie.”</strong> Picture a yellow B on a black panel. The arrow beside A points left and the arrow beside C points right. Say your next turn out loud. “I’m on Bravo. Right on Charlie.” If the signs don’t fit your instructions, stop clear of the conflict and ask.</p>
<p>Read the branches clockwise from the first one on your left. In an array like this, left turns appear left of the black location panel. Straight and right turns appear to its right. Direction signs normally stand on the left before the junction. A runway exit sign sits on the side of the exit. <span class="src">AIM 2-3-10</span></p>
<p><strong>One arrow, two destinations.</strong> Look for a dot between runway numbers. <code>← 22•27</code> means both routes begin to the left. They can split later. A destination sign always has an arrow. <span class="src">AIM 2-3-11</span></p>
<p>At a red <code>15-33</code> sign, the left number names the threshold on your left. Traffic landing on 15 comes from your left, and traffic landing on 33 comes from your right. Look both ways. With the tower operating, wait for a clearance. Without one, announce your intentions and enter only when clear. <span class="src">AIM 2-3-5 · AIM 2-3-8</span></p>`,
      viz: { type: "signs", opts: { mode: "drill" } },
      kdr: { k: "Start with the black location panel. Match the next taxiway in your instructions to its letter and arrow.", d: "You’re on Bravo with Alpha branching left and Charlie right. Sketch the three panels you’d expect.", r: "A destination arrow can point across a runway. With the tower operating, you still need specific clearance to cross.", codes: ["PA.II.D.K3", "PA.II.D.S8"] } },
  ],
};

export const reasoning = {
  "learn": {
    initial: { group: "same", sign: "toff" },
    lessonStart: true,
    question: "One sign tells you where you are. Another points the way. A third marks a place to hold. How do you tell them apart if all three say 22?",
    why: "By color. Yellow numerals on black identify Runway 22 under you. Black numerals with an arrow on yellow point along a route toward 22. White numerals on red mark the hold line for 22.",
    change: "You’ve landed on Runway 22. Beside the runway you pass a black sign with a white 2. Is it naming a runway or telling you how far you have left?",
    answer: "It’s a runway distance remaining sign. Each white number stands for a thousand feet, so 2 means about 2,000 feet of runway remain. A runway location sign would have yellow numbers on black.",
    find: "runway sign color, location vs destination, runway distance remaining, red yellow black, taxi signs, where I am or where I’m going, taxiway location sign, location and direction signs",
    source: "AIM 2-3-8 · AIM 2-3-9 · AIM 2-3-11 · AIM 2-3-13",
  },
  "drill": {
    initial: { sign: "dir" },
    lessonStart: true,
    question: "How do you find the next turn without trying to read a whole line of signs at once?",
    why: "Start with the black location panel. For example, a yellow B on black puts you on Bravo. An A with a left arrow points to Alpha, and a C with a right arrow points to Charlie. Match the arrow and letter with your clearance and the airport diagram.",
    change: "Ground says “taxi via Bravo, Charlie.” You see a yellow B on black between A pointing left and C pointing right. Does that clear you to cross Runway 15 on Charlie?",
    answer: "No. Turn right onto Charlie if the way is clear. Hold short of Runway 15 unless ATC specifically clears you to cross. If you’re unsure, stop and ask Ground.",
    find: "taxiway sign array, left and right arrows, direction signs, runway crossing, readable taxi instructions, taxiway direction sign, taxi route arrows",
    source: "AIM 2-3-10 · AIM 4-3-18",
  },
};
