/* Guia do Hóspede — Catete
   Lê os dados de config.js (window.GUIA) e monta a página. */
(function () {
  "use strict";

  const { T, locale } = window.I18N;
  const G = I18N.merge(window.GUIA);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const HOST_MODE = params.has("anfitriao");
  const STORE = "guia-catete:";

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const enc = encodeURIComponent;
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(STORE + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(STORE + k, JSON.stringify(v)); } catch {} },
  };

  /* ---------- Hóspede (link personalizado) ---------- */
  const guest = (params.get("hospede") || "").trim().slice(0, 40);
  const firstName = guest.split(/\s+/)[0] || "";
  const parseDate = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    return m ? new Date(+m[1], m[2] - 1, +m[3]) : null;
  };
  const dIn = parseDate(params.get("entrada"));
  const dOut = parseDate(params.get("saida"));

  /* ---------- Utilidades ---------- */
  const unit = `${G.endereco.complemento} (${G.endereco.rua})`;
  const wa = (msg) => `https://wa.me/${G.anfitrioes.whatsapp}?text=${enc(msg)}`;
  const hostFirst = G.anfitrioes.nomes.split(/\s*&\s*|\s+e\s+/).pop();
  const greet = () => T(`Olá ${hostFirst}${firstName ? `, aqui é ${firstName}` : ""}`, `Hi ${hostFirst}${firstName ? `, it's ${firstName}` : ""}`);
  const fmtDate = (d) => d.toLocaleDateString(locale, { weekday: "short", day: "2-digit", month: "short" }).replace(".", "");
  const missing = (v) => v === null || v === undefined || v === "";
  const MISSING_GUEST = T("Informado na entrega das chaves", "Given to you with the keys");

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 1800);
  }
  async function copy(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = Object.assign(document.createElement("textarea"), { value: text });
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    toast(T(`${label || "Texto"} copiado!`, `${label || "Text"} copied!`));
    if (navigator.vibrate) navigator.vibrate(15);
  }

  /* ---------- Tema ---------- */
  function applyTheme(t) {
    if (t) document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
    const dark = t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    $("#theme-toggle").innerHTML = `<i data-lucide="${dark ? "sun" : "moon"}"></i>`;
    window.lucide && lucide.createIcons();
  }
  applyTheme(store.get("theme", null));
  $("#theme-toggle").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = cur === "dark" ? "light" : "dark";
    store.set("theme", next);
    applyTheme(next);
  });

  /* ---------- Topo ---------- */
  $("#hero-hello").textContent = firstName ? T(`Olá, ${firstName}! Que bom ter você aqui.`, `Hi ${firstName}! So glad to have you here.`) : T("Seja bem-vindo(a)!", "Welcome!");
  document.title = firstName ? T(`${firstName}, seu guia — ${G.nome}`, `${firstName}, your guide — ${G.nome}`) : T(`Guia do Hóspede — ${G.nome}`, `Guest Guide — ${G.nome}`);
  I18N.button($("#lang-toggle"));
  $("#cinema-link").href = "experiencia.html" + location.search.replace(/[?&]anfitriao(=[^&]*)?/, "").replace(/^&/, "?");
  $("#addr-rua").textContent = G.endereco.rua;
  $("#addr-comp").textContent = `${G.endereco.complemento} · ${G.endereco.andar} · ${G.endereco.bairro}, ${G.endereco.cidade}`;
  $("#addr-copy").addEventListener("click", () => copy(`${G.endereco.rua}, ${G.endereco.complemento} - ${G.endereco.bairro}, ${G.endereco.cidade}`, T("Endereço", "Address")));

  const q = enc(G.endereco.busca);
  const gpsHTML = `
    <a class="gps-btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}"><i data-lucide="map"></i> Maps</a>
    <a class="gps-btn" target="_blank" rel="noopener" href="https://waze.com/ul?q=${q}&navigate=yes"><i data-lucide="navigation"></i> Waze</a>
    <a class="gps-btn" target="_blank" rel="noopener" href="https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${q}"><i data-lucide="car"></i> Uber</a>`;
  $("#gps-row").innerHTML = gpsHTML;
  $("#gps-row-2").innerHTML = gpsHTML;

  /* ---------- Status da estadia ---------- */
  function renderStay() {
    const card = $("#stay-card");
    const [ho] = G.horarios.checkout.split(":").map(Number);
    if (!dIn || !dOut) {
      card.innerHTML = `
        <div class="stay-times">
          <div><span>Check-in</span><strong>${esc(G.horarios.checkin)}</strong></div>
          <i data-lucide="arrow-right"></i>
          <div><span>Check-out</span><strong>${esc(G.horarios.checkout)}</strong></div>
        </div>`;
      return;
    }
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const day = 86400000;
    const nights = Math.round((dOut - dIn) / day);
    const daysTo = Math.round((dIn - today) / day);
    const daysLeft = Math.round((dOut - today) / day);
    let ico = "calendar-heart", title, sub, cta = "";
    if (daysTo > 1) {
      title = T(`Faltam ${daysTo} dias para a sua chegada`, `${daysTo} days until you arrive`);
      sub = `${fmtDate(dIn)} → ${fmtDate(dOut)} · ${nights} ${nights === 1 ? T("noite", "night") : T("noites", "nights")}`;
    } else if (daysTo === 1) {
      title = T("Sua chegada é amanhã! 🎉", "You arrive tomorrow! 🎉");
      sub = T(`Check-in a partir das ${G.horarios.checkin}. Já nos avisou o horário?`, `Check-in from ${G.horarios.checkin}. Have you told us your arrival time?`);
      cta = `<a href="#chegada" class="stay-cta">${T("Ver chegada", "Arrival")}</a>`;
    } else if (daysTo === 0) {
      ico = "key-round";
      title = T("Hoje é dia de check-in!", "Check-in day is today!");
      sub = T(`A partir das ${G.horarios.checkin}. Avise que horas chega para entregarmos as chaves.`, `From ${G.horarios.checkin}. Tell us when you'll arrive so we can hand you the keys.`);
      cta = `<a href="#chegada" class="stay-cta">${T("Passo a passo", "Steps")}</a>`;
    } else if (daysLeft > 1) {
      ico = "sun";
      title = T(`Aproveite! Faltam ${daysLeft} dias`, `Enjoy! ${daysLeft} days to go`);
      sub = T(`Check-out ${fmtDate(dOut)} até ${G.horarios.checkout}.`, `Check-out ${fmtDate(dOut)} by ${G.horarios.checkout}.`);
      cta = `<a href="#regiao" class="stay-cta">${T("O que fazer", "Things to do")}</a>`;
    } else if (daysLeft === 1) {
      ico = "sunset";
      title = T("Amanhã é o check-out", "Check-out is tomorrow");
      sub = T(`Até ${G.horarios.checkout}. Combine com a gente a devolução das chaves.`, `By ${G.horarios.checkout}. Let's arrange returning the keys.`);
      cta = `<a href="#saida" class="stay-cta">Checklist</a>`;
    } else if (daysLeft === 0 && now.getHours() < ho + 1) {
      ico = "log-out";
      title = T(`Check-out hoje até ${G.horarios.checkout}`, `Check-out today by ${G.horarios.checkout}`);
      sub = T("Siga o checklist e devolva as chaves no horário combinado.", "Follow the checklist and return the keys at the agreed time.");
      cta = `<a href="#saida" class="stay-cta">Checklist</a>`;
    } else {
      ico = "heart";
      title = T("Obrigado pela estadia! 💚", "Thanks for staying with us! 💚");
      sub = T("Esperamos ver você de novo no Catete.", "We hope to see you again in Catete.");
      cta = `<a href="#saida" class="stay-cta">${T("Avaliar", "Review")}</a>`;
    }
    card.innerHTML = `
      <div class="stay-status">
        <span class="stay-ico"><i data-lucide="${ico}"></i></span>
        <div><strong>${esc(title)}</strong><span>${esc(sub)}</span></div>
        ${cta}
      </div>`;
  }
  renderStay();

  /* ---------- Atalhos / WhatsApp ---------- */
  $("#tile-whats").href = wa(T(`${greet()}! Estou no ${G.nome}, ${unit}, e tenho uma dúvida.`, `${greet()}! I'm staying at the ${G.nome}, ${unit}, and I have a question.`));
  $("#host-whats").href = wa(T(`${greet()}! Estou no ${G.nome}, ${unit}, e preciso de uma ajuda.`, `${greet()}! I'm staying at the ${G.nome}, ${unit}, and I need some help.`));
  $("#host-names").textContent = G.anfitrioes.nomes;
  $("#host-phone").textContent = `WhatsApp ${G.anfitrioes.whatsappExibicao}`;
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Wi-Fi ---------- */
  function wifiField(id, value, label) {
    const el = $("#" + id);
    const empty = missing(value);
    el.innerHTML = `
      <span class="wf-label">${esc(label)}</span>
      <span class="wf-value ${empty ? "is-missing" : ""}">${empty ? (HOST_MODE ? "PREENCHER" : MISSING_GUEST) : esc(value)}</span>
      ${empty ? "" : `<span class="wf-copy"><i data-lucide="copy"></i></span>`}`;
    if (empty) el.disabled = true;
    else el.addEventListener("click", () => copy(value, label));
  }
  wifiField("wifi-rede", G.wifi.rede, T("Rede", "Network"));
  wifiField("wifi-senha", G.wifi.senha, T("Senha", "Password"));

  /* ---------- Chegada (jornada) ---------- */
  $("#t-in").textContent = G.horarios.checkin;
  $("#t-out").textContent = G.horarios.checkout;
  $("#t-out-2").textContent = G.horarios.checkout;
  $("#txt-entrega").textContent = G.chaves.entrega;

  const eta = $("#eta-time");
  eta.value = store.get("eta", G.horarios.checkin);
  const updateEta = () => {
    store.set("eta", eta.value);
    const when = dIn ? T(` no dia ${dIn.toLocaleDateString("pt-BR")}`, ` on ${dIn.toLocaleDateString("en-US", { month: "long", day: "numeric" })}`) : "";
    $("#eta-send").href = wa(T(`${greet()}! Minha previsão de chegada no ${G.nome} (${unit}) é por volta das ${eta.value || "??"}${when}. Combinamos a entrega das chaves?`, `${greet()}! I expect to arrive at the ${G.nome} (${unit}) around ${eta.value || "??"}${when}. Shall we arrange the key handover?`));
  };
  eta.addEventListener("input", updateEta);
  updateEta();
  $("#arrived-send").href = wa(T(`${greet()}! Cheguei na porta do prédio (${G.endereco.rua}) para pegar as chaves.`, `${greet()}! I'm at the building door (${G.endereco.rua}) to pick up the keys.`));

  function setupJourney(listEl, key) {
    const done = new Set(store.get(key, []));
    const steps = $$(".j-step", listEl);
    const paint = () => {
      let current = false;
      steps.forEach((s) => {
        const n = s.dataset.step;
        const isDone = done.has(n);
        s.classList.toggle("done", isDone);
        s.classList.toggle("current", !isDone && !current);
        if (!isDone && !current) current = true;
      });
    };
    steps.forEach((s) => {
      $(".j-check", s).addEventListener("click", () => {
        const n = s.dataset.step;
        done.has(n) ? done.delete(n) : done.add(n);
        store.set(key, [...done]);
        paint();
        if (done.size === steps.length) toast(T("Bem-vindo(a) ao Catete! 🌴", "Welcome to Catete! 🌴"));
      });
    });
    paint();
  }
  setupJourney($("#journey-arrival"), "arrival");

  /* ---------- Manuais ---------- */
  function manualPanel(m) {
    return `
      <article class="manual" id="manual-${esc(m.id)}">
        <header class="manual-head">
          <h3>${esc(m.titulo)}</h3>
          ${m.resumo ? `<p>${esc(m.resumo)}</p>` : ""}
        </header>
        ${m.imagem || (m.botoes && m.botoes.length) ? `
          <div class="manual-diagram">
            ${m.imagem ? `<img src="${esc(m.imagem)}" alt="${esc(m.titulo)}" loading="lazy">` : ""}
            <ul class="key-list">
              ${(m.botoes || []).map(([k, t]) => `<li><span class="key">${esc(k)}</span><span>${esc(t)}</span></li>`).join("")}
            </ul>
          </div>` : ""}
        <ol class="steps">
          ${(m.passos || []).map(([t, d, img], i) => `
            <li><span class="step-n">${i + 1}</span><div><h4>${esc(t)}</h4><p>${d}</p>${img ? `<img class="step-img" src="${esc(img)}" alt="${esc(t)}" loading="lazy" data-zoom>` : ""}</div></li>`).join("")}
        </ol>
        ${m.dica ? `<div class="tip"><i data-lucide="lightbulb"></i><div>${m.dica}</div></div>` : ""}
      </article>`;
  }
  function renderManuals() {
    const root = $("#manuais-root");
    const list = G.manuais || [];
    if (!list.length) { $("#manuais").hidden = true; return; }
    if (list.length === 1) { root.innerHTML = manualPanel(list[0]); return; }
    root.innerHTML = `
      <div class="manual-tabs" role="tablist">
        ${list.map((m, i) => `<button class="mtab ${i === 0 ? "active" : ""}" data-id="${esc(m.id)}" role="tab"><i data-lucide="${esc(m.icone || "info")}"></i><span>${esc(m.titulo)}</span></button>`).join("")}
      </div>
      <div class="manual-wrap">${list.map(manualPanel).join("")}</div>`;
    const show = (id) => {
      $$(".mtab", root).forEach((b) => b.classList.toggle("active", b.dataset.id === id));
      $$(".manual", root).forEach((p) => (p.hidden = p.id !== "manual-" + id));
    };
    $$(".mtab", root).forEach((b) => b.addEventListener("click", () => show(b.dataset.id)));
    show(list[0].id);
  }
  renderManuals();

  /* ---------- Ambientes & fotos ---------- */
  const allPhotos = [];
  function renderRooms() {
    $("#rooms-root").innerHTML = G.ambientes.map((a) => {
      const fotos = a.fotos || [];
      const gallery = fotos.length
        ? `<div class="gallery">${fotos.map((f) => {
            const idx = allPhotos.push({ ...f, ambiente: a.titulo }) - 1;
            return `<button class="g-item" data-idx="${idx}" aria-label="${T("Ampliar foto", "Enlarge photo")}">
                      <img src="${esc(f.src)}" alt="${esc(f.legenda || a.titulo)}" loading="lazy">
                      ${f.legenda ? `<span>${esc(f.legenda)}</span>` : ""}
                    </button>`;
          }).join("")}</div>`
        : `<div class="photo-soon"><i data-lucide="${esc(a.icone || "image")}"></i><span>${T("Fotos em breve", "Photos coming soon")}</span></div>`;
      return `
        <article class="room">
          ${gallery}
          <div class="room-info">
            <h3>${esc(a.titulo)}${fotos.length > 1 ? ` <small>${fotos.length} ${T("fotos", "photos")}</small>` : ""}</h3>
            <div class="pills">${(a.itens || []).map((i) => `<span class="pill">${esc(i)}</span>`).join("")}</div>
          </div>
        </article>`;
    }).join("");
    $$(".g-item").forEach((b) => b.addEventListener("click", () => openLb(+b.dataset.idx)));
  }
  renderRooms();

  // Lightbox
  const lb = $("#lightbox");
  let lbIdx = 0;
  function openLb(i) {
    lbIdx = (i + allPhotos.length) % allPhotos.length;
    const p = allPhotos[lbIdx];
    $("#lb-img").src = p.src;
    $("#lb-img").alt = p.legenda || p.ambiente;
    $("#lb-cap").textContent = `${p.ambiente}${p.legenda ? " · " + p.legenda : ""}  (${lbIdx + 1}/${allPhotos.length})`;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; }
  $(".lb-close").addEventListener("click", closeLb);
  $(".lb-prev").addEventListener("click", () => openLb(lbIdx - 1));
  $(".lb-next").addEventListener("click", () => openLb(lbIdx + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") openLb(lbIdx - 1);
    if (e.key === "ArrowRight") openLb(lbIdx + 1);
  });
  let tx = 0;
  lb.addEventListener("touchstart", (e) => (tx = e.changedTouches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) openLb(lbIdx + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------- Regras ---------- */
  $("#rules-root").innerHTML = G.regras.map((r, i) => {
    const empty = missing(r.texto);
    if (empty && !HOST_MODE) return "";
    return `
      <details class="rule" ${i === 0 ? "open" : ""}>
        <summary><span class="rule-ico">${esc(r.icone)}</span><span>${esc(r.titulo)}</span><i data-lucide="chevron-down"></i></summary>
        <div class="rule-body">${empty ? `<span class="is-missing">PREENCHER em config.js</span>` : r.texto}${r.foto ? `<img class="rule-img" src="${esc(r.foto)}" alt="${esc(r.titulo)}" loading="lazy" data-zoom>` : ""}</div>
      </details>`;
  }).join("");

  // Fotos dos manuais e das regras abrem em tela cheia
  document.addEventListener("click", (e) => {
    const im = e.target.closest("img[data-zoom]");
    if (im && window.Fotos) Fotos.open([{ src: im.getAttribute("src"), cap: im.alt }], 0);
  });

  /* ---------- Região ---------- */
  $("#map-iframe").src = `https://www.google.com/maps?q=${q}&z=16&output=embed`;
  const CAT_ICON = { passeios: "landmark", comer: "utensils", servicos: "shopping-basket", transporte: "train-front" };
  $("#places-root").innerHTML = G.lugares.map((p) => {
    const href = p.busca
      ? `https://www.google.com/maps/search/?api=1&query=${enc(p.busca + T(" perto de ", " near ") + G.endereco.busca)}`
      : `https://www.google.com/maps/dir/?api=1&origin=${q}&destination=${enc(p.destino)}&travelmode=walking`;
    return `
      <article class="place" data-cat="${esc(p.cat)}">
        <span class="place-ico"><i data-lucide="${CAT_ICON[p.cat] || "map-pin"}"></i></span>
        <div class="place-txt"><h3>${esc(p.nome)}</h3><p>${esc(p.texto)}</p></div>
        <a class="place-go" href="${href}" target="_blank" rel="noopener"><i data-lucide="${p.busca ? "search" : "route"}"></i><span>${p.busca ? T("Ver", "View") : T("Rota", "Route")}</span></a>
      </article>`;
  }).join("");
  $$("#place-filters .fchip").forEach((c) => c.addEventListener("click", () => {
    $$("#place-filters .fchip").forEach((x) => x.classList.toggle("active", x === c));
    const cat = c.dataset.cat;
    $$("#places-root .place").forEach((p) => (p.hidden = cat !== "todos" && p.dataset.cat !== cat));
  }));

  /* ---------- Check-out ---------- */
  const coDone = new Set(store.get("checkout", []));
  $("#co-root").innerHTML = G.checkout.map((c, i) => `
    <li><label class="co-item">
      <input type="checkbox" data-i="${i}" ${coDone.has(i) ? "checked" : ""}>
      <span class="co-box"><i data-lucide="check"></i></span>
      <span class="co-txt"><strong>${esc(c.titulo)}</strong><small>${esc(c.texto)}</small></span>
    </label></li>`).join("");
  function paintCheckout() {
    const total = G.checkout.length, n = coDone.size;
    $("#co-bar").style.width = `${(n / total) * 100}%`;
    $("#co-label").textContent = n === total ? T("Tudo certo! Agora é só avisar a gente 👇", "All done! Now just let us know 👇") : T(`${n} de ${total} itens concluídos`, `${n} of ${total} items done`);
    const btn = $("#co-send");
    btn.classList.toggle("ready", n === total);
    btn.innerHTML = n === total
      ? `<i data-lucide="party-popper"></i> ${T("Avisar que estou saindo", "Let them know I'm leaving")}`
      : `<i data-lucide="key-round"></i> ${T("Combinar devolução das chaves", "Arrange returning the keys")}`;
    btn.href = wa(n === total
      ? T(`${greet()}! Fiz o checklist de saída do ${G.nome} (${unit}) e estou pronto(a) para devolver as chaves. Obrigado(a) pela estadia!`, `${greet()}! I've finished the check-out list at the ${G.nome} (${unit}) and I'm ready to return the keys. Thanks for everything!`)
      : T(`${greet()}! Gostaria de combinar o horário de devolução das chaves do ${G.nome} (${unit}).`, `${greet()}! I'd like to arrange a time to return the keys of the ${G.nome} (${unit}).`));
    window.lucide && lucide.createIcons();
  }
  $$("#co-root input").forEach((cb) => cb.addEventListener("change", () => {
    const i = +cb.dataset.i;
    cb.checked ? coDone.add(i) : coDone.delete(i);
    store.set("checkout", [...coDone]);
    paintCheckout();
  }));
  paintCheckout();
  $("#airbnb-link").href = G.airbnb;

  /* ---------- Dock: seção ativa ---------- */
  const dockBtns = $$(".dock-btn");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.id === "wifi" ? "chegada" : e.target.id === "fotos" || e.target.id === "regras" ? "regiao" : e.target.id;
      dockBtns.forEach((b) => b.classList.toggle("active", b.dataset.sec === id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["wifi", "chegada", "manuais", "fotos", "regras", "regiao", "saida", "ajuda"].forEach((id) => { const el = document.getElementById(id); el && io.observe(el); });

  /* ---------- Modo anfitrião ---------- */
  if (HOST_MODE) {
    const pend = [];
    if (missing(G.wifi.rede)) pend.push("Nome da rede Wi-Fi (wifi.rede)");
    if (missing(G.wifi.senha)) pend.push("Senha do Wi-Fi (wifi.senha)");
    G.regras.forEach((r) => missing(r.texto) && pend.push(`Regra: ${r.titulo}`));
    G.ambientes.forEach((a) => !(a.fotos || []).length && pend.push(`Fotos: ${a.titulo}`));
    G.manuais.forEach((m) => m.confirmar && pend.push(`Confirmar manual: ${m.titulo} (remova "confirmar: true")`));

    const panel = $("#host-panel");
    panel.hidden = false;
    const base = location.origin + location.pathname;
    panel.innerHTML = `
      <div class="hp-head"><i data-lucide="user-cog"></i><h2>Modo anfitrião</h2><span>só você vê isto</span></div>
      <h3>Gerar link para o hóspede</h3>
      <div class="hp-form">
        <label>Nome do hóspede<input id="hp-name" placeholder="Ex.: Ana Souza"></label>
        <label>Entrada<input type="date" id="hp-in"></label>
        <label>Saída<input type="date" id="hp-out"></label>
        <label>Idioma<select id="hp-lang"><option value="">Automático (do celular)</option><option value="pt">Português</option><option value="en">English</option></select></label>
      </div>
      <div class="hp-link"><code id="hp-url"></code></div>
      <div class="hp-actions">
        <button class="btn btn-outline" id="hp-copy"><i data-lucide="copy"></i> Copiar link</button>
        <a class="btn btn-outline" id="hp-open" target="_blank" rel="noopener"><i data-lucide="external-link"></i> Testar</a>
        <button class="btn btn-outline" id="hp-copy-cine"><i data-lucide="sparkles"></i> Copiar link experiência</button>
      </div>
      <h3>Pendências ${pend.length ? `<span class="hp-count">${pend.length}</span>` : "✅"}</h3>
      ${pend.length ? `<ul class="hp-pend">${pend.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><p class="hp-note">Edite <code>catete/js/config.js</code>.</p>` : "<p>Tudo preenchido!</p>"}
      <button class="chip-btn" id="hp-reset"><i data-lucide="rotate-ccw"></i> Limpar checklists salvos neste aparelho</button>`;
    const build = () => {
      const u = new URLSearchParams();
      const n = $("#hp-name").value.trim();
      if (n) u.set("hospede", n);
      if ($("#hp-in").value) u.set("entrada", $("#hp-in").value);
      if ($("#hp-out").value) u.set("saida", $("#hp-out").value);
      if ($("#hp-lang").value) u.set("lang", $("#hp-lang").value);
      const url = base + (u.toString() ? "?" + u : "");
      $("#hp-url").textContent = url;
      $("#hp-open").href = url;
      return url;
    };
    $$("#hp-name, #hp-in, #hp-out, #hp-lang").forEach((i) => i.addEventListener("input", build));
    $("#hp-copy").addEventListener("click", () => copy(build(), "Link"));
    $("#hp-copy-cine").addEventListener("click", () => copy(build().replace(/\/(index\.html)?(\?|$)/, "/experiencia.html$2"), "Link da experiência"));
    $("#hp-reset").addEventListener("click", () => {
      ["arrival", "checkout", "eta"].forEach((k) => localStorage.removeItem(STORE + k));
      location.reload();
    });
    build();
  }

  window.lucide && lucide.createIcons();
})();
