// Question revisions for fl11. Format: ./apply.js
export default {
  "fl11k-01": {
    t: "fl11.t180", sec: "t180",
    q: "You lose the horizon in haze at 5,500 ft. The airplane is under control and has a working autopilot you know how to use. What does the Airplane Flying Handbook suggest doing with it?",
    a: "Engage it to help hold attitude and keep monitoring",
    x: {
      "Leave it off so your hand-flying skills stay sharp": "This emergency isn’t the time to practice. The handbook advises using any available aid to attitude control, such as an autopilot or wing leveler, so you can keep control and call for help.",
      "Engage it and turn your full attention to the radio": "Engaging it is the right move, but you still have to watch it. Failing to monitor automation can lead to an upset. Keep the flight instruments in your scan while you talk to ATC.",
    },
    why: "Keeping the wings level is the main task after losing the horizon. An autopilot or wing leveler helps hold attitude and frees attention for an emergency call. Use a mode you understand and keep monitoring the instruments.",
    src: "AFH 18 · AFH 5 · ACS PA.VIII.E.K4",
    sit: ["While you’re in cloud with the autopilot engaged, the airplane rolls into a steep, accelerating descending turn. What should you do with the autopilot?", "Disconnect it and recover by hand, following the aircraft procedure. Automation helps hold a stable attitude, but the FAA’s upset recovery guidance starts by disconnecting the autopilot or wing leveler. Then reduce power, release back pressure, roll level and raise the nose smoothly."],
  },
  "fl11-07": {
    a: "Reduce power, release back pressure, roll level, raise the nose",
    x: {
      "Reduce power, raise the nose, then roll the wings level smoothly": "Raising the nose while still banked tightens the turn and adds load. After reducing power, release back pressure and roll level with coordinated controls. Raise the nose last.",
      "Release back pressure, roll level while pulling, then reduce power": "Power comes down first to limit acceleration. Pulling during the roll loads the wing when it’s easiest to overstress. Keep the back pressure off until the wings are level.",
    },
    why: "Reduce power, release back pressure, roll the wings level with coordinated controls, then raise the nose smoothly. Releasing back pressure unloads the wing before the roll. Pulling hard while banked tightens the turn and can overload the airplane. Follow your airplane’s procedure if it differs.",
    sit: ["A simulator freezes as a pilot pulls hard in a fast spiral dive. What will happen to the turn, and how should recovery begin?", "The pull tightens the turn and can overload the airplane because much of the lift acts sideways. Reduce power, release back pressure, roll the wings level with coordinated controls, then raise the nose smoothly."],
  },
  "fl11-08": {
    x: {
      "About 20°, to finish the turn sooner": "Twenty degrees is double the handbook’s limit. A steeper bank takes more lift away from holding altitude and invites overbanking. Use the smallest practical bank, no more than 10°.",
      "Up to 30° to shorten the turn": "A steeper bank shortens the turn and increases the risk of overbanking or losing height. With little instrument experience, keep the bank as shallow as practical, at most 10°. Get ATC help and allow room for the turn.",
    },
  },
};
