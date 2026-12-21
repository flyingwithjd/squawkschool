// GL7 lesson text
export default {
  sections: [
    { id: "press", label: "Pressure and wind · PHAK 12", title: "Air flows from high to low, then curves",
      body: `<p>Uneven heating makes pressure differences, and air flows from high pressure toward low. The Earth's rotation bends that flow to the right in the Northern Hemisphere (the [[Coriolis force]]). The result: air circulates <strong>clockwise around a high</strong> and <strong>counterclockwise around a low</strong>. <span class="src">PHAK 12</span></p>
<p>Sinking air in a high often favors fair weather, but can trap fog or haze near the ground. Rising air in a low can produce clouds and precipitation if enough moisture is present. Within about 2,000 ft of the ground, friction slows the wind and changes its direction, so surface wind differs from the wind a few thousand feet up. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Coriolis, circulation around highs and lows, friction.", d: "Use the circulation to predict a tailwind: west-to-east, fly north of a high or south of a low.", r: "Assuming the surface wind is the wind at altitude.", codes: ["PA.I.C.K3b"] } },
    { id: "stab", label: "Lapse rates and stability · PHAK 12", title: "Lapse rates and atmospheric stability",
      body: `<p>How does a bubble of rising air compare with the air around it? That tells you about [[atmospheric stability]]. A warmer parcel keeps rising. A cooler parcel tends to sink back. <span class="src">PHAK 12</span></p>
<p>Compare two rates. The surrounding air’s temperature typically drops about 2 °C per 1,000 ft in the standard atmosphere, but the actual [[lapse rate]] varies. As a parcel rises, lower pressure lets it expand. This [[adiabatic cooling]] is about 3 °C per 1,000 ft while unsaturated. Once [[condensation]] begins, released heat slows the cooling. Descending air compresses and warms by [[adiabatic heating]].</p>
<p>Stable air favors smooth flight, layers of stratus and trapped haze. Unstable air favors cumulus, showers and turbulence, often with good visibility between showers.</p>`,
      viz: { type: "parcel" },
      body2: `<p>Try the same lift with a dry parcel and a saturated one. If only the saturated parcel keeps rising, the air is <strong>conditionally unstable</strong>. An [[inversion]] means temperature increases with height. This stable layer can trap smoke, fog and haze below it. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Standard and adiabatic lapse rates; stability; inversions.", d: "Read stability from the sky: cumulus and bumps, or stratus and haze.", r: "Low visibility under an inversion on a calm morning.", codes: ["PA.I.C.K3a", "PA.I.C.K3c"] } },
    { id: "moist", label: "Dew point and cloud base · PHAK 12", title: "Dew point and cloud base",
      body: `<p>Cool air to its [[dew point]] and it reaches saturation, or 100% [[relative humidity]]. In rising unsaturated air the temperature falls about 5.4 °F per 1,000 ft while the dew point drops about 1 °F. The gap closes by about 4.4 °F per 1,000 ft. Slide them together to form a cloud. <span class="src">PHAK 12</span></p>`,
      viz: { type: "cloudbase" },
      body2: `<p><strong>Where does the vapor come from?</strong> A wet ramp dries by [[evaporation]]. Snow can shrink without melting by [[sublimation]]. Reverse the second process and vapor turns directly to ice by [[deposition]], forming frost on a cold wing.</p>
<p><strong>How high might afternoon cumulus form?</strong> If the surface temperature is 72 °F and the dew point is 61 °F, the spread is 11 °F. Divide by 4.4 and multiply by 1,000 for an estimated [[cloud base]] of <strong>2,500 ft AGL</strong>. This shortcut is for air rising from the surface. Check observations for the actual ceiling. On a cooling evening, a small spread warns of possible fog. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Dew point, relative humidity, spread, convergence rate.", d: "Estimate a cloud base: spread (°F) ÷ 4.4 × 1,000.", r: "Treating an estimate as a reported ceiling.", codes: ["PA.I.C.K3d"] } },
    { id: "fog", label: "Fog and frost · PHAK 12", title: "Fog and frost",
      body: `<ul><li><strong>Radiation fog</strong> favors clear nights, light wind and low ground. Sunlight and mixing may clear it. Check before counting on that.</li><li><strong>Advection fog</strong> forms as warm, moist air moves over a colder surface. Coastal fog can linger for days.</li><li><strong>Upslope fog</strong> develops as wind pushes moist, stable air up rising terrain and the air cools.</li><li><strong>Steam fog</strong> forms as water evaporates into cold air over warm water. Watch for low-level turbulence and icing.</li><li><strong>Ice fog</strong> consists of tiny ice crystals suspended in extremely cold air.</li></ul>`,
      viz: { type: "fogtypes" },
      body2: `<p>On clear, calm nights a wing can cool below the reported air temperature. Moisture may condense as dew or deposit directly as [[frost]] on a freezing surface. Frost disrupts airflow, cuts lift and raises drag. Remove all of it before flight. <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Fog types and what forms and clears them; frost.", d: "Predict fog from a narrowing spread and calm, clear skies.", r: "Departing at dawn into fog that has not yet burned off; frost on the wings.", codes: ["PA.I.C.K3j", "PA.I.C.K3k"] } },
    { id: "cloud", label: "Clouds and ceilings · PHAK 12", title: "Cloud cover, cloud types and ceilings",
      body: `<p>How much sky is covered? <strong>[[Cloud cover]]</strong> is measured in eighths, also called oktas. Picture the sky divided into eight equal pieces and count how many are covered.</p>
<ul><li><code>FEW</code> means a trace through 2/8.</li><li><code>SCT</code> means scattered, 3/8 or 4/8.</li><li><code>BKN</code> means broken, 5/8 through 7/8.</li><li><code>OVC</code> means overcast, 8/8.</li></ul>
<p>The first broken or overcast layer sets the <strong>[[ceiling]]</strong>. If the sky is completely obscured, reported [[vertical visibility]] gives an indefinite ceiling. Scattered clouds can sit well below the ceiling and still require you to keep your distance. <span class="src">PHAK 12, 13 · AIM 7-1</span></p>`,
      viz: { type: "worked", opts: { example: "gl7/cloud" } },
      body2: `<p><strong>What does the shape suggest?</strong> Low stratus and stratocumulus spread in layers. Nimbostratus often brings steady precipitation. Middle clouds include altostratus and altocumulus, which can contain supercooled water. High cirrus, cirrostratus and cirrocumulus consist mostly of ice crystals. Watch for vertical growth into towering cumulus ([[TCU]]) and cumulonimbus (CB). <span class="src">PHAK 12</span></p>`,
      kdr: { k: "Cloud cover, cloud families and ceilings.", d: "Name the cloud you see and what it implies.", r: "Embedded thunderstorms hidden in other cloud.", codes: ["PA.I.C.K3f", "PA.I.C.K3d"] } },
    { id: "front", label: "Air masses and fronts · PHAK 12", title: "Fronts: where two air masses meet",
      body: `<p>An air mass takes on the temperature and moisture of its source region (polar or tropical, continental or maritime). A [[front]] is the boundary between two, named by whether the advancing air is warmer or colder: warm, cold, stationary or occluded. Look for changes in wind, temperature, pressure and visibility as a front passes. Pick a front and walk through it. <span class="src">PHAK 12</span></p>`,
      body2: `<ul><li><strong>Warm front</strong>: warm air slides up over cooler air. Expect widespread stratiform clouds, steady precipitation and poor visibility, often hundreds of miles ahead of the surface front.</li>
<li><strong>Cold front</strong>: denser cold air wedges under warm air. A fast-moving one brings cumuliform clouds, showers, gusty winds and possible thunderstorms, then clearing and good visibility behind it.</li>
<li><strong>Stationary front</strong>: neither air mass is replacing the other, so its weather can sit over an area for days.</li>
<li><strong>Occluded front</strong>: a fast cold front catches up with a warm front. Its weather can combine both, including embedded thunderstorms.</li></ul><span class="src">PHAK 12</span>`,
      viz: { type: "front" },
      kdr: { k: "Air mass classification; the four front types and their weather.", d: "Predict what a forecast frontal passage means for your flight.", r: "Trying to fly through or under a squall line along a cold front.", codes: ["PA.I.C.K3e"] } },
    { id: "ts", label: "Thunderstorms and icing · PHAK 12", title: "Thunderstorms and icing",
      body: `<p>Thunderstorms need <strong>moisture, instability and lift</strong>. During the cumulus stage, updrafts build the cloud. Falling precipitation and downdrafts alongside updrafts mark the mature stage, usually the most violent. Downdrafts dominate as the storm dissipates. <span class="src">PHAK 12</span></p>`,
      viz: { type: "tslife" },
      body2: `<p>Hail, lightning, turbulence, wind shear and icing can threaten you beyond the visible cloud. Avoid thunderstorms. Give severe storms and those with intense radar echoes at least 20 miles, especially under the anvil. Go around a [[squall line]] or wait it out. <span class="src">AIM 7-1</span></p>
<p><strong>Structural icing</strong> can begin when supercooled liquid drops hit and freeze on the airplane. Small drops freezing quickly leave rough white [[rime ice]]. Larger drops can spread before freezing into [[clear ice]] (glaze). [[Mixed ice]] has features of both.</p>
<p>Check temperatures and visible moisture together, including freezing rain below clouds. Avoid icing in this 172S. Flight into known icing conditions is prohibited. <span class="src">PHAK 12 · AIM 7-1 · POH 2</span></p>`,
      kdr: { k: "Thunderstorm ingredients, life cycle and hazards; icing conditions.", d: "Plan around storms with a 20 NM margin, or wait.", r: "Thinking a gap or a dark area under a storm is safe to fly through.", codes: ["PA.I.C.K3h", "PA.I.C.K3i", "PA.I.C.R1c"] } },
    { id: "scn", label: "Flight decisions", title: "Read the sky before you go",
      body: `<p>Use the shape of the clouds and the wind to decide if your plan still works.</p>`,
      viz: { type: "scenario", opts: { set: "gl7" } },
      kdr: { k: "Weather theory decisions: cold fronts and mountain wave.", d: "Predict the weather a front or ridge will bring.", r: "Fronts and terrain-driven turbulence.", codes: ["PA.I.C.R1", "PA.I.D.R3"] } },
  ],
};
