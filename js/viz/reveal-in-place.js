// Respect the reader's position. Only clear the sticky header or fixed phone
// navigation when the relevant content would otherwise be covered. For long
// answers reveal the start of the feedback, leaving the rest to the reader.
export function revealInPlace(target, { focus = target, preview = false, keep = null } = {}) {
  focus?.focus({ preventScroll: true });
  const box = target.getBoundingClientRect();
  const header = document.querySelector(".top");
  const pageBar = target.closest(".reader")?.querySelector(":scope > .prog");
  const nav = document.querySelector("nav.nav");
  const top = Math.max(0, header?.getBoundingClientRect().bottom || 0,
    pageBar && getComputedStyle(pageBar).position==="sticky" ? pageBar.getBoundingClientRect().bottom : 0) + 8;
  const bottom = (nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight) - 8;
  let end = preview ? Math.min(box.bottom, box.top + 96) : box.bottom;
  // Only when a shift is necessary, fit as much of the explanation as
  // possible while keeping its picture in view. Prioritize the first lines.
  if (keep && end > bottom) {
    const room = bottom - top;
    end = Math.max(end, Math.min(box.bottom, keep.getBoundingClientRect().top + room));
  }
  const delta = Math.min(box.top - top, Math.max(0, end - bottom));
  if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: "instant" });
}
