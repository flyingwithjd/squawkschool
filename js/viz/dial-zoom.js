// Enlarge one instrument inside its own stage. Staying in the stage keeps
// the surrounding controls usable and works the same in a lesson, a
// teaching view and a diagram embedded in a dialog.
import { h } from "../core/util.js?v=c2f8d58401";

// Shared behavior: step through the dials, close with the back button or
// Escape, and return focus to the dial that was open.
// keys() lists the dials in order. render(key) paints the state.
export function dialZoom(F, { keys, render, target, draft = {}, navClass = "dial-nav" }) {
  let current = null;
  const back = h("button", { class: "zoom-back", type: "button" }, "Full panel");
  const step = (n, label) => {
    const btn = h("button", { type: "button", "aria-label": label }, n < 0 ? "←" : "→");
    btn.onclick = () => {
      const order = keys();
      show(order[(order.indexOf(current) + n + order.length) % order.length]);
    };
    return btn;
  };
  const nav = h("div", { class: navClass, role: "group" }, step(-1, "Previous gauge"), back, step(1, "Next gauge"));
  function show(key, restore = false) {
    const previous = current;
    current = key ?? null;
    nav.hidden = !current;
    back.classList.toggle("show", !!current);
    F.stage.classList.toggle("zoomed", !!current);
    render(current, nav);
    if (!current && restore && previous) target(previous)?.focus({ preventScroll: true });
  }
  back.onclick = () => show(null, true);
  F.stage.addEventListener("keydown", e => {
    if (e.key === "Escape" && current) {
      // Inside a dialog, the first Escape closes only the enlarged dial.
      e.preventDefault();
      e.stopPropagation();
      show(null, true);
    }
  });
  F.on(() => { draft.zoom = current; });
  return {
    nav, back, show,
    toggle: key => show(key === current ? null : key),
    start: () => show(keys().includes(draft.zoom) ? draft.zoom : null),
    get current() { return current; }
  };
}

// For a single row of dials that is rebuilt on every change. The enlarged
// copy covers the whole stage, so the layout underneath never moves.
// Call set(dials) after each rebuild with [{key, name, cell, face, reading, note, warn}].
export function dialOverlay(F, draft) {
  let dials = [];
  const face = h("div", { class: "dial-face" });
  const name = h("div", { class: "dial-name" });
  const reading = h("div", { class: "dial-reading" });
  const note = h("div", { class: "dial-note" });
  const text = h("div", { class: "dial-text", role: "status" }, name, reading, note);
  const view = h("div", { class: "dial-zoom", role: "group", "aria-label": "Enlarged instrument" });
  const find = key => dials.find(d => d.key === key);
  const zoom = dialZoom(F, {
    draft,
    keys: () => dials.map(d => d.key),
    target: key => find(key)?.cell,
    render(key, nav) {
      const d = find(key);
      view.hidden = !d;
      for (const el of F.stage.children) if (el !== view && el.tagName !== "OUTPUT") el.inert = !!d;
      if (!d) { face.replaceChildren(); return; }
      nav.setAttribute("aria-label", d.name);
      face.replaceChildren(d.face.cloneNode(true));
      name.textContent = d.name;
      reading.textContent = d.reading;
      note.textContent = d.note || "";
      note.hidden = !d.note;
      view.classList.toggle("dial-warn", !!d.warn);
    }
  });
  view.append(zoom.nav, face, text);
  face.onclick = () => zoom.show(null, true);
  F.stage.append(view);
  let started = false;
  return {
    set(next) {
      dials = next;
      for (const d of dials) {
        const holder = h("div", { class: "dial-holder" });
        d.face.before(holder);
        holder.append(d.face);
        d.cell.classList.add("dial-target");
        d.cell.title = "Enlarge " + d.name.toLowerCase();
        d.cell.setAttribute("role", "button");
        d.cell.setAttribute("tabindex", "0");
        d.cell.setAttribute("aria-label", "Enlarge " + [d.name, d.reading, d.note].filter(Boolean).join(", "));
        const open = () => {
          zoom.show(d.key);
          zoom.back.focus({ preventScroll: true });
        };
        d.cell.onclick = open;
        d.cell.onkeydown = e => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          e.stopPropagation();
          open();
        };
      }
      if (!started) { started = true; zoom.start(); }
      else if (zoom.current) zoom.show(zoom.current);
    }
  };
}
