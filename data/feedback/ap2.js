import rev from "../lessons/rev/ap2.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "ap2-01": {
    "Yellow": "A yellow taxi line can lead you onto a runway. Look for white numbers, white threshold stripes and a broken white centerline to help confirm the runway.",
    "Red": "Red behind white runway numbers warns of a holding position as you taxi toward a runway. On final, the numbers, threshold stripes and centerline on the runway itself are white.",
    "Blue": "Blue is a cue to look for taxiway edge lights. Picture the paint you see on final. The runway number, threshold stripes and dashed centerline all stand out in white."
  },
  "ap2-02": {
    "Day, night and low visibility": "The paint stays in place when night falls or visibility drops. The three layouts correspond to visual, nonprecision instrument and precision instrument runways.",
    "Short field, normal field and soft field": "Short and soft fields call for different flying techniques. To sort out the markings, think about the approach the runway serves, whether visual, nonprecision instrument or precision instrument.",
    "Towered, nontowered and private use": "Even after a control tower closes for the night, a precision runway keeps its markings. The other two layouts are visual and nonprecision instrument."
  },
  "ap2-03": {
    "Designation numbers and a dashed centerline": "Even the visual layout includes a number and dashed centerline. To spot what the precision layout adds, look for touchdown zone bars in groups and a solid white stripe along each edge.",
    "Threshold stripes and aiming point blocks": "The nonprecision layout already gives you threshold stripes and broad aiming blocks. In the precision layout, look for narrower groups of bars around those blocks and continuous stripes along the runway edges.",
    "Taxiway markings and runway hold lines": "You can encounter yellow taxi and hold markings at any of these runway types. Compare the white paint on the runway itself. The precision layout adds touchdown zone bars and side stripes."
  },
  "ap2-04": {
    "Threshold and aiming point": "On visual runways, the table ties those markings to the traffic served and, for aiming blocks, runway length. The runway number and centerline appear in all three columns without conditions.",
    "Touchdown zone bars and side stripes": "Both of those appear in the precision column only. Picture the simplest visual layout. You still have a number to identify the runway and a centerline to follow."
  },
  "ap2-05": {
    "1,500 feet": "On a full touchdown zone pattern, count 500 ft steps from the landing threshold. Three narrow bars per side mark the first step. The broad aiming blocks mark the second, about 1,000 ft in.",
    "2,000 feet": "At 2,000 ft you’d be four 500 ft intervals down the runway. Look sooner for the two wide rectangles, about 1,000 ft past the landing threshold. Start measuring at the white bar if the threshold is displaced."
  },
  "ap2-06": {
    "1,000 ft": "About 1,000 ft takes you from the threshold to the broad aiming blocks. The first group of three thin bars sits about halfway there. Each step represents 500 ft.",
    "100 ft": "The first group is already about 500 ft from the threshold. Each step along the pattern adds another 500 ft, even when the number of bars changes.",
    "250 ft": "The bars directly opposite each other mark the same distance. Count the pair once. Move 500 ft along the centerline to reach the next position in the full pattern."
  },
  "ap2-07": {
    "Eight stripes always mark a 100 ft width": "Eight stripes can mean 100 ft when the airport uses width coding. The FAA also allows a fixed eight-stripe layout. Check the width in the Chart Supplement before counting on that estimate.",
    "The stripes give landing distance in hundreds of feet": "These stripes mark where the landing area starts. Their number can indicate runway width, though eight also fits a fixed layout. Look up the width and landing distance available separately."
  },
  "ap2-08": {
    "The usable part of the touchdown zone": "Groups of short white bars show the touchdown zone. Those continuous lines run along the sides so you can tell where the runway ends and the shoulder begins.",
    "The first taxiway exit on either side": "For an exit, look for a taxiway letter and arrow on a yellow sign on that side. The long white stripes trace the edges of the runway.",
    "The start of usable landing distance": "Look across the runway to find the threshold where the landing area begins. Look along each side to see the white line separating the runway from the shoulder."
  },
  "ap2-09": {
    "Touchdown both ways and takeoff from this end only": "Approaching over the arrows, fly beyond the threshold bar before touchdown. The open pavement behind the bar normally serves takeoffs both ways and rollout after landing from the opposite direction.",
    "Takeoff only in the direction of the arrows": "The arrows point to the landing threshold. Open pavement under them normally counts for takeoff in either direction and for rollout from the other end. Check published distances and current notices.",
    "Touchdown in the direction of the arrows": "Think of the arrows as pointing ahead to where landing becomes available. Stay airborne over them. That pavement normally remains available for takeoffs both ways and rollout from the opposite end."
  },
  "ap2-10": {
    "A closed portion marked for construction": "Those arrows identify a displaced threshold. That pavement can still serve takeoffs, while a construction closure takes pavement out of service both ways. Check current notices before using it.",
    "An exit onto a parallel taxiway": "An exit leads off the runway along a yellow taxi line. These white arrows lead straight down the runway to the displaced threshold, where landing distance begins in this direction.",
    "A blast pad before the start of a runway": "A blast pad carries yellow chevrons. White arrows lead to a displaced threshold. Fly over the arrows and plan to touch down beyond the white bar."
  },
  "ap2-11": {
    "Count it as takeoff pavement if your tail is clear": "Even with plenty of room behind the tail, chevron pavement is unavailable for a takeoff roll. Check the published takeoff run available and current notices before deciding whether you have enough room.",
    "Taxi across it, then stop at the runway number": "You’d already be on unusable pavement before reaching the number. Yellow chevrons rule out taxiing there too. Find an entrance that keeps the airplane off that area.",
    "Use it as the displaced part of the runway": "White arrows before a displaced threshold can leave pavement available for takeoff. Yellow chevrons mark pavement to leave out of your taxi, takeoff and landing plans."
  },
  "ap2-12": {
    "Threshold bar": "The displaced threshold has a white bar 10 ft wide. You reach the narrower yellow demarcation bar earlier, right at the end of the blast pad.",
    "Hold short line": "A runway hold uses two solid and two dashed yellow lines. One yellow bar 3 ft wide separates the blast pad from the runway. That’s the demarcation bar.",
    "Aiming point": "An aiming point has two broad white rectangles flanking the centerline beyond the threshold. The single yellow stripe before the threshold is the demarcation bar at the blast pad’s edge."
  },
  "ap2-13": {
    "The lights take priority over the notice": "You can still see pavement and lights during a temporary closure. The current notice rules out that runway. Choose another suitable runway or divert if necessary.",
    "The closure applies only on the ground": "A closure affects the arrival plan before the wheels touch. A temporary closure can lack a visible X. Keep that runway out of your landing plan while the notice applies.",
    "The runway reopened without an update": "A missing X can mean the airport never put one out during this closure. Treat the runway as closed until you verify that its status has changed."
  },
  "ap2-14": {
    "The 600 ft is available after the wheels touch": "An ordinary displacement can leave pavement available for rollout from the other direction. Here crews closed the 600 ft. Take it out of your stopping distance even when you land from the opposite end.",
    "Only the far-end aiming point changes": "Picture the work zone at the far end of your rollout. Your own threshold can stay put while the usable runway ends 600 ft sooner. Recheck the available length before committing.",
    "The 600 ft is available below taxi speed": "Even at walking speed, you’d be entering a work area. The closed 600 ft is unavailable from either direction. Plan to stop before it and check the current notice for usable distances."
  },
  "ap2-15": {
    "Precision instrument": "A precision layout also calls for groups of narrow touchdown zone bars and a stripe along each edge. A nonprecision layout can have the threshold stripes and broad aiming blocks without those extras.",
    "Both instrument categories": "Both instrument layouts include threshold stripes and aiming blocks. Check the last two rows of the FAA table. Of the two instrument columns, only nonprecision leaves both rows blank."
  },
  "ap2-16": {
    "100 ft": "A width-coded 100 ft runway would show four stripes per side. Count all six on each side here. Six plus six gives twelve, the pattern for 150 ft.",
    "60 ft": "A 60 ft runway needs just four stripes in the width-coded pattern. You already have six on one side alone. Both sides together give twelve stripes, indicating 150 ft.",
    "200 ft": "For 200 ft you’d expect eight stripes on each side, sixteen total. Six per side gives twelve across the threshold, indicating a width of 150 ft."
  },
  "ap2-17": {
    "4": "Four is the total for a 60 ft runway. The centerline divides the pattern evenly, so you’ll see two stripes on your left and two on your right.",
    "6": "Six per side would give twelve across the threshold, the pattern for 150 ft. For 60 ft, split the four stripes down the middle to get two per side.",
    "8": "Eight per side would make sixteen stripes, the pattern for a 200 ft runway. A 60 ft runway has just four stripes across the whole threshold, two per side."
  },
  "ap2-18": {
    "Two sets of narrow bars at the threshold": "Those narrow stripes show where the landing area begins. Look about 1,000 ft farther along for the broad white aiming point blocks, one on each side of the centerline.",
    "Two long stripes tracing the runway edges": "You can follow the side stripes along the runway edges. For a single aiming reference, look closer to the centerline for the pair of wide white rectangles about 1,000 ft beyond the threshold."
  },
  "ap2-19": {
    "Three, then two": "The group of three comes before the broad aiming block, near 500 ft. Look past that block on one side. You’ll see two narrow bars, then another two.",
    "Two, then one": "The pattern repeats the double bars before dropping to singles. In a full pattern, expect two bars per side near 1,500 ft and two again near 2,000 ft.",
    "Three, then one": "Three and one are the counts at the beginning and end of the full pattern. Between them, just past the aiming blocks, two successive groups each have two bars per side."
  },
  "ap2-20": {
    "At the first white arrow": "The first arrow is still on pavement short of the landing area for your direction. Follow the arrows to the broad white bar and plan to touch down beyond it.",
    "At the yellow demarcation bar": "The yellow bar separates the blast pad from the runway. Because the threshold is displaced, you still have to fly over the arrowed portion to reach the white threshold bar.",
    "At the first yellow chevron": "The chevrons mark the blast pad, which is unavailable for landing. Beyond it the arrows still point ahead. The landing area begins at the white bar across the runway."
  },
  "fg48-1": {
    "Touching down on Runway 12 before reaching B": "On approach to 12, the arrows point to the start of your landing area at B. Fly past them before touching down. Land on 30 and those same arrows are available at the end of your rollout.",
    "Parking there while waiting for an arrival": "The arrowed area is still part of the runway. An airplane landing on 30 may need it to slow down. Trace the diagonal from 30 toward 12 to see why parking there creates a conflict."
  },
  "fg48-2": {
    "Use it for takeoff in the direction of 30": "Compare the thick chevrons at E with the thin arrows near Runway 12. The arrowed pavement can serve takeoffs. Keep the chevrons out of your takeoff run for 30.",
    "Allow rollout after landing on 12": "Trace a landing on 12 toward the 30 end. The chevrons at E are beyond the runway. Keep them out of your stopping plan even when approaching from the other direction.",
    "Taxi over it to reach the runway": "The gray shading makes E look like a paved extension of 30. Those repeated V shapes represent yellow chevrons. Keep the airplane off them even at taxi speed."
  },
  "fg48-3": {
    "For helicopters only": "Look for an H to identify a helicopter landing area. The repeated crosses along the diagonal at C show that this strip is closed to aircraft.",
    "Open with a displaced threshold": "Compare C with the arrows leading to Runway 12. At C you’ll find crosses all along the strip and no usable runway numbers. That’s the pattern for permanent closure.",
    "A taxiway for daytime use": "Trace the diagonal past the ramp toward the crossing runway. The X marks continue along it. They close the strip to traffic, even in broad daylight."
  },
  "ap2t-01": {
    "Subtract the distance before the aiming rectangles": "The aiming blocks give you a sight picture. Subtracting the first 1,000 ft would treat them as a new threshold. Use the published landing distance available for that direction and check current NOTAMs.",
    "Use the number of stripes at the runway threshold": "Threshold stripes can give a clue to width. For usable length, look up the landing distance available for your runway end and check current NOTAMs for any reduction."
  },
  "ap2t-02": {
    "4,800 ft": "You’d count all 4,800 ft only by including the arrows before your landing threshold. Fly over those first 700 ft. That leaves 4,100 ft for landing under the stated conditions.",
    "3,400 ft": "A result of 3,400 ft takes 700 ft off each end. Only the near threshold moved here. Subtract 700 ft once from 4,800 ft to get 4,100 ft. Verify published distances before flight."
  }
};

export default applyFeedback(notes, rev);
