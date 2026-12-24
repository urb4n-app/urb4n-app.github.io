"use strict";
(() => {
 const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
 // Apparition au défilement
 const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold: .12, rootMargin: "0px 0px -6% 0px"});
 document.querySelectorAll(".tuto .reveal").forEach(el => io.observe(el));
 setTimeout(() => document.querySelectorAll(".tuto .reveal").forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); }), 60);

 // Onglets d'installation, choisis selon l'appareil
 const tabs = [...document.querySelectorAll(".os-tabs button")], panels = [...document.querySelectorAll(".os-panel")], glider = document.querySelector(".os-tabs .glider");
 const place = b => { if (!glider || !b) return; glider.style.width = b.offsetWidth + "px"; glider.style.transform = "translateX(" + (b.offsetLeft - 10) + "px)"; };
 const pick = id => {
  tabs.forEach(b => b.setAttribute("aria-selected", String(b.dataset.os === id)));
  panels.forEach(p => p.classList.toggle("on", p.id === "os-" + id));
  place(tabs.find(b => b.dataset.os === id));
 };
 tabs.forEach(b => b.addEventListener("click", () => pick(b.dataset.os)));
 const ua = navigator.userAgent;
 pick(/iPhone|iPad|iPod/.test(ua) ? "iphone" : /Android/.test(ua) ? "android" : "windows");
 addEventListener("resize", () => place(tabs.find(b => b.getAttribute("aria-selected") === "true")));
 if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => place(tabs.find(b => b.getAttribute("aria-selected") === "true")));

 // Repères sur les captures : survol, clic et visite guidée automatique
 document.querySelectorAll("[data-tour]").forEach(step => {
  const hs = [...step.querySelectorAll(".hs")], items = [...step.querySelectorAll(".hs-list li")];
  const ids = hs.map(h => h.dataset.hs);
  let cur = -1, timer = null, paused = false;
  const light = id => {
   hs.forEach(h => h.classList.toggle("hot", h.dataset.hs === id));
   items.forEach(li => li.classList.toggle("hot", li.dataset.hs === id));
  };
  const next = () => { if (paused) return; cur = (cur + 1) % ids.length; light(ids[cur]); };
  const start = () => { if (reduce || timer) return; next(); timer = setInterval(next, 2600); };
  const stop = () => { clearInterval(timer); timer = null; };
  new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? start() : stop()), {threshold: .35}).observe(step);
  [...hs, ...items].forEach(el => {
   el.addEventListener("pointerenter", () => { paused = true; light(el.dataset.hs); });
   el.addEventListener("pointerleave", () => { paused = false; });
   el.addEventListener("click", () => { paused = true; light(el.dataset.hs); setTimeout(() => { paused = false; }, 6000); });
  });
 });

 // Inclinaison douce des fenêtres
 if (!reduce) document.querySelectorAll(".frame").forEach(f => {
  f.addEventListener("pointermove", e => {
   const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
   f.style.transform = "perspective(1000px) rotateY(" + x * 5 + "deg) rotateX(" + -y * 5 + "deg)";
  });
  f.addEventListener("pointerleave", () => { f.style.transform = ""; });
 });

 // Illustrations : jouées seulement quand elles sont visibles
 const whenSeen = (el, on, off) => new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? on() : off()), {threshold: .4}).observe(el);
 // Synchronisation : en ligne, coupure, retour
 document.querySelectorAll("[data-sync]").forEach(el => {
  const txt = el.querySelector(".txt"), states = [
   [false, "✓ Serveur · données à jour"],
   [true, "Serveur injoignable · ta saisie est gardée sur l’appareil"],
   [false, "✓ Envoyé : ta saisie est arrivée sur ton compte"]];
  let i = 0, t = null;
  const show = () => { const [off, msg] = states[i]; el.classList.toggle("off", off); txt.textContent = msg; i = (i + 1) % states.length; };
  const start = () => { if (reduce || t) return; show(); t = setInterval(show, 3200); }, stop = () => { clearInterval(t); t = null; };
  whenSeen(el, start, stop);
  el.addEventListener("click", () => { stop(); show(); });
 });
 // Charbonnière
 document.querySelectorAll("[data-bucket]").forEach(el => {
  const fill = el.querySelector(".b-fill"), coals = el.querySelector(".b-coals"), kg = el.querySelector(".b-kg"), btns = [...el.querySelectorAll(".chips button")];
  const set = f => {
   const dy = (1 - f) * 118;
   fill.style.transform = "translateY(" + dy + "px)"; coals.style.transform = "translateY(" + dy + "px)";
   kg.textContent = (7 * f).toFixed(2).replace(".", ",") + " kg";
   btns.forEach(b => b.classList.toggle("on", +b.dataset.f === f));
  };
  btns.forEach(b => b.addEventListener("click", () => { stop(); set(+b.dataset.f); }));
  let i = 0, t = null; const order = [1, .75, .5, .25];
  const step = () => { set(order[i]); i = (i + 1) % order.length; };
  const start = () => { if (reduce || t) return; step(); t = setInterval(step, 2400); }, stop = () => { clearInterval(t); t = null; };
  set(1); whenSeen(el, start, stop);
 });
 // Lignes modifiables
 document.querySelectorAll("[data-rows]").forEach(el => {
  const cards = [...el.querySelectorAll(".row-card")]; let i = 0, t = null;
  const on = k => cards.forEach((c, j) => c.classList.toggle("on", j === k));
  const step = () => { on(i); i = (i + 1) % cards.length; };
  const start = () => { if (reduce || t) return; step(); t = setInterval(step, 2400); }, stop = () => { clearInterval(t); t = null; };
  cards.forEach((c, j) => c.addEventListener("click", () => { stop(); i = (j + 1) % cards.length; on(j); }));
  whenSeen(el, start, stop);
 });
 // Ticket
 document.querySelectorAll("[data-ticket]").forEach(el => {
  const types = [...el.querySelectorAll(".t-types span")], steps = [...el.querySelectorAll(".track li")]; let i = 0, t = null;
  const step = () => { steps.forEach((s, j) => s.classList.toggle("on", j <= i)); i = (i + 1) % steps.length; };
  types.forEach((ty, j) => ty.addEventListener("click", () => types.forEach((x, k) => x.classList.toggle("on", k === j))));
  const start = () => { if (reduce || t) return; step(); t = setInterval(step, 1800); }, stop = () => { clearInterval(t); t = null; };
  whenSeen(el, start, stop);
 });

 // Repère d'étape sur le côté
 const links = [...document.querySelectorAll(".stepper a")], secs = links.map(a => document.querySelector(a.getAttribute("href")));
 const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach((a, i) => a.classList.toggle("on", secs[i] === e.target)); }), {rootMargin: "-40% 0px -50% 0px"});
 secs.forEach(s => s && so.observe(s));
})();
