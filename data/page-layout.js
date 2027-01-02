// How a lesson page introduces its opening question.
//   readFirst: teach first. The question and its answer follow the reading.
//   lead: a few facts shown above the question, so it can be reasoned out.
//   open: show the answer at once, because the diagram already gives it.
const readFirst = { readFirst: true };
export const PAGE_LAYOUT = {
  "gl11/log": readFirst,
  "gl11/exp": readFirst,
  "gl11/asrs": readFirst,
  "gl17/classes": readFirst,
  "rg3/ops": readFirst,
  "ad1/att": readFirst,
  "gl1/certs": readFirst,
  "ap6/gun": readFirst,
  "gl10/wx": readFirst,
  "gl8/pirep": readFirst,

  "gl1/begin": { open: true },
  "gl8/codes": { open: true },
  "gl14/plotter": { open: true },
  "gl9/partial": { open: true },

  "gl14/gpsuse": { open: true, lead: "Desired track (DTK) is the direction of your GPS leg. Track (TRK) is the way you’re actually moving over the ground. Bearing (BRG) points straight from you to the waypoint, and cross-track (XTK) is how far you are to the side of the leg." },
  "gl14/e6b": { lead: "On the wind side of an E6B, a clear disk turns under a fixed mark called the true index. The grommet is the pivot at the center of the disk. You pencil a dot on the disk for the wind and read the answer from the grid underneath." },
  "em1/pattern": { open: true, lead: "A key position is a familiar spot from which you judge the rest of a power-off approach, such as abeam your touchdown point at about pattern altitude. A 172S glides about 1.5 NM for every 1,000 ft." },
  "gl1/build": { lead: "A truss fuselage carries its loads in a braced frame. In a monocoque fuselage the outer shell does nearly all the work. A semimonocoque fuselage adds frames and lengthwise stiffeners that share the load with the skin." },
  "gl1/wind": { lead: "When taxiing a nosewheel airplane in wind, set the controls so a gust can’t lift a wing or the tail. With wind from ahead and to one side, turn the yoke toward it. With wind from behind and to one side, push the yoke forward and turn it away." },
  "gl14/vor": { lead: "A VOR station sends out courses in every direction. Each one is a radial, named for its magnetic direction outward from the station. You pick a course with the selector knob (OBS), and the needle shows which side of that course you’re on." },
  "gl14/latlong": { lead: "Latitude measures north or south of the equator. Longitude measures east or west, along meridians that run from pole to pole. Each degree has 60 minutes (′), and one minute of latitude is about one nautical mile." },
};
