import rev from "../lessons/rev/ad1.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "ad1-01": {
    "Illness, Medical class, Sleep, Alcohol, Fuel, Emotion": "A medical certificate can be current while cold medicine makes you drowsy. Check Medication and Stress today. Sleep belongs in your Fatigue check, and the airplane’s fuel gets a separate preflight check.",
    "Injury, Medication, Stress, Altitude, Fatigue, Energy": "Keep the questions personal and current. Are you ill? Have you had alcohol? Are you emotionally upset? Those three checks belong alongside Medication, Stress and Fatigue in the handbook’s version.",
    "Illness, Meals, Sleep, Alcohol, Fitness, Experience": "Meals and experience matter elsewhere in your planning. For IMSAFE, M prompts a medicine check and S asks about stress. How well you slept helps assess fatigue. Finish with your emotional state."
  },
  "ad1-02": {
    "It only affects pilots during an emergency": "Stress can reach the cockpit before anything goes wrong. A work deadline can keep pulling your attention away from the weather briefing. If you can’t concentrate on the flight, postpone it.",
    "It keeps your attention spread across tasks": "Stress can focus attention so tightly on making a meeting that you miss a worsening forecast. Ask whether the same weather would look acceptable without the deadline."
  },
  "ad1-03": {
    "The time has passed, so a low-altitude flight is fine": "Staying low won’t restore judgment or coordination impaired by a hangover. Ten hours clears the eight-hour time restriction only. Wait until you’ve fully recovered and meet the separate influence and concentration rules.",
    "A reading below 0.04 would establish fitness to fly": "A blood or breath reading below 0.04 answers just the concentration question. The eight-hour minimum and the ban on serving under the influence apply separately. With a hangover, wait until you’re fit.",
    "The rule requires another fourteen hours in every case": "Another fourteen hours would make 24. The AIM suggests allowing 12 to 24 hours or more depending on how much you drank. Eight hours is the regulatory minimum. Stay grounded until fully fit and legal."
  },
  "ad1-04": {
    "It peaks only after the last landing of the day": "A poor night’s sleep can affect the first preflight check. You might skip a step and feel sure you did it. If you keep losing your place, stop and rest before flying.",
    "It can be measured accurately from total flight time": "The logbook leaves out lost sleep and hours spent awake before takeoff. Fatigue can also weaken your judgment about your own performance. Repeated mistakes deserve attention even on a short flight."
  },
  "ad1-05": {
    "Environment, external pressures, pilot, aircraft": "Imagine the appointment gets canceled. The pressure to arrive on time disappears, but the clouds stay put. That separates External pressures from Environment. Fatigue and the battery still belong to Pilot and Aircraft.",
    "External pressures, environment, aircraft, pilot": "Pair the last two concerns with what needs attention. Fatigue calls for pilot rest. A weak battery needs attention on the aircraft. The deadline and ceiling are still external pressure and weather.",
    "Pilot, environment, external pressures, aircraft": "You feel both the deadline and the fatigue, so try removing the appointment. The pressure eases, but you’re still tired. That puts the deadline under External pressures and fatigue under Pilot."
  },
  "ad1-06": {
    "Strong gusts across the landing runway": "Gusts are part of the flight environment. The dinner promise adds pressure to accept those gusts. Call home before leaving and agree on what you’ll do if you need to land elsewhere.",
    "A sudden change in the engine’s oil use": "A jump in oil use is an aircraft concern to resolve before departure. The dinner promise is an external pressure because it can tempt you to hurry past that check."
  },
  "ad1-08": {
    "Raise your limit to match the demonstrated value": "The 172S handbook tells you what a test pilot demonstrated at 15 knots. Today’s 12-knot crosswind exceeds your personal limit by 2 knots. Wait or choose a suitable runway with less crosswind.",
    "Accept the crosswind if you plan a low-wing landing": "The wing-low technique helps control drift during a crosswind landing. It doesn’t reduce the 12 knots blowing across this runway. Keep your 10-knot limit and look for a better runway or wait.",
    "Apply your personal limit to gusts alone": "Even if the wind never gusts, the given crosswind component is 12 knots. That alone exceeds your 10-knot limit. Check another suitable runway for a smaller component or wait for conditions to improve."
  },
  "ad1-09": {
    "Invulnerability": "Invulnerability would sound like “I’ll never have the problem that new item covers.” Here the pilot objects to being told what to do. That’s anti-authority. Check what changed and use the approved checklist.",
    "Impulsivity": "Impulsivity is a rush to act. This pilot could spend all afternoon arguing about the checklist and still have the same problem. Resenting the instruction itself points to anti-authority."
  },
  "ad1-10": {
    "It could happen to me.": "“It could happen to me” challenges a feeling of immunity. The impulse here is to act before you’ve identified what’s needed. Keep flying and think through the response in the time available.",
    "Taking chances is foolish.": "A warning about taking chances speaks to someone trying to prove their skill. For an impulsive reach toward a switch, think first. Identify the problem and carry out any trained immediate actions promptly.",
    "Follow the rules.": "Following the rules counters resistance to authority. You can want to follow every rule and still rush into the wrong procedure. Take the time available to make sure you’ve identified the problem."
  },
  "ad1-11": {
    "Anti-authority": "Someone resisting a restriction might say “Nobody tells me where to fly.” This pilot accepts that low cloud catches people, then makes a personal exception. That’s invulnerability. Plan a way out for yourself too.",
    "Resignation": "Resignation sounds like having no way out. This pilot thinks they’ll never need one. Counter invulnerability by picking a point to turn back while the route behind you is still clear."
  },
  "ad1-12": {
    "Invulnerability": "Invulnerability sounds like believing the clouds will never catch you. Here the pilot doubts any action will help. That’s resignation. Look for a safe way back while the route behind you is still open.",
    "Impulsivity": "Impulsivity is the urge to act before weighing options. This pilot has stopped looking for options altogether. Counter resignation by identifying a safe place to turn back or land before the ceiling drops further."
  },
  "ad1-13": {
    "I should slow down my decision because I tend to act too quickly.": "Slowing down can help when you’re acting on impulse. Here the pilot has given up on acting at all. Break that resignation by naming a safe option now, before the way back closes.",
    "I have no need to prove my ability to the other pilots.": "Taking the audience out of the decision helps with the urge to show off. This pilot feels powerless. Counter resignation by identifying what you still control, such as turning back along a clear route."
  },
  "ad1-14": {
    "I can still make a difference in the outcome": "Reminding yourself you can change the outcome helps with resignation. This pilot already feels capable and wants an audience. Counter the macho attitude by sticking to the same crosswind limit you’d use alone.",
    "I need to slow down before I act": "A pilot could plan a risky demonstration quite slowly. The motive is the clue to the macho attitude. Let go of the need to impress friends and pick a runway within your limits."
  },
  "ad1-15": {
    "The dose and when the congestion eased": "Could you fly safely without the tablet? Relief can hide an illness that still makes flying unsafe. Check each ingredient. FAA guidance calls for at least 48 hours after first use with no side effects. Some drugs require longer.",
    "The package warnings and whether you feel awake": "You can feel awake while a medicine impairs judgment. Check the illness and every active ingredient. For a new medicine, wait at least 48 hours with no side effects. Some drugs require longer or rule out flying.",
    "The symptoms and how well you slept": "Sleep belongs under fatigue. Start with illness and medication. Congestion can block your ears on descent. Check each ingredient and allow at least 48 hours after first use without side effects. Ask an aviation medical examiner about any uncertainty."
  },
  "ad1-16": {
    "It decreases vulnerability": "Alcohol makes a pilot more susceptible to low oxygen and can also impair judgment. That combination makes it harder to recognize trouble. Stay on the ground until fully fit and all alcohol restrictions are met.",
    "It leaves vulnerability unchanged": "The two pilots breathe air at the same pressure, but their responses can differ. Alcohol increases susceptibility to hypoxia at a given cabin altitude. Even after eight hours, a hangover can leave a pilot unfit."
  },
  "ad1-17": {
    "Load the route before the passenger arrives at the airport": "Entering the route early frees up attention before departure. The wedding guest still depends on you to get there. Arrange another ride in advance so you can cancel without stranding them.",
    "Review the runway length for the destination again": "Checking runway length tells you more about landing options. It leaves the same pressure to get to the wedding. A confirmed ride gives your passenger a way there even if the airplane stays parked.",
    "Ask the passenger to monitor progress against the schedule": "A running countdown can make every weather delay feel harder to accept. Put the passenger’s schedule to better use before flight. Work out when they’d need to leave by car and book that ride."
  },
  "ad1-18": {
    "Pilot": "Your mountain flying experience belongs under Pilot. Even with a different pilot at the controls, the valley walls, cloud base and runway length would be the same. All three describe the flight environment.",
    "Aircraft": "Separate runway available from runway required. The short pavement, nearby terrain and low cloud describe the environment. Use the Aircraft check to find how much pavement this airplane needs in those conditions.",
    "External pressures": "A promise to meet someone there would add external pressure. The valley, weather and runway are hazards in the environment, even if nobody is waiting for you."
  },
  "ad1-19": {
    "Remember that this type of failure could happen to anyone": "Reminding yourself a failure is possible counters invulnerability. Here your hand is moving before you know which system needs attention. Keep flying, identify the alert and promptly follow the procedure for it.",
    "Think about what the other pilots would do if they saw this": "Guessing what other pilots would do leaves the light unidentified. Break the impulse to move a switch. Maintain control, read the alert and take the prescribed actions, including any urgent ones without delay."
  },
  "ad1-20": {
    "I don’t have to prove anything to the passenger.": "Trying to impress a passenger would point to the macho attitude. The pilot is relying on an uneventful history instead. Challenge that sense of immunity by verifying how much usable fuel is aboard today.",
    "I can still change how the flight turns out.": "A pilot who has given up might need a reminder that action still matters. This one sees no personal risk. Counter invulnerability by admitting you could run short and checking the fuel now.",
    "I don’t have to rush because others are waiting.": "Even with an empty ramp and all day to fly, this pilot might skip the check. The trap is believing past success guarantees today’s fuel. Think “It could happen to me” and verify the quantity."
  }
};

export default applyFeedback(notes, rev);
