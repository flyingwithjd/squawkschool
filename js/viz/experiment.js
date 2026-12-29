import { h, shuffle, fmtDue, loadPart } from "../core/util.js?v=f818a7bc6f";
import { lookup, abilities } from "../../data/investigations.js?v=f818a7bc6f";
import { history, nextCase, recordCheck } from "../core/transfer.js?v=f818a7bc6f";

export async function loadModel(id) {
  const info = lookup(id);
  if (!info) throw new Error("Unknown illustration");
  const models = await loadPart(import.meta.url,`./models-${info.group}.js`);
  return models[id];
}
const button = (text, onclick, cls="")=>h("button",{type:"button",class:cls,onclick},text);
export async function mount(host,{id, logLink, draft={}, initial, test=false, exploreOnly=false, onAnswer, onNext, nextLabel}={}) {
  const m = await loadModel(id);
  const linked = logLink && (await loadPart(import.meta.url,"./navlog.js")).routeFuel;
  if (!host.isConnected) return;
  const {name, ability} = lookup(id);
  const baseValues = draft.values ||= Object.fromEntries(m.controls.map(c=>[c.key,initial?.[c.key]??c.start]));
  const panel = h("section",{class:"expt","aria-label":name,"data-subject":id});
  const art = h("div",{class:"expt-chart"});
  const left = h("div",{class:"expt-left"},art);
  const body = h("div",{class:"expt-body"});
  const tag = h("span",{class:"label"});
  const title = h("h3",{tabindex:"-1"},name);
  const action = button("",()=>switchMode(!draft.testing),"expt-toggle");
  const source = h("div",{class:"expt-note"},m.source);
  if(!exploreOnly)panel.append(h("div",{class:"expt-top"},tag,title,action));
  panel.append(left,body);
  host.append(panel);

  function show(result) {
    art.innerHTML = `<svg viewBox="0 0 360 200" role="img">${result.art}</svg>`;
    art.firstChild.setAttribute("aria-label",result.desc);
  }
  function focus() {
    title.focus({preventScroll:true});
    const r = panel.getBoundingClientRect();
    if (r.top < 70 || r.top > innerHeight*.4) panel.scrollIntoView({block:"start"});
  }
  // Only a paired navigation log adds a second model. Practice checks
  // continue to use the independent exhibit with its own locked inputs.
  if (linked) draft.independent ??= initial?.independent ?? false;
  if (linked) logLink.refresh=()=>{ if (!draft.testing && !draft.independent) explore(); };
  function explore() {
    const useLog=linked && !draft.independent;
    const model=useLog ? linked(logLink) : m;
    const values=useLog ? (draft.routeValues ||= Object.fromEntries(model.controls.map(c=>[c.key,c.start]))) : baseValues;
    source.textContent=model.source;
    const head = h("strong",{}), why = h("p",{});
    const feedback = h("div",{class:"expt-result","aria-live":"polite","aria-atomic":"true"},head,why);
    function draw() {
      const state = model.scene(values);
      model.controls.forEach((c,i)=>{ controls[i].hidden=!!c.hide?.(values); });
      show(state);
      head.textContent = state.title;
      why.textContent = state.why;
    }
    const controls = model.controls.map(c=>{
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
      function read() {
        values[c.key] = Number(input.value);
        out.textContent = c.fmt(values[c.key]);
        input.setAttribute("aria-valuetext",out.textContent);
      }
      read();
      input.oninput = ()=>{ read(); draw(); };
      return h("label",{class:"expt-input"},h("div",{},c.title,out),input);
    });
    body.replaceChildren(...controls,feedback);
    if(linked){
      const examples=h("div",{class:"expt-choices",role:"group","aria-label":"Fuel example"});
      ["My route","30 NM example"].forEach((name,i)=>{
        const selected=Boolean(i)===!!draft.independent;
        const b=button(name,()=>{
          if (selected) return;
          draft.independent=Boolean(i);
          explore();
          body.firstChild.children[i].focus({preventScroll:true});
        });
        b.setAttribute("aria-pressed",String(selected));
        examples.append(b);
      });
      body.prepend(examples);
    }
    left.replaceChildren(art,source);
    draw();
  }
  function check() {
    source.textContent=m.source;
    let a = draft.attempt;
    if (!a) {
      const variant = nextCase(id);
      const order = shuffle([0,1,2]);
      a = draft.attempt = {variant,order};
    }
    const t = m.check(a.variant);
    show(t);
    const question = h("p",{class:"expt-question"},t.ask);
    const buttons = h("div",{class:"expt-answers",role:"group","aria-label":t.ask});
    const reply = h("div",{class:"expt-feedback",role:"status",tabindex:"-1"});
    left.replaceChildren(art,source);
    body.replaceChildren(question,buttons,reply);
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
      const next = button(nextLabel?.() || (onNext ? "Next check →" : "New example →"),()=>{
        delete draft.attempt;
        if (onNext) onNext();
        else { check(); focus(); }
      },"expt-next");
      const summary = ok ? "That’s right." : t.wrong[a.pick-1][1];
      const when = a.result ? (a.result.due <= Date.now() ? "Another check is due" : "Check again " + fmtDue(a.result.due)) : "";
      reply.replaceChildren(h("p",{},h("strong",{},summary)," "+t.why),
        h("div",{class:"expt-foot"},h("span",{},when),next));
      action.textContent = "Explore";
    }
    a.order.forEach((index,i)=>{
      const b = button(choices[index],()=>{
        if (a.pick!=null) return;
        a.pick=index;
        a.result=recordCheck(id,a.variant,index===0,Date.now(),a.guided);
        explain();
        reply.focus({preventScroll:true});
        if (reply.getBoundingClientRect().bottom>innerHeight-12) reply.scrollIntoView({block:"nearest"});
        onAnswer?.(a.result);
      });
      b.prepend(h("span",{"aria-hidden":"true"},"ABC"[i]));
      buttons.append(b);
    });
    if (a.pick!=null) explain();
    else reply.append(h("p",{class:"expt-small"},a.guided ? "With help. Try a fresh example tomorrow." : "Practice only. Your first answer schedules a new example on this device."));
  }
  function switchMode(testing, initial=false) {
    if (draft.testing && !testing && draft.attempt) {
      if (draft.attempt.pick!=null) delete draft.attempt;
      else draft.attempt.guided=true;
    }
    draft.testing=testing;
    panel.classList.toggle("is-test",testing);
    action.textContent = testing ? "Explore" : history(id)?.due <= Date.now() ? "Check due →" : "Test yourself →";
    tag.textContent = testing ? abilities[ability] : "Explore";
    testing ? check() : explore();
    if (!initial) focus();
  }
  switchMode(!exploreOnly && (draft.testing ?? test),true);
}
