/* =========================================================================
   Idioma (Português / English) — compartilhado pelos 3 modelos.
   • Ordem de escolha: ?lang=en|pt no link  >  escolha salva no aparelho
     >  idioma do celular (português → PT; qualquer outro → EN).
   • Textos fixos do HTML: coloque a versão em inglês no atributo data-en="..."
     (e data-en-aria-label / data-en-placeholder / data-en-title para atributos).
   • Textos montados pelo JavaScript: use I18N.T("português", "english").
   • Conteúdo do config.js: a versão em inglês fica em GUIA.en (mesma ordem).
   ========================================================================= */
(function () {
  "use strict";
  const KEY = "guia-catete:lang";
  const SCROLL = "guia-catete:scroll";
  const params = new URLSearchParams(location.search);
  const ok = (l) => l === "pt" || l === "en";

  let lang = params.get("lang");
  if (!ok(lang)) { try { lang = JSON.parse(localStorage.getItem(KEY)); } catch { lang = null; } }
  if (!ok(lang)) lang = /^pt/i.test(navigator.language || "") ? "pt" : "en";
  const EN = lang === "en";

  document.documentElement.lang = EN ? "en" : "pt-BR";

  const T = (pt, en) => (EN ? en : pt);

  function apply(root) {
    if (!EN) return;
    (root || document).querySelectorAll("[data-en]").forEach((el) => { el.innerHTML = el.dataset.en; });
    ["aria-label", "placeholder", "title"].forEach((a) => {
      (root || document).querySelectorAll(`[data-en-${a}]`).forEach((el) => el.setAttribute(a, el.getAttribute(`data-en-${a}`)));
    });
  }

  // Junta o conteúdo em inglês (GUIA.en) por cima do português, item a item.
  function merge(G) {
    if (!EN || !G || !G.en) return G;
    const out = { ...G };
    Object.entries(G.en).forEach(([k, v]) => {
      if (Array.isArray(v) && Array.isArray(G[k])) out[k] = G[k].map((item, i) => (v[i] ? { ...item, ...v[i] } : item));
      else if (v && typeof v === "object" && !Array.isArray(v)) out[k] = { ...G[k], ...v };
      else out[k] = v;
    });
    return out;
  }

  function set(l) {
    try { localStorage.setItem(KEY, JSON.stringify(l)); sessionStorage.setItem(SCROLL, String(scrollY)); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("lang", l);
    location.replace(url.toString());
  }

  // Botão PT | EN
  function button(el) {
    if (!el) return;
    el.innerHTML = `<span class="${EN ? "" : "on"}">PT</span><span class="${EN ? "on" : ""}">EN</span>`;
    el.setAttribute("aria-label", EN ? "Mudar para português" : "Switch to English");
    el.addEventListener("click", () => set(EN ? "pt" : "en"));
  }

  // Volta para o mesmo ponto da página depois de trocar o idioma
  addEventListener("load", () => {
    let y = null;
    try { y = sessionStorage.getItem(SCROLL); sessionStorage.removeItem(SCROLL); } catch {}
    if (y !== null) requestAnimationFrame(() => scrollTo({ top: +y, behavior: "instant" }));
  });

  apply();
  window.I18N = { lang, EN, T, apply, merge, set, button, locale: EN ? "en-US" : "pt-BR" };
})();
