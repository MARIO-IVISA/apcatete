/* Apê Catete — modelo editorial. Usa os dados de config.js (window.GUIA). */
(function () {
  "use strict";

  const { T } = window.I18N;
  const G = I18N.merge(window.GUIA);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const STORE = "guia-catete:"; // mesmo prefixo dos outros modelos: checklist e horário sincronizados
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const enc = encodeURIComponent;
  const missing = (v) => v === null || v === undefined || v === "";
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(STORE + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(STORE + k, JSON.stringify(v)); } catch {} },
  };
  const icons = () => window.lucide && lucide.createIcons();

  const guest = (params.get("hospede") || "").trim().slice(0, 40);
  const firstName = guest.split(/\s+/)[0] || "";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(params.get("entrada") || "");
  const dIn = m ? new Date(+m[1], m[2] - 1, +m[3]) : null;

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
    toast(T(`${label} copiado`, `${label} copied`));
  }

  /* ---------- Capa e carta ---------- */
  $("#cover-hello").textContent = firstName ? T(`Seja muito bem-vindo(a), ${firstName}`, `A warm welcome, ${firstName}`) : T("Seja muito bem-vindo(a)", "A warm welcome");
  document.title = (firstName ? `${firstName} · ` : "") + T("Apê Catete — Guia da casa", "Catete Apartment — House guide");
  I18N.button($("#lang-toggle"));
  const keep = location.search.replace(/[?&]anfitriao(=[^&]*)?/, "").replace(/^&/, "?");
  $$('a[href="index.html"]').forEach((a) => (a.href = "index.html" + keep));
  $("#sign-names").textContent = G.anfitrioes.nomes;
  $("#closing-sig").textContent = G.anfitrioes.nomes;

  /* ---------- Chegada ---------- */
  $("#t-in").textContent = G.horarios.checkin;
  $("#t-out").textContent = G.horarios.checkout;
  $("#t-out-2").textContent = G.horarios.checkout;
  $("#txt-entrega").textContent = G.chaves.entrega;
  $("#txt-devolucao").textContent = G.chaves.devolucao;
  const eta = $("#eta-time");
  eta.value = store.get("eta", G.horarios.checkin);
  const updEta = () => {
    store.set("eta", eta.value);
    const when = dIn ? T(` no dia ${dIn.toLocaleDateString("pt-BR")}`, ` on ${dIn.toLocaleDateString("en-US", { month: "long", day: "numeric" })}`) : "";
    $("#eta-send").href = wa(T(`${greet()}! Minha previsão de chegada no ${G.nome} (${unit}) é por volta das ${eta.value || "??"}${when}. Combinamos a entrega das chaves?`, `${greet()}! I expect to arrive at the ${G.nome} (${unit}) around ${eta.value || "??"}${when}. Shall we arrange the key handover?`));
  };
  eta.addEventListener("input", updEta); updEta();
  $("#arrived-send").href = wa(T(`${greet()}! Cheguei na porta do prédio (${G.endereco.rua}) para pegar as chaves.`, `${greet()}! I'm at the building door (${G.endereco.rua}) to pick up the keys.`));
  $("#gps").innerHTML = `
    <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}"><i data-lucide="map"></i> Google Maps</a>
    <a target="_blank" rel="noopener" href="https://waze.com/ul?q=${q}&navigate=yes"><i data-lucide="navigation"></i> Waze</a>
    <a target="_blank" rel="noopener" href="https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${q}"><i data-lucide="car"></i> Uber</a>`;

  /* ---------- Essenciais ---------- */
  [["wifi-rede", G.wifi.rede, T("Rede", "Network")], ["wifi-senha", G.wifi.senha, T("Senha", "Password")]].forEach(([id, v, label]) => {
    const el = $("#" + id), empty = missing(v);
    el.innerHTML = `<div><small>${label}</small><b class="${empty ? "missing" : ""}">${empty ? T("Informada na entrega das chaves", "Given to you with the keys") : esc(v)}</b></div>${empty ? "" : `<i data-lucide="copy"></i>`}`;
    if (empty) el.disabled = true; else el.addEventListener("click", () => copy(v, label));
  });
  $("#addr-copy").addEventListener("click", () => copy(`${G.endereco.rua}, ${G.endereco.complemento} - ${G.endereco.bairro}, ${G.endereco.cidade}`, T("Endereço", "Address")));

  /* ---------- A casa ---------- */
  $("#manuals").innerHTML = (G.manuais || []).map((mn) => `
    <details class="manual fade">
      <summary><h3>${esc(mn.titulo)}${mn.resumo ? `<small>${esc(mn.resumo)}</small>` : ""}</h3><span class="toggle"><i data-lucide="plus"></i></span></summary>
      <div class="manual-body">
        ${mn.imagem ? `<img src="${esc(mn.imagem)}" alt="" loading="lazy">` : ""}
        ${(mn.botoes || []).length ? `<ul class="keys">${mn.botoes.map(([k, t]) => `<li><kbd>${esc(k)}</kbd><span>${esc(t)}</span></li>`).join("")}</ul>` : ""}
        <ol class="msteps">${(mn.passos || []).map(([t, d, img]) => `<li><h4>${esc(t)}</h4><p>${d}</p>${img ? `<img class="step-img" src="${esc(img)}" alt="${esc(t)}" loading="lazy" data-zoom>` : ""}</li>`).join("")}</ol>
        ${mn.dica ? `<div class="mtip">${mn.dica}</div>` : ""}
      </div>
    </details>`).join("");
  const rooms = G.ambientes.filter((a) => (a.fotos || []).length);
  if (rooms.length) {
    $("#gallery-soon").remove();
    const all = [];
    $("#gallery").innerHTML = `<p class="gallery-k">${T("Os ambientes", "The rooms")}</p>` + rooms.map((a) => `
      <section class="room fade">
        <div class="room-head"><h3>${esc(a.titulo)}</h3><span>${a.fotos.length} ${a.fotos.length === 1 ? T("fotografia", "photograph") : T("fotografias", "photographs")}</span></div>
        <div class="room-grid ${a.fotos.length % 2 === 0 ? "even" : ""}">${a.fotos.map((f) => {
          const i = all.push({ src: f.src, cap: a.titulo }) - 1;
          return `<button class="ph" data-i="${i}" aria-label="${T("Ampliar foto", "Enlarge photo")}: ${esc(a.titulo)}"><img src="${esc(f.src)}" alt="${esc(f.legenda || a.titulo)}" loading="lazy"></button>`;
        }).join("")}</div>
        ${(a.itens || []).length ? `<p class="room-items">${a.itens.map((t) => esc(t.replace(/^\S+\s/, ""))).join("<i>·</i>")}</p>` : ""}
      </section>`).join("");
    $$("#gallery .ph").forEach((b) => b.addEventListener("click", () => Fotos.open(all, +b.dataset.i)));
  } else $("#soon-grid").innerHTML = G.ambientes.map((a) => `<div><strong>${esc(a.titulo)}</strong><span>${T("fotografia em breve", "photos coming soon")}</span></div>`).join("");

  /* ---------- Arredores ---------- */
  const route = (p) => p.busca
    ? `https://www.google.com/maps/search/?api=1&query=${enc(p.busca + T(" perto de ", " near ") + G.endereco.busca)}`
    : `https://www.google.com/maps/dir/?api=1&origin=${q}&destination=${enc(p.destino)}&travelmode=walking`;
  function showCat(cat) {
    $$("#tabs .tab").forEach((t) => t.classList.toggle("active", t.dataset.cat === cat));
    $("#places").innerHTML = G.lugares.filter((p) => p.cat === cat).map((p, i) => `
      <li style="animation-delay:${i * 60}ms"><a href="${route(p)}" target="_blank" rel="noopener">
        <h3>${esc(p.nome)}</h3><p>${esc(p.texto)}</p><span class="go"><i data-lucide="arrow-up-right"></i></span>
      </a></li>`).join("");
    icons();
  }
  $$("#tabs .tab").forEach((t) => t.addEventListener("click", () => showCat(t.dataset.cat)));
  showCat("passeios");
  $("#map").src = `https://www.google.com/maps?q=${q}&z=16&output=embed`;

  /* ---------- Etiqueta ---------- */
  $("#rules").innerHTML = G.regras.filter((r) => !missing(r.texto)).map((r) => `
    <div class="fade"><span class="r-ico">${esc(r.icone)}</span><dt>${esc(r.titulo)}</dt><dd>${r.texto}${r.foto ? `<img class="rule-img" src="${esc(r.foto)}" alt="${esc(r.titulo)}" loading="lazy" data-zoom>` : ""}</dd></div>`).join("");
  document.addEventListener("click", (e) => {
    const im = e.target.closest("img[data-zoom]");
    if (im) Fotos.open([{ src: im.getAttribute("src"), cap: im.alt }], 0);
  });

  /* ---------- Partida ---------- */
  const done = new Set(store.get("checkout", []));
  const total = G.checkout.length;
  $("#co-total").textContent = total;
  $("#checks").innerHTML = G.checkout.map((c, i) => `
    <li><label>
      <input type="checkbox" data-i="${i}" ${done.has(i) ? "checked" : ""}>
      <span class="box"><i data-lucide="check"></i></span>
      <strong>${esc(c.titulo)}</strong><small>${esc(c.texto)}</small>
    </label></li>`).join("");
  function paintCo() {
    const n = done.size, all = n === total;
    $("#co-n").textContent = n;
    $(".depart-count").classList.toggle("done", all);
    const btn = $("#co-send");
    btn.innerHTML = all ? `<i data-lucide="check-check"></i> ${T("Avisar que estou de saída", "Let them know I'm leaving")}` : `<i data-lucide="key-round"></i> ${T("Combinar a devolução das chaves", "Arrange returning the keys")}`;
    btn.href = wa(all
      ? T(`${greet()}! Concluí a lista de saída do ${G.nome} (${unit}) e estou pronto(a) para devolver as chaves. Obrigado(a) pela estadia!`, `${greet()}! I've finished the check-out list at the ${G.nome} (${unit}) and I'm ready to return the keys. Thanks for everything!`)
      : T(`${greet()}! Gostaria de combinar o horário de devolução das chaves do ${G.nome} (${unit}).`, `${greet()}! I'd like to arrange a time to return the keys of the ${G.nome} (${unit}).`));
    icons();
  }
  $$("#checks input").forEach((cb) => cb.addEventListener("change", () => {
    const i = +cb.dataset.i;
    cb.checked ? done.add(i) : done.delete(i);
    store.set("checkout", [...done]);
    paintCo();
    if (done.size === total) toast(T("Tudo pronto. Boa viagem!", "All set. Safe travels!"));
  }));
  paintCo();
  $("#airbnb-link").href = G.airbnb;

  /* ---------- Concierge ---------- */
  const sheet = $("#sheet"), back = $("#sheet-backdrop"), cbtn = $("#concierge-btn");
  const openSheet = () => { sheet.hidden = false; back.hidden = false; cbtn.setAttribute("aria-expanded", "true"); };
  const closeSheet = () => { sheet.hidden = true; back.hidden = true; cbtn.setAttribute("aria-expanded", "false"); };
  cbtn.addEventListener("click", openSheet);
  back.addEventListener("click", closeSheet);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
  $$("[data-close]", sheet).forEach((a) => a.addEventListener("click", closeSheet));
  $("#sh-whats").href = wa(T(`${greet()}! Estou no ${G.nome}, ${unit}, e preciso de uma ajuda.`, `${greet()}! I'm staying at the ${G.nome}, ${unit}, and I need some help.`));
  $("#sh-home").href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  const shWifi = $("#sh-wifi");
  if (missing(G.wifi.senha)) shWifi.querySelector("span").textContent = T("Wi-Fi: informado na chegada", "Wi-Fi: given on arrival");
  shWifi.addEventListener("click", () => { if (!missing(G.wifi.senha)) { copy(G.wifi.senha, T("Senha do Wi-Fi", "Wi-Fi password")); closeSheet(); } });
  // Arrastar a alça para baixo fecha
  let y0 = null;
  sheet.addEventListener("touchstart", (e) => (y0 = e.touches[0].clientY), { passive: true });
  sheet.addEventListener("touchend", (e) => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 70) closeSheet(); y0 = null; }, { passive: true });

  /* ---------- Revelação e índice ativo ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$(".fade").forEach((el) => io.observe(el));

  const links = $$("#index a");
  const sio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => {
      const on = a.getAttribute("href") === "#" + e.target.id;
      a.classList.toggle("active", on);
      if (on) { const nav = $("#index"); nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" }); }
    });
  }), { rootMargin: "-40% 0px -55% 0px" });
  $$(".chapter").forEach((s) => sio.observe(s));

  icons();
})();
