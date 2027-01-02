import rev from "../lessons/rev/wx3.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "wx3-01": {
    "The difference between the steady wind and the peak gust": "Peak minus steady wind gives the gust factor at one location. Shear is a sharp change in wind speed or direction between nearby points. Descending from a strong headwind into calm air can cost you airspeed in seconds.",
    "A steady wind blowing at right angles to the runway": "A steady wind straight across the runway is a crosswind. Shear occurs where the wind changes sharply in speed or direction over a short distance. You could meet it even flying straight into the wind."
  },
  "wx3-02": {
    "Uniform light winds through a deep layer of air": "Uniform winds give little speed or direction change as you climb. An inversion can keep calm surface air separate from much faster air just above it. Crossing that boundary can change your airspeed abruptly.",
    "A high cloud deck with light winds throughout": "A high cloud layer says little about how the wind changes near the runway. Look for a sharp difference over a short climb, such as calm air below an inversion with strong wind just above."
  },
  "wx3-03": {
    "Headwind, then updraft, then tailwind": "The first airspeed gain can feel like better climb performance. The danger is what follows. Air plunges down through the center, then the far side’s outflow turns the headwind into a tailwind.",
    "Tailwind, then downdraft, then headwind": "Picture air spreading away from the spot where the downdraft hits the ground. Near you it blows toward your nose. Beyond the descending core, it blows against your tail.",
    "Tailwind, then updraft, then headwind": "Trace the air down from the cloud and outward along the ground. Crossing that flow, you could meet a headwind first, then sinking air, then a tailwind that costs you airspeed."
  },
  "wx3-04": {
    "Air converges into the center at the surface": "Imagine pouring water straight onto a flat surface. It spreads out from the point of impact. A microburst does much the same, sending strong winds outward in every direction.",
    "The wind stays within the rain shaft": "Rain can evaporate before reaching the ground while the downdraft continues. Its outflow can spread roughly 2½ miles across, well beyond any visible rain. Stay clear of the area."
  },
  "wx3-05": {
    "Airspeed jumps as the wind turns": "A sudden gain in headwind could raise airspeed. Here you lose the headwind and pick up a tailwind. Both changes reduce airflow over the wing, so lift can fall quickly.",
    "Airspeed holds while groundspeed drops": "The airplane keeps moving over the ground at nearly the same speed for an instant. The surrounding air now moves with it, so airspeed can fall immediately and lift can drop."
  },
  "wx3-06": {
    "A steady headwind behind the buildings": "Even a steady wind upstream can tumble as it spills over a hangar roof. Expect gusts and sudden changes of direction on the runway side, where there’s little height to recover from a roll or sink.",
    "A uniform decrease in air density": "The hangars disrupt the wind’s path. Even at the same air density, swirls downwind of a roof can put one wing in rising air and the other in sinking air. That’s mechanical turbulence."
  },
  "wx3-07": {
    "Smooth lift all the way to the crest": "Rising air can help on the windward slope. Beyond the crest the flow can turn downward and turbulent. A downdraft there can carry you down faster than the airplane can climb.",
    "Calm air at each altitude behind the crest": "The ridge may shelter a spot on the ground while air tumbles down the slope above it. Expect turbulence and possible strong sink. Keep an escape path toward lower terrain.",
    "Uniform wind parallel to the ridge": "Picture wind crossing the crest. It can spill down the far slope and break into eddies. Leave room to turn away before sinking air and rising terrain cut off your escape."
  },
  "wx3-08": {
    "75 KIAS": "Adding all 10 kt gives 75 KIAS and can use up landing distance. The half-gust technique adds 5 kt to 65 for 70 KIAS. Follow the airplane’s approach guidance.",
    "60 KIAS": "When a headwind gust dies away, airspeed can drop. Subtracting 5 kt would leave less margin. This technique adds those 5 kt to the normal 65, giving 70 KIAS.",
    "65 KIAS": "The usual 65 KIAS is your starting point. With the gust 10 kt above steady, the half-gust allowance is 5 kt. Check that 70 KIAS fits the handbook guidance and available runway."
  },
  "wx3-09": {
    "The lighter airplane": "The lighter transport’s wings have less weight to support in level flight. At the same speed and configuration, the heavier one needs more lift and leaves stronger spinning trails of air behind it.",
    "Both generate the same wake": "Matching speed and flap settings still leaves a difference in lift. Each airplane must support its own weight. Expect stronger vortices behind the heavier one, especially when it’s also clean and slow."
  },
  "wx3-10": {
    "It should remain above you at the airplane’s altitude": "The larger airplane’s altitude marks where it left the wake. Its vortices can sink several hundred feet in a minute, enough to reach your path. Avoid crossing below and behind it.",
    "It should rise as the vortices expand": "The spinning trails usually descend at first. With only a few hundred feet between you, picture where the wind could carry them as they sink and steer clear.",
    "It should disappear immediately as the airplane passes": "The airplane can be well past your route while its wake still crosses it. Allow for the vortices to sink and drift with the wind. Avoid flying below and behind it."
  },
  "wx3-11": {
    "Duck below its path and land near the threshold": "Ducking under the jet’s approach puts you where its vortices can sink. Stay at or above its path. Since landing beyond it leaves too little runway, go around clear of the wake.",
    "Land beyond the jet and count on maximum braking": "Landing beyond the jet’s touchdown point helps with wake but leaves you short of stopping distance. Go around clear of the wake and arrange more spacing before trying again."
  },
  "wx3-12": {
    "Rotate after its rotation point, so its wake has time to drift away": "Rolling farther can put you right in the wake as you lift off. Plan to rotate at normal speed before the larger airplane’s rotation point and climb above its path, or wait for more spacing.",
    "Lift off at its rotation point and stay low": "The wake starts at rotation and can settle into a low climb path. Rotate before that point at normal speed and stay above the other airplane’s path until clear. If you can’t, wait.",
    "Follow its climb path exactly": "Following the same path takes you where the wings just shed their vortices. If you can rotate sooner at normal speed, climb above that path until turning clear. Otherwise arrange more spacing."
  },
  "wx3-13": {
    "The crosswind component keeps both vortices fixed over the runway centerline": "A light crosswind can hold the upwind vortex near the runway while carrying the other farther away. The tailwind can move that lingering vortex forward into the touchdown zone.",
    "Both vortices immediately rise above the next airplane’s approach": "Wake from final can settle toward the surface. A little wind from behind and to one side can move a vortex into your touchdown zone and keep it there. Allow extra spacing."
  },
  "wx3-14": {
    "30 seconds": "The wings produced lift all the way down the runway, even though the wheels never touched. The wake can settle into your path. Allow at least two minutes after the low approach.",
    "1 minute": "One minute after a low approach, the wake could be right where you’ll lift off or touch down. The AIM recommends at least two minutes. Wait longer if you’re unsure.",
    "90 seconds": "Ninety seconds leaves you half a minute short of the recommended two minutes. Wake can drift along the runway in a light quartering wind, so leave more time if needed."
  },
  "wx3-15": {
    "That wind speed stops the upwind vortex from rotating": "A vortex can stay almost still over the pavement and keep spinning. A 3 kt crosswind can offset the upwind core’s outward motion of about 2–3 kt near the ground.",
    "Both cores sink at about that rate in any wind": "The 2–3 kt describes sideways movement as the vortices spread apart near the ground. A 3 kt wind blowing across the runway can nearly cancel that movement on the upwind side.",
    "A wake can form only above that crosswind speed": "Wings producing lift leave vortices even in calm air. A 3 kt crosswind matters because it can match one core’s 2–3 kt outward drift and leave it near your runway."
  },
  "wx3-16": {
    "Airspeed rises and lift initially increases": "You’d gain airspeed entering a stronger headwind. Here the headwind vanishes. With nearly the same speed over the ground, the wing suddenly sees less airflow. Lift drops and the sink rate can increase.",
    "Airspeed and lift stay about the same": "The view of the runway may barely change at first. The airspeed indicator responds to the lost headwind, and lift can fall immediately. Follow your airplane’s wind shear escape procedure."
  },
  "wx3-17": {
    "The gust at the runway threshold": "The tower gives the threshold wind separately as 170° at 12 kt. The 30 kt loss warns of a possible drop in airspeed out on final. Stay clear and tell the tower you need another plan.",
    "Wind speed at two miles from the runway": "Two miles tells you where to expect the hazard. “Loss” tells you what could happen there. Your airspeed could drop by 30 kt. Avoid that approach and coordinate with the tower.",
    "An amount to add to approach speed": "Adding 30 kt won’t protect you from the downdraft and abrupt wind changes in a microburst. The alert warns of possible airspeed loss. Stay out of the affected area and arrange an alternative with ATC."
  },
  "wx3-18": {
    "72 KIAS": "A target of 72 KIAS includes the full 12 kt spread between 15 and 27. Halve that spread before adding it. That gives 60 + 6, or 66 KIAS. Recheck landing distance.",
    "87 KIAS": "The 27 kt peak includes the 15 kt steady wind. Subtract that first, leaving a 12 kt gust factor. Add half of 12 to 60 for a target of 66 KIAS.",
    "60 KIAS": "The extra speed gives some margin if a gust fades. Here the headwind varies by 12 kt, so the technique adds 6 to 60 for 66 KIAS. Severe shear still calls for avoidance."
  },
  "wx3-19": {
    "Low on the upwind side of the hangars": "Trace the wind from the hangars toward the runway. After it passes over the roofs and around the corners, eddies form downwind, right where you could meet them low over the runway.",
    "At pattern altitude on the downwind leg": "The downwind side of a building depends on where the wind is blowing. Here it’s the side facing the runway. Expect the roughest air from those hangars down low as you land."
  },
  "wx3-20": {
    "Power application through liftoff": "Power application can produce jet blast or propwash. Wingtip vortices come from lift. Picture the trail beginning as the nose rises for takeoff and continuing until touchdown.",
    "Departure climb through top of descent": "The wings are already making lift at rotation and keep supporting the airplane through descent and final. Mark the wake trail from the rotation point all the way to touchdown.",
    "Main wheel touchdown through nosewheel lowering": "Picture a line from rotation to main wheel touchdown. The wake along that line can still sink and drift while the nosewheel comes down and the airplane rolls away."
  },
  "wx3-21": {
    "A steady drift that calls for a small heading change": "A steady crosswind can move the whole trainer sideways. In a vortex, air can rise under one wing and sink under the other, rolling the airplane faster than you can counter.",
    "A uniform loss of lift across both wings": "The air spins around the core. Your wings can meet opposite vertical flows at the same time. That difference can roll a short-span trainer despite full opposing aileron.",
    "A sustained headwind that shortens the ground roll": "You can’t count on a braking effect from wake. The air spins around each vortex core, and the roll it produces can overpower a trainer’s ailerons."
  },
  "wx3t-01": {
    "The upwind vortex always moves across first": "Viewed from final, the left vortex tends to move left near the ground. This wind slows it down while carrying the right vortex faster toward your runway.",
    "Both vortices will remain above the left runway": "The vortices can sink and spread apart. On the right, that outward movement and the wind both carry the vortex toward the parallel runway. Ask for more spacing if needed."
  }
};

export default applyFeedback(notes, rev);
