// [transmission or context, question, preferred response, distractor, rationale]
export const lessons = [
  ["First calls","4_2",[
    ["Skyhawk eight three one Foxtrot Whiskey, contact tower one one eight point one.","Which frequency did you hear?","118.1","118.01","Read back the frequency with your identification before switching."],
    ["November seven two Juliet Delta.","Which tail number did you hear?","N72JD","N72GD","Juliett represents J. Golf represents G."],
    ["Runway two eight left, wind two nine zero at eight.","Which runway was named?","28L","29L","The second number gives wind direction."],
    ["Squawk Regional information Echo. Wind two eight zero at seven. Altimeter three zero zero four.","Which ATIS code should you report?","Echo","30.04","The letter identifies the edition. The last four digits are the altimeter setting."],
    ["Two pilots are still exchanging a readback.","You have a routine request. What now?","Listen for a break","Key the mic immediately","Allow the exchange to finish before transmitting."],
    ["You just switched to a new controller.","How should you identify yourself on initial contact?","Full aircraft identification","Last three characters only","Let ATC initiate an abbreviation after contact. Use full identification if callsigns sound alike."],
  ]],
  ["Pattern judgment","4_1",[
    ["Lakeside traffic, Mooney seven seven X-ray, turning final runway three zero, Lakeside.","You are at Twin Star on the same CTAF. Where is this traffic reporting?","Lakeside","Twin Star","Multiple fields can use one frequency. Listen for the name at both ends."],
    ["Twin Star traffic, yellow Cub on final three zero, Twin Star.","You are holding short and see the Cub on short final. What now?","Wait clear and monitor","Depart immediately","A departure announcement gives no priority over landing traffic."],
    ["You have announced inbound twice. The frequency is quiet.","What does the silence tell you?","Traffic may still be present","The pattern is empty","Continue looking outside. Some aircraft may have no radio."],
    ["The airport diagram shows right traffic for runway three zero.","Which base call matches that circuit?","Right base three zero","Left base three zero","Use the published pattern for this runway."],
    ["The aircraft ahead remains on the runway as you approach the threshold. A safe landing is no longer possible.","What is your priority?","Go around and announce when able","Continue because you called final","Fly the airplane first. Communicate your change of plan when workload permits."],
    ["Twin Star traffic, Vision Jet eight two Victor, five miles straight in runway three zero, Twin Star.","On downwind you cannot locate the Vision Jet. What should you report?","Your actual position and intentions","Traffic in sight","Be honest about visual contact. Clarify positions and maintain spacing."],
    ["Your main wheels have crossed the runway holding position marking. The tail is still behind it.","Can you announce clear of the runway?","Wait until entirely clear","Yes, the wheels are clear","Check that the entire aircraft has passed the applicable holding position marking."],
  ]],
  ["Ground & tower","4_3",[
    ["Skyhawk eight three one Foxtrot Whiskey, runway two eight left, taxi via Bravo, Foxtrot, hold short of runway two eight right.","Where must you stop?","Before 28R","Before 28L only","The destination runway and the hold-short runway are different. Read back the restriction."],
    ["Runway two eight right, line up and wait.","What remains outstanding?","Takeoff clearance","Permission to line up","Line up and wait does not authorize takeoff."],
    ["Skyhawk eight three one Foxtrot Whiskey, continue, traffic departing.","Do you have a landing clearance?","No, verify before landing","Yes, continue means cleared","Continue the approach as instructed. Resolve missing clearance in time to go around."],
    ["Skyhawk eight three one Foxtrot Whiskey, runway two eight right, cleared for the option.","Is a full stop among the options?","Yes","Touch-and-go only","The option can include a full stop, touch-and-go, stop-and-go, low approach or missed approach. Advise of expected delay."],
    ["Ground gave a taxi route that you cannot trace on the diagram.","What should you request while safely stopped?","Progressive taxi","A takeoff clearance","Ask for step-by-step assistance before proceeding."],
    ["Tower requests a short approach. You cannot safely comply.","How do you respond?","Unable short approach","Accept to avoid a delay","Advise Tower promptly so the controller can adjust sequencing."],
    ["Skyhawk one Foxtrot Whiskey, extend downwind, I will call your base.","When should you turn base under this instruction?","When Tower calls it","At your normal turning point","If spacing or safety becomes a concern, advise Tower immediately."],
    ["Runway two eight left, taxi via Bravo, Foxtrot. Hold short runway two eight right.","What route did Ground assign?","Bravo then Foxtrot","Foxtrot then Bravo","Read the route in order and verify it on the diagram."],
  ]],
  ["Airspace","3_2",[
    ["Aircraft calling Liberty Tower, standby.","You are outside Class D. Have you established two-way communications?","No, stay outside","Yes, Tower answered","No aircraft identification was used."],
    ["Skyhawk eight three one Foxtrot Whiskey, Liberty Tower, standby.","You are that aircraft. Is two-way communication established for Class D?","Yes","No","Tower used your callsign. Comply with any restrictions and all other entry requirements."],
    ["Skyhawk eight three one Foxtrot Whiskey, remain outside Class Charlie and standby.","You heard your callsign. Can you enter?","Remain outside","Enter now","The explicit restriction applies even though two-way communications exist."],
    ["Skyhawk eight three one Foxtrot Whiskey, radar contact.","You are approaching Class B on a routine VFR flight. May you enter on that message?","Wait for an explicit Bravo clearance","Enter because you are identified","Radar contact alone does not authorize Class B entry."],
    ["Skyhawk eight three one Foxtrot Whiskey, cleared into the Bravo, maintain four thousand.","Which restriction travels with the clearance?","Maintain 4,000","Altitude at pilot discretion","Read back the clearance and altitude. Request an amendment if unable."],
    ["The Class C shelf on your chart begins above your current altitude.","How do you determine the boundary for a climb?","Check the charted floor and lateral limits","Assume every shelf starts at five miles","Class C areas are individually tailored. Establish required communications before entry."],
  ]],
  ["En route","4_4",[
    ["Skyhawk eight three one Foxtrot Whiskey, fly heading two four zero, maintain five thousand five hundred.","What numbers go in the readback?","240 and 5,500","240 and 5,000","Repeat the assigned heading and altitude with aircraft identification."],
    ["Skyhawk eight three one Foxtrot Whiskey, squawk four two six three.","Which code did Approach assign?","4263","4623","Copy the digits in order. Ask again if any digit is uncertain."],
    ["Skyhawk eight three one Foxtrot Whiskey, contact Approach one two four point six.","Which frequency is next?","124.6","142.6","Acknowledge the handoff before changing frequency."],
    ["Traffic eleven o’clock, two miles, opposite direction. You have yet to see it.","What is accurate?","Negative contact, looking","Traffic in sight","Report visual contact only when you actually see the traffic."],
    ["You heard the heading but missed the assigned altitude.","What should you request?","Say again altitude","Guess from the previous clearance","Ask for the missing portion before acting on uncertain information."],
    ["Skyhawk nine two one Foxtrot Whiskey, descend and maintain three thousand.","You are Skyhawk 831FW. What should you do?","Keep your assignment and clarify if unsure","Descend because the suffix matches","The complete identification differs. Use your full callsign to resolve doubt."],
  ]],
  ["Abnormal situations","6_1",[
    ["An unexpected problem is taking all your attention. ATC asks a routine question.","What takes priority?","Maintain aircraft control","Finish a perfect readback","Aviate first. Communicate when able and ask for help early."],
    ["Visibility is deteriorating and you are unsure of your position.","What should you communicate?","State the problem and request assistance early","Wait until the situation is critical","Give an honest account of your situation while you still have options."],
    ["A passenger has a serious medical problem. You need immediate priority.","Which call best communicates the situation?","Declare the emergency and state what help you need","Make a routine request without mentioning the problem","Plain language is appropriate. Identify the aircraft, describe the emergency and tell ATC your intentions."],
    ["A controller issues an instruction that you cannot safely follow during an emergency.","How should you respond when able?","Say unable and explain your intentions","Accept without mentioning the conflict","Communicate your limitations so ATC can assist."],
    ["You need immediate help but cannot remember the standard distress message.","What should you do?","Explain the emergency in plain language now","Wait until you recall every item","Prioritize control and a clear request for assistance. Add details as workload allows."],
  ]],
  ["Build a traffic picture","4_1",[
    ["Twin Star traffic, Skyhawk five two Delta, ten miles northeast at four thousand five hundred, inbound for right downwind runway three zero, Twin Star.","Where should you look for this aircraft?","Northeast of the field","On downwind already","Inbound for downwind describes the plan. The aircraft is still ten miles away."],
    ["Twin Star traffic, Cherokee three Alfa, right base runway three zero, full stop, Twin Star.","You are holding short. Which arrival leg comes next for the Cherokee?","Final","Downwind","The Cherokee is turning toward the extended runway centerline. Keep watching for it."],
    ["Lakeside traffic, Skyhawk four Tango, departing runway three zero, Lakeside.","You are at Twin Star. Did that pilot announce a departure at your airport?","No, that was Lakeside","Yes, the runway number matches","Shared frequencies make the airport name important at both ends of the call."],
    ["Twin Star traffic, yellow Cub, going around runway three zero, Twin Star.","Is the Cub clear of the runway on a taxiway?","No, look for climbing traffic","Yes, it has exited","A go-around puts the aircraft back into the air. Continue scanning."],
    ["Twin Star traffic, Bonanza four four Bravo, three miles straight in runway three zero, Twin Star.","You are on downwind. What should you do with that report?","Locate the traffic and plan spacing","Assume the Bonanza will give way","Use the position report to find the aircraft and avoid a conflict. A radio call alone does not establish priority."]
  ]],
  ["Changes on frequency","4_3",[
    ["Skyhawk five six two November Delta, traffic, helicopter off your left wing, correction, off your right wing, westbound.","You’re on downwind at Liberty. Where did Tower place the helicopter?","Off your right wing","Off your left wing","The correction replaces the first bearing. Look to the right and keep scanning for the westbound helicopter."],
    ["Skyhawk six zero two Sierra Bravo, turn left when able, contact Ground point seven.","You’re rolling out at International. Charlie is next. Which exit did Tower assign?","The next suitable left exit","Charlie specifically","Use the first left taxiway you can safely make. Once clear of the runway, contact Ground on 121.7."],
    ["Skyhawk seven three five Echo Charlie, hold short of runway two eight left, waiting for your IFR release, traffic on a two mile final.","At Squawk Regional, the arrival has just cleared. What can you do now?","Stay short and wait for Tower","Line up behind the arrival","Read back the hold with Runway 28 Left. Even after the landing traffic clears, you need explicit authorization to enter."],
    ["Skyhawk five niner four Romeo Mike, can you make a short approach?","What does Liberty Tower need from you?","Say whether you can accept it","Turn base immediately","Tower is asking about your ability. Say “unable” if you need a normal approach. You still need a landing clearance."],
    ["Twin Star traffic, Cirrus six two Sierra, going around runway three zero, departing to the northwest, Twin Star.","After the go-around, where does the pilot plan to fly?","Northwest, away from the field","Back around the right pattern","The pilot announced a departure after the go-around. Watch the departure path and keep scanning the pattern."],
    ["Skyhawk two seven five Tango Delta, hold position, give way to the helicopter crossing Bravo from left to right.","You’re taxiing on Bravo at Squawk Regional. Where do you stop?","At your current position","At the next intersection","Stop where you are and acknowledge the hold. Wait for Ground to authorize further taxi, even after the helicopter passes."]
  ]],
];
