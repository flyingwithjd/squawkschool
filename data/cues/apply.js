// Per-unit cue revisions, keyed by page id:
//   { ask, at, tab, answer, tips: [...], opener }
export function applyCues(all, kind, map) {
  for (const [unit, pages] of Object.entries(all)) for (const [page, c] of Object.entries(pages)) {
    const key = unit + "/" + page, old = map[key];
    if (kind === "prompt" && (c.ask || c.at || c.tab !== undefined)) {
      const tab = c.tab ?? old?.[2];
      map[key] = [c.ask ?? old[0], c.at ?? old[1], ...(tab !== undefined ? [tab] : [])];
    }
    if (kind === "answer" && c.answer) map[key] = c.answer;
    if (kind === "tips" && c.tips) map[key] = c.tips;
    if (kind === "opener" && c.opener) map[key] = c.opener;
  }
}
