// Fill the moving surfaces on the ramp and name the way each one moves.
import { tags3d, surfaceLabel } from "./tags3d.js?v=026efb1c50";
import { GOLD } from "./wire-palette.js?v=026efb1c50";

// [surface tag, anchor in model feet, pose key, label, above/below, beside]
const CUES = [
  ["aileronsL", [-3.2, 7.0, -13.5], "ail", "↓ Left down", -1],
  ["aileronsR", [-3.2, 7.0, 13.5], "ail", "↑ Right up", -1],
  ["flapsL", [-3.4, 6.7, -5.8], "flap", "↓ Down", -1],
  ["flapsR", [-3.4, 6.7, 5.8], "flap", "↓ Down", -1],
  ["elevatorSurf", [-17.6, 4.65, 3.6], "elev", "↑ Up", 1],
  ["rudderSurf", [-18.7, 7.2, 0], "rud", "Rudder right", 0, 1],
  ["wheel0", [4.2, 0.6, 0], "steer", "Nosewheel right", 0, -1]
];

export function rampCues(S, stage) {
  const T = S.THREE;
  const fill = new T.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .62, side: T.DoubleSide, depthWrite: false });
  const fills = S.P.meshes.filter(m => ["ailerons", "flaps", "elevator", "rudder"].includes(m.userData.part)).map(mesh => {
    const skin = new T.Mesh(mesh.geometry, fill);
    skin.visible = false;
    skin.renderOrder = 1;
    skin.userData.part = mesh.userData.part;
    mesh.add(skin);
    return skin;
  });
  const tags = tags3d(stage);
  const cues = CUES.map(([key, at, axis, text, side, beside]) => {
    const t = tags.add(text, { cls: "on ramp-cue", tight: true });
    t.on = false;
    return { t, axis, side, beside, at: surfaceLabel(S, key, at) };
  });
  S.setOverlay(() => {
    // Screen position of the left main wheel, for pointer checks.
    const wheel = S.project([-1.2, 0.9, -4.1]);
    stage.dataset.wheel = Math.round(wheel.x) + "," + Math.round(wheel.y);
    const H = stage.clientHeight, gap = Math.max(22, Math.min(54, H * .2));
    const mid = S.project([-3, 5, 0]).x;
    const reach = Math.min(110, stage.clientWidth * .24);
    tags.place(cues.map(({ t, side, beside, at }) => {
      if (!t.on) return { t, q: null };
      const q = at();
      const out = Math.sign(q.x - mid) || 1;
      return { t, q, center: beside ? { x: q.x + beside * reach, y: q.y + beside * -8 } : { x: q.x + out * 18, y: q.y + side * gap } };
    }), 6, H - 6);
  });
  return (parts = [], pose = {}) => {
    for (const skin of fills) skin.visible = parts.includes(skin.userData.part);
    for (const cue of cues) cue.t.on = !!pose[cue.axis];
    S.kick();
  };
}
