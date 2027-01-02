// GL1 lesson text (lazy-loaded when the lesson opens)
export default {
  sections: [
    { id: "begin", label: "Getting started · PHAK 1 · AIM 8-1-1", title: "How to start flight training",
      body: `<p>You can take lessons with an instructor before you hold any certificate. A few steps in the right order keep paperwork and money from stalling your training later. <span class="src">PHAK 1</span></p>
<h3>Try a flight and choose a school</h3>
<p>Book an introductory lesson, often called a discovery flight. You sit up front with an instructor and do some of the flying yourself. Use it to judge the school too.</p>
<ul><li>Visit and talk with instructors and current students. Ask whether a safe, clean airplane is ready when they’re scheduled.</li>
<li>Ask to see the written syllabus. Without one, lessons drift into repetition you pay for.</li>
<li>Make sure the schedule lets you fly regularly. Frequent lessons help you retain what you learn.</li></ul>
<p>Don’t choose on price alone. If an instructor’s teaching or schedule doesn’t suit you, find another. <span class="src">PHAK 1</span></p>
<h3>Get your medical early</h3>
<p>You need a medical certificate to solo in an airplane. The FAA urges students to get one as soon as possible, so a medical problem doesn’t surface after you’ve spent heavily on lessons. Some conditions that look disqualifying can still be approved through special issuance. <span class="src">AIM 8-1-1 · PHAK 1</span></p>
<ol><li>Find an aviation medical examiner ([[AME]]) through the <a href="https://www.faa.gov/pilots/medical_certification/get" target="_blank" rel="noopener noreferrer">FAA’s medical page ↗</a>. If you have a past condition or take medication, ask beforehand what records to bring.</li>
<li>Fill out the application in MedXPress and save the confirmation number.</li>
<li>Bring that number and a government photo ID. The exam must happen within 60 days of submitting.</li></ol>
<p>A third-class medical covers private flying. If you plan a flying career, apply for the highest class you may need.</p>
<h3>Apply for your student certificate</h3>
<p>Register in [[IACRA]], the <a href="https://www.faa.gov/pilots/become/student_cert" target="_blank" rel="noopener noreferrer">FAA’s online application system ↗</a>, and keep the FAA tracking number it gives you. Start a student pilot application. Your instructor checks your identification, and you both sign electronically. A temporary certificate you can print is usually available in [[IACRA]] about a week after Transportation Security Administration (TSA) vetting. The plastic card arrives by mail in about three weeks. Apply well before your solo. <span class="src">PHAK 1 · 14 CFR 61.85 · FAA student pilot page · AC 61-141</span></p>
<h3>Budget for realistic hours</h3>
<p>The usual minimum is 40 flight hours, but the FAA says most pilots need <strong>60 to 75</strong>. To estimate your cost:</p>
<ol><li>Multiply your planned hours by the airplane’s hourly rate, and ask whether fuel is included.</li>
<li>Add the instructor’s rate for every hour flown together, plus ground briefings.</li>
<li>Add one-time costs: the medical exam, a headset and supplies, the knowledge test and the examiner’s fee for the checkride. <span class="src">PHAK 1 · 14 CFR 61.109</span></li></ol>
<p><strong>The usual mistake</strong> is budgeting for 40 hours and running out of money near the end. Long breaks then mean paying to relearn skills. Plan for the typical range, and update your estimate with your instructor as you go.</p>`,
      viz: {"type":"skill","opts":{"id":"training-budget"}},
      kdr: {"k":"Most pilots need 60 to 75 flight hours for a private certificate, well above the 40-hour minimum.","d":"List the steps from a first flight to having both certificates you need for solo.","r":"Get your medical early. A problem found late can waste the money already spent on lessons.","codes":["PA.I.A.K1","PA.I.A.K3"]} },




    { id: "parts", label: "Five major components · PHAK 3", title: "The five major components",
      body: `<h3>The body and the wings</h3>
<p>Picture yourself in the pilot’s seat of a Cessna 172, also called a Skyhawk. The fuselage surrounds you, the wings are above you, the tail is behind you and the landing gear is below. Ahead is the fifth group, the powerplant, which includes the engine and propeller.</p>
<p>The <strong>[[fuselage]]</strong> carries the people and baggage. It also joins the wings to the tail. Look at the diagonal brace under each wing. That [[lift strut]] transfers some of the wing’s load to the fuselage.</p>
<p>Look up at the <strong>[[wings|Wing]]</strong>. In straight, level flight they provide most of the upward force that holds you up. Pilots call that force <strong>lift</strong>. The back edge of each wing is the [[trailing edge]]. Look for two kinds of movable panels there.</p>
<ul><li>Near the tips, the <strong>[[ailerons]]</strong> move in opposite directions. Turn the [[yoke]] (also called the control wheel) right and the right aileron goes up while the left goes down. In flight the right wing starts down and the left wing starts up. That’s a [[roll]] to the right.</li>
<li>Follow the trailing edge in toward the cabin. The inner panels are the <strong>[[flaps]]</strong>. Watch both move down together. They help the Skyhawk fly more slowly as you come in to land.</li></ul>
<h3>What moves on the tail</h3>
<p>The entire tail group is the <strong>[[empennage]]</strong>. The fixed [[vertical stabilizer]] is the upright fin. The [[rudder]] hinged to it swings the nose left or right. At the back of the fixed [[horizontal stabilizer]], the [[elevator]] pitches the nose up or down.</p>
<details class="worked extra-reading"><summary>How does trim change what you feel?</summary><p>The ailerons, rudder and elevator are the [[primary flight controls]]. Flaps and trim tabs are [[secondary controls]]. The <strong>[[elevator trim tab|Trim tab]]</strong> is the small hinged panel on the back edge of the elevator. Adjusting it relieves the pressure you need to hold on the yoke. <span class="src">PHAK 3, 6</span></p></details>
<h3>Steering on the ground</h3>
<p>As you taxi the Skyhawk, you steer with your feet. Press the right rudder pedal and a spring linkage turns the [[nosewheel]] to the right. Pressing the <em>top</em> of that pedal applies the right main wheel brake. That helps you turn more tightly.</p>
<p>The steerable nosewheel and the two main wheels are the Skyhawk’s <strong>[[landing gear]]</strong>. In this arrangement, called <strong>[[tricycle gear]]</strong>, the airplane’s balance point (center of gravity) sits ahead of the main wheels. That helps the airplane track straight. A [[tailwheel|Conventional gear]] airplane has <strong>[[conventional gear]]</strong>, with its center of gravity behind the main wheels, so a swerve tends to tighten into a [[ground loop]]. <a href="/lesson/gl2/airframe">See why in Landing gear</a>.</p>
<h3>How the airplane moves forward</h3>
<p>The <strong>[[powerplant]]</strong> includes the engine and propeller. The engine turns the propeller. It pushes air backward and the air pushes the airplane forward. That forward push is <strong>thrust</strong>. A [[firewall]] separates the engine compartment from the cabin.</p>
<details class="worked extra-reading"><summary>What powers the spark plugs and instruments?</summary><p>Two [[magnetos]] fire the spark plugs independently of the airplane’s [[electrical system]]. In a normal battery start, power flows from the battery to the starter, which turns the engine. Once the starter disengages, the 172S engine keeps turning the [[crankshaft]]. A belt carries that motion to the [[alternator]]. With enough output, it powers the airplane’s electrical equipment and recharges the battery. Some airplanes use an engine-driven [[vacuum|Vacuum system]] pump for instruments. <span class="src">PHAK 3, 7 · C172S POH 3, 7</span></p></details>
<details class="worked extra-reading"><summary>Other aircraft · T-tails, canards and different landing gear</summary>
<p>On a [[stabilator]], the entire horizontal tail pivots. A [[T-tail]] has its horizontal tail high on the fin, where it may get less propeller slipstream at low speeds.</p>
<p>A [[V-tail]] has two sloping surfaces and uses [[ruddervators]] that move together for pitch and differentially for yaw. A [[canard]] places a horizontal surface ahead of the main wing. <span class="src">PHAK 6-6–6-8</span></p>
<p>Some airplanes tuck [[retractable gear]] away in flight. Others ride on skis for snow or [[floats]] for water. Amphibious floats have retractable wheels for land operations. <span class="src">PHAK 3, 6, 7 · FAA Seaplane Handbook 2</span></p></details>`,
      viz: { type: "plane3d", before: true, opts: { mode: "explore", ramp: true } },
      kdr: { k: "On the Skyhawk, flaps near the cabin move together. Ailerons near the tips move in opposite directions.", d: "Name the five main groups. Which two carry the movable surfaces for roll, pitch and yaw?", r: "Looking head-on reverses left and right. Identify each wing from the pilot’s point of view.", codes: "PA.I.G.K1a, PA.II.A.K3a" } },
    { id: "build", label: "Construction · PHAK 3", title: "Airframe construction",
      body: `<p>Look at a fabric-covered <strong>[[truss structure]]</strong> with its covering off. The long members running nose to tail are <strong>[[longerons|longerons]]</strong>. Diagonal braces split each bay into triangles. A rectangle can lean into a diamond, but changing the shape of a triangle means changing the length of a side. That is why a light frame of welded tubes can resist bending and twisting.</p>
      <p>Most modern trainers have <strong>[[stressed skin|Stressed skin]]</strong>. Think of an empty drink can. Press straight down on its ends and the curved wall resists. Put a crease in the side and it can buckle much more easily.</p>
      <p>In a true <strong>[[monocoque|Monocoque]]</strong> fuselage the shell carries nearly all the main loads. Rings called [[formers|Former]] maintain the shape. Stronger frames or <strong>[[bulkheads|bulkheads]]</strong> can distribute concentrated loads.</p>
      <p>A <strong>[[semimonocoque|Semimonocoque]]</strong> fuselage adds lengthwise members, including light <strong>[[stringers|stringers]]</strong> and heavier longerons. These stiffen the skin between frames and share loads with it. A dent or a loose fastener can still weaken the structure. Have new damage evaluated before flight. <span class="src">PHAK 3</span></p>
      <h4>Inside and underneath the wing</h4>
<p>Imagine looking down on a wing with its top skin removed. A <strong>[[spar|spars]]</strong> runs from the wing root, where it meets the fuselage, toward the tip. Like a beam, it resists the bending that lift produces. <strong>[[Ribs|Rib]]</strong> run from front to back and define the [[airfoil|Airfoil]] shape. Lighter <strong>[[stringers|Stringers]]</strong> support the skin between ribs. The spaces inside can house fuel tanks. <span class="src">PHAK 3</span></p>
      <p>On the Skyhawk, a <strong>[[lift strut]]</strong> runs diagonally from the lower [[fuselage]] to the underside of each wing. These external braces help carry the loads between the wing and the fuselage. This arrangement is called a <strong>[[semi-cantilever|Semi-cantilever]]</strong> wing. A full <strong>[[cantilever|Cantilever]]</strong> wing carries its loads internally with no external bracing. Wings attach high, midway up or low on the fuselage. An airplane with one set of wings is a monoplane. A biplane has two sets. <span class="src">PHAK 3</span></p>
      <h4>Damage you might miss</h4>
<p><strong>[[Composite]] construction.</strong> Fiberglass or carbon fibers in resin can form a strong, light skin over a honeycomb core. The skin resists corrosion, but metal fittings still need inspection. Some designs use metal mesh in the skin to carry lightning current. Heat can weaken some resins, one reason you see light paint on composite airplanes. An unapproved solvent can also weaken the resin or the bond, so clean spills only as the manufacturer directs. <span class="src">PHAK 3-9–3-12</span></p>
<p><strong>A hangar door bumped the wingtip. The paint looks fine. Ready to go?</strong> An impact can separate bonded layers under an intact surface. This hidden [[delamination]] can be much wider than the mark. Report the impact and have qualified maintenance evaluate it before flight. <span class="src">PHAK 3-10–3-11 · AFH 2</span></p>
`,
      viz: [{ type: "cutaway" }, { type: "structure" }, { type: "worked", opts: { example: "gl1/build" } }],
      kdr: { k: "In a semimonocoque fuselage, the skin shares loads with the frames and stringers.", d: "Sketch a wing from above. Draw one spar and one rib, then explain what each does.", r: "A wrinkle in the skin can signal structural damage. Report it and have it checked before flight.", codes: "PA.II.A.K3c" } },
    { id: "c172", label: "The trainer · C172S POH 1, 2, 7", title: "Meet the Cessna 172S",
      body: `<p>The Cessna 172S is a four-seat trainer with a high wing, fixed <strong>tricycle gear</strong> and a 180 horsepower (hp) engine. The angle of its two propeller blades is fixed, so the pilot can’t change it in flight.</p>
      <p>This course uses the 172S as its example. The figures below come from its Pilot’s Operating Handbook (POH). In the airplane you fly, use that airplane’s own handbook and the labels inside it, called placards.</p>
      <div class="tablewrap"><table><tr><th>Feature</th><th>Cessna 172S</th></tr>
      <tr><td>Layout</td><td>All-metal, four seats, high wing, single engine</td></tr>
      <tr><td>Wing</td><td>Braced by [[lift struts|Lift strut]], 174 sq ft, maximum wing loading (airplane weight divided by wing area) 14.7 lb/sq ft</td></tr>
      <tr><td>Engine</td><td>Lycoming IO-360-L2A, four cylinders, horizontally opposed, air-cooled, [[fuel-injected|Fuel injection]], 180 [[hp|horsepower]] at 2,700 revolutions per minute (RPM)</td></tr>
      <tr><td>Propeller</td><td>Two blades, [[fixed pitch|Fixed pitch]], 76 in diameter</td></tr>
      <tr><td>Oil</td><td>[[Wet sump|Wet sump]], 8 quarts capacity. Minimum 5 quarts, 8 for extended flights</td></tr>
      <tr><td>Fuel</td><td>Two vented integral wing tanks, 56.0 gal total, 53.0 gal usable</td></tr>
      <tr><td>Approved fuel</td><td>100LL (blue) or 100 grade (green) aviation gasoline</td></tr>
      <tr><td>[[Flaps|Flaps]]</td><td>Electric, single-slot, stops at 10°, 20° and 30°</td></tr>
      <tr><td>Landing gear</td><td>Fixed tricycle: steerable [[nose wheel|Nosewheel]] (about 10° each side via the [[rudder|Rudder]] pedals), spring-steel main gear, air/oil nose [[strut|Strut]]</td></tr>
      <tr><td>Brakes</td><td>Toe pedals operate the [[hydraulic|Hydraulic]] disc brakes on the main wheels. Gentle braking on the inside wheel tightens a taxi turn.</td></tr>
      <tr><td>Electrical</td><td>28-volt [[direct current]] (DC) system, 60-amp [[alternator|Alternator]]and 24-volt battery</td></tr>
      <tr><td>Size</td><td>Span 36 ft 1 in; length 27 ft 2 in; wheelbase 65 in</td></tr></table></div>
      <p class="src">C172S POH Sec 1, 2, 7 (Information Manual)</p>
      <h3>Usable fuel</h3>
<p>Fuel can remain in a tank where it cannot reliably reach the engine in all intended flight conditions. Full tanks hold 56 gallons, but 3 gallons are unusable. Start with 56 − 3 = 53 usable gallons. Allow for starting, taxiing (moving on the ground under engine power), the flight and reserves. Never count those last three gallons as your reserve.</p>
<h3>Round gauges and glass panels</h3>
      <div class="note">Look for six round instruments grouped in two rows. Pilots call them the “six-pack.” Many 172S airplanes use large screens to show the same information. You’ll see one of these glass flight decks, the Garmin [[G1000]], throughout the course.</div>
      `,
      viz: { type: "plane3d", opts: { mode: "tour" } },
      kdr: { k: "Full tanks on this 172S hold 56 gallons. Base your fuel plan on the 53 usable gallons.", d: "The tanks hold 56 gallons, including 3 unusable. You start full and burn 10 gallons. How much usable fuel remains before setting aside reserves?", r: "Only 43 usable gallons remain. Counting the three unusable gallons as reserve leaves you short.", codes: "PA.I.G.K1c, PA.I.G.K1e" } },
    { id: "engine", label: "Inside the engine · PHAK 7", title: "How a reciprocating engine works",
      first: { more: "What turns the propeller?", text: `On the 172S the cylinders lie on their sides. Each piston slides back and forth between the cylinder head and the crankshaft. Pilots still call the point closest to the spark plugs <strong>top dead center</strong> ([[TDC]]), even with the cylinder lying on its side.` },
      body: `<p>In a <strong>[[reciprocating engine]]</strong>, pistons move back and forth. A connecting rod links each piston to the crankshaft. The crankshaft turns the propeller. On this Skyhawk, four cylinders share the work. Follow one piston through four strokes. Each stroke turns the crankshaft half a turn, so the full cycle takes two revolutions.</p>
      <ol><li><strong>Intake.</strong> The intake valve opens. The piston moves away from the cylinder head and draws in air and fuel. You’ll hear that fresh mixture called the <strong>charge</strong>.</li>
      <li><strong>Compression.</strong> The piston moves back toward the head, squeezing the mixture with both valves closed. The spark plugs fire near the end of this stroke.</li>
      <li><strong>Power.</strong> The burning gases expand and push the piston away from the head. This is the stroke that drives the crankshaft.</li>
      <li><strong>Exhaust.</strong> The exhaust valve opens. The returning piston pushes the spent gases out. <span class="src">PHAK 7</span></li></ol>
      <h3>Two spark plugs</h3>
      <p>Each cylinder has two spark plugs. The engine turns two small generators called [[magnetos]]. Each magneto fires one plug in every cylinder without drawing power from the battery. Two sparks help the mixture burn evenly, and one ignition system can keep the engine running if the other fails. During run-up, the magneto check tests each system separately. <span class="src">PHAK 7</span></p>
      <h3>Two ways a burn can go wrong</h3>
      <p>In a <strong>normal burn</strong>, a flame spreads from each spark plug. Pressure builds smoothly. In <strong>detonation</strong>, part of the unburned mixture ignites abruptly after the spark. In <strong>preignition</strong>, a hot spot ignites the mixture before the spark. Both can damage the engine. <a href="/lesson/gl2/combust">Read what causes them</a>. <span class="src">PHAK 7</span></p>`,
      viz: [{ type: "engine4" }, { type: "combustion" }],
      kdr: { k: "On the power stroke, expanding gases push the piston, and the connecting rod turns the crankshaft.", d: "List the four strokes in order. Which two move the piston away from the spark plugs?", r: "The spark normally comes near the end of compression. A hot spot can ignite the mixture even earlier, causing preignition.", codes: "PA.I.G.K1c" } },
    { id: "axes", label: "Axes of flight · PHAK 3", title: "The three axes of flight",
      body: `<p>You can describe the airplane’s rotation using three imaginary lines called axes. All three pass through the <strong>[[center of gravity]]</strong> (CG). <span class="src">PHAK 3</span></p>
      <ul><li><strong>[[Longitudinal axis]]</strong>, nose to tail. Movement about it is <strong>[[roll|Roll]]</strong>, controlled by the [[ailerons|Ailerons]].</li>
      <li><strong>[[Lateral axis]]</strong>, wingtip to wingtip. Movement about it is <strong>[[pitch|Pitch]]</strong>, controlled by the [[elevator|Elevator]].</li>
      <li><strong>[[Vertical axis]]</strong>, top to bottom. Movement about it is <strong>[[yaw]]</strong>, controlled by the [[rudder|Rudder]].</li></ul>
      `,
      viz: { type: "axes" },
      kdr: { k: "The airplane rolls around a nose-to-tail line, pitches around a wingtip-to-wingtip line and yaws around a vertical line.", d: "Sketch all three axes through the center of gravity. Match each one to its primary control surface.", r: "A sideways swing of the nose is yaw. Look for a change in bank to spot roll.", codes: "PA.I.G.K1a" } },
    { id: "cert", label: "The system · PHAK 1 · 14 CFR 61", title: "How you earn a pilot certificate",
      body: `<p>Under <strong>[[Part 61]]</strong>, an instructor can build an individual sequence. A certificated <strong>[[Part 141]]</strong> pilot school follows an FAA-approved course outline for that program, with stage checks and a final evaluation.</p>
      <p>For a single-engine airplane, the usual Part 61 path calls for at least <strong>40 hours</strong> of flight time. The approved private airplane course in Part 141 Appendix B has separate minimums of <strong>35 hours of ground training</strong> and <strong>35 hours of flight training</strong>. These are minimums, and most students need more. <a href="/lesson/gl1/begin">How to start flight training</a> covers realistic hours and budgeting. <span class="src">14 CFR 61.109(a) · Part 141 Appendix B §§ 3, 4, 6</span></p>
      <p>Squawk School is independent study. Use the practice checks to discover what to work on. Only an authorized instructor can evaluate you for solo and provide the necessary training and endorsements. <a href="/lesson/rg1/solo">Review the solo requirements →</a></p>
      <h4>The milestones</h4>
      <ul><li><strong>Student pilot certificate.</strong> You can take lessons with an instructor before you have this certificate. For airplanes, you must be at least 16. You generally need to read, speak, write and understand English. <span class="src">14 CFR 61.83</span></li>
      <li><strong>Pre-solo knowledge test and solo [[endorsement|Endorsement]].</strong> Your instructor gives you a test on the rules in Parts 61 and 91 that apply to your flight, local airspace and procedures, and your airplane. You’ll review every missed question together before solo. This test is separate from the FAA private pilot knowledge test. You must also log the required flight training and demonstrate safe proficiency. You also need a medical qualification and must follow any limits your instructor sets. The [[endorsement|Endorsement]] to solo a make and model must be dated within the preceding 90 days. <span class="src">14 CFR 61.87</span></li>
      <li><strong>Private pilot certificate.</strong> For an airplane rating, you must be at least 17. The English language requirement also applies here. If a medical condition affects your ability to meet it, the FAA may issue a certificate with operating limitations. You’ll need the required training, experience and instructor endorsements. You must pass both the FAA knowledge test and the practical test, often called the checkride. <span class="src">14 CFR 61.103</span> Of the usual 40 hours under Part 61, at least 20 must be with an authorized instructor and 10 solo. For example, at least five of those solo hours must be cross-country. There are also requirements for night flying, instrument training and test preparation. <span class="src">14 CFR 61.109(a)</span></li></ul>
      <p>To exercise private pilot privileges in the usual training airplane, you generally need an appropriate medical certificate, or [[BasicMed]] if you meet its eligibility and operating conditions. <span class="src">14 CFR 61.23, 61.113(i)</span></p>
      <h4>The standard you are held to</h4>
      <p>The practical test is graded against the <strong>[[Airman Certification Standards]]</strong> (ACS), currently FAA-S-ACS-6C for private pilot airplane. Every task lists what you must <strong>know</strong> (knowledge), how you <strong>manage the risk</strong> (risk management), and what you must <strong>do</strong> (skills). This course tags each section with the matching ACS elements.</p>`,
      viz: { type: "pilotpath", after: "p:nth-of-type(2)" },
      body2: `<p><strong>No passengers on a solo.</strong> Solo means you’re the only person aboard. You’re the [[pilot in command|PIC]] (PIC), the person responsible for the flight. A student pilot acting as PIC can’t carry a passenger, even with a solo endorsement. <span class="src">14 CFR 61.89(a)(1)</span></p>`,
      kdr: { k: "Your instructor gives the pre-solo knowledge test and reviews every missed question with you before solo.", d: "Which test can come before or after your first solo, the instructor’s pre-solo test or the FAA private pilot knowledge test?", r: "A current solo endorsement has limits. Check the date, the airplane’s make and model and your instructor’s restrictions.", codes: "PA.I.A.K1, PA.I.A.R1" } },
    { id: "scn", label: "Flight decisions", title: "Would you take this airplane?",
      body: `<p>Before you get in, decide whether a missing document or a broken light changes the flight.</p>`,
      viz: { type: "scenario", opts: { set: "gl1" } },
      kdr: { k: "A trainer’s own equipment list can require a working light even in daylight.", d: "You find a dead light during the walkaround. Who do you tell, and when?", r: "A placard alone can’t clear a defect. Report it before you fly.", codes: ["PA.II.B.R2", "PA.II.A.R2"] } },
  ],
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "begin": {
  "question": "A school prices your training at the 40-hour minimum. If you turn out like most students, roughly how much more flying should you budget for?",
  "why": "About 20 to 35 more hours. The FAA says most pilots need 60 to 75 hours for a private certificate. Every extra hour with an instructor adds both the airplane rate and the instructor rate, so the bill grows by half or more.",
  "change": "Another school charges $20 more per hour but expects you to finish 10 hours sooner. How do you compare them?",
  "answer": "Multiply each school’s hourly rate by the hours you expect to fly there and compare the totals. A higher rate can still cost less overall.",
  "find": "how to start flying,discovery flight,cost of flight training,how many hours to get a pilot license,medxpress,iacra,choose a flight school,student pilot certificate application,flight training budget",
  "source": "PHAK 1 · 14 CFR 61.109"
},




  "parts": {
    question: "The air lifts the wings. How does that lift reach your seat?",
    why: "Through the wing attachments and the diagonal brace under each wing, into the body of the airplane. The seat is attached to that body, so the wings can support you even though you sit well below them.",
    change: "After landing, where does the force that supports you come from as the wings lose lift?",
    answer: "More of it comes up from the ground through the tires and landing gear into the airplane’s structure. The weight is still there. The route the force takes has changed.",
    find: "five main parts,lift strut,wing brace,airframe load path,parts of an airplane",
    source: "PHAK 3",
  },
  "c172": {
    question: "Why might an airplane hold more fuel than you’re allowed to plan with?",
    why: "Some fuel sits where it can’t reliably reach the engine in every flight condition. The 172S holds 56 gallons, but 3 are unusable, so you plan with 53. The unusable fuel doesn’t count toward the flight or your reserve.",
    change: "You start full and burn 20 gallons. How much usable fuel is left?",
    answer: "33 gallons. Subtract the 3 unusable gallons first, then the 20 you burned: 56 − 3 − 20 = 33.",
    find: "cessna skyhawk,how to identify a 172,high wing,usable fuel,fuel capacity,nose wheel",
    source: "C172S POH 1, 2, 7",
  },
  "axes": {
    question: "You’re flying straight with the wings level. Turn the yoke right. Why does the right wing start down?",
    why: "The right aileron moves up and reduces lift on that wing, while the left aileron moves down and adds lift. The difference starts a roll around a line through the nose and tail.",
    change: "What if the nose swings right while the wings stay level?",
    answer: "That movement is yaw, about the vertical axis. Watch the nose against the horizon to see yaw and compare the two wingtips with the horizon to see roll.",
    find: "yaw vs roll,pitch roll yaw,axis of rotation,turn yoke right,which aileron goes up",
    source: "PHAK 3, 6",
  },
  "aero": {
    question: "You’re flying straight at a steady speed. You add power and hold the same altitude. Why does it take time to speed up?",
    why: "The extra thrust has to accelerate the airplane’s mass, and drag grows as speed builds. Thrust jumps first. Speed keeps rising until drag has grown to match it, and then levels off.",
    change: "If thrust and drag match again, how fast is the airplane moving?",
    answer: "That match tells you the speed is steady in straight, level flight. It cannot tell you which speed. Start with the airspeed indicator to find that out.",
    find: "thrust drag balance,forces equal,acceleration,steady level flight",
    source: "PHAK 5",
  },
  "subs": {
    initial: {system:"brk"},
    question: "How can pressing a pedal slow a wheel several feet away?",
    why: "Fluid in a sealed line carries the pressure. The top of the pedal pushes a piston, and a second piston at the wheel squeezes pads against a disc. Friction turns motion into heat.",
    change: "Only the left main wheel brakes on dry pavement. Which way will the nose tend to swing?",
    answer: "Left. The drag at the left wheel acts to one side of the balance point, so it turns the airplane as well as slowing it. Resolve any unexpected brake response before flight.",
    find: "toe brakes,hydraulic brakes,disc brakes,differential braking",
    source: "PHAK 7 · POH 7",
    topics: {
      wheel: {
        task: "Trace the hose from Brake lines to Main wheel. Find where it meets the caliper.",
        question: "Where would you look for a brake leak?",
        why: "Look on the inboard side of the wheel, toward the cabin. Follow the hydraulic line to the brake caliper and check for fluid along the line and around the fitting. The disc turns with the wheel. The caliper stays put and squeezes the pads against the disc when you press the toe brake.",
        change: "There’s a fresh wet streak at the left caliper. Could a firm right brake pedal rule out a leak on the left?",
        answer: "No. Each main brake has its own line and master cylinder. A leak on one side can leave the other working and make the airplane pull to one side. Get the leak checked before taxi.",
        find: "main wheel brake,wheel brake location,inboard brake,brake disc,brake disk,disc and caliper,brake caliper,brake pads,brake rotor,brake line,where are the brakes",
        source: "POH 7 · AFH 2",
      },
    },
  },
  "engine": {
    question: "The piston slides back and forth inside a cylinder. Each trip from one end of its travel to the other is one stroke. How many turns does the crankshaft make in four strokes?",
    why: "Two turns. Each trip turns the crankshaft half a revolution. The piston draws in fuel and air, squeezes the mixture, gets pushed back by the burning gases and clears the exhaust. Only one of the four strokes is a power stroke in this cylinder.",
    change: "A four-cylinder, four-stroke engine turns 2,400 times a minute. How many power strokes per minute should each cylinder make?",
    answer: "Each cylinder makes 1,200 power strokes per minute. The four cylinders together deliver 4,800 per minute. That works out to two power strokes per revolution, which helps the propeller turn smoothly.",
    find: "four stroke cycle,how pistons work,crankshaft revolutions,intake compression power exhaust",
    source: "PHAK 7",
  },
  "engine/2": {
    question: "The spark plugs fire while the piston is still squeezing the fuel and air. Why start the burn before the piston reaches the top?",
    why: "The flame needs time to spread. The spark comes just before the top of the compression stroke. Pressure peaks just after the piston turns back, when the expanding gases can drive it along on the power stroke.",
    change: "What if a glowing deposit lights the mixture well before the scheduled spark?",
    answer: "That is preignition. Pressure and temperature can rise while the piston is still coming up, working against it and risking serious damage. Detonation involves the sudden combustion of remaining mixture after ignition begins.",
    find: "spark timing,why before top dead center,preignition vs detonation,flame front",
    source: "PHAK 7",
  },
  "build/3": {
    question: "Why might a dark streak beside one rivet deserve a closer look?",
    why: "It can mean the rivet is loose. Tiny movements rub metal together and leave a dark trail. A growing streak or a distorted hole is a reason to stop and have the joint evaluated.",
    change: "Someone wipes the streak away. Is that enough evidence that the joint is sound?",
    answer: "No. Cleaning removes the visible clue. It cannot tighten a fastener or resolve possible damage underneath. Report the finding and get a qualified assessment before flight.",
    find: "smoking rivet,loose fastener,fretting,rivet trail,loose rivet,rivet movement,dark streak at rivet,working rivets,wrinkled skin,wrinkles and working rivets",
    source: "PHAK 3 · AFH 2",
  },
  "build": {
    question: "Run your eye along the metal skin of the fuselage. If the frame underneath looks straight, why might a dent in that skin still matter?",
    why: "The skin itself carries load. On a semimonocoque airplane the skin, frames and lengthwise stiffeners share that work. A dent can make the thin sheet buckle more easily, so have maintenance evaluate it.",
    change: "On a fabric-covered truss airplane, would a tear have the same structural meaning?",
    answer: "The truss carries most of the body’s structural loads, so the load path differs. The covering still matters for shape, airflow and protection. A tear needs evaluation too.",
    find: "semi monocoque,stressed skin,stringers and formers,truss construction,aircraft dent",
    source: "PHAK 3",
  },
  "insts": {
    lessonStart: true,
    initial: {sit:"nose"},
    question: "The nose rises. How can you tell whether the airplane is actually climbing?",
    why: "Watch the altimeter and the vertical speed indicator (VSI). The altitude numbers should be going up, and the VSI shows the rate in feet per minute. Give the VSI a moment to catch up after a pitch change. The attitude indicator shows pitch and bank, which can’t confirm a climb.",
    change: "In a slow descent the attitude indicator shows 5° nose up, airspeed is 60 knots and vertical speed is 400 ft per minute down. How can those readings all be right?",
    answer: "Pitch and flight path are different things. You can lose height with the nose above the horizon. Here the altimeter is unwinding and the VSI shows a descent. The airflow can meet the wing at a steep angle even with just 5° of nose-up pitch.",
    find: "pitch vs flight path,control performance instruments,nose up descending,vertical speed lag",
    source: "PHAK 3, 8 · AFH 5",
  },
  "build/2": {
    lessonStart: true,
    initial: {type:"semi",sel:"spar"},
    question: "Why does a wing need both spars and ribs?",
    why: "Lift bends the wing upward. The long beams running toward the tip are spars. They carry much of that bending load. Ribs run from front to back, give the wing its curved shape and pass loads to the spars.",
    change: "A different airplane has no external lift struts. Where does the bending load go?",
    answer: "A cantilever wing uses its internal structure and root attachments to transfer the loads into the fuselage. Removing the outside brace changes how the wing carries the load.",
    find: "wing spar,wing ribs,wing stringers,metal wing,wing skeleton,chord,wing structure,cantilever",
    source: "PHAK 3",
  },
  "walk": {
    question: "Why check both wing tanks if the gauges agree?",
    why: "Both gauges can be wrong. Compare what you see in each tank with the indications and the planned usable fuel. A parked airplane that leans can fool even a careful visual check.",
    change: "You see plenty of fuel, but one vent is blocked. Why could the engine still quit?",
    answer: "Air must enter as fuel leaves the tank. If the vent system cannot admit enough air, falling tank pressure can restrict fuel flow. Have the obstruction resolved before flight.",
    find: "fuel vent,blocked vent,fuel starvation,gauge check,fuel quantity check,unreliable fuel gauge,visual fuel check",
    source: "AFH 2 · PHAK 7",
  },
  "walk/2": {
    initialFinding: "cords",
    topics: {
      rail: {
        question: "The seat clicked into place, but the locking pin barely catches the edge of a worn rail hole. What could happen at liftoff?",
        why: "If the seat slides back on takeoff the pilot can lose reach of the pedals or pull on the yoke. Stop and have the rail and lock checked.",
        change: "The seat belt is snug. Does that secure the seat to the track?",
        answer: "The belt restrains the occupant. The lock holds the seat on the track. Check both.",
        find: "seat rail,seat track,seat lock,seat pin,seat slides back,oval seat hole",
        source: "AFH 2 · C172S POH Sec 4"
      },
      startup: {
        question: "A red X covers a flight instrument as its display powers up, then clears and the reading checks out. What would make you stop?",
        why: "A red X that stays or comes back. During initialization a display may have no valid input yet. Here the X clears and the readings pass their checks. A flag that stays or returns needs investigation.",
        change: "The red X clears, but with the correct local setting the altimeter reads hundreds of feet above the airport elevation. Is the display ready?",
        answer: "A plausible indication is part of the check. Compare the setting, field elevation and independent instrument. Resolve the discrepancy before flight.",
        find: "red X on startup,first power up,glass cockpit red cross,display initialization,red x on display",
        source: "AFH 2 · C172S POH Sec 4"
      },
      compass: {
        question: "You see a large air bubble in the liquid compass. Why can’t the compass correction card solve that problem?",
        why: "The card records a known heading error from the airplane’s own magnetic fields. It cannot correct a loss of damping fluid or make a cloudy compass readable. Report the condition before flight.",
        change: "The compass looks clear but sticks when the airplane turns. Would the card help?",
        answer: "No. A card cannot make a stuck compass move. Have the instrument checked before relying on it.",
        find: "bubble in the compass,air bubble in magnetic compass,large bubble in the liquid,cloudy compass,wet compass leak,compass fluid",
        source: "AFH 2 · PHAK 8"
      },
      fin: {
        question: "A fin-tip crack used to end at a drilled hole. It now extends past the hole. What does that tell you?",
        why: "The crack has grown. Whatever the earlier repair accomplished, the line now extends past the hole. Keep the airplane on the ground and have maintenance evaluate the change.",
        change: "A mechanic signed off the repair last week. Does that cover the new growth?",
        answer: "The entry describes the work and condition at that time. Show maintenance where the crack now ends.",
        find: "crack past the hole,stop drilled crack,crack growth,tail fairing crack,crack beyond the repair",
        source: "AFH 2 · 14 CFR 91.7"
      },
      repaired: {
        question: "An approved repair record shows a crack ending at a drilled hole. It still ends there and you see no new damage. How does that comparison help?",
        why: "It shows no sign that the crack has grown. The record identifies the repair and the old picture shows where the crack ended. The line still stops there. With the documented return to service and no new damage visible, continue the inspection.",
        change: "The picture matches but nobody can confirm the repair was approved for return to service. Now what?",
        answer: "Stop and verify the records. A hole or an old photo cannot supply the missing approval.",
        find: "documented repair,compare repair photo,unchanged crack,return to service record",
        source: "AFH 2 · 14 CFR 91.407"
      },
      oxide: {
        question: "A dark trail begins at a rivet head and runs back across the skin. What could be happening at the joint?",
        why: "Tiny movements can rub the metal and leave a dark oxide trail. That can be a sign of a loose fastener. Show the pattern to maintenance before flight.",
        change: "The residue wipes off. Has that settled the question?",
        answer: "Cleaning changes what you see. It cannot restore the fit of a loose fastener. The attachment still needs a check.",
        find: "dark streaks on tail,sooty rivet heads,dark oxide trail,stabilizer skin,black streak behind rivet",
        source: "AFH 2 · C172S POH Sec 4"
      },
      stain: {
        question: "A dry blue trail runs from beneath a wing tank filled with 100LL. Why investigate if nothing is dripping?",
        why: "Blue 100LL can leave dye behind as it evaporates. The location under the tank makes a leak possible. Have it investigated, even if there’s no fresh drip.",
        change: "The fuel sample is clean. Can that clear the stain?",
        answer: "The sample checks what came out of a drain. It cannot show whether the tank or a fitting is leaking.",
        find: "blue fuel stain,wing fuel leak,blue streak on wing,blue stain under tank,dry fuel stain",
        source: "AFH 2 · C172S POH Sec 4"
      },
      vent: {
        question: "When you lift the fuel cap, air rushes into the tank. Why check the vent before flying?",
        why: "Fuel leaving a tank needs replacement air. A vent restriction could let a pressure difference build and slow fuel flow. Find the cause before flight.",
        change: "The tank is almost full. Can the engine still be starved of fuel?",
        answer: "Yes. Adequate quantity does not guarantee delivery. Check the vent system and resolve the restriction.",
        find: "air rushes in,filler cap hisses,tank vacuum,negative tank pressure,fuel cap hiss",
        source: "AFH 2 · C172S POH Sec 7"
      },
      secured: {
        question: "The fuel cap is latched, the seal is intact and the vent looks clear. What do you still need to check about the fuel?",
        why: "The quantity, the grade and a sample from each required drain. A good latch, seal and vent say little about what has settled to the bottom of the tank.",
        change: "The first sample is clear. Can you skip the other drains?",
        answer: "Water or debris can collect at another low point. Follow the checklist through every sampling location.",
        find: "filler cap and vent,fuel cap latch,cap seal,secure fuel cap,sampling low points",
        source: "AFH 2 · C172S POH Sec 4"
      },
      gear: {
        question: "A tire holds pressure, but there’s a fresh drop at a brake hose fitting behind the wheel. Why stop before taxi?",
        why: "A brake fluid leak at this fitting could reduce braking on one wheel and cause a swerve. The tire holds its load with air, but the brake transmits pedal force through fluid. Get help before taxi.",
        change: "The drop is gone when you return. Is the brake ready?",
        answer: "A drop can fall away while the fault remains. Report what you saw and resolve the leak before moving the airplane.",
        find: "drop at brake fitting,red hydraulic fluid,red fluid behind wheel,brake fitting drip,inboard brake leak",
        source: "AFH 2 · C172S POH Sec 7"
      },
      even: {
        question: "You’ve checked the entire tire tread, including the part that was against the pavement. It looks even. What’s left to check at the wheel?",
        why: "The sidewalls, pressure, valve stem, wheel and brake. The exposed patch looks like the rest of the tread, but tread alone gives no pressure reading.",
        change: "The rubber looks fine but there is fresh fluid at the brake. Can you taxi?",
        answer: "Stop and have the leak evaluated. The tire and brake do different jobs and need separate checks.",
        find: "even tread,normal tire wear,tire pressure check,good tire,check the whole wheel,main wheel inflation",
        source: "AFH 2 · C172S POH Sec 4"
      },
      propeller: {
        question: "Why does a tiny nick near the tip of a propeller blade need attention before flight?",
        why: "A sharp notch concentrates stress in metal that flexes and spins. A crack can start there. Stay clear of the propeller and have the damage evaluated.",
        change: "The engine is off. Is it safe to move the blade for a closer look?",
        answer: "Treat the propeller as live. A failed ignition ground can leave a magneto capable of firing. Ask for qualified help.",
        find: "propeller nick,nicked prop blade,propeller tip damage,prop notch,sharp nick,propeller leading edge",
        source: "AFH 2 · PHAK 7"
      },
      twigs: {
        question: "A few strands of grass stick out of an engine cooling inlet. What could be hidden inside the cowling?",
        why: "Nesting material can extend beyond the visible inlet. It can obstruct cooling air or burn near hot parts. Have the full area checked and cleared before starting.",
        change: "The airplane flew yesterday. Can a new obstruction already be there?",
        answer: "Yes. Look into the openings on this inspection. Yesterday’s temperatures cannot tell you what is inside today.",
        find: "nest in cowling,bird nest,twigs in inlet,grass behind inlet,blocked engine cooling",
        source: "AFH 2 · C172S POH Sec 4"
      },
      spinner: {
        question: "A fine line starts at a screw on the cone covering the propeller hub. Why is that spot on the spinner worth checking?",
        why: "A fastener hole is a place for a crack to start. Rotation loads the spinner and a crack can spread. Stay clear and have maintenance identify the line before flight.",
        change: "All the screws are present. What else are you checking?",
        answer: "Look at the material around each screw and the condition of the spinner. A complete set of screws can still be holding damaged material.",
        find: "spinner crack,spinner screw,cracked spinner,spinner fastener",
        source: "AFH 2 · C172S POH Sec 4"
      },
      oil: {
        question: "A cold 172S on level ground shows six quarts on the dipstick. Its handbook gives a five-quart operating minimum and calls for eight on extended flights. Is six enough for your extended trip?",
        why: "No. Six is one quart above the operating minimum but two short of the eight specified for the trip. Check the plan as well as the level.",
        change: "The airplane is parked across a slope. Can you trust the same mark?",
        answer: "The oil surface stays level while the engine tilts. Recheck under the handbook’s specified conditions before deciding.",
        find: "six quarts of oil,oil minimum,extended flight oil,dipstick level,how many quarts of oil,172S oil quantity",
        source: "C172S POH Sec 4 · C172S POH Sec 7"
      },
      exhaust: {
        question: "You see a pale streak at an exhaust joint. Why could a leak there affect someone in the cabin?",
        why: "Residue can mark a leak. Exhaust contains carbon monoxide, which can enter the cabin. Have the exhaust system checked before flight.",
        change: "Nobody smells fumes. Does that rule out carbon monoxide?",
        answer: "No. You cannot smell carbon monoxide. A quiet cabin or a lack of odor cannot clear a suspected exhaust leak.",
        find: "chalky exhaust,white exhaust stain,exhaust residue,white streak near stack,exhaust leak clue",
        source: "AFH 2 · PHAK 17"
      },
      wing: {
        question: "A small dent changes the shape of the wing’s leading edge. What can’t you tell from the outside?",
        why: "Whether a rib or attachment beneath the skin is damaged. The outline shows only the change in the leading edge. Have the damage assessed before flight.",
        change: "Would intact paint rule out a problem under the skin?",
        answer: "No. The paint can remain intact over bent metal. Look for changes in contour and report the damage.",
        find: "leading edge dent,coin sized dent,wing leading edge damage,wing dent",
        source: "AFH 2 · C172S POH Sec 4"
      },
      spar: {
        question: "The wing skin ripples between rivets in a row over the spar. Why have the area checked?",
        why: "The row follows the spar, which carries major wing loads. Changes in the skin along that line can reveal a problem beneath it. Stop for an assessment.",
        change: "A student counts the rivet heads above the wing spar and finds none missing. What could counting alone miss?",
        answer: "The skin between them no longer follows a smooth line. Counting heads would miss the change in shape.",
        find: "spar ripples,wrinkles over spar,wing skin waves,distortion along rivets,spar damage",
        source: "AFH 2 · C172S POH Sec 4"
      },
      smooth: {
        question: "The stall warning inlet in a 172S wing looks clear. Why does the handbook still call for a functional check?",
        why: "As the angle of attack increases, low pressure at this opening draws air through the horn. The tube and horn still have to work. Check the system as the handbook directs.",
        change: "The inlet looks clear but the warning does not sound during its check. What next?",
        answer: "Stop and resolve the failed check. A clear opening alone cannot verify the air path and warning device.",
        find: "stall warning opening,stall warning inlet,stall warning port,stall horn test,stall warning check",
        source: "C172S POH Sec 4 · C172S POH Sec 7"
      }
    },
    question: "The visible tire tread looks sound. What might be hidden where the tire meets the pavement?",
    why: "A cut, flat spot or worn patch can sit against the pavement even if the rest of the tire looks good. Exposed fabric cords mean the tire needs attention before flight. Inspect the remaining tread using the approved procedure with your instructor.",
    change: "The tread is sound but there is a wet line near a brake fitting. Ready to taxi?",
    answer: "Stop and identify the leak. If a brake loses hydraulic pressure the airplane could pull to one side or fail to stop.",
    find: "tire,tyre,tire tread,tread inspection,tire inspection,tire flat spot,exposed cords,tire cords,hidden tread,contact patch,main wheel,wheel pants",
    source: "AFH 2",
  },
  "ground": {
    question: "The engine sounds fine. Why is the first glance at oil pressure?",
    why: "The engine can sound normal for a short time while its bearings lack lubrication. The gauge shows whether oil is reaching them. If pressure doesn’t appear in time, shut down and find out why.",
    change: "There was enough oil on the dipstick. Does that rule out a pressure problem?",
    answer: "The dipstick checks quantity in the sump. It cannot tell you whether the pump is delivering oil or the gauge is working. Treat the missing indication seriously.",
    find: "oil pressure after start,oil pump,dipstick,engine start",
    source: "POH 4 · AFH 2",
  },
  "ground/2": {
    question: "As you taxi right around a corner, the nosewheel clears a light pole on the outside of the turn. Which wingtip could still hit it?",
    why: "The left wingtip is farther from the center of the turn. It sweeps a wider arc than the wheels. The pole can be clear of the nosewheel’s path but directly in the path of the left wingtip.",
    change: "In a left taxi turn near a hangar, can a tighter turn guarantee clearance?",
    answer: "The right wingtip is now on the outside. Inside braking can tighten the turn, but only a clearance check can tell you there’s room for the whole airplane. Stop if unsure.",
    find: "steering,steerable nosewheel,nose wheel steering,turning radius,steering bungee,inside brake,differential braking,wingtip clearance,wingtip sweep,taxi turn",
    source: "C172S POH 1, 7 · AFH 2",
  },
  "handprop": {
    question: "The key is out and the battery is flat. Could the engine still fire?",
    why: "Yes. A magneto generates its own electricity as the engine turns. OFF normally grounds it. A broken ground wire can leave it live, so even a small movement of the propeller may produce a spark. Keep everyone clear.",
    change: "A passenger offers to sit on the brakes while you move the blade. What changes?",
    answer: "The risk to the person near the propeller remains. Stop and get qualified help. A briefing on the brakes does not prepare a passenger for a hand start.",
    find: "hot magneto,live propeller,p lead,broken ground,hand propping",
    source: "AFH 2 · PHAK 7",
  },
  "wind": {
    question: "Point the nose north. The wind is coming from the northwest. Taxi around a right turn until you face east. Which side of the airplane feels the wind now?",
    why: "Still the left side, but now from behind. Facing north, the wind came from your left front, so you turned the yoke left and kept the elevator neutral. Facing east, it comes from your left rear. Turn right and push forward to lower the left aileron and elevator. Air from behind is less able to get under the lowered surface.",
    change: "The wind is now from the right rear. Where should the yoke go in this 172?",
    answer: "Forward and left. Check that the right aileron and elevator are down. Reassess the wind relative to the airplane as the nose turns.",
    find: "taxi controls,dive away,quartering tailwind,quartering headwind",
    source: "AFH 2",
  },
  "runup": {
    question: "During run-up you switch from both magnetos to one. What should happen to engine speed, and why?",
    why: "It should drop a little and stay smooth. With one spark plug firing in each cylinder instead of two, the mixture burns less efficiently. No drop at all, a large drop or roughness points to an ignition problem.",
    change: "The engine runs rough on the left magneto. What do you do?",
    answer: "Return the switch to BOTH and don’t take off. Have the problem found and fixed before flight.",
    find: "mag drop,magneto check,150 rpm,50 rpm differential",
    source: "POH 4 · AFH 2",
  },
  "runup/2": {
    question: "You’ve finished the before-takeoff checklist. On one last look, you spot the trim set for landing. What do you do?",
    why: "Pause. Check the flaps and trim against the airplane’s checklist and correct any missed setting. A memory aid can prompt the check. The checklist gives you the settings.",
    change: "Everything checks out and tower says “line up and wait.” Ready to take off?",
    answer: "Enter the assigned runway and line up after checking for conflicts. Hold there. Starting the takeoff roll requires a separate takeoff clearance from tower.",
    find: "CIGARS check,lights camera action,line up and wait,takeoff clearance",
    source: "POH 4 · AIM 5-2",
  },
  "papers": {
    question: "The airworthiness and registration certificates both identify the same airplane. What does each one tell you?",
    why: "The airworthiness certificate shows that this airplane was approved to fly. The registration certificate shows who its registered owner is and when that registration expires. Neither one shows whether the airplane is safe today.",
    change: "The airworthiness certificate was issued 20 years ago. What keeps it valid?",
    answer: "The airplane stays registered in the U.S. and is maintained and altered according to the rules. A standard airworthiness certificate has no expiration date of its own.",
    find: "ARROW aircraft documents,airworthiness certificate,registration transfer,sale,documents on board,aircraft documents,aircraft paperwork",
    source: "14 CFR 21.181, 91.203 · PHAK 9",
  },
  "papers/2": {
    question: "Why could the same airplane need a 100-hour inspection for one lesson and not another?",
    why: "For ordinary paid instruction, ask who provides the airplane. If the school supplies both instruction and airplane, the rule applies. Paying an instructor to teach in your own airplane does not by itself trigger it. Check the annual separately.",
    change: "A school provides the airplane and instructor for a paid lesson. The trainer has 103 hours in service since its last annual or 100-hour inspection. Does the 10-hour allowance cover a local lesson?",
    answer: "No. The allowance is for reaching a place that can do the inspection. Any extra time used counts toward the next interval. An annual can meet the 100-hour requirement, but a 100-hour inspection alone cannot replace the annual.",
    find: "100 hour inspection,aircraft rental,annual vs 100 hour,inspection extension",
    source: "14 CFR 91.409",
  },
  "poh": {
    question: "A 172S takeoff chart gives a distance at 2,550 lb. Your planned takeoff weight is 2,580 lb and the approved limit is 2,550 lb. What does a long runway change?",
    why: "Nothing. You’re 30 lb over the takeoff limit in Section 2, and a performance chart can’t raise a limit. Take weight out before you use the chart.",
    change: "A new installation changes the approved limits. Where would you check first?",
    answer: "Match the installed equipment to the airplane’s current approved supplements. Apply any changed limits and procedures. Verify the actual empty weight and equipment list as well.",
    find: "POH limitations,section 5,approved flight manual,airplane supplements",
    source: "PHAK 9 · 14 CFR 91.9",
  },
  "cert": {
    question: "Why doesn’t passing the FAA knowledge test clear you for solo?",
    why: "Solo depends on your instructor’s own test and endorsement. Your instructor checks local rules and airplane knowledge, observes your flying and endorses you for that specific make and model. The FAA knowledge test covers private pilot topics in general.",
    change: "Your student solo endorsement for a Cessna 172S is 40 days old. Does it also cover a Cessna 152?",
    answer: "No. A solo endorsement covers only the make and model it names. You need training and a separate endorsement for the 152.",
    find: "solo endorsement,student pilot,90 days,pre solo knowledge test,Part 141",
    source: "14 CFR 61.87, 61.89, 61.103",
  },
  "certs/2": {
    question: "A new private pilot moves from a single-engine nosewheel landplane to a single-engine tailwheel landplane. Does the pilot need a new class rating?",
    why: "No. Both examples are single-engine land airplanes. A new private pilot still needs tailwheel training and a logbook endorsement before acting as pilot in command. The small wheel changes the ground handling.",
    change: "Now replace the wheels with straight floats. Would a tailwheel endorsement cover the flight?",
    answer: "No. The category is still airplane, but the class changes to single-engine sea. A tailwheel endorsement does not grant that rating.",
    find: "category and class,aircraft ratings,airplane single engine land,ASEL,ASES,tailwheel endorsement,floatplane,rotorcraft,glider,helicopter,gyroplane,powered lift,lighter than air aircraft,airship,balloon,powered parachute,weight shift control",
    source: "14 CFR 1.1, 61.5, 61.31, 61.63",
  },
  "certs": {
    question: "Two friends want a ride in a four-seat airplane. How do sport, recreational and private pilot privileges affect the answer?",
    why: "A sport or recreational pilot may take only one friend. A qualified, current private pilot may take both. Sport and recreational privileges are capped at one passenger no matter how many seats the airplane has.",
    change: "One friend stays home. Does a student pilot’s solo endorsement cover the other friend?",
    answer: "No. A student acting as pilot in command cannot carry passengers. For a student’s solo, even the front seat next to the pilot stays empty.",
    find: "sport pilot passenger limit,MOSAIC,four seat airplane,recreational pilot,student solo",
    source: "14 CFR 61.89, 61.101, 61.315, 61.316",
  },
};
