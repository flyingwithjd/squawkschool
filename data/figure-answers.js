import { moreAnswers, MORE_ANSWERED } from "./figure-walks-more.js?v=026efb1c50";
// Read only on request, after grading. Each region comes from the same
// historical FAA raster the student just used, scaled to its current size.
// Keep these separate from the general walkthroughs in figure-guides.js.
function figure(width,height,items) {
  return id => items[id]?.map(([title,l,t,r,b,text,point])=>({
    title, text, rect:[l/width,t/height,r/width,b/height],
    aim:point && [(point[0]-l)/(r-l), (point[1]-t)/(b-t)]
  }));
}

export const FIGURE_ANSWERS = {
  8:figure(695,710,{
    "fg08-1":[
      ["Keep the minus sign",495,492,655,545,
        "Find 30.3 on the left. The green row gives a correction of −348 ft. A pressure setting above 29.92 puts pressure altitude below field elevation here. Subtract 348 from 1,950 to get 1,602 ft."]
    ],
    "fg08-2":[
      ["Start at 27 °C",308,587,418,639,
        "80 °F and 27 °C mark the same vertical line. At 29.92 inHg you can use 6,000 ft as the pressure altitude."],
      ["Find the intersection",211,230,392,395,
        "Follow the sloping 6,000 ft line up and right until it meets the vertical through 27 °C. The ring marks that crossing. The red standard-temperature line is well to the left.",[364,292]],
      ["Read straight across",54,258,385,322,
        "Move horizontally from the intersection to the left scale. Read about halfway between 8 and 9 on the thousands scale. That gives roughly 8,500 ft on this chart.",[364,292]]
    ]
  }),
  12:figure(765,213,{
    "fg12-1":[
      ["Separate wind from gusts",70,14,242,44,
        "After KINK and the time, split 11012G18KT at G. The wind is from 110° true at 12 kt. Gusts reach 18 kt."]
    ],
    "fg12-2":[
      ["Find the report time",21,108,168,139,
        "KMDW issued this special observation at 1856Z on the 12th. Keep the hour in mind as you read the remarks."],
      ["Read the rain remark",423,108,515,139,
        "RA means rain, B means began and 35 is the minute. Count back from 1856Z to 1835Z, a difference of 21 minutes."]
    ],
    "fg12-3":[
      ["Separate three measurements",208,141,385,171,
        "Read left to right. The ½ SM is prevailing visibility. R04/2200 gives runway visual range in feet for 04 in this older report. OVC005 puts the ceiling 500 ft above the airport."]
    ],
    "fg12-4":[
      ["Which layer counts?",270,78,375,107,
        "Read the letters before the heights. Both layers are scattered. The first base is 007, or 700 ft AGL. Neither layer is a ceiling."]
    ]
  }),
  15:figure(770,323,{
    "fg15-1":[
      ["Watch the day change",12,57,208,89,
        "The Z group is the issue time. After the slash in 1218/1324, 13 gives the ending day and 24 means the end of that day. That’s 0000Z on the 14th."]
    ],
    "fg15-2":[
      ["Test your arrival time",387,177,614,207,
        "Read 0513/0516 as 1300Z to 1600Z on the 5th. A 1430Z arrival could encounter the temporary 1½ SM visibility in mist (BR)."]
    ],
    "fg15-3":[
      ["Read the probability window",64,219,371,248,
        "This older example gives a 40% probability between 00Z and 06Z on the 6th. TSRA means a thunderstorm with rain. OVC008CB gives an 800 ft overcast layer of cumulonimbus."]
    ]
  }),
  17:figure(765,237,{
    "fg17-1":[
      ["Keep the blank columns",44,79,308,145,
        "Follow DEN across two empty cells. Under 9,000 ft, 23 means from 230° true, 21 is knots and −04 is −4 °C."]
    ],
    "fg17-2":[
      ["Check the temperature sign",156,51,375,77,
        "The header says the temperatures above 24,000 ft are negative. You’ll have to supply the minus sign at 34,000 ft."],
      ["Stay one column in",576,78,732,196,
        "STL is the bottom row. The 34,000 ft group is 730649. Subtract 50 from 73 and add 100 to 06. That gives 230° true at 106 kt and −49 °C. The last column is for 39,000 ft."]
    ],
    "fg17-3":[
      ["Find the short group",43,80,309,129,
        "AMA’s 2714 has only direction and speed. At 6,000 ft you’re about 2,400 ft above the station. That’s high enough to forecast wind but still below the 2,500 ft cutoff for temperature."]
    ]
  }),
  20:figure(557,775,{
    "fg20-1":[
      ["Look inside the inner arc",149,245,231,316,
        "Find the solid magenta arc around Norfolk International. The 40 above SFC puts the Class C ceiling at 4,000 ft MSL and the floor at the surface."],
      ["Compare the shelves",104,206,238,286,
        "Move west to 40 over 20, then north to 40 over 12. The floor changes from 2,000 to 1,200 ft MSL. Both labels are outside the inner arc."]
    ],
    "fg20-2":[
      ["Look below the runway length",346,655,433,728,
        "Find First Flight near the red 5. RP 20 at the end of its airport data calls for right traffic on Runway 20. Match the number before you plan a turn."]
    ],
    "fg20-3":[
      ["Follow the sectors offshore",310,315,412,428,
        "Look at W-50A, W-50B and W-50C. The letter before the hyphen is the clue. W identifies a warning area and the final letter identifies the sector."]
    ]
  }),
  21:figure(557,775,{
    "fg21-1":[
      ["Read the blue box",141,10,219,70,
        "Trace the dashed blue boundary north of Minot. The boxed 42 gives the Class D ceiling in hundreds of feet MSL. With no minus sign, 4,200 ft is included."]
    ],
    "fg21-2":[
      ["Compare the two obstacles",121,149,202,211,
        "Find 3147 (1081), then move left to 3149 (1031). At the western symbol the top is 3,149 ft MSL. The obstruction stands 1,031 ft above the ground there."]
    ],
    "fg21-3":[
      ["Follow the magenta hatching",433,374,549,479,
        "Read the name inside the boundary. Devils Lake West is a military operations area. Find out whether it’s active and consider how you’ll stay clear of fast traffic."]
    ]
  }),
  22:figure(557,777,{
    "fg22-1":[
      ["Read one airport block",101,406,191,454,
        "On this figure, 2320 is field elevation in feet MSL. Look for the circled C beside 122.8. AWOS 135.075 gives weather. The 74 describes runway length in hundreds of feet."]
    ],
    "fg22-2":[
      ["Stay in the same quadrant",125,341,214,405,
        "Just above the red 2, read the dark blue 6 as thousands and the small raised 9 as hundreds. The maximum elevation figure here is 6,900 ft MSL."],
      ["Check across the grid line",294,428,381,488,
        "In the next quadrant east, the raised digit is 6 instead. The figure changes to 6,600 ft MSL. Check every quadrant along a route and plan terrain clearance separately."]
    ]
  }),
  23:figure(557,778,{
    "fg23-1":[
      ["Go west of the inner ring",309,578,407,654,
        "Read the stacked 41 over 13 on the left. The Class C shelf extends from 1,300 ft MSL up to 4,100 ft MSL. The nearby SFC label applies inside the inner arc."]
    ],
    "fg23-2":[
      ["Find the circled C",281,133,375,171,
        "At Allendale County the CTAF on this figure is 122.8. The nearby 118.950 is for weather. Use a current chart to choose a frequency for flight."]
    ]
  }),
  26:figure(557,777,{
    "fg26-1":[
      ["Trace the faded side",397,154,544,295,
        "The broad magenta edge softens toward Cooperstown. Over the airport, Class E starts 700 ft above the ground. A magenta dashed enclosure would mark Class E at the surface."]
    ],
    "fg26-2":[
      ["Check the sector letters",209,188,321,248,
        "Find R-5403 D, E and F southeast of the diagonal blue hatching. Different parts can have different limits. Use current information to check the exact sector, time, altitude and status."],
      ["Compare the neighboring area",92,123,200,173,
        "Devils Lake East is a separate MOA. Its activity alone doesn’t tell you if the restricted area is active. Get authorization for an active restricted sector or stay out."]
    ]
  }),
  32:figure(542,1180,{
    "fg32-1":[
      ["Read each seat separately",199,109,514,350,
        "In the front column, 160 lb gives 136 and 180 lb gives 153. Change to the rear column for the 150 lb passenger. The longer arm puts that passenger’s moment index at 182."],
      ["Match weight and moment",237,622,480,693,
        "Use the full main tanks row, 44 gal, 264 lb and 198 moment units. The baggage table at the left adds 40 lb and 56 units."],
      ["Start with empty weight",28,827,232,924,
        "Add those loads to 2,015 lb and 1,554 units. The total is 2,809 lb and 2,279 units. Check that pair together in Figure 33."]
    ],
    "fg32-2":[
      ["Use the front column twice",194,303,362,389,
        "Each 200 lb occupant in the front seats contributes 170 moment units. Adding a second person doubles that to 340."],
      ["Keep both tanks separate",231,654,481,863,
        "Main fuel adds 264 lb and 198 units. Auxiliary fuel adds 114 lb and 107 units. Include the empty airplane for a total of 2,793 lb and 2,199 units. Now compare both in Figure 33."]
    ]
  }),
  33:figure(406,943,{
    "fg32-1":[
      ["Bracket the loaded weight",203,605,383,650,
        "Find 2,800 and 2,810 lb. The moment index of 2,279 is inside both ranges, so it’s inside at 2,809 lb as well."]
    ],
    "fg32-2":[
      ["Look at the minimum",201,586,383,631,
        "At 2,793 lb the lower limit falls between 2,243 and 2,254. Your index of 2,199 falls below both. The load is too far forward."]
    ]
  }),
  34:figure(695,918,{
    "fg34-1":[
      ["Bring the two scales together",78,539,520,859,
        "Start at 85 on the bottom scale and move straight up. From the left, go halfway between 2,000 and 2,100 lb. The two lines meet at the ring.",[406,638]],
      ["Check both envelopes",266,537,530,709,
        "The ring falls between the solid red boundaries for normal operation. The dashed red line ends the utility envelope at 2,000 lb. This load is 50 lb too heavy for that category.",[406,638]]
    ],
    "fg34-2":[
      ["Plot the loading point",78,538,478,860,
        "Start at 75 along the bottom and go up to meet the horizontal line for 2,200 lb. Compare the ring with the sloping left edge.",[335,585]],
      ["Compare with the forward edge",222,532,464,669,
        "At 2,200 lb the ring for 75 falls left of the sloping red boundary. The load would need more moment at this weight to come inside the envelope.",[335,585]]
    ],
    "fg34-3":[
      ["Read the oil note first",157,430,427,461,
        "Note 2 gives 15 lb and −0.2 moment units for 8 qt. Here you add the weight and subtract the moment because the oil is ahead of the datum. Check whether oil is already included on your own report."]
    ]
  }),
  35:figure(891,367,{
    "fg35-1":[
      ["Choose the standard block",332,61,605,140,
        "The center block is for a standard day. Look for the manifold pressure column in inches of mercury and the TAS column marked KTS."],
      ["Keep the 8,000 ft row",425,215,603,240,
        "Read 20.2 in the pressure column and 161 under KTS. The 185 just to its right is the same speed in miles per hour."]
    ],
    "fg35-2":[
      ["Compare where shading begins",490,204,878,288,
        "Compare the middle and right blocks. In the warmer one, shading starts one row earlier, at 10,000 ft."],
      ["Check the key",55,334,331,357,
        "Note 2 means you’re at full throttle. Warmer air is less dense, so the full-throttle boundary moves to a lower altitude."]
    ]
  }),
  36:figure(695,609,{
    "fg36-1":[
      ["Choose the angle",114,172,335,443,
        "210° minus 170° gives 40°. Follow the 40° line toward the origin until you reach the 20 kt arc. The red trace on the chart is a different example.",[142,421]],
      ["Read both components",37,365,223,531,
        "The wind is 40° from the right. The ring marks where the 40° ray meets the 20 kt arc. Read 15 kt of headwind to the left and 13 kt of crosswind below.",[142,421]]
    ],
    "fg36-2":[
      ["Choose the angle",119,216,376,467,
        "With both directions magnetic, subtract 130° from 180° to get 50°. Trace that ray toward the origin. A wind of 18 kt puts the ring just inside the 20 kt arc.",[147,441]],
      ["Find the 18 kt wind",37,375,224,531,
        "Read left for about 12 kt on the nose. Read down for the crosswind, about 14 kt. That exceeds the 12 kt demonstration. Check limitations and your own minimums before deciding.",[147,441]]
    ]
  }),
  37:figure(893,559,{
    "fg37-1":[
      ["Match weight and units",369,22,526,134,
        "Follow 2,600 lb across. At 50 ft, 65 kt and 75 mph describe the same speed. Read the first speed column for knots."]
    ],
    "fg37-2":[
      ["Find the braking assumption",35,93,258,143,
        "The last row assumes maximum braking on this runway. Gentle braking takes longer to remove the same speed. The chart’s ground roll is too short for that technique."]
    ]
  }),
  38:figure(982,215,{
    "fg38-1":[
      ["Read total distance",579,56,770,147,
        "In the 5,000 ft block the 495 ft is ground roll alone. The total from 50 ft is 1,195 ft. Start there."],
      ["Apply this table’s wind note",246,149,498,169,
        "Each 4 kt of headwind takes 10% off. With 8 kt, subtract 20%. A quick check is to take one fifth of 1,195, or 239 ft, off the total. That leaves 956 ft before a margin."]
    ],
    "fg38-2":[
      ["Keep both distances",390,56,583,147,
        "The 2,500 ft block gives 470 ft of roll and 1,135 ft total. You’ll use both numbers to correct the roll on dry grass."],
      ["Notice which number gets multiplied",671,182,968,204,
        "The end of note 3 calls for 20% of the total. One fifth of 1,135 is 227. Add that to the roll, 470 + 227 = 697 ft."]
    ]
  }),
  40:figure(892,534,{
    "fg40-1":[
      ["Check what’s already included",23,17,241,158,
        "The example already includes 9 kt of headwind. The shorter distance of 1,375 ft gets you off the runway. You still have trees ahead."],
      ["Follow the rising red trace",725,311,880,397,
        "For a 50 ft obstacle, read at the end of the sloping path. The total is about 2,300 ft, some 300 ft more than the 2,000 ft available."]
    ],
    "fg40-2":[
      ["Stay in the two knots columns",444,16,735,147,
        "Follow 2,400 lb across. The first speed in each pair is in knots. Read 61 kt at liftoff and 66 kt at 50 ft. The other two speeds in that row are in mph."]
    ]
  }),
  48:figure(580,668,{
    "fg48-1":[
      ["Look for arrows at A",12,23,136,122,
        "Landing on 12, you pass over the arrows before touching down beyond B. Landing in the opposite direction on 30, the arrowed pavement is available for rollout if otherwise open."]
    ],
    "fg48-2":[
      ["Compare chevrons with arrows",306,310,405,418,
        "E points to an area with chevrons beyond the end of the runway. Keep off it for taxi, takeoff and landing. The arrows at A on the far end have a different meaning."]
    ],
    "fg48-3":[
      ["Follow the X marks",36,172,211,337,
        "Trace the strip from C toward the crossing. Notice the repeated X marks and the missing runway numbers. This strip is permanently closed."]
    ]
  }),
  49:figure(600,539,{
    "fg49-1":[
      ["Check one end",310,53,427,163,
        "The X closes the runway even though you can still read 22. Trace that strip diagonally to the other end."],
      ["Check the other end",96,349,215,457,
        "The 4 is still there too, along with a second X. The markings suggest temporary closure. Check current NOTAMs before relying on pavement markings."]
    ],
    "fg49-2":[
      ["Follow the short arms",306,204,494,392,
        "Outside the circle, trace a short arm toward its corner to see the turn from base onto final. The long arm parallels the runway. The triangle inside the circle serves a different purpose."]
    ]
  }),
  64:figure(630,677,{
    "fg64-1":[
      ["Approach D from the right",165,479,345,619,
        "Follow the white centerline left. The first two yellow lines at D are solid. Without clearance to cross, stop with the whole airplane on the right of those lines."]
    ],
    "fg64-2":[
      ["Look at the white lines",405,157,526,355,
        "C points to two vehicle road markings. One roadway has solid white edges and the other uses a zipper pattern. Scan for vehicles before crossing either."]
    ]
  }),
  65:figure(558,789,{
    "fg65-1":[
      ["Read past the number",17,130,272,208,
        "B says 4-APCH. A hold here protects traffic on approach to Runway 4. The boundary can be some distance from the runway."]
    ],
    "fg65-2":[
      ["Find the four lines",14,653,232,742,
        "At G you see two solid lines and two dashed lines. When leaving the runway, make sure even the tail is past the applicable holding position before calling clear."],
      ["Compare the ladder",313,23,545,104,
        "H marks an ILS critical area boundary. The black bars connecting the long lines distinguish it from G."]
    ],
    "fg65-3":[
      ["Look for white on black",345,442,544,528,
        "L has a white 4. Each unit means 1,000 ft of runway remaining. Here you have 4,000 ft."],
      ["Compare the yellow border",14,551,207,633,
        "F has a yellow 22 inside a yellow border. A location sign identifies the runway you’re on. It tells you nothing about remaining distance."]
    ]
  })
};
for (const n of MORE_ANSWERED) { const base = FIGURE_ANSWERS[n]; FIGURE_ANSWERS[n] = id => base?.(id) || moreAnswers(n, id); }
