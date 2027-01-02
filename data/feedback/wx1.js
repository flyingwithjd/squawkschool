import rev from "../lessons/rev/wx1.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "wx1-01": {
    "17 kt": "The 17 kt reading is the headwind. At the intersection of 30° and 20 kt on the chart, read straight down for crosswind. You’ll find 10 kt.",
    "20 kt": "All 20 kt would blow across if the wind came from your right wingtip. From 300° it’s only 30° right of the nose, so half blows across.",
    "5 kt": "Picture 270° at twelve o’clock. Wind from 300° comes from one o’clock. That 30° angle gives you half the wind across the runway, or 10 kt from the right."
  },
  "wx1-02": {
    "7 kt": "At 45° the two components are equal, but they meet at a right angle. The 14 kt wind forms the diagonal of a square with sides about 10 kt long.",
    "14 kt": "Facing south, you’d need wind from the west for a full 14 kt from the right. Southwest is halfway between your nose and right wingtip, giving about 10 kt across.",
    "3 kt": "A 3 kt crosswind would put most of this 14 kt wind along the runway. Here 225° is 45° off 180°, so the crosswind is about 70% of 14, or 10 kt."
  },
  "wx1-03": {
    "6 kt from the left": "Face east and imagine the wind coming from two o’clock. That’s 150°. You have 6 kt of headwind and about 10 kt of crosswind from the right.",
    "6 kt from the right": "At 30° off the nose, half the wind blows across. Here the angle is 60°, so half blows along the runway. The crosswind is larger, about 10 kt from the right.",
    "10 kt from the left": "Wind reports tell you where the air comes from. From 090°, look clockwise 60° to find 150°. The 10 kt crosswind comes from your right and pushes you left."
  },
  "wx1-04": {
    "Half as crosswind and half as headwind": "Equal components occur at 45° off the nose, each about 70% of the wind. Straight across puts the entire wind along the wings and leaves zero headwind.",
    "Full wind as tailwind and no crosswind": "A pure tailwind would blow from behind you toward the far end of the runway. This wind blows from one runway edge to the other, all crosswind.",
    "Full wind as headwind and no crosswind": "A headwind helps you reach liftoff airspeed sooner. With the wind squarely on a wingtip, take no headwind credit and check the full wind speed against your crosswind limits."
  },
  "wx1-05": {
    "About 9 kt headwind": "Face north and put 180° directly behind you. Wind from 200° comes from just left of your tail, so the 9 kt component pushes you forward.",
    "About 3 kt tailwind": "About 3 kt blows across the runway from the left. With only 20° between the wind and your tail, the larger component is about 9 kt of tailwind.",
    "No component": "Only an east or west wind would blow straight across this northbound runway. The wind from 200° is almost behind you. Check performance for about 9 kt of tailwind."
  },
  "wx1-06": {
    "Use 15 kt as the limit for student flights": "The 15 kt figure records what a test pilot demonstrated with full flaps. It sets no student limit. Keep your 8 kt limit, honor any tighter restrictions and choose a more favorable runway or wait.",
    "Accept 12 kt because it is below 15 kt": "Compare today’s 12 kt with your 8 kt limit. That’s 4 kt over. A successful demonstration at 15 kt says little about your own margin today. Wait, choose a more favorable runway or divert."
  },
  "wx1-07": {
    "Section 2 operating limit for solo flight": "Section 1 records the test pilot’s ability to maintain control during certification. The demonstration itself sets no solo limit. Check your logbook for restrictions from your instructor.",
    "Maximum gust component allowed on final": "The demonstration records a crosswind the test pilot handled on takeoff and landing. Check how much of today’s peak gust blows across the runway and compare it with your own limits."
  },
  "wx1-08": {
    "10 kt under your personal limit": "Even 9 kt would fall inside your usual personal limit and still exceed the 8 kt restriction in your logbook. On this solo you can choose a lower limit, but never a higher one.",
    "15 kt, the value shown in the POH": "The test pilot demonstrated control at 15 kt. Your instructor authorized you to fly solo with at most 8 kt across the runway. The airplane’s test result can’t expand that authorization."
  },
  "wx1-09": {
    "1,510 feet": "Getting 1,510 ft would take a 90 ft reduction. This chart allows 10% for a 9 kt headwind. Take 160 ft off the 1,600 ft calm distance for 1,440 ft before any safety margin.",
    "1,760 feet": "Adding 160 ft gives 1,760 ft. A headwind lets you reach a given airspeed at a lower groundspeed. This chart credits 10% for 9 kt, so subtract 160 ft for 1,440 ft before adding a safety margin."
  },
  "wx1-10": {
    "+10%": "A 10% increase covers the first 2 kt of tailwind. Count three such steps for 6 kt. Add 30% of the calm value to each takeoff distance.",
    "−30%": "A tailwind makes you accelerate to a higher groundspeed before liftoff. Keep the three 10% steps for 6 kt and add them to the calm distance.",
    "−10%": "This chart gives a 10% reduction for 9 kt on the nose. From behind, every 2 kt adds 10%. A 6 kt tailwind adds 30% to both ground roll and total distance over 50 ft."
  },
  "wx1-11": {
    "The headwind lowers the indicated stall speed": "A steady headwind leaves the indicated stall speed unchanged. It supplies some airflow before the wheels even turn, so the airplane reaches liftoff airspeed at a lower groundspeed.",
    "The headwind lowers the airplane’s weight": "The airplane weighs just as much facing either end of the runway. Into the wind, the wing gets the airflow it needs while the wheels are still turning more slowly.",
    "The airplane accelerates to a higher groundspeed": "Higher groundspeed at liftoff goes with a tailwind. With 10 kt straight on the nose, you can reach the same true airspeed moving 10 kt slower over the pavement."
  },
  "wx1-12": {
    "Magnetic north": "You’d normally hear magnetic wind from a U.S. tower. In this coded METAR, 300 means 300° true. Apply local magnetic variation before comparing with the magnetic runway bearing.",
    "The runway centerline": "The same METAR serves every runway at the airport. The wind comes from 300° true. Put both bearings on the same north reference, then find the angle between them."
  },
  "wx1-13": {
    "About 10 kt from the left": "Look 60° left of north toward 300°. Half the wind, 10 kt, blows along the runway. The larger component blows across from your left at about 17 kt.",
    "About 17 kt from the right": "The 17 kt tells you how much blows across. To get the side, picture north at twelve o’clock. Wind from 300° comes from ten o’clock, on your left.",
    "About 10 kt from the right": "A 10 kt crosswind from the right would fit 030° at 20 kt. The report gives 300°, which is 60° left of north. Expect about 17 kt from the left."
  },
  "wx1-14": {
    "10 kt": "Half the wind would blow across at 120°, just 30° right of your nose. The wind from 135° is 45° off, so use about seven tenths of 20 kt, or 14 kt.",
    "18 kt": "At 45° the headwind must be as strong as the crosswind. Two perpendicular 18 kt components would take more than 20 kt of wind. The chart gives about 14 kt each.",
    "20 kt": "With your nose east, wind from due south would give the full 20 kt across. From southeast it also blows against you. At 45°, the crosswind is about 14 kt."
  },
  "wx1-15": {
    "10 kt": "From 240° to 300° is 60°. The chart gives 10 kt on the headwind scale. Read down to the crosswind scale for about 17 kt from the right.",
    "14 kt": "You’d see 14 kt across with this wind speed at 45°. Here the wind is 60° right of the runway heading, closer to the wingtip. About 17 kt blows across.",
    "6 kt": "Check the runway heading even while you’re facing another way on the taxiway. Wind from 300° is 60° off 240°. At that angle about 87% of 20 kt blows across, or 17 kt."
  },
  "wx1-16": {
    "15 kt": "The 15 kt entry belongs to a landing with full flaps. Move up one line in Figure 5-4. This GFC 700 handbook gives 20 kt for landing with 10° of flaps.",
    "12 kt": "Find the two landing entries below the graph. The 10° setting shares the 20 kt value shown for takeoff. Only the full-flap landing entry drops to 15 kt.",
    "25 kt": "The graph lets you plot a 25 kt wind. For the demonstration, look below the graph. The highest entry is 20 kt, including the landing with 10° of flaps."
  },
  "wx1-17": {
    "9 kt of crosswind versus 12 kt": "Nine knots is the steady crosswind. Your 12 kt limit includes gusts. If the angle stays at 30°, half of the 28 kt gust blows across the runway. That’s 14 kt, so find a better runway or divert.",
    "14 kt of crosswind versus 15 kt": "The gust component of 14 kt is right. The 15 kt figure comes from a test flight. Compare 14 kt with your own limit of 12 kt including gusts. You’re 2 kt over, so choose another runway or divert.",
    "9 kt of crosswind versus 15 kt": "Nine knots leaves out the gust, and 15 kt describes the test flight. At 30°, half of 28 kt acts across the runway. That’s 14 kt against your 12 kt limit. Wait or find a better runway."
  },
  "wx1-18": {
    "10%": "The 10% penalty applies to each 2 kt of tailwind. Count five steps to reach 10 kt. Add 50% to the calm distance and stop there for this chart.",
    "20%": "A 20% increase accounts for only 4 kt of tailwind. Ten knots takes five 2 kt steps at 10% each, the largest tailwind adjustment this chart gives.",
    "100%": "Doubling the distance would add another full calm distance. At the chart’s 10 kt tailwind boundary, five 10% steps add half, giving 1.5 times the calm distance."
  },
  "wx1-19": {
    "10%": "The first 9 kt of headwind earns a 10% reduction. There’s another full 9 kt on the nose, so this chart allows 20% off the calm distance.",
    "24%": "The 24 kt wind also blows partly across the runway. Use just the 18 kt on the nose. That’s twice 9 kt, so subtract twice 10% of the calm value.",
    "18%": "Knots don’t translate directly into percentage points. This chart allows 10% off for each 9 kt on the nose. With 18 kt of headwind, use 80% of the calm distance."
  },
  "wx1-20": {
    "The tailwind adds 10% and the headwind saves 20%": "The two corrections use different wind speeds. The 172S chart adds 10% per 2 kt of tailwind, so 4 kt adds 20%. It takes 9 kt of headwind to shorten the calm distance by 10%.",
    "The tailwind adds 10% and the headwind saves 10%": "The 10% headwind reduction is right. Read the tailwind note separately. Four knots is two 2 kt increments, so add 20% to calm distance. The chart gives tailwind corrections only through 10 kt.",
    "The tailwind adds 20% and the headwind saves 20%": "Keep the 20% tailwind increase. For the headwind, each 10% reduction takes a full 9 kt. You have one such increment, so subtract only 10% from calm distance."
  },
  "fg36-1": {
    "13 headwind, 15 crosswind": "Those readings are reversed. The wind is 40° off the nose, so more of it blows along the runway than across it. Read left for 15 kt of headwind and down for 13 kt of crosswind.",
    "10 headwind, 17 crosswind": "That pair fits a wind 60° off the nose. Both bearings here are magnetic, so subtract 170° from 210° directly. The 40° line meets the 20 kt arc at about 15 kt headwind and 13 kt crosswind.",
    "17 headwind, 10 crosswind": "A 10 kt crosswind is half the wind speed, which fits a 30° angle. Follow the 20 kt arc to the actual angle of 40°. The components are closer together there, about 15 kt along and 13 kt across."
  },
  "fg36-2": {
    "9 kt, well within the demonstrated value": "The red example uses 30°, where half of 18 kt would blow across. Your angle is 180° minus 130°, or 50°. Reading down from 18 kt gives about 14 kt, above the demonstrated 12 kt.",
    "12 kt, exactly at the demonstrated value": "The 12 kt reading on the left scale is headwind. From the same point on the 50° line, read straight down. About 14 kt blows across, roughly 2 kt above the demonstration.",
    "18 kt, since the whole wind is across": "All 18 kt would blow across at 90°. On the 50° line, go just inside the 20 kt arc to 18 kt. The crosswind is about 14 kt, above the demonstrated 12 kt."
  }
};

export default applyFeedback(notes, rev);
