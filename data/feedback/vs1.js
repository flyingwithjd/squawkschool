import rev from "../lessons/rev/vs1.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "vs1-01": {
    "The speed limit with just 10° of flap": "The first 10° have a separate limit of 110 KIAS. Picture 95 on the dial. You’re within that first limit but above the white arc’s 85 KIAS limit for any further extension.",
    "The maximum structural cruising speed": "Maximum structural cruise is where green turns yellow, at 129 KIAS. The white arc belongs to the flaps. Its upper end limits settings beyond 10° to 85 KIAS."
  },
  "vs1-02": {
    "Target speed for final approach": "An approach speed is a target to fly. VFE tells you how fast you may go with the selected flap setting. Check that limit before moving the flap lever.",
    "Stall speed with the flaps extended": "Look at opposite ends of the white arc. The lower end marks the landing stall reference. The upper end gives VFE for full flaps. Check the handbook for partial settings.",
    "Speed limit with the CG fully forward": "Read FE as “flap extended.” The detail that selects the limit here is flap angle. At 95 KIAS in this 172S, 10° is within limits and 20° would exceed them."
  },
  "vs1-03": {
    "85 KIAS": "The white arc covers full flap operation. This 172S has a separate limit of 110 KIAS for the first 10°. Slow below 85 KIAS before extending farther.",
    "129 KIAS": "The green arc ends at 129 KIAS, the maximum structural cruising speed. Look up the flap setting separately. Slow below 110 KIAS for 10° and below 85 KIAS for more.",
    "100 KIAS": "At 100 KIAS you’re below the limit for the first notch. The 10° row in Figure 2-1 gives 110 KIAS. For more flap, slow below 85 KIAS."
  },
  "vs1-04": {
    "Maximum weight, flaps up, VS1": "With flaps up, look at the bottom of green, 48 KIAS. Extending full flaps lowers the maximum-weight stall reference to 40 KIAS, the start of white.",
    "Minimum weight, full flap extension limit, VFE": "The extension limit sits at the fast end of white, 85 KIAS for full flaps. At the slow end, 40 KIAS represents the maximum-weight stall reference in landing configuration.",
    "Maximum weight, normal rotation": "The normal takeoff checklist calls for lifting the nosewheel at 55 KIAS. The 40 KIAS mark describes a different condition, a power-off stall at maximum weight with full flaps."
  },
  "vs1-05": {
    "Flaps up, the indicator starts showing true airspeed": "Both arcs use indicated knots. The wing changes when you lower the flaps. It can produce more lift at low speed, bringing the stall reference down from 48 to 40 KIAS.",
    "The bottom of the green arc includes a climb margin above VS1": "At 48 KIAS the green arc begins right at the flaps-up stall reference for the stated conditions. Full flaps allow the same weight to be supported down to a lower speed.",
    "The green arc starts at the recommended speed for lifting the nose": "The nosewheel cue for normal takeoff is 55 KIAS. Compare the stall references instead. With flaps retracted, the wing needs more speed to support the same weight, so green starts higher."
  },
  "vs1-06": {
    "Fly as in the green arc until reaching the red line": "There’s a whole caution range before the red line. At 130 KIAS you’re already past the end of green at 129. The yellow arc requires smooth air and caution.",
    "Treat 129 KIAS as the never-exceed speed": "At 129 KIAS the rule changes. You may go faster only in smooth air and with caution. The absolute limit on this dial is the red line at 163 KIAS.",
    "Continue in turbulence if the controls stay steady": "A gust can change the wing’s angle of attack and loading even if you hold the controls still. At 130 KIAS you’re in yellow, which requires smooth air and caution."
  },
  "vs1-07": {
    "163 KIAS": "At 163 KIAS you’ve reached the far end of yellow and the never-exceed line. Trace yellow back toward green to find its starting point at 129 KIAS.",
    "105 KIAS": "The 105 KIAS figure is maneuvering speed at 2,550 lb. That value changes as the airplane gets lighter. The painted green arc always ends at 129 KIAS on this dial.",
    "110 KIAS": "At 110 KIAS you’re at the limit for 10° of flap. The green arc continues another 19 knots to 129 KIAS, where the yellow caution range begins."
  },
  "vs1-08": {
    "VNO, the maximum structural cruising speed": "VNO is the entrance to yellow at 129 KIAS. The other end is VNE at 163 KIAS. Even perfectly smooth air gives no leeway beyond that line.",
    "VA at maximum weight": "At maximum weight the normal-category maneuvering speed is 105 KIAS, well inside green. The red line marks a limit for every operation in this 172S, VNE at 163 KIAS.",
    "The maximum flap speed": "Even the first 10° of flap have a limit of 110 KIAS. The much higher red line at 163 KIAS marks VNE and applies even with the flaps fully retracted."
  },
  "vs1-09": {
    "KCAS": "The 160 KCAS entry includes corrections for instrument and position error. Slide across that same row to the indicated column. The needle reaches the red line at 163 KIAS.",
    "KTAS": "True airspeed tells you how fast you’re moving through the air mass and depends on air density for a given indication. The red line on this dial marks 163 knots indicated airspeed, or KIAS.",
    "Groundspeed": "A tailwind can increase your speed over the ground while the airspeed needle stays put. Match the dial to the handbook’s indicated airspeed column. The red line is at 163 KIAS."
  },
  "vs1-10": {
    "The top of the green arc corrected for altitude": "The top of green marks VNO. An altitude correction won’t account for the fuel you used. Estimate the airplane’s current weight and find the lower maneuvering speed for that load in the limitations table.",
    "The 172S takeoff chart for your current weight": "Weight matters in both tables. The takeoff chart estimates runway required. For maneuvering speed after fuel burn, use the VA entries in the airspeed limitations table with your current weight."
  },
  "vs1-11": {
    "105 KIAS": "Yesterday’s 105 KIAS belongs to the 2,550 lb row. You’re 350 lb lighter today, so use the 2,200 lb row. Its 98 KIAS puts yesterday’s speed 7 knots too high.",
    "90 KIAS": "The table lists 90 KIAS for 1,900 lb. You’re 300 lb heavier than that. Move up to the 2,200 lb entry and read 98 in the indicated column.",
    "110 KIAS": "The 110 KIAS limit belongs to 10° of flap. For maneuvering speed, find VA, follow the 2,200 lb row and read the indicated value of 98 KIAS."
  },
  "vs1-12": {
    "Most height per minute": "Compare two climbs after one minute and VY gives the most height. Now picture a fence one mile away in still air. VX puts you highest as you cross it. Use the published procedure for actual obstacles.",
    "Least fuel per minute": "Fuel flow tells you how quickly you’re using fuel. To compare climb angles, measure altitude gained over the same horizontal mile in still air. VX gives the greatest gain."
  },
  "vs1-13": {
    "62 KIAS": "At 62 KIAS the climb is steepest in still air. Here you’re measuring height gained per minute. The sea-level best-rate speed with flaps up is 74 KIAS.",
    "68 KIAS": "The 68 KIAS figure gives best glide after an engine failure in cruise under the handbook conditions. For the most height gained each minute with power, use the 74 KIAS best-rate entry.",
    "85 KIAS": "At 85 KIAS you’re at the top of the normal sea-level en route climb range. For maximum feet per minute, use the separate best-rate row, 74 KIAS."
  },
  "vs1-14": {
    "VX rises and VY rises": "The best-angle speed does increase from 62 to 67 KIAS. Now track the best-rate row separately. It starts at 74 and slips to 72 KIAS at 10,000 ft.",
    "VX falls and VY falls": "The best-rate speed drops two knots, from 74 to 72 KIAS. The best-angle speed moves the other way, gaining five knots from 62 to 67. The two speeds get closer together.",
    "VX falls and VY rises": "That combination would spread the speeds apart. In this 172S the gap closes from 12 knots to 5 as VX rises to 67 KIAS and VY falls to 72 KIAS."
  },
  "vs1-15": {
    "68 knots over the ground on the GPS display": "A headwind can shrink the distance you glide over the ground while the airspeed indicator stays at 68 KIAS. Use that indicated target for this cruise failure and follow the emergency checklist.",
    "68 knots true after correcting for altitude": "True airspeed can change as you descend through denser air. The handbook already gives the target you can read directly, 68 KIAS for this flaps-up glide after a failure in cruise."
  },
  "vs1-16": {
    "62 KIAS": "The flaps-up best-angle climb speed is 62 KIAS at sea level. You need a cue earlier in the takeoff roll. The normal checklist calls for lifting the nosewheel at 55 KIAS.",
    "48 KIAS": "The start of green at 48 KIAS marks a flaps-up stall reference under specific conditions. Use the normal takeoff checklist for the elevator cue. Lift the nosewheel at 55 KIAS.",
    "70 KIAS": "The 70 KIAS figure starts the climb range in the normal takeoff checklist on page 4-19. Look one step earlier for the nosewheel cue, 55 KIAS."
  },
  "vs1-17": {
    "65–75 KIAS": "The two ranges overlap. With flaps up, the handbook gives 65–75 KIAS. Full flaps let the wing produce the needed lift at a lower speed, so the normal range shifts down to 60–70 KIAS.",
    "50–60 KIAS": "At 60 KIAS you’re already at the low end of this handbook’s normal full-flap range. It extends up to 70 KIAS. Slowing to 50 KIAS would cut into your stall margin."
  },
  "vs1-18": {
    "The airframe loses structural strength as fuel burns": "The wing stays just as strong. Divide 5,100 lb of lift by 2,550 lb of weight and you get 2 g. At 1,900 lb that same lift gives nearly 2.7 g, so VA falls.",
    "The wing stalls at a smaller angle of attack": "With the same wing configuration, reducing weight doesn’t change the critical angle of attack. It takes less lift to reach the same load factor, so the handbook lists a lower VA."
  },
  "vs1-19": {
    "A small coordinated correction": "A small coordinated correction is a normal part of flying. Rapidly reversing full rudder while the airplane is still yawing can overload the tail. Keep inputs smooth even below maneuvering speed.",
    "Trimming after establishing level flight": "Trimming for steady flight relieves control pressure. The hazard is reversing full rudder rapidly. Maneuvering speed assumes a single full input in one axis in smooth air. Repeated or combined full inputs can still cause damage."
  },
  "vs1-20": {
    "The white arc is a minimum speed for extending flaps": "Read the fast end of white as an upper limit. At 95 KIAS you’re 10 knots too fast for 20°. Slow below 85 KIAS before extending farther to avoid overloading the flaps.",
    "The 10° limit also applies at 20°, but engine RPM must fall first": "Reducing RPM can help slow the airplane, but the flap limit is in airspeed. Moving past 10° brings the limit down from 110 to 85 KIAS because the loads change.",
    "Above 85 KIAS, full flap would reduce the maximum lift coefficient": "You’re only asking for 20° here. The 85 KIAS limit already applies at that setting to protect the flaps and their supports from excessive loads. At 95 KIAS you’re 10 knots over."
  },
  "vs1-21": {
    "Use the top of the green arc at any weight": "Getting back into green leaves you at 128 KIAS, still 23 knots above even the 2,550 lb turbulence recommendation. Look up the maximum recommended speed for the weight you’re carrying.",
    "Use 105 KIAS for every load because it is the highest VA": "At 2,200 lb, 105 KIAS would already be 7 knots above the recommended maximum for turbulent air. Use the current weight because the same gust can produce more g in a lighter airplane.",
    "Use the flap-extension speed even with the flaps up": "The flap limits protect the extended flaps. To prepare for gusts, find the turbulence speeds in Section 4. They fall from 105 to 90 KIAS as weight drops from 2,550 to 1,900 lb."
  },
  "vs1-22": {
    "VS0 (bottom of the white arc)": "Start with the landing configuration. Full flaps let the wing support the airplane at a lower speed, so VS0 at 40 KIAS is the slowest reference here.",
    "VS1 (bottom of the green arc)": "With flaps up, the stall reference moves up to 48 KIAS. That puts VS1 at the start of green, eight knots above the start of white and below the climb speed.",
    "VY at sea level": "Find the unmarked climb speed in the handbook. At sea level with flaps up, VY is 74 KIAS, above both stall references and below the 85 KIAS flap limit.",
    "VFE, flaps beyond 10°": "Use the flap setting in the list. Beyond 10°, VFE is 85 KIAS at the top of white. That falls between the 74 KIAS climb speed and the end of green.",
    "VNO": "Follow green to its upper edge at 129 KIAS. This is VNO, where yellow starts. Only the red line at 163 KIAS comes later in this list."
  },
  "vs1-23": {
    "The selected engine power setting": "Changing power can change how fast you fly. The flap angle determines which limit applies. On this 172S the first 10° allow 110 KIAS and any further extension brings the limit down to 85.",
    "The runway’s published gradient": "Runway slope matters for takeoff and landing distance. These two speeds protect the flaps in different positions. Match VFE to the setting you want before moving the lever."
  },
  "vs1-24": {
    "40 KCAS": "The 40 on the dial is the indicated value. Instrument and position errors matter at low speed. For this full-flap, wings-level stall the calibrated speed is 8 knots higher, or 48 KCAS.",
    "53 KCAS": "The 53 KCAS value applies with flaps up. With full flaps and wings level, 40 knots indicated plus 8 gives 48 knots calibrated.",
    "52 KCAS": "With full flaps, 52 KCAS belongs to a 30° level turn. Wings level, the airplane requires less lift and stalls at 48 KCAS."
  },
  "vs1-25": {
    "No more than 1.3 times the flaps-up stall speed": "The multiplier fits. Check what it multiplies. With no published approach speed or gusts, the ACS uses no more than 1.3 times VS0, the landing-configuration stall reference.",
    "No more than 1.2 times the landing-configuration stall speed": "You’ve picked the landing configuration. A multiplier of 1.2 falls below the ACS maximum. With no published approach speed or gusts, the standard specifies no more than 1.3 times VS0.",
    "No more than 1.2 times the flaps-up stall speed": "Check both parts of the calculation. Start with VS0, the landing-configuration stall reference. With no published approach speed and no gusts, the ACS ceiling for the target is 1.3 times that value."
  },
  "vs1-26": {
    "65 KIAS": "At 65 KIAS you’re midway through the normal full-flap approach range. The short-field distance chart assumes 61 KIAS at 50 ft. Those extra four knots can carry you farther before touchdown.",
    "70 KIAS": "The chart’s flaps-up note adds nine knots to 61, giving 70 KIAS and a longer landing distance. With full flaps, use the original 61 KIAS at 50 ft.",
    "55 KIAS": "The 55 KIAS cue is for lifting the nosewheel on a normal takeoff. Using it here would put you 6 knots below the short-field landing chart’s 61 KIAS at 50 ft."
  },
  "vs1t-01": {
    "Convert the calibrated speed to groundspeed": "A tailwind can raise groundspeed without moving the airspeed needle. Keep wind out of this lookup. Copy the indicated column, KIAS, to match what you see on the dial.",
    "Use the calibrated column in knots": "Both columns use knots. Look at the maximum-weight, wings-level stall with full flaps and power off. The same point reads 48 KCAS and about 40 KIAS. Copy the indicated value for the needle."
  },
  "vs1t-02": {
    "Better rate at B, better angle at A": "Use a stopwatch for rate and the fence for angle. Reaching 500 ft sooner shows greater height gain per minute. Crossing the fence higher shows more height gained per horizontal mile.",
    "Better rate at A, better angle at A": "The quicker climb to 500 ft wins on rate. It may cover more ground getting there. At the fixed distance to the fence, the other climb is higher, so its angle is steeper.",
    "Better rate at B, better angle at B": "The higher fence crossing proves a better angle. It could also take longer to reach the fence. Compare times to the same height for rate. The climb that reaches 500 ft first wins."
  },
  "vs1t-03": {
    "VNE applies only at the maximum certified weight": "The red line marks VNE at every permitted weight in this 172S. The pilot copied VNO at the end of green. The card needs VA from the handbook for the current weight.",
    "VFE and VA are equivalent with flaps retracted": "VFE limits speed with flaps extended. Retracting them leaves the top of green at VNO. Get VA separately by weight and keep control inputs smooth even below it."
  },
  "vs1t-04": {
    "Minimum control speed in the air": "Look for the lower red radial for minimum control speed under specified conditions. Blue marks VYSE, the speed for best rate of climb with one engine inoperative. Even that rate can be negative.",
    "Approach speed in the landing configuration": "Find approach speed in the airplane’s landing procedure. The blue mark shows where to get the best climb rate on one engine. High density altitude can still leave the twin descending."
  }
};

export default applyFeedback(notes, rev);
