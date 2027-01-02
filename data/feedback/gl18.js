import rev from "../lessons/rev/gl18.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl18-01": {
    "Both errors put you higher than indicated": "From high pressure to low, look out below. The old setting makes the altimeter read too high. Cold air also squeezes the pressure levels closer together above the station, leaving you lower than the dial suggests.",
    "One error offsets the other": "Imagine updating the pressure setting first. The indicated altitude would drop. Even with that correction, colder air means fewer actual feet between pressure levels above the station. Both errors cost you terrain clearance."
  },
  "gl18-02": {
    "Pitot inlet and drain hole both sealed": "Sealing both openings traps pressure. An open drain lets it bleed away behind a blocked inlet, so indicated airspeed can fall to zero. Maintain control using reliable cues, follow the airplane’s checklist and exit icing conditions promptly.",
    "Static source blocked in level flight": "At a steady altitude a blocked static source can leave airspeed looking normal. A blocked pitot inlet with an open drain loses ram pressure. Fly by reliable references, follow the checklist and exit icing promptly. Pitot heat won’t clear the wings."
  },
  "gl18-03": {
    "Heading indicator": "The heading gyro shares the suspect vacuum supply in this trainer. Look for a separate power source. With electrical power confirmed, the turn coordinator can show roll and then the rate of turn.",
    "Magnetic compass": "A magnetic compass works without vacuum or electricity. It shows heading and can be misleading during turns. With its circuit working, the electric turn coordinator gives you an independent check on the turn."
  },
  "gl18-04": {
    "322°": "Adding all three corrections gives 322°. Check the direction of variation when going from true to magnetic. Add 8° right to get 308° true, subtract 12° east for 296° magnetic, then add 2° for 298° compass.",
    "294°": "The 8° right correction and 12° east variation take you from 300° to 308° true, then 296° magnetic. The card already tells you which way to correct. Add 2° to steer 298° compass."
  },
  "gl18-05": {
    "About 0.65 gallon": "At 96 kt, 64 NM takes two-thirds of an hour. Using 0.6 loses four minutes and leaves a misleading 0.65 gallon. Cruise plus reserve needs 9.92 gallons for 70 minutes. Replan because just 0.08 gallon remains for everything else.",
    "About 4.33 gallons": "The 4.33 gallons left after 40 minutes of cruise still include the reserve. Set aside half of 8.5 gallons for the next 30 minutes. Just 0.08 gallon remains for everything else. Revise the plan before departure."
  },
  "gl18-06": {
    "East of the station on the 090° radial": "A centered 090° with FROM would place you east of the station. With TO, you’re west and the station is east. Reverse the 090° course to name the radial outward from the station, 270°.",
    "South of the station on the 180° radial": "From directly south you’d need a northbound course to the station. Draw an arrow pointing east, 090°, ending at the station. Its tail is west of the station on the 270° radial."
  },
  "gl18-07": {
    "Climb before checking traffic and airspace": "A climb can improve radio range or the view. First hold a safe flight path, review your last fix and ask ATC for help. Check terrain, traffic, clouds and airspace before climbing.",
    "Try a series of headings to find a known landmark": "Each extra turn makes your track harder to reconstruct. Keep flying a safe path and estimate how far you’ve traveled from your last fix using time and groundspeed. Cross-check another navigation source and call ATC early."
  },
  "gl18-08": {
    "You’re both at the same height": "A green wing light can be visible from above or below the other airplane. It identifies that airplane’s right side. Keep scanning for changes in bearing and distance and maintain separation.",
    "You have the right of way": "Traffic on your left could be crossing, overtaking or at another altitude. Green identifies its right wing. Establish how the aircraft are moving relative to each other before applying a right-of-way rule. Stay well clear."
  },
  "gl18-09": {
    "Feeling too low and flying high. Aim beyond the approach lights.": "Moving your aim beyond the lights won’t restore the missing height cues. The dark water can make a normal approach feel high and draw you low. Compare altitude with distance and check available glidepath guidance.",
    "Feeling too close and flaring early. Focus on the nearest lights.": "Staring at nearby lights leaves few clues to height. Over dark water, you can feel high and descend too low before the runway. Cross-check altitude and use glidepath lights within their published coverage. Go around if unsure."
  },
  "gl18-10": {
    "Three takeoffs and touch-and-go landings two hours after sunset": "Two hours after sunset fits the time requirement. Count how many landings ended in a full stop. Three touch-and-goes give you zero toward the three required full stops, even with enough takeoffs.",
    "Three takeoffs before sunset and three full stops after dark": "Check the takeoff times too. For this passenger trip you need three takeoffs and three full-stop landings from one hour after sunset to one hour before sunrise. Later full stops can’t make earlier daytime takeoffs qualify."
  },
  "gl18-11": {
    "Pilot fitness": "Fatigue belongs under Pilot. Now imagine you’re well rested and your friends are still waiting. The urge to get there for them remains. That’s external pressure. Agree on a backup plan before leaving.",
    "The environment": "The ceiling is an environmental hazard. The temptation to accept a lower ceiling because someone is waiting comes from external pressure. Set up another way to meet so the weather limit stays firm.",
    "Aircraft capability": "Fuel, range and performance belong under Aircraft. Even with a perfectly capable airplane, the promise to meet friends can pull you toward an unsafe decision. Manage that external pressure with a backup plan."
  },
  "gl18-12": {
    "Crew oxygen is required here after exactly 30 minutes": "Exactly 12,500 ft falls outside the timed band. Above 12,500 through 14,000 ft, required crew must use oxygen for time beyond 30 minutes. To help preserve night vision, the AIM recommends oxygen above 5,000 ft.",
    "Night vision declines only when crew oxygen is mandatory": "A faint light can become harder to spot as low as 5,000 ft cabin pressure altitude. The AIM recommends oxygen above that level at night, well before §91.211 requires it. Exactly 12,500 ft triggers no crew oxygen requirement here."
  },
  "gl18-13": {
    "Painful sinus block in descent and resignation": "The sinus risk fits. Resignation would sound like “There’s nothing I can do.” Feeling immune is invulnerability. Even a short descent can be painful if congestion traps pressure. Postpone and check the illness and any medication.",
    "Loss of night vision in descent and anti-authority": "Anti-authority means resisting a rule or instruction. Assuming only someone else could get hurt is invulnerability. Congestion can prevent sinus pressure from equalizing during descent and cause severe pain. Postpone until fit to fly.",
    "Spatial disorientation on the ground and impulsivity": "Impulsivity pushes you to act without thinking. “It won’t happen to me” signals invulnerability. Air still has to enter the sinuses on descent. Postpone while congested to avoid a painful block and check any medication."
  },
  "gl18-14": {
    "Somatogravic illusion": "Rapid acceleration can make the nose feel high. Here the sudden head movement during a sustained turn stimulates another inner-ear canal. That tumbling sensation is the Coriolis illusion. Keep head movements small and trust reliable instruments.",
    "Autokinesis": "Autokinesis makes a fixed light seem to move when you stare at it. You felt yourself tumbling after looking down in a sustained turn. That’s the Coriolis illusion. Cross-check instruments and avoid abrupt head movements.",
    "The leans": "The leans can follow an abrupt return to level from an unnoticed bank. Here the airplane stayed in the turn while your head moved. That combination can trigger the Coriolis illusion. Fly by reliable instruments."
  },
  "gl18-15": {
    "Lead the airplane immediately toward east": "A lead fits a turn starting from south in the Northern Hemisphere. Leaving north, magnetic dip can make the compass lag or even show west briefly while you bank right toward east.",
    "Indicate the true turn rate without any lag": "A turn coordinator can show turn rate once bank is steady. The compass indicates heading and is sensitive to magnetic dip. Leaving north in the Northern Hemisphere, it can lag or briefly indicate the opposite turn.",
    "Stay on north until you level the wings": "A lagging compass still moves. In the Northern Hemisphere it may first swing west as you turn right from north, then catch up toward east. Cross-check a properly set heading indicator."
  }
};

export default applyFeedback(notes, rev);
