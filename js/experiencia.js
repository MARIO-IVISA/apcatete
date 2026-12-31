/* Ap 203 — Catete · versão experiência. Usa os dados de config.js (window.GUIA). */
(function () {
  "use strict";

  const { T, locale } = window.I18N;
  const G = I18N.merge(window.GUIA);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const STORE = "guia-catete:"; // mesmo prefixo do guia simples: checklist e horário ficam sincronizados
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const enc = encodeURIComponent;
  const missing = (v) => v === null || v === undefined || v === "";
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(STORE + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(STORE + k, JSON.stringify(v)); } catch {} },
  };

  /* ---------- Hóspede (link personalizado) ---------- */
  const guest = (params.get("hospede") || "").trim().slice(0, 40);
  const firstName = guest.split(/\s+/)[0] || "";
  const parseDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const dIn = parseDate(params.get("entrada"));
  const dOut = parseDate(params.get("saida"));

  const unit = `${G.endereco.complemento} (${G.endereco.rua})`;
  const wa = (msg) => `https://wa.me/${G.anfitrioes.whatsapp}?text=${enc(msg)}`;
  const hostFirst = G.anfitrioes.nomes.split(/\s*&\s*|\s+e\s+/).pop();
  const greet = () => T(`Olá ${hostFirst}${firstName ? `, aqui é ${firstName}` : ""}`, `Hi ${hostFirst}${firstName ? `, it's ${firstName}` : ""}`);
  const q = enc(G.endereco.busca);

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 1800);
  }
  async function copy(text, label) {
    try { await navigator.clipboard.writeText(text); }
    catch { const ta = Object.assign(document.createElement("textarea"), { value: text }); document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    toast(T(`${label} copiado ✓`, `${label} copied ✓`));
    if (navigator.vibrate) navigator.vibrate(15);
  }

  /* ================= CONTEÚDO ================= */
  $("#hero-hi").textContent = firstName ? T(`Oi, ${firstName}! Que bom ter você aqui.`, `Hi ${firstName}! So glad you're here.`) : T("Oi! Que bom ter você aqui.", "Hi! So glad you're here.");
  document.title = firstName ? `${firstName} · ${T("Ap", "Apt")} 203 — Catete` : T("Ap 203 — Catete, Rio", "Apt 203 — Catete, Rio");
  I18N.button($("#lang-toggle"));
  const keep = location.search.replace(/[?&]anfitriao(=[^&]*)?/, "").replace(/^&/, "?");
  $$('a[href="index.html"]').forEach((a) => (a.href = "index.html" + keep));

  // Faixas corridas (conteúdo duplicado para o loop ficar contínuo)
  const strip = (words) => { const one = words.map((w) => `<span>${esc(w)}<b>✦</b></span>`).join(""); return one + one; };
  $("#marquee").innerHTML = strip(["Tavares Bastos 72", T("Ap 203", "Apt 203"), "Catete", "Rio de Janeiro", T("Bem-vindo(a)", "Welcome")]);
  $("#outro-marquee").innerHTML = strip([firstName ? T(`Até logo, ${firstName}`, `See you, ${firstName}`) : T("Até logo", "See you soon"), T("Volte sempre", "Come back soon")]);

  // Status da estadia
  (function status() {
    const tile = $("#tile-status");
    if (!dIn || !dOut) { tile.remove(); return; }
    const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), day = 86400000;
    const toIn = Math.round((dIn - today) / day), toOut = Math.round((dOut - today) / day);
    const nights = Math.round((dOut - dIn) / day);
    const [ho] = G.horarios.checkout.split(":").map(Number);
    let e, t, s, href;
    if (toIn > 1) { e = "🗓️"; t = T(`Faltam ${toIn} dias`, `${toIn} days to go`); s = T(`${nights} ${nights === 1 ? "noite" : "noites"} no Catete`, `${nights} ${nights === 1 ? "night" : "nights"} in Catete`); href = "#chegada"; }
    else if (toIn === 1) { e = "🎒"; t = T("É amanhã!", "It's tomorrow!"); s = T(`Check-in a partir das ${G.horarios.checkin}`, `Check-in from ${G.horarios.checkin}`); href = "#chegada"; }
    else if (toIn === 0) { e = "🔑"; t = T("Hoje é o dia!", "Today's the day!"); s = T("Avise que horas chega", "Tell us when you'll arrive"); href = "#chegada"; }
    else if (toOut > 1) { e = "☀️"; t = T(`Aproveite: faltam ${toOut} dias`, `Enjoy: ${toOut} days left`); s = T("Bora conhecer o bairro?", "Time to explore the area?"); href = "#bairro"; }
    else if (toOut === 1) { e = "🌅"; t = T("Amanhã é a saída", "Check-out is tomorrow"); s = T(`Até ${G.horarios.checkout} — combine as chaves`, `By ${G.horarios.checkout} — arrange the keys`); href = "#saida"; }
    else if (toOut === 0 && now.getHours() <= ho) { e = "👋"; t = T("Saída hoje", "Check-out today"); s = T(`Até ${G.horarios.checkout}`, `By ${G.horarios.checkout}`); href = "#saida"; }
    else { e = "💚"; t = T("Obrigado pela estadia!", "Thanks for staying!"); s = T("Volte sempre", "Come back soon"); href = "#saida"; }
    tile.innerHTML = `<span class="st-emoji">${e}</span><div><strong>${esc(t)}</strong><span>${esc(s)}</span></div><a href="${href}" aria-label="${T("Ir", "Go")}"><i data-lucide="arrow-right"></i></a>`;
  })();

  // Horários, Wi-Fi, endereço
  $("#t-in").textContent = G.horarios.checkin;
  $("#t-out").textContent = G.horarios.checkout;
  $("#t-out-2").textContent = G.horarios.checkout;
  [["wifi-rede", G.wifi.rede, T("Rede", "Network")], ["wifi-senha", G.wifi.senha, T("Senha", "Password")]].forEach(([id, v, label]) => {
    const el = $("#" + id), empty = missing(v);
    el.innerHTML = `<div><small>${label}</small><b class="${empty ? "missing" : ""}">${empty ? T("Informado na entrega das chaves", "Given to you with the keys") : esc(v)}</b></div>${empty ? "" : `<i data-lucide="copy"></i>`}`;
    if (empty) el.disabled = true; else el.addEventListener("click", () => copy(v, label));
  });
  $("#addr-copy").addEventListener("click", () => copy(`${G.endereco.rua}, ${G.endereco.complemento} - ${G.endereco.bairro}, ${G.endereco.cidade}`, T("Endereço", "Address")));
  const gps = `
    <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}"><i data-lucide="map"></i> Maps</a>
    <a target="_blank" rel="noopener" href="https://waze.com/ul?q=${q}&navigate=yes"><i data-lucide="navigation"></i> Waze</a>
    <a target="_blank" rel="noopener" href="https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${q}"><i data-lucide="car"></i> Uber</a>`;
  $("#gps").innerHTML = gps;
  $("#gps-2").innerHTML = gps;

  // Chegada
  $("#txt-entrega").textContent = G.chaves.entrega;
  const eta = $("#eta-time");
  eta.value = store.get("eta", G.horarios.checkin);
  const updEta = () => {
    store.set("eta", eta.value);
    const when = dIn ? T(` no dia ${dIn.toLocaleDateString("pt-BR")}`, ` on ${dIn.toLocaleDateString("en-US", { month: "long", day: "numeric" })}`) : "";
    $("#eta-send").href = wa(T(`${greet()}! Minha previsão de chegada no ${G.nome} (${unit}) é por volta das ${eta.value || "??"}${when}. Combinamos a entrega das chaves?`, `${greet()}! I expect to arrive at the ${G.nome} (${unit}) around ${eta.value || "??"}${when}. Shall we arrange the key handover?`));
  };
  eta.addEventListener("input", updEta); updEta();
  $("#arrived-send").href = wa(T(`${greet()}! Cheguei na porta do prédio (${G.endereco.rua}) para pegar as chaves.`, `${greet()}! I'm at the building door (${G.endereco.rua}) to pick up the keys.`));

  // A casa
  $("#manuals").innerHTML = (G.manuais || []).map((m) => `
    <details class="manual">
      <summary><h3>${esc(m.titulo)}${m.resumo ? `<small>${esc(m.resumo)}</small>` : ""}</h3><span class="plus"><i data-lucide="plus"></i></span></summary>
      <div class="manual-body">
        ${m.imagem ? `<img src="${esc(m.imagem)}" alt="" loading="lazy">` : ""}
        ${(m.botoes || []).length ? `<ul class="keys">${m.botoes.map(([k, t]) => `<li><kbd>${esc(k)}</kbd><span>${esc(t)}</span></li>`).join("")}</ul>` : ""}
        <ol class="msteps">${(m.passos || []).map(([t, d, img]) => `<li><h4>${esc(t)}</h4><p>${d}</p>${img ? `<img class="step-img" src="${esc(img)}" alt="${esc(t)}" loading="lazy" data-zoom>` : ""}</li>`).join("")}</ol>
        ${m.dica ? `<div class="mtip">💡 ${m.dica}</div>` : ""}
      </div>
    </details>`).join("");
  const rooms = G.ambientes.filter((a) => (a.fotos || []).length);
  if (rooms.length) {
    $(".rooms-soon").remove();
    const all = [];
    $("#rooms").innerHTML = rooms.map((a, r) => `
      <article class="room" style="--c:var(--${["sky", "lime", "lilac", "orange"][r % 4]})">
        <header><h3>${esc(a.titulo)}</h3><span>${a.fotos.length} ${a.fotos.length === 1 ? T("foto", "photo") : T("fotos", "photos")}</span></header>
        <div class="room-strip">${a.fotos.map((f) => {
          const i = all.push({ src: f.src, cap: a.titulo }) - 1;
          return `<button class="ph" data-i="${i}" aria-label="${T("Ampliar foto", "Enlarge photo")}: ${esc(a.titulo)}"><img src="${esc(f.src)}" alt="${esc(f.legenda || a.titulo)}" loading="lazy"></button>`;
        }).join("")}</div>
        ${(a.itens || []).length ? `<div class="room-items">${a.itens.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
      </article>`).join("");
    $$("#rooms .ph").forEach((b) => b.addEventListener("click", () => Fotos.open(all, +b.dataset.i)));
  } else {
    $("#rooms").remove();
    $("#rooms-chips").innerHTML = G.ambientes.map((a) => `<span>${esc(a.titulo)}</span>`).join("");
  }

  // O bairro: passeios viram cartas empilhadas; o resto vira lista do dia a dia
  const route = (p) => p.busca
    ? `https://www.google.com/maps/search/?api=1&query=${enc(p.busca + T(" perto de ", " near ") + G.endereco.busca)}`
    : `https://www.google.com/maps/dir/?api=1&origin=${q}&destination=${enc(p.destino)}&travelmode=walking`;
  const passeios = G.lugares.filter((p) => p.cat === "passeios");
  const daily = G.lugares.filter((p) => p.cat !== "passeios");
  $("#stack").innerHTML = passeios.map((p, i) => `
    <a class="card" href="${route(p)}" target="_blank" rel="noopener" style="--i:${i}">
      <div class="card-top"><span>${String(i + 1).padStart(2, "0")} / ${String(passeios.length).padStart(2, "0")}</span><span>${T("Passeio", "Sight")}</span></div>
      <h3>${esc(p.nome)}</h3>
      <p>${esc(p.texto)}</p>
      <span class="card-go"><i data-lucide="arrow-up-right"></i> ${T("Ver rota a pé", "Walking route")}</span>
    </a>`).join("");
  const EMO = { comer: "🍽️", servicos: "🛒", transporte: "🚇" };
  $("#daily").innerHTML = daily.map((p) => `
    <a class="chip" href="${route(p)}" target="_blank" rel="noopener">
      <span class="chip-emoji">${EMO[p.cat] || "📍"}</span>
      <div><strong>${esc(p.nome)}</strong><small>${esc(p.texto)}</small></div>
      <i data-lucide="arrow-up-right"></i>
    </a>`).join("");

  // Fotos dos manuais e das regras abrem em tela cheia
  document.addEventListener("click", (e) => {
    const im = e.target.closest("img[data-zoom]");
    if (im) Fotos.open([{ src: im.getAttribute("src"), cap: im.alt }], 0);
  });

  // Combinados
  $("#deals").innerHTML = G.regras.filter((r) => !missing(r.texto)).map((r, i) => `
    <li class="deal ${i === 0 ? "open" : ""}">
      <button aria-expanded="${i === 0}"><span class="d-emoji">${esc(r.icone)}</span><span class="d-title">${esc(r.titulo)}</span><i data-lucide="chevron-down" class="d-arrow"></i></button>
      <div class="d-body"><div><p>${r.texto}</p>${r.foto ? `<img class="rule-img" src="${esc(r.foto)}" alt="${esc(r.titulo)}" loading="lazy" data-zoom>` : ""}</div></div>
    </li>`).join("");
  $$(".deal button").forEach((b) => b.addEventListener("click", () => {
    const li = b.parentElement, open = !li.classList.contains("open");
    li.classList.toggle("open", open); b.setAttribute("aria-expanded", open);
  }));

  // Saída
  const done = new Set(store.get("checkout", []));
  const total = G.checkout.length;
  $("#todo").innerHTML = G.checkout.map((c, i) => `
    <li><label>
      <input type="checkbox" data-i="${i}" ${done.has(i) ? "checked" : ""}>
      <span class="box"><i data-lucide="check"></i></span>
      <div><strong>${esc(c.titulo)}</strong><small>${esc(c.texto)}</small></div>
    </label></li>`).join("");
  function paintCo(celebrate) {
    const n = done.size, all = n === total;
    $("#ring-fg").style.strokeDashoffset = 326.7 * (1 - n / total);
    $("#ring-txt").textContent = all ? "✓" : `${n}/${total}`;
    const btn = $("#co-send");
    btn.classList.toggle("ready", all);
    btn.innerHTML = all ? `<i data-lucide="party-popper"></i> ${T("Pronto! Avisar que estou saindo", "Done! Let them know I'm leaving")}` : `<i data-lucide="key-round"></i> ${T("Combinar devolução das chaves", "Arrange returning the keys")}`;
    btn.href = wa(all
      ? T(`${greet()}! Fiz o checklist de saída do ${G.nome} (${unit}) e estou pronto(a) para devolver as chaves. Obrigado(a) pela estadia!`, `${greet()}! I've finished the check-out list at the ${G.nome} (${unit}) and I'm ready to return the keys. Thanks for everything!`)
      : T(`${greet()}! Gostaria de combinar o horário de devolução das chaves do ${G.nome} (${unit}).`, `${greet()}! I'd like to arrange a time to return the keys of the ${G.nome} (${unit}).`));
    window.lucide && lucide.createIcons();
    if (all && celebrate) { confetti(); toast(T("Tudo certo! 🎉", "All set! 🎉")); }
  }
  $$("#todo input").forEach((cb) => cb.addEventListener("change", () => {
    const i = +cb.dataset.i;
    cb.checked ? done.add(i) : done.delete(i);
    store.set("checkout", [...done]);
    paintCo(true);
  }));
  paintCo(false);

  // Final e atalhos
  $("#airbnb-link").href = G.airbnb;
  $("#host-whats").href = wa(T(`${greet()}! Estou no ${G.nome}, ${unit}, e preciso de uma ajuda.`, `${greet()}! I'm staying at the ${G.nome}, ${unit}, and I need some help.`));
  $("#host-label").textContent = T(`Falar com ${G.anfitrioes.nomes}`, `Message ${G.anfitrioes.nomes}`);
  $("#fab-whats").href = wa(T(`${greet()}! Estou no ${G.nome}, ${unit}, e tenho uma dúvida.`, `${greet()}! I'm staying at the ${G.nome}, ${unit}, and I have a question.`));

  /* ================= MENU ================= */
  const menuBtn = $("#menu-btn");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? T("Fechar menu", "Close menu") : T("Abrir menu", "Open menu"));
    document.documentElement.style.overflow = open ? "hidden" : "";
  };
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ================= MOVIMENTO ================= */
  // Quebra títulos em palavras para elas subirem uma a uma
  $$(".split").forEach((el) => {
    let i = 0;
    const wrap = (html) => `<span class="w"><span style="--i:${i++}">${html}</span></span>`;
    const out = [];
    el.childNodes.forEach((n) => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach((t) => out.push(/^\s+$/.test(t) ? " " : t ? wrap(esc(t)) : ""));
      else out.push(wrap(n.outerHTML));
    });
    el.innerHTML = out.join("");
  });

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.2 });
  $$(".split, .tile").forEach((el) => { if (!el.closest(".hero")) io.observe(el); });
  $$(".tile").forEach((t, i) => (t.style.transitionDelay = `${(i % 4) * 70}ms`));
  requestAnimationFrame(() => setTimeout(() => {
    document.body.classList.add("loaded");
    $$(".hero .split").forEach((el) => el.classList.add("in"));
  }, 120));

  // Rolagem: foto que expande, chegada horizontal, cartas empilhadas, rótulo do topo
  const expand = $("#expand");
  const hs = $("#chegada"), track = $("#track");
  const cards = $$(".card");
  const status = $("#topbar-status");
  const sections = [["#essencial", T("01 · O essencial", "01 · Essentials")], ["#chegada", T("02 · Chegada", "02 · Arrival")], ["#casa", T("03 · A casa", "03 · The home")], ["#bairro", T("04 · O bairro", "04 · The area")], ["#regras", T("05 · Combinados", "05 · House rules")], ["#saida", T("06 · Saída", "06 · Check-out")]]
    .map(([s, l]) => [$(s), l]);
  const baseStatus = firstName ? `${firstName} · ${T("Ap", "Apt")} 203` : "Catete · Rio";
  let dist = 0;

  function layout() {
    if (REDUCED) return;
    dist = Math.max(0, track.scrollWidth - innerWidth);
    hs.style.height = `${innerHeight + dist}px`;
  }
  const progress = (el) => {
    const r = el.getBoundingClientRect();
    const span = el.offsetHeight - innerHeight;
    return span > 0 ? clamp(-r.top / span) : 1;
  };
  function frame() {
    ticking = false;
    if (!REDUCED) {
      expand.style.setProperty("--p", progress(expand).toFixed(4));
      const p = progress(hs);
      hs.style.setProperty("--p", p.toFixed(4));
      track.style.transform = `translate3d(${-dist * p}px,0,0)`;
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const a = c.getBoundingClientRect(), b = next.getBoundingClientRect();
        const cover = clamp((a.bottom - b.top) / a.height);
        c.style.transform = `scale(${1 - cover * 0.07})`;
        c.style.filter = `brightness(${1 - cover * 0.25})`;
      });
    }
    let label = baseStatus;
    sections.forEach(([el, l]) => { if (el.getBoundingClientRect().top < innerHeight * 0.4) label = l; });
    if (status.textContent !== label) status.textContent = label;
  }
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { layout(); onScroll(); });
  document.fonts && document.fonts.ready.then(() => { layout(); onScroll(); });
  layout(); frame();

  // Cursor (só com mouse)
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !REDUCED) {
    const cur = $(".cursor");
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
    document.addEventListener("mouseover", (e) => cur.classList.toggle("big", !!e.target.closest("a, button, label, summary, input")));
    (function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; requestAnimationFrame(loop); })();
  }

  // Confete
  function confetti() {
    if (REDUCED) return;
    const cv = $("#confetti"), ctx = cv.getContext("2d");
    const dpr = devicePixelRatio || 1;
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.scale(dpr, dpr);
    const colors = ["#ff5b2e", "#a9c8ff", "#dff36b", "#cdb8ff", "#121211"];
    const parts = Array.from({ length: 140 }, () => ({
      x: innerWidth / 2, y: innerHeight * 0.65,
      vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 15 - 6,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 10,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, c: colors[(Math.random() * colors.length) | 0],
    }));
    const t0 = performance.now();
    (function draw(t) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach((p) => {
        p.vy += 0.42; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      });
      if (t - t0 < 3200) requestAnimationFrame(draw); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(t0);
  }

  window.lucide && lucide.createIcons();
})();
