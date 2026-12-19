import { h } from "../core/util.js?v=c7741bf882";

export const page = (host) => { const p = h("div", { class: "page" }); host.append(p); return p; };
export const meter = (x, big) => `<div class="meter${big ? " big" : ""}"><i style="width:${x * 100}%"></i></div>`;
export const foot = () => `<div class="footer">Squawk School is a study aid for ground training. It does not replace instruction from an authorized instructor, the FAA handbooks, the regulations, or your aircraft's Pilot's Operating Handbook. Figures for the Cessna 172S are stated from the manufacturer's published limitations for study; always use the POH for the airplane you fly. <a href="#/about">Sources and licenses</a></div>`;
