import { h } from "../core/util.js?v=c2f8d58401";

// Keep lookup exercises solvable before the explanation and offline.
// The linked publication stays available even when reasoning is hidden.
export function lookupTable(data, ref, open, embedded) {
  const {title, headings, rows, answer} = data;
  const cells = (values, head=false) => h("tr", {}, values.map((value,i) =>
    h(head || !i ? "th" : "td", {
      ...(head || !i ? { scope:head ? "col" : "row" } : {}),
      ...(open && i === answer ? { class:"is-relevant" } : {})
    }, value)
  ));
  return h("table", {class:"worked-lookup"},
    h("caption", {}, h("span",{},title), ref && (embedded ? h("span",{},ref[0]) : h("a",{href:ref[1],target:"_blank",rel:"noopener"},ref[0]+" ↗"))),
    h("thead", {}, cells(headings,true)), h("tbody", {}, rows.map(values=>cells(values))));
}
