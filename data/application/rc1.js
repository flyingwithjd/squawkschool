import rev from "../lessons/rev/rc1.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "rc1-02": ["You’re Skyhawk N7426J. Ground shortened your identification to “Skyhawk Two Six Juliet.” How should you identify yourself on the first call to Tower?","“Skyhawk Seven Four Two Six Juliet”","“Skyhawk Two Six Juliet”","The new controller needs an unambiguous identification. Return to the full callsign for first contact. Let that controller initiate any shortening and watch for similar callsigns.","AIM 4-2-3, 4-2-4"],
  "rc1-13": ["Two airports share a CTAF. You’re announcing a full-stop landing at Lake. A pilot tuning in late hears only the end of your call. Which ending helps them place you?","“…full stop Runway Two Seven, Lake.”","“…full stop Runway Two Seven, Five Hotel Lima.”","Give the airport name at both ends of a self-announce call. A pilot who missed your opening may hear the closing name. Nearby airports can share a frequency and a runway number.","AIM 4-1-9"],
  "rc1-16": ["You copied a heading clearly, but flying it would put you in cloud on a VFR flight. Which reply explains what you need?","“Unable due weather. Request another heading.”","“Say again heading. We have weather ahead.”","Include your call sign. Use “say again” when you missed the instruction. Here you heard it and cannot safely comply. Tell ATC promptly, maintain VFR and arrange an alternative.","14 CFR 91.123 · AIM 4-2"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "rc1-01": ["On a recording, your routine call covers another pilot’s readback of an assigned altitude. What could the controller have missed, and when would your call fit?","The pilot might have repeated the wrong altitude. Listen until the controller and pilot have finished, including any correction, then make your call when the frequency is clear."],
  "rc1-02": ["After landing at Pine, Skyhawk 62B is clear of Runway 21 on Charlie. How would you first call Ground for taxi to the north ramp?","“Pine Ground, Skyhawk Six Two Bravo, clear of Runway Two One on Charlie, request taxi to the north ramp.” Ground can identify you, locate you and plan your route.","AIM 4-2-3, 4-3-18"],
  "rc1-03": ["Two trainers are registered N62MN and N62NM. How would you spell the last two letters of each so a listener can tell them apart?","Use “Mike November” for MN and “November Mike” for NM. The distinct words keep the order clear when static makes the individual letters sound alike."],
  "rc1-04": ["A Skyhawk’s registration ends in 909. What should the last three digits sound like on a noisy frequency?","“Niner zero niner.” Give each 9 its second syllable. That extra sound helps the listener pick out both nines in the string."],
  "rc1-05": ["A pilot reports “descending through one two thousand six hundred.” Your partner writes 2,600 ft. What altitude should go in the log?","12,600 ft. Both digits before “thousand” belong together. For 2,600 ft the report would start with just “two thousand.”"],
  "rc1-06": ["A U.S. Ground frequency appears as 121.700 on your radio. How would you read back the frequency without the extra zeros?","“One two one point seven.” Say each digit separately and use “point” in FAA phraseology. The two zeros after the seven leave the frequency unchanged."],
  "rc1-07": ["ATC assigns “heading two seven zero.” In a crosswind your nose points 270° magnetic and GPS shows a 278° magnetic track. What should you change?","Keep the 270° magnetic heading. ATC assigned the direction of the nose and would specify a true heading explicitly. Wind can carry you along a different track."],
  "rc1-08": ["Your club has two Skyhawks, N614PM and N624PM. How would you identify the second one by model on first contact?","“Skyhawk Six Two Four Papa Mike.” The model replaces November. Keeping every remaining digit and letter lets the controller hear the one digit that distinguishes these airplanes."],
  "rc1-09": ["Approach used “Skyhawk Four Bravo Lima” for N624BL. How should you identify yourself on first contact with the new controller at Center?","“Skyhawk Six Two Four Bravo Lima.” The shorter version was for calls to Approach. Use your full identification until the new controller initiates an abbreviation and there’s no risk of confusion.","AIM 4-2-3, 4-2-4"],
  "rc1-10": ["It’s Monday at 1930 local, five hours behind UTC. If a U.S. controller gives the time without naming a zone, what time and day should you expect?","0030 Tuesday. Add five hours to reach UTC and advance the day when you cross midnight. U.S. controllers use that 24-hour clock unless they specify another time zone."],
  "rc1-11": ["Skyhawk 47B is ten miles west of Pine at 3,000 ft MSL, inbound to land. What would a first self-announcement sound like?","“Pine traffic, Skyhawk Four Seven Bravo, one zero miles west, three thousand, inbound for landing, Pine.” Distance, direction and altitude give other pilots a place to look."],
  "rc1-12": ["Skyhawk 62D is departing Runway 18 straight out at Oak Hill on a shared CTAF. How would you open and close that call?","Open with “Oak Hill traffic” and close with “Oak Hill.” Put your identification, runway and plan between them. Pilots at another field can recognize either end of the transmission."],
  "rc1-13": ["CTAF has been quiet, but a trainer is waiting at Cedar. What should it hear as Skyhawk 71K turns left base for a touch-and-go on Runway 26?","“Cedar traffic, Skyhawk Seven One Kilo, turning left base Runway Two Six, touch-and-go, Cedar.” The pilot can now anticipate another departure after touchdown. Keep looking even if nobody replies."],
  "rc1-14": ["At a nontowered field, you announced before taxi and spent ten minutes in the run-up area. When would you normally call again, and why?","Before entering the runway, announce the runway number and departure plan. Pilots who arrived during your run-up missed the taxi call. Check the runway and approach for traffic before entering."],
  "rc1-15": ["Skyhawk 62J’s receiver fails eight miles east of Pine at 2,500 ft. After checking the traffic flow from outside Class D, how could you ask Tower for landing assistance?","“Pine Tower, Skyhawk Six Two Juliett, eight miles east, two thousand five hundred, receiver inoperative, inbound to land, request light signals.” Tower can hear you. A steady green directed at you in flight clears you to land.","AIM 4-2-13 · 14 CFR 91.125, 91.129(d)(2)"],
  "rc1-16": ["You missed part of the handoff frequency, but the digits you heard match the standby display. What should Skyhawk 81M say before swapping?","“Say again frequency, Skyhawk Eight One Mike.” Stay on the working channel until you’ve confirmed the whole frequency. A partial match could still put you on the wrong channel."],
  "rc1-17": ["You’re VFR in Skyhawk 46P at 3,000 ft when ATC assigns a climb to 4,500 ft that would take you into cloud. How would you respond?","“Skyhawk Four Six Papa, unable climb due to clouds, request to maintain three thousand.” You heard the instruction clearly. Tell ATC why you need a change and arrange one promptly while maintaining VFR."],
  "rc1-18": ["A student reads Runway 35 as “thirty-five.” How would you pronounce the runway number using the FAA table?","“Runway Tree Fife.” Say each digit on its own. The table gives TREE for 3 and FIFE for 5 to help the sounds carry over the radio."],
  "rc1-19": ["After landing, a pilot reports clear on CTAF as soon as the wheels reach taxiway pavement. What would you look for at a marked exit?","Check that every part of the airplane has passed the runway holding position marking. The tires can be on taxiway pavement while the tail still occupies the protected area."],
  "rc1-20": ["The weather frequency is in COM 2 standby and only COM 1 audio is selected. What would you change to hear the weather?","Make the weather frequency active on COM 2 and select its receive audio. Check the volume too. You need both the right channel and a path from that receiver to your headset."],
  "rc1t-01": ["A minute after Approach hands you off, Center still hasn’t answered. If the frequency, volume and audio selections check out, how could the previous frequency help?","Recontact Approach for another frequency or instructions. That controller handled your transfer and can help restore contact. Keep listening to Center too if your equipment and workload allow."],
  "rc1t-02": ["After a VFR radio failure in flight, you meet basic VFR minimums and keep the Class D tower in sight. Does a flashing green signal clear you to land?","Flashing green means return for landing. Keep watching for a steady green directed at you in flight. That supplies the landing clearance you still need.","14 CFR 91.125, 91.129(d)(2) · AIM 4-2-13"],
  "rc1t-03": ["Tower knows your receiver failed and you’ve requested light signals. Four miles out on a VFR arrival, how can your working transmitter still help?","Report your position now. If flying a full pattern, report again on downwind or turning base. Those updates help Tower track you. Keep watching for light signals and get landing clearance."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["rc1/tech","worked","Busy frequency",["rc1-01"],{"initial":0}],
  ["rc1/tech","worked","Make a first call",["rc1-02"],{"initial":1}],
  ["rc1/phon","radio","Mike or November?",["rc1-03"],{"draft":{"tail":"N62MN"}}],
  ["rc1/phon","radio","The digits in N909",["rc1-04"],{"draft":{"tail":"N909"}}],
  ["rc1/tech","handoff","Tower hands you off to Ground",["rc1-06"],{"draft":{"handoff":{"i":1}}}],
  ["rc1/phon","radio","Use the model in the call sign",["rc1-08"],{"draft":{"tail":"N624PM","useType":true}}],
  ["rc1/tech","handoff","First contact after a handoff",["rc1-09"],{"draft":{"handoff":{"i":2}}}],
  ["rc1/call","radio","The inbound call",["rc1-11"],{"draft":{"leg":"in","tail":"N47B"}}],
  ["rc1/call","radio","Announce a departure",["rc1-12"],{"draft":{"leg":"dep","tail":"N62D"}}],
  ["rc1/call","radio","Turning base",["rc1-13"],{"draft":{"leg":"base","tail":"N71K"}}],
  ["rc1/call","radio","Before entering the runway",["rc1-14"],{"draft":{"leg":"dep"}}],
  ["rc1/lost","lightgun","Tower’s light signals",["rc1-15"],{"draft":{"state":{"where":"air","k":"sg"}}}],
  ["gl4/radar","worked","An unclear handoff",["rc1-16"],{"initial":1}],
  ["gl8/atcwx","worked","Unable due to weather",["rc1-17"],{"initial":2}],
  ["rc1/phon","radio","The sounds of 3 and 5",["rc1-18"],{"draft":{"tail":"35"}}],
  ["ap3/hold","holdmarks","Is the tail clear?",["rc1-19"],{"initial":{"exit":"mains"}}],
  ["rc1/lost","lightgun","Flashing green in flight",["rc1t-02"],{"draft":{"state":{"where":"air","k":"fg"}}}],
];

applyPractice({ comparisons, entries, situations }, rev);
