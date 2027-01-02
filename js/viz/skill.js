// Hands-on skill diagrams. Each model in ./skill-<id>.js is a pure function
// of its controls, with a few unscored practice cases:
//   { name, source, height=200, controls:[choice()|range()],
//     scene(values) -> { art, desc, title, why },
//     check(n) -> trial(art, desc, ask, answer, why, [wrong, why], [wrong, why]) }
import { h, shuffle, loadPart } from "../core/util.js?v=026efb1c50";

const button = (text, onclick, cls="") => h("button",{type:"button",class:cls,onclick},text);

export async function mount(host,{id, draft={}, initial, exploreOnly=false}={}) {
  const m = (await loadPart(import.meta.url,`./skill-${id}.js`)).default;
  if (!host.isConnected) return;
  const values = draft.values ||= Object.fromEntries(m.controls.map(c=>[c.key,initial?.[c.key]??c.start]));
  const art = h("div",{class:"expt-chart"});
  const left = h("div",{class:"expt-left"},art,h("div",{class:"expt-note"},m.source));
  const body = h("div",{class:"expt-body"});
  const tag = h("span",{class:"label"});
  const title = h("h3",{tabindex:"-1"},m.name);
  const action = button("",()=>mode(!draft.testing,true),"expt-toggle");
  const panel = h("section",{class:"expt skill-view","aria-label":m.name,"data-subject":id});
  if (!exploreOnly) panel.append(h("div",{class:"expt-top"},tag,title,m.check ? action : null));
  panel.append(left,body);
  host.append(panel);

  function show(r) {
    art.innerHTML = `<svg viewBox="0 0 360 ${r.height||m.height||200}" role="img">${r.art}</svg>`;
    art.firstChild.setAttribute("aria-label",r.desc);
  }
  function focus() {
    title.focus({preventScroll:true});
    const r = panel.getBoundingClientRect();
    if (r.top < 70 || r.top > innerHeight*.4) panel.scrollIntoView({block:"start"});
  }
  function explore() {
    const head = h("strong",{}), why = h("p",{});
    const feedback = h("div",{class:"expt-result","aria-live":"polite","aria-atomic":"true"},head,why);
    function draw() {
      const r = m.scene(values);
      m.controls.forEach((c,i)=>{ controls[i].hidden=!!c.hide?.(values); });
      show(r);
      head.textContent = r.title;
      why.textContent = r.why;
    }
    const controls = m.controls.map(c=>{
      if (c.values) {
        const group = h("div",{class:"expt-choices",role:"group","aria-label":c.title});
        const set = i=>{
          values[c.key]=i;
          [...group.children].forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
        };
        c.values.forEach((v,i)=>group.append(button(v,()=>{ set(i); draw(); })));
        set(values[c.key]);
        return h("div",{class:"expt-input"},h("div",{},c.title),group);
      }
      const out = h("span",{}), input=h("input",{type:"range","aria-label":c.title,min:c.min,max:c.max,step:c.step,value:values[c.key]});
      const read = ()=>{
        values[c.key] = Number(input.value);
        out.textContent = c.fmt(values[c.key]);
        input.setAttribute("aria-valuetext",out.textContent);
      };
      read();
      input.oninput = ()=>{ read(); draw(); };
      return h("label",{class:"expt-input"},h("div",{},c.title,out),input);
    });
    body.replaceChildren(...controls,feedback);
    draw();
  }
  function check() {
    const a = draft.attempt ||= {n:draft.n||0, order:shuffle([0,1,2])};
    const t = m.check(a.n);
    show(t);
    const buttons = h("div",{class:"expt-answers",role:"group","aria-label":t.ask});
    const reply = h("div",{class:"expt-feedback",role:"status",tabindex:"-1"});
    const choices = [t.answer,...t.wrong.map(w=>w[0])];
    function explain() {
      const ok = a.pick===0;
      [...buttons.children].forEach((b,i)=>{
        const v = a.order[i];
        b.disabled = true;
        b.classList.toggle("right",v===0);
        b.classList.toggle("wrong",!ok&&v===a.pick);
        if (v===0 || v===a.pick) b.firstChild.textContent = v===0 ? "✓" : "×";
      });
      const next = button("Next example →",()=>{ delete draft.attempt; check(); focus(); },"expt-next");
      reply.replaceChildren(h("p",{},h("strong",{},ok ? "That’s right." : t.wrong[a.pick-1][1])," "+t.why),
        h("div",{class:"expt-foot"},h("span",{},`${draft.right||0} of ${draft.tried||0} right`),next));
    }
    a.order.forEach((index,i)=>{
      const b = button(choices[index],()=>{
        if (a.pick!=null) return;
        a.pick=index;
        draft.n=a.n+1;
        draft.tried=(draft.tried||0)+1;
        if (!index) draft.right=(draft.right||0)+1;
        explain();
        reply.focus({preventScroll:true});
        if (reply.getBoundingClientRect().bottom>innerHeight-12) reply.scrollIntoView({block:"nearest"});
      });
      b.prepend(h("span",{"aria-hidden":"true"},"ABC"[i]));
      buttons.append(b);
    });
    if (a.pick!=null) explain();
    else reply.append(h("p",{class:"expt-small"},"Practice only. This isn’t scored."));
    body.replaceChildren(h("p",{class:"expt-question"},t.ask),buttons,reply);
  }
  function mode(testing,move) {
    draft.testing=testing;
    panel.classList.toggle("is-test",testing);
    action.textContent = testing ? "Explore" : "Test yourself →";
    tag.textContent = testing ? "Practice" : "Explore";
    testing ? check() : explore();
    if (move) focus();
  }
  mode(!exploreOnly && !!m.check && !!draft.testing,false);
  return {destroy(){ panel.remove(); }};
}
