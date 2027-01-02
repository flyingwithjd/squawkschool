// Cue revisions for gl7. Format: ./apply.js
export default {
  "ice": {"ask":"What two conditions does structural icing need, and what are your first two actions if ice forms on a 172S?","at":"If you meet ice anyway","answer":"Visible moisture and freezing temperatures. Turn pitot heat on, then turn back or change altitude.","tips":["Move your altitude through the cloud and watch the temperature. Compare a cold day, then try Inversion and descend into the rain."]},



  circ: { tips: ["Follow the wind arrows around the H (high pressure) and L (low pressure). Switch from Surface to Aloft and notice how the arrows turn.", "Raise the high field. Compare the two barometers, then select Sea level."] },
  press: {
    ask: "A general surface analysis shows 986 at the upper right of a station plot near the 1,000 mb isobar. What pressure is that, and what would that spot show on the aviation plot?",
    at: "Restore a leading 9",
    answer: "998.6 mb. Put a decimal before the last digit and restore the leading 9 that fits nearby pressures. On the aviation plot that spot gives the ceiling.",
    tips: ["At 15Z, find the wind shaft and the 110 at upper right. Turn on Labels, then switch from General to Aviation.", "Keep the wind from 090°. Compare 45 and 55 kt and watch which marks change."],
  },
  local: {
    ask: "The wind at ridge level is 25 kt from the east across a north–south ridge. Where do you expect sinking air, and how would you approach a pass?",
    at: "Strong wind across a ridge",
    answer: "On the west side, downwind of the crest. Expect rough air above about 20 kt at ridge level. Approach with as much altitude as you can and keep room to turn back.",
    tips: ["Follow the lower arrows at the coast, then switch to Night. Try Valley the same way, and reverse the wind at Ridge."],
  },
  stab: {
    ask: "You have a smooth ride under flat stratus with steady drizzle and hazy air. Is the air stable or unstable, and what would the other kind look like?",
    at: "Heating from below",
    answer: "Stable. Unstable air brings cumulus clouds, showers, a bumpy ride and good visibility outside the showers.",
    tips: ["Leave the outside air cooling at 2 °C per 1,000 ft. Compare Unsaturated with Saturated and read each parcel’s temperature at 3,000 ft."],
  },
  moist: {
    answer: "Lower. The spread shrank from 8 °C to 6 °C. At about 400 ft per degree, that’s 2,400 ft above the field, or about 3,700 ft MSL.",
    tips: ["Raise the dew point from 61 °F toward 72 °F and watch the cloud base. Then try the Celsius example."],
  },
  cloud: {
    ask: "A station at 900 ft MSL reports SCT015 BKN040. Which layer sets the ceiling, and what is its altitude above sea level?",
    answer: "The broken layer at 4,000 ft above the station, or 4,900 ft MSL. The scattered clouds at 1,500 ft still need clearance.",
    tips: ["Start with Scattered and count the covered eighths. Switch to Broken and see what changed.", "Compare Puffs, Towers and Sheet. Notice which shape hides the ridge.", "Under a 6,000 ft overcast, grow the 2,000 ft layer from four to five eighths and watch the ceiling."],
  },
  fog: { tips: ["Trace how the air cools in Radiation, then compare Advection.", "Compare the view from overhead with 15° and 3° through the same fog."] },
  precip: {
    ask: "An observer sees 3 miles in five of eight sectors and 1 mile in the other three. What visibility is reported, and why might your flight visibility differ?",
    at: "At the station",
    answer: "3 miles, the greatest distance visible over at least half the horizon. Flight visibility is your own forward view from the cockpit, which can be better or worse.",
    tips: ["Compare Station and Runway, then choose In flight to see the pilot’s view.", "Melt the snow aloft. Vary the layer below it and follow what reaches the ground."],
  },
  mass: { tips: ["Start with cold, dry continental polar air (cP) over a warmer lake, then try colder land. Finish with warm, moist maritime tropical air (mT) over a colder surface."] },
  front: { tips: ["Compare the cold and warm front slopes. Move the field from Ahead to Behind and watch the wind.", "Move the warm front from 15Z to 18Z and watch the ceiling. Then try the cold front."] },
  ts: {
    ask: "What marks the start of a thunderstorm’s mature stage, and what changes in the dissipating stage?",
    answer: "Precipitation reaching the surface starts the mature stage, when updrafts and downdrafts exist together. In the dissipating stage downdrafts take over.",
    tips: ["Step through Cumulus, Mature and Dissipating. Watch where the air goes when the downdraft reaches the ground.", "Compare Clear with Rime. Follow the dashed outline to see how far back each deposit reaches."],
  },
  llws: {
    ask: "Name three weather situations that produce low-level wind shear.",
    at: "Night inversions",
    answer: "A night inversion with calm air under stronger wind, a passing front, strong wind aloft, or a thunderstorm microburst.",
    tips: ["You’re flying east. On Arrival, compare the 40 kt wind aloft with the 6 kt wind at the surface. Then try Departure."],
  },
};
