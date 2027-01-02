// Touch-friendly plotter for sectional excerpts. Tap a start and an end,
// drag either point to adjust, and read distance and true course.
// Loaded only when a student opens it from the figure viewer.
import { h, s, clamp } from "../core/util.js?v=c2f8d58401";

// Calibrated from each excerpt's graticule (30′ of latitude = 30 NM).
// [NM across the full image width, clockwise tilt of true north at the
// image center in degrees, change in tilt across the width].
export const CHARTS = {
  20: [68.86, 0.29, -0.86],
  21: [52.58, -2.73, -0.91],
  22: [53.09, 2.37, -0.92],
  23: [56.28, 1.57, -0.55],
  26: [56.46, 1.10, -0.97],
};

// Points are fractions of the image width and height.
export function measure(F, a, b) {
  const [span, tilt, drift] = CHARTS[F.n];
  const dx = (b[0] - a[0]) * span, dy = (b[1] - a[1]) * span * F.h / F.w;
  const north = tilt + drift * ((a[0] + b[0]) / 2 - .5);
  const course = (Math.atan2(dx, -dy) * 180 / Math.PI - north + 720) % 360;
  return { nm: Math.hypot(dx, dy), course: Math.round(course) % 360 || 360 };
}

export function plotter({ F, box, img, panel, toggle }) {
  const pts = [];
  let drag = null, frame = 0;
  const layer = h("div", { class: "plot-layer" });
  const svg = s("svg", { class: "plot-line", "aria-hidden": "true" });
  const halo = s("line", { class: "plot-halo" }, svg), line = s("line", {}, svg), head = s("path", {}, svg);
  const handles = ["Start point", "End point"].map((name, i) => h("button", {
    type: "button", class: "plot-pt" + (i ? " end" : ""), "aria-label": name + ". Use the arrow keys to move it.", hidden: true }));
  layer.append(svg, ...handles);
  const loupe = h("div", { class: "plot-loupe", "aria-hidden": "true", hidden: true });
  loupe.style.backgroundImage = `url("${F.src}")`;
  const read = h("output", { class: "plot-read", "aria-live": "polite" });
  const swap = h("button", { type: "button", class: "chip plot-swap" }, "Reverse");
  const clear = h("button", { type: "button", class: "chip plot-clear" }, "Clear");
  const actions = h("div", { class: "plot-actions" }, swap, clear, toggle);
  const hint = h("p", { class: "plot-hint" });
  panel.replaceChildren(read, hint, actions);
  box.append(layer, loupe);
  box.classList.add("plotting");

  const size = () => [img.offsetWidth, img.offsetHeight];
  function draw() {
    frame = 0;
    const [w, hh] = size();
    Object.assign(layer.style, { left: img.offsetLeft + "px", top: img.offsetTop + "px", width: w + "px", height: hh + "px" });
    svg.setAttribute("viewBox", `0 0 ${w} ${hh}`);
    handles.forEach((el, i) => {
      el.hidden = !pts[i];
      if (pts[i]) el.style.transform = `translate(${pts[i][0] * w}px,${pts[i][1] * hh}px)`;
    });
    svg.style.display = pts[1] ? "" : "none";
    if (pts[1]) {
      const [x1, y1, x2, y2] = [pts[0][0] * w, pts[0][1] * hh, pts[1][0] * w, pts[1][1] * hh];
      for (const l of [halo, line]) for (const [k, v] of Object.entries({ x1, y1, x2, y2 })) l.setAttribute(k, v);
      const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      head.setAttribute("d", Math.hypot(x2 - x1, y2 - y1) > 50 ? "M8 0 L-7 -8 L-3 0 L-7 8Z" : "");
      head.setAttribute("transform", `translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${ang})`);
      const { nm, course } = measure(F, pts[0], pts[1]);
      read.replaceChildren(h("b", {}, `${nm.toFixed(1)} NM`), h("b", {}, `${String(course).padStart(3, "0")}° true`));
      hint.textContent = "Drag a point to adjust. Apply variation for magnetic.";
    } else {
      read.textContent = pts[0] ? "Now tap where you finish." : "Tap where you start.";
      hint.textContent = "Zoom in for precision. The chart still scrolls.";
    }
    swap.hidden = !pts[1];
    clear.hidden = !pts[0];
  }
  const redraw = () => { if (!frame) frame = requestAnimationFrame(draw); };
  const at = e => { const r = img.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; };

  // A mouse drag that pans the zoomed chart also ends in a click.
  let down = null;
  const press = e => { down = [e.clientX, e.clientY]; };
  const tap = e => {
    if (e.target.closest(".plot-pt") || pts.length > 1) return;
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    const r = img.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    pts.push(at(e));
    draw();
  };
  // A double tap places two points here, so keep it from zooming.
  const stop = e => e.stopPropagation();
  box.addEventListener("pointerdown", press);
  box.addEventListener("click", tap);
  box.addEventListener("dblclick", stop, true);

  function magnify(i) {
    const [w, hh] = size(), k = 2.5, R = 56;
    const x = img.offsetLeft + pts[i][0] * w - box.scrollLeft;
    // Sit in the top corner away from the finger.
    const left = x < box.clientWidth / 2 ? box.clientWidth - 2 * R - 8 : 8;
    Object.assign(loupe.style, { left: box.scrollLeft + left + "px", top: box.scrollTop + 8 + "px",
      backgroundSize: `${w * k}px ${hh * k}px`, backgroundPosition: `${R - 3 - pts[i][0] * w * k}px ${R - 3 - pts[i][1] * hh * k}px` });
    loupe.hidden = false;
  }
  handles.forEach((el, i) => {
    el.addEventListener("pointerdown", e => {
      if (e.button) return;
      e.preventDefault(); e.stopPropagation();
      try { el.setPointerCapture(e.pointerId); } catch {}
      // Follow the pointer on the window: WebKit can drop capture mid-drag.
      addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
      drag = { id: e.pointerId, from: at(e), start: pts[i].slice(), touch: e.pointerType !== "mouse" };
      el.classList.add("held");
      if (drag.touch) magnify(i);
    });
    const move = e => {
      if (drag?.id !== e.pointerId) return;
      const r = img.getBoundingClientRect();
      pts[i] = [clamp(drag.start[0] + (e.clientX - r.left) / r.width - drag.from[0], 0, 1),
        clamp(drag.start[1] + (e.clientY - r.top) / r.height - drag.from[1], 0, 1)];
      redraw();
      if (drag.touch) magnify(i);
    };
    const end = e => {
      if (drag && e.pointerId !== drag.id) return;
      removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end);
      drag = null; loupe.hidden = true; el.classList.remove("held");
    };
    // Keep the browser from treating the drag as a scroll or fling.
    el.addEventListener("touchmove", e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener("keydown", e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault(); e.stopPropagation();
      const [w, hh] = size(), n = e.shiftKey ? 10 : 2;
      pts[i] = [clamp(pts[i][0] + d[0] * n / w, 0, 1), clamp(pts[i][1] + d[1] * n / hh, 0, 1)];
      draw();
    });
  });
  swap.onclick = () => { pts.reverse(); draw(); };
  clear.onclick = e => { pts.length = 0; draw(); if (!e.detail) seed(); else toggle.focus({ preventScroll: true }); };
  draw();
  return {
    draw,
    // Keyboard users get a starting line in the middle of the view.
    seed() {
      const [w, hh] = size();
      const cx = clamp((box.scrollLeft + box.clientWidth / 2 - img.offsetLeft) / w, .2, .8);
      const cy = clamp((box.scrollTop + box.clientHeight / 2 - img.offsetTop) / hh, .15, .85);
      pts.splice(0, 2, [cx - .15, cy + .08], [cx + .15, cy - .08]);
      draw();
      handles[0].focus({ preventScroll: true });
    },
    remove() {
      cancelAnimationFrame(frame);
      box.removeEventListener("pointerdown", press);
      box.removeEventListener("click", tap);
      box.removeEventListener("dblclick", stop, true);
      box.classList.remove("plotting");
      layer.remove(); loupe.remove();
      panel.replaceChildren(toggle);
    },
  };
}
