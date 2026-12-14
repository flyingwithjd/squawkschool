// GL1 lesson text (lazy-loaded when the lesson opens)
export default {
  sections: [
    { id: "parts", label: "Five major components · PHAK 3", title: "The five major components",
      body: `<p>On a walkaround, start at the cabin. Follow one wing out to its tip, walk back to the tail, then look down at the wheels and forward to the nose. You’ve just located the five main parts of a Skyhawk.</p>
<h3>The body and the wings</h3>
<p>The <strong>[[fuselage]]</strong> carries the people and baggage. It also joins the wings to the tail. Look at the diagonal brace under each wing. That [[lift strut]] transfers some of the wing’s load to the fuselage.</p>
<p>The <strong>[[wings|Wing]]</strong> make most of the lift. Two kinds of panels move along the back of each wing, called the [[trailing edge]].</p>
<ul><li>Near the tips, the <strong>[[ailerons]]</strong> move in opposite directions. Turn the [[yoke]] (also called the control wheel) right and the right aileron goes up while the left goes down. In flight, that starts a [[roll]] to the right.</li>
<li>Near the cabin, the <strong>[[flaps]]</strong> extend together. They increase lift at a given angle of attack and add drag, helping you fly a slower approach.</li></ul>
<h3>What moves on the tail?</h3>
<p>The entire tail group is the <strong>[[empennage]]</strong>. The fixed [[vertical stabilizer]] is the upright fin. The [[rudder]] hinged to it swings the nose left or right. At the back of the fixed [[horizontal stabilizer]], the [[elevator]] pitches the nose up or down.</p>
<p>The ailerons, rudder and elevator are the [[primary flight controls]]. Flaps and trim tabs are [[secondary controls]]. The <strong>[[elevator trim tab|Trim tab]]</strong> is the small hinged panel on the back edge of the elevator. Adjusting it relieves the pressure you need to hold on the yoke. <span class="src">PHAK 3, 6</span></p>
<h3>Two wheels behind you, one in front</h3>
<p>The <strong>[[landing gear]]</strong> supports the airplane on the ground. The Skyhawk has two main wheels and a steerable [[nosewheel]]. This is <strong>[[tricycle gear]]</strong>. The center of gravity is forward of the main wheels, which helps the airplane track straight.</p>
<p>A [[tailwheel|Conventional gear]] airplane has <strong>[[conventional gear]]</strong>. Its center of gravity sits behind the mains, so a swerve can tighten into a [[ground loop]].</p>
<h3>How the airplane moves forward</h3>
<p>The <strong>[[powerplant]]</strong> includes the engine and propeller. The engine turns the propeller, which pushes air back to produce thrust. A [[firewall]] separates the engine compartment from the cabin.</p>
<p>Two [[magnetos]] fire the spark plugs independently of the airplane’s [[electrical system]]. The engine also drives an alternator to supply electricity. Some airplanes use an engine-driven [[vacuum|Vacuum system]] pump for instruments. <span class="src">PHAK 3, 7</span></p>
<h3>What might look different on the next airplane?</h3>
<p>On a [[stabilator]], the entire horizontal tail pivots. An [[antiservo tab]] moves in the same direction to increase control feel and can also provide trim. A [[T-tail]] has its horizontal tail high on the fin, where it may get less propeller slipstream at low speeds.</p>
<p>Some airplanes tuck [[retractable gear]] away in flight. Others ride on skis for snow or [[floats]] for water. Amphibious floats have retractable wheels for land operations. <span class="src">PHAK 3, 6, 7 · FAA Seaplane Handbook 2</span></p>`,
      viz: { type: "plane3d", before: true, opts: { mode: "explore", ramp: true } },
      kdr: { k: "Name the five major components and the movable surfaces on each.", d: "Point to and name each part during a walkaround.", r: "Look at which panels move together and which move in opposite directions.", codes: "PA.I.G.K1a, PA.II.A.K3a" } },
    { id: "build", label: "Construction · PHAK 3", title: "Airframe construction: truss and monocoque",
      first: { more: "How the skin carries a load", text: `Look along a row of rivets. In a stressed-skin airplane, the metal skin helps carry loads with the framework underneath. Dark residue trailing from a rivet can indicate movement. If you spot it, pause and get a mechanic’s assessment before flight.` },
      body: `<p>Older airplanes used an open <strong>[[truss structure]]</strong>: tubes of wood, steel or aluminum called <strong>[[longerons|longerons]]</strong>, welded or braced into a rigid framework. It is strong but hard to streamline, so fabric or skin is stretched over [[formers|Former]] to give shape. <span class="src">PHAK 3</span></p>
      <p>Most modern airplanes use <strong>[[stressed skin|Stressed skin]]</strong>, where the skin itself carries load. <strong>[[Monocoque]]</strong> (French for "single shell") relies on the skin almost entirely. It is strong, but it does not tolerate deformation of the surface. <strong>[[Semimonocoque]]</strong> adds a substructure of <strong>[[bulkheads|bulkheads]]</strong>, [[formers|Former]] and <strong>[[stringers|stringers]]</strong> to reinforce the skin. That is what you will find on almost every training airplane. <span class="src">PHAK 3</span></p>
      <h4>Inside and underneath the wing</h4>
<p>The wing's principal structural parts are <strong>[[spars|spars]]</strong>, <strong>[[ribs|Rib]]</strong> and <strong>[[stringers|Stringers]]</strong>. The [[ribs|Rib]] give the wing its [[airfoil|Airfoil]] shape. Fuel tanks are usually built into the wing structure or are flexible bladders inside it. <span class="src">PHAK 3</span></p>
      <p>On the Skyhawk, a <strong>[[lift strut]]</strong> runs diagonally from the lower [[fuselage]] to the underside of each wing. These external braces help carry the loads between the wing and the fuselage. This arrangement is called a <strong>[[semi-cantilever|Semi-cantilever]]</strong> wing. A full <strong>[[cantilever|Cantilever]]</strong> wing carries its loads internally with no external bracing. Wings attach high, midway up or low on the fuselage. An airplane with one set of wings is a monoplane. A biplane has two sets. <span class="src">PHAK 3</span></p>
      <h4>Damage you might miss</h4>
<p><strong>[[Composite]] construction.</strong> Composites are fibers, usually fiberglass or carbon fiber, held in a resin matrix, most often epoxy. Many parts are thin skins over a honeycomb core, a stiff "sandwich." Composites give very smooth skins, complex shapes, light weight and no corrosion. <span class="src">PHAK 3</span></p>
      <p>The biggest drawback is hidden damage: a small bump can leave no mark on the surface while a cone of [[delamination]] spreads underneath, and whitish areas in fiberglass are a warning sign. Heat is another: many epoxies start to weaken above about 150 °F, so composite airplanes are often painted white. Because fiberglass doesn't conduct electricity and carbon fiber conducts poorly, a fine metal mesh bonded into the outer skin carries a lightning strike. Most fuel, oil or hydraulic spills don't harm modern epoxy composites if they don't attack the paint. On the walkaround, look for bubbles and hairline cracks and gently tap with a fingertip: a change in sound can mean delamination. <span class="src">PHAK 3 · AFH 2</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl1/build" } }, { type: "structure" }],
      kdr: { k: "Explain truss, monocoque and semimonocoque construction and the main parts of a wing.", d: "On the walkaround, look for wrinkled skin, popped or loose rivets and dents, because the skin carries load.", r: "Damage to a stressed skin is structural damage, not cosmetic. Report it before flight.", codes: "PA.II.A.K3c" } },
    { id: "c172", label: "The trainer · C172S POH 1, 2, 7", title: "Meet the Cessna 172S",
      first: { more: "How to recognize the Skyhawk", text: `Would you step up onto a wing or duck under it? The 172S carries its wings above the cabin. Look underneath for two main wheels and one nosewheel. That arrangement is called <strong>tricycle gear</strong>. The wheels stay out in flight. Other airplanes may look similar, so check the exact model and its flight manual before using any numbers.` },
      body: `<p>Use this table as a reference for the conventional-panel 172S example. Start by finding the parts on the model. Check numbers against the handbook and placards for your specific airplane. Equipment, capacities and limits can vary.</p>
      <div class="tablewrap"><table><tr><th>Feature</th><th>Cessna 172S</th></tr>
      <tr><td>Layout</td><td>All-metal, four seats, high wing, single engine</td></tr>
      <tr><td>Wing</td><td>Braced by [[lift struts|Lift strut]], 174 sq ft, maximum wing loading 14.7 lb/sq ft</td></tr>
      <tr><td>Engine</td><td>Lycoming IO-360-L2A: four cylinders, horizontally opposed, air-cooled, [[fuel-injected|Fuel injection]], 180 [[hp|horsepower]] at 2,700 RPM</td></tr>
      <tr><td>Propeller</td><td>Two blades, [[fixed pitch|Fixed pitch]], 76 in diameter</td></tr>
      <tr><td>Oil</td><td>[[Wet sump|Wet sump]], 8 quarts capacity. The example handbook specifies a 5 quart minimum and 8 for extended flights</td></tr>
      <tr><td>Fuel</td><td>Two vented integral wing tanks, 56.0 gal total, 53.0 gal usable</td></tr>
      <tr><td>Approved fuel</td><td>100LL (blue) or 100 grade (green) aviation gasoline</td></tr>
      <tr><td>[[Flaps|Flaps]]</td><td>Electric, single-slot, stops at 10°, 20° and 30°</td></tr>
      <tr><td>Landing gear</td><td>Fixed tricycle: steerable [[nose wheel|Nosewheel]] (about 10° each side via the [[rudder|Rudder]] pedals), spring-steel main gear, air/oil nose [[strut|Strut]]</td></tr>
      <tr><td>Brakes</td><td>[[Hydraulic|Hydraulic]] disc brakes on the main wheels, toe-operated</td></tr>
      <tr><td>Electrical</td><td>28-volt [[DC|direct current]], 60-amp [[alternator|Alternator]] and 24-volt battery in this example</td></tr>
      <tr><td>Size</td><td>Span 36 ft 1 in; length 27 ft 2 in; wheelbase 65 in</td></tr></table></div>
      <p class="src">C172S POH Sec 1, 2, 7 (Information Manual)</p>
      <div class="note">Many 172S airplanes have the Garmin [[G1000]] glass flight deck instead of the conventional "six-pack" instruments. The [[airframe|Airframe]], engine and limitations above are the same family, but instrument and electrical details differ. Learn the version you fly.</div>
      <p>Later in this lesson you'll look inside the engine at what happens in each cylinder.</p>`,
      viz: { type: "plane3d", opts: { mode: "tour" } },
      kdr: { k: "State the engine, fuel, oil and flap facts for your trainer.", d: "Find each item on the airplane: oil dipstick, fuel caps and drains, flap lever and indicator.", r: "Wrong fuel grade or low oil are preflight catches, not in-flight discoveries.", codes: "PA.I.G.K1c, PA.I.G.K1e" } },
    { id: "engine", label: "Inside the engine · PHAK 7", title: "How a reciprocating engine works",
      first: { more: "What turns the propeller?", text: `Follow one piston through <strong>two turns of the crankshaft</strong>. Choose each stroke in order. Which one drives the crankshaft? Then open <strong>Combustion</strong> and compare a normal burn with detonation.` },
      body: `<p>In a <strong>[[reciprocating engine]]</strong>, pistons move back and forth. A connecting rod links each piston to the crankshaft. The crankshaft turns the propeller. On this Skyhawk, four cylinders share the work.</p>
      <ol><li><strong>Intake.</strong> The intake valve opens. The piston moves away from the cylinder head and draws in air and fuel.</li>
      <li><strong>Compression.</strong> The piston moves back toward the head, squeezing the mixture with both valves closed. The spark plugs fire near the end of this stroke.</li>
      <li><strong>Power.</strong> The burning gases expand and push the piston away from the head. This is the stroke that drives the crankshaft.</li>
      <li><strong>Exhaust.</strong> The exhaust valve opens. The returning piston pushes the spent gases out. <span class="src">PHAK 7</span></li></ol>
      <h3>Why two spark plugs?</h3>
      <p>Each cylinder has two plugs. Separate [[magnetos]] fire them. Two sparks help the mixture burn evenly, and one ignition system can keep the engine running if the other fails. During run-up, the magneto check tests each system separately. <span class="src">PHAK 7</span></p>
      <h3>Two ways a burn can go wrong</h3>
      <p>In a <strong>normal burn</strong>, a flame spreads from each spark plug. Pressure builds smoothly. In <strong>detonation</strong>, part of the unburned mixture ignites abruptly after the spark. In <strong>preignition</strong>, a hot spot ignites the mixture before the spark. Both can damage the engine. <span class="src">PHAK 7</span></p>`,
      viz: [{ type: "engine4" }, { type: "combustion" }],
      kdr: { k: "Name the four strokes and say why the engine has two magnetos.", d: "During the run-up magneto check, watch for a smooth, small RPM drop on each magneto.", r: "Detonation and preignition can wreck an engine. Use the right fuel and keep the engine cool.", codes: "PA.I.G.K1c" } },
    { id: "axes", label: "Axes of flight · PHAK 3", title: "The three axes of flight",
      first: { more: "Follow all three axes", text: `Picture three lines through the airplane. The ailerons <strong>roll</strong> the wings about the nose-to-tail line. The elevator changes <strong>pitch</strong>, raising or lowering the nose about a line through the wingtips. The rudder <strong>yaws</strong> the nose left or right about a vertical line. Try the same input parked and in flight. Which part moves first?` },
      body: `<p>An airplane moves in three dimensions, and every movement is a rotation about one or more of three axes. All three pass through the <strong>[[center of gravity]]</strong> (CG). <span class="src">PHAK 3</span></p>
      <ul><li><strong>[[Longitudinal axis]]</strong>, nose to tail. Movement about it is <strong>[[roll|Roll]]</strong>, controlled by the [[ailerons|Ailerons]].</li>
      <li><strong>[[Lateral axis]]</strong>, wingtip to wingtip. Movement about it is <strong>[[pitch|Pitch]]</strong>, controlled by the [[elevator|Elevator]].</li>
      <li><strong>[[Vertical axis]]</strong>, top to bottom. Movement about it is <strong>[[yaw]]</strong>, controlled by the [[rudder|Rudder]].</li></ul>
      <p>A useful way to remember it: the control surface that moves about an axis is the one farthest from it. The [[ailerons|Ailerons]] at the wingtips [[roll|Roll]] about the axis running down the middle of the [[fuselage|Fuselage]].</p>`,
      viz: { type: "axes" },
      kdr: { k: "Name each axis, the motion about it and the control that produces it.", d: "Describe which way the airplane moves for each control input.", r: "Confusing roll and yaw leads to uncoordinated flight, the setup for a stall-spin.", codes: "PA.I.G.K1a" } },
    { id: "cert", label: "The system · PHAK 1 · 14 CFR 61", title: "How you earn a pilot certificate",
      first: { more: "Your path to a certificate", text: `You can take lessons before you’re old enough to solo. For an airplane, the minimum age for a student pilot certificate is <strong>16</strong>. Age alone won’t get you into the left seat by yourself. Ask your instructor what you need to demonstrate, which endorsements apply and what limits to observe on your first solo.` },
      body: `<p>Ask your instructor to show you the plan for your training. Under <strong>[[Part 61]]</strong>, an instructor can build an individual sequence. A certificated <strong>[[Part 141]]</strong> pilot school follows an FAA-approved course outline for that program, with stage checks and a final evaluation.</p>
      <p>Compare two single-engine airplane routes. The usual § 61.109(a) path calls for at least <strong>40 hours</strong> of flight time. The approved private airplane course in Part 141 Appendix B has separate minimums of <strong>35 hours of ground training</strong> and <strong>35 hours of flight training</strong>. These are minimums. Actual training time depends on proficiency. <span class="src">14 CFR 61.109(a) · Part 141 Appendix B §§ 3, 4, 6</span></p>
      <p>Squawk School is independent study. Use the practice checks to discover what to work on. Only an authorized instructor can evaluate you for solo and provide the necessary training and endorsements. <a href="#/lesson/rg1/solo">Review the solo requirements →</a></p>
      <h4>The milestones</h4>
      <ul><li><strong>Student pilot certificate.</strong> You must be at least 16 and able to read, speak, write and understand English. <span class="src">14 CFR 61.83</span></li>
      <li><strong>Pre-solo knowledge test and solo [[endorsement|Endorsement]].</strong> Before solo you pass a knowledge test given by your instructor on Parts 61 and 91, local airspace and procedures, and your airplane. Your instructor reviews every miss with you. The [[endorsement|Endorsement]] to solo a make and model must be dated within the preceding 90 days. <span class="src">14 CFR 61.87</span></li>
      <li><strong>Private pilot certificate.</strong> You must be at least 17, read, speak, write and understand English, receive the required training and instructor endorsements for the knowledge and practical tests, pass the knowledge test, meet the experience requirements and pass the practical test. <span class="src">14 CFR 61.103</span> Under Part 61, for a single-engine airplane: at least 40 hours, including 20 hours of instruction and 10 hours of solo. <span class="src">14 CFR 61.109(a)</span></li></ul>
      <p>To exercise private pilot privileges in the usual training airplane, you generally need an appropriate medical certificate, or [[BasicMed]] if you meet its eligibility and operating conditions. <span class="src">14 CFR 61.23, 61.113(i)</span></p>
      <h4>The standard you are held to</h4>
      <p>The practical test is graded against the <strong>[[Airman Certification Standards]]</strong> (ACS), currently FAA-S-ACS-6C for private pilot airplane. Every task lists what you must <strong>know</strong> (knowledge), how you <strong>manage the risk</strong> (risk management), and what you must <strong>do</strong> (skills). This course tags each section with the matching ACS elements.</p>`,
      viz: { type: "pilotpath", after: "p:nth-of-type(2)" },
      body2: `<p><strong>Can a friend come on your first solo?</strong> No. As a student pilot acting as pilot in command, you can’t carry a passenger. A solo endorsement doesn’t change that. <span class="src">14 CFR 61.89(a)(1)</span></p>`,
      kdr: { k: "Eligibility for student and private certificates, and what the ACS is.", d: "Get your student pilot certificate early, through IACRA with your instructor.", r: "Currency is not proficiency. Meeting minimums does not make you ready.", codes: "PA.I.A.K1, PA.I.A.R1" } },
    { id: "scn", label: "Flight decisions", title: "Would you take this airplane?",
      body: `<p>Before you get in, decide whether a missing document or a broken light changes the flight.</p>`,
      viz: { type: "scenario", opts: { set: "gl1" } },
      kdr: { k: "Airworthiness decisions: inoperative equipment and required documents.", d: "Decide go or no-go from 91.205, 91.213 and the papers on board.", r: "Flying with required equipment inoperative.", codes: ["PA.II.B.R2", "PA.II.A.R2"] } },
  ],
};
