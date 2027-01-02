import rev from "../lessons/rev/rc1.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "rc1-01": {
    "In the short pause before the other pilot answers": "That pause may be the other pilot looking down at a taxi diagram. Leave time for the readback and any correction so Ground can catch a missed hold short instruction.",
    "As soon as you recognize another callsign": "A different call sign tells you who should answer next. Listen through that pilot’s reply and any correction before making your own request.",
    "During the taxiway names if your call will be short": "Even a short call can cover the one taxiway name the pilot needs. Wait for the readback and let Ground sort out any mix-up before you transmit."
  },
  "rc1-02": {
    "Position, facility, request, callsign": "“At the fuel ramp” means more once the controller knows which airplane is there. Start with the facility and your full call sign. Then give your position and finish with the short request.",
    "Callsign, request, facility, position": "Let the intended controller know to listen before giving your details. Try “Squawk Ground, Skyhawk One Seven Two Sierra Papa, south ramp, ready to taxi.” That puts the airplane’s location before the request."
  },
  "rc1-03": {
    "Mike": "Say M and N aloud, then try Mike and November. The full words are easier to tell apart through static. N172SP starts with November.",
    "Niner": "Niner represents the digit 9. You’re spelling a registration that begins with the letter N, so start with “November” and follow with “One Seven Two Sierra Papa.”",
    "North": "North starts with the right letter, but it’s also a direction a controller might give. Use the standard spelling word November for the N in this registration."
  },
  "rc1-04": {
    "NINE": "Try reading 29 as “two NIN-er.” Hold onto that second syllable. The FAA pronunciation gives the 9 a distinct ending even when more digits follow.",
    "NIN-ty": "The “ty” ending makes one digit sound like ninety. Practice 90 as two separate digits, “NIN-er zero.” The first word alone stands for 9.",
    "NO-vem-ber": "Try spelling the start of a tail number that begins N9. You’ll hear “November” for the letter and “NIN-er” for the digit."
  },
  "rc1-05": {
    "One one five zero zero": "A string of five digits loses the altitude cues. Break 11,500 at the comma. Say “one one thousand” for the first part and “five hundred” for the rest.",
    "Eleven thousand five hundred": "You’ve got the hundreds. Split eleven into the two digits that come before “thousand.” The full report is “one one thousand five hundred.”",
    "Flight level one one five": "U.S. flight level phraseology starts at 18,000 feet MSL. At 11,500 you’re reporting an altitude in feet, so say “one one thousand five hundred.”"
  },
  "rc1-06": {
    "\"One twenty-two eight\"": "Give each 2 its own beat so the controller can check every digit. Say “point” before the 8. Together that’s “one two two point eight.”",
    "\"Twelve twenty-eight\"": "Grouping the digits into pairs hides the location of the decimal point. Follow the radio display one digit at a time and say “one two two point eight.”",
    "\"One two two decimal eight\"": "“Decimal” is the ICAO wording you may hear from other crews. For this domestic FAA readback, keep your digits and change just that word to “point.”"
  },
  "rc1-07": {
    "050° true": "You heard the digits correctly. A controller giving a true heading would add “true.” With no qualifier, point the nose at 050° magnetic.",
    "005° magnetic": "Listen for the position of the five. “Zero zero five” is just east of north. “Zero five zero” puts the five in the tens place, giving 050° magnetic.",
    "005° true": "Keep the two zeros on either side of the five. That gives 050°. The controller would have to add “true” to change the usual magnetic reference."
  },
  "rc1-08": {
    "Skyhawk November One Seven Two Sierra Papa": "When you lead with the model, “Skyhawk” takes the place of “November.” Follow it with everything after the N, “One Seven Two Sierra Papa.”",
    "Skyhawk Two Sierra Papa": "“Skyhawk Two Sierra Papa” can work once this controller shortens it and there’s no similar call sign. First contact needs all of 172SP after “Skyhawk.”",
    "Skyhawk One Seven Two": "Another Skyhawk could have the same first three digits. Keep the “Sierra Papa” on the end so the controller can tell which airplane is calling."
  },
  "rc1-09": {
    "The short form Ground just used": "Ground’s abbreviation worked once you were talking to Ground. Tower is a new contact. Start with your full identification and let that controller shorten it later if there’s no risk of confusion.",
    "Only the aircraft type and runway": "Two Skyhawks could be waiting for the same runway. On the first call to Tower, include your full aircraft identification so the controller can address the right pilot."
  },
  "rc1-10": {
    "The time at the departure airport": "Your watch might still show local time at departure. The controller would say “local” or specify the zone to use that clock. Otherwise use 24-hour UTC.",
    "The destination airport’s local clock": "Crossing a time zone on the way to your destination leaves the controller’s time reference unchanged. Unless another zone is named, use 24-hour UTC, also called Zulu time."
  },
  "rc1-11": {
    "Wait until turning downwind for your first call": "Nine miles south is close to the usual 10-mile first call. Give pilots that direction, your distance, altitude and plans on CTAF now. Update them as you join downwind.",
    "Give your position on the weather broadcast frequency": "Get conditions from the weather broadcast. A pilot departing south may be listening for you on CTAF, so use that channel to report “nine miles south,” your altitude and intentions."
  },
  "rc1-12": {
    "Skyhawk Sierra Papa": "“Sierra Papa” tells listeners something about your airplane. Someone tuning in at “left base” needs to know where to look. Repeat “Squawk Field” at the end.",
    "Runway Two Seven": "Two fields sharing this channel might both have a 27. A pilot who hears only “full stop, Squawk Field” can still tell which airport has an arrival."
  },
  "rc1-13": {
    "Have every aircraft in the vicinity report in turn": "Asking everyone to respond can tie up the shared channel. Give pilots something they can use instead. Name the airport, report your position and plan, then repeat the airport name. Keep scanning.",
    "Confirm the runway is empty based on radio silence": "An airplane with no radio could be turning final. Report your location and intentions, naming the airport at both ends of the call. Look for traffic on the runway and both approaches even if nobody answers."
  },
  "rc1-14": {
    "When lined up and just after takeoff": "A call from the centerline gives a pilot on short final no advance warning that you’re entering. Announce before taxi and again before taking the runway. Check the approach for traffic.",
    "Before taxi and only after beginning the takeoff roll": "Keep the first call. Move the second one earlier so traffic on final hears your departure plans while you’re still short of the runway. Look for conflicts before entering.",
    "On engine start and at pattern altitude": "Listen from startup. Let nearby pilots know before you start taxiing and tell arriving traffic before you take the runway. At pattern altitude both moves are already behind you."
  },
  "rc1-15": {
    "Enter on a straight-in and assume the code tells Tower you intend to land": "7600 signals radio trouble without giving your plan. Identify the flow from outside Delta. Report type, position, altitude, receiver failure and landing intentions. Request light signals. Maintain basic VFR, keep Tower in sight and obtain landing clearance.",
    "Transmit your position once and land if nobody answers": "You’d hear silence even if Tower replied. Determine traffic flow outside Delta. Report the failure and request light signals. Report your position again 3 to 5 miles out. Maintain basic VFR, keep Tower in sight and obtain landing clearance.",
    "Turn off the radio and rely on the transponder for instructions": "The transponder can’t relay Tower’s instructions. Keep your transmitter available. Determine traffic flow from outside Delta, report your position and plans and request light signals. Maintain basic VFR, keep Tower in sight and obtain landing clearance."
  },
  "rc1-16": {
    "“Stand by for frequency”": "“Stand by” asks the controller to wait. To get the number repeated, give your call sign and say “Say again frequency.” Confirm all the digits on the working channel before switching.",
    "“Unable frequency change”": "“Unable” tells ATC you can’t comply. Here you can make the change once you have the whole number. Ask “Say again frequency” with your call sign and verify the reply before switching.",
    "“Roger, changing frequency”": "“Roger” tells the controller you received the whole transmission. Guessing the last digit risks losing contact. Stay on this channel, give your call sign and ask “Say again frequency.”"
  },
  "rc1-17": {
    "“Stand by, checking the weather ahead.”": "“Stand by” asks for time when the controller needs to know right away that the turn is unsafe. Say “Unable due weather,” request another heading and keep the required distance from clouds.",
    "“Roger, we’ll turn when we’re clear of the cloud.”": "“Roger” acknowledges receipt. Choosing your own delay could put you into traffic ATC expected you to avoid. Say “Unable due weather” promptly, ask for a different heading and maintain VFR.",
    "“Say again heading, we have weather ahead.”": "Repeating the heading would leave the same cloud in your path. Tell ATC “Unable due weather, request another heading.” Maintain VFR and use emergency authority if necessary to keep the airplane safe."
  },
  "rc1-18": {
    "Thirty-three": "Read each painted 3 as its own digit. The FAA table gives “tree” for each one, so your runway readback sounds like “Runway tree tree.”",
    "Three hundred thirty": "About 330° describes the magnetic direction you’ll face. The runway designation has only two digits. Say each 3 separately using the FAA pronunciation, “tree tree.”",
    "Three three": "You’ve separated the digits correctly. Try starting each one with a crisp T sound. The pronunciation column in the FAA table gives “tree” for 3."
  },
  "rc1-19": {
    "As soon as the nose crosses the marking": "Imagine looking back from the hold marking toward the runway. Your tail is still on the runway side. Wait until every part of the airplane passes the marking before calling clear.",
    "As soon as the wheels reach taxiway pavement": "The taxiway pavement starts before the hold marking. Your tires can all be on that pavement with the tail still inside the protected area. Report clear after the whole airplane crosses.",
    "When the airplane behind you calls final": "The pilot on final needs to know when you’ve actually vacated the runway. Use your position to time the call. Report clear once the entire airplane is beyond the hold marking."
  },
  "rc1-20": {
    "It’s in standby on COM 2 and you’ve selected COM 2 audio": "You’re listening to the right radio. Its standby window still holds the next frequency. Swap the assigned frequency into active on COM 2 and confirm COM 2 audio is selected.",
    "It’s active on COM 2 and you’re listening to COM 1": "COM 2 is tuned correctly. Now follow the sound to your headset. Select COM 2 receive audio on the panel and check the volume so you can hear the reply.",
    "It’s in standby on COM 2 and you’re listening to COM 1": "Check two places. Move the assigned frequency from standby to active on COM 2. Then select COM 2 audio so the radio you just tuned feeds your headset."
  },
  "rc1t-01": {
    "Continue transmitting on the new frequency without listening": "Repeated calls could block the reply you’re waiting for. Listen, check the active frequency, volume and radio selection, then try a brief call. If contact still fails, try the previous controller.",
    "Wait for the controller to find you on the emergency frequency": "Waiting on 121.5 could leave a tuning error unnoticed. Check the active frequency and which radio you’re hearing. If you still get no reply, try the controller who handed you off."
  },
  "rc1t-02": {
    "A call from another pilot confirming a clear runway": "Another pilot can tell you the runway looks empty. Only the tower can clear you to land here. Keep the tower in sight and look for steady green directed at you.",
    "A 7600 indication on the transponder alone": "Squawking 7600 alerts ATC to the radio failure. You still need a landing clearance from the tower. A steady green light aimed at you in flight gives it."
  },
  "rc1t-03": {
    "Make a single radio check and wait for a steady green light": "You can’t hear a radio check reply. Give the tower your aircraft type, position, altitude and plan to land. Request light signals, report again about 3 to 5 miles out and watch for a landing clearance.",
    "Announce a landing on the active runway and turn the radio off": "Keep the transmitter working for you. Report your position and landing plans, request light signals and update the tower in the pattern. You still need basic VFR weather, visual contact with the tower and a landing clearance."
  }
};

export default applyFeedback(notes, rev);
