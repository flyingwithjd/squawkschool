// Phone variants of SVG visuals: on phones (<=600px) a visual may build a narrower picture whose labels render at 11px or more.
// export const mount = responsive(build);  build(host, opts, P) -> { destroy }.  vb(F, P, wide, phone) sets the stage aspect and returns the viewBox string.
const mq = window.matchMedia("(max-width: 600px)");
export function responsive(build) {
  return (host, opts = {}) => {
    let phone = mq.matches;
    let inst = build(host, opts, phone, opts.draft?.state ?? {});
    function resize() {
      // A browser can notify after several resizes, back at the original width.
      if (phone === mq.matches) return;
      phone = mq.matches;
      // Preserve the student's inputs across a layout swap. This state belongs
      // to this mounted exercise only, never the shared lesson specification.
      const state = inst.snapshot?.() ?? {};
      inst.destroy();
      host.replaceChildren();
      inst = build(host, opts, phone, state);
    }
    mq.addEventListener("change", resize);
    return { destroy() {
      mq.removeEventListener("change", resize);
      if (opts.draft) opts.draft.state = inst.snapshot?.();
      inst.destroy();
    } };
  };
}
export function vb(F, P, wide, phone) { const v = P ? phone : wide; if (P) F.stage.style.aspectRatio = `${v[2]} / ${v[3]}`; return v.join(" "); }
