/* Visualizador de fotos em tela cheia, usado pelos modelos Experiência e Editorial.
   Uso: Fotos.open([{ src, cap }], indice) */
window.Fotos = (function () {
  "use strict";
  const T = window.I18N ? window.I18N.T : (pt) => pt;
  let list = [], idx = 0, root, img, cap, x0 = null;

  const CSS = `
  .fx-lb { position: fixed; inset: 0; z-index: 9999; background: rgba(10, 10, 10, .94); display: grid; place-items: center; animation: fx-in .25s ease; touch-action: pan-y; }
  .fx-lb[hidden] { display: none; }
  .fx-lb figure { margin: 0; max-width: 94vw; max-height: 86vh; display: flex; flex-direction: column; align-items: center; gap: 12px; }
  .fx-lb img { max-width: 94vw; max-height: 78vh; object-fit: contain; border-radius: 10px; box-shadow: 0 20px 60px rgba(0, 0, 0, .5); user-select: none; -webkit-user-drag: none; }
  .fx-lb figcaption { color: rgba(255, 255, 255, .82); font: 600 .86rem/1.3 system-ui, sans-serif; letter-spacing: .02em; }
  .fx-lb button { position: absolute; width: 48px; height: 48px; border-radius: 50%; border: 0; background: rgba(255, 255, 255, .14); color: #fff; display: grid; place-items: center; cursor: pointer; }
  .fx-lb button[hidden] { display: none; }
  .fx-lb button:hover { background: rgba(255, 255, 255, .26); }
  .fx-lb button svg { width: 22px; height: 22px; }
  .fx-close { top: calc(14px + env(safe-area-inset-top)); right: 14px; }
  .fx-prev { left: 12px; top: 50%; transform: translateY(-50%); }
  .fx-next { right: 12px; top: 50%; transform: translateY(-50%); }
  @media (max-width: 600px) { .fx-prev, .fx-next { top: auto; bottom: calc(18px + env(safe-area-inset-bottom)); transform: none; } .fx-prev { left: calc(50% - 60px); } .fx-next { right: calc(50% - 60px); } }
  @keyframes fx-in { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .fx-lb { animation: none; } }`;

  const ico = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

  function build() {
    const st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
    root = document.createElement("div");
    root.className = "fx-lb";
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", T("Fotos", "Photos"));
    root.innerHTML = `
      <button class="fx-close" aria-label="${T("Fechar", "Close")}">${ico("M6 6l12 12M18 6L6 18")}</button>
      <button class="fx-prev" aria-label="${T("Foto anterior", "Previous photo")}">${ico("M15 5l-7 7 7 7")}</button>
      <figure><img alt=""><figcaption></figcaption></figure>
      <button class="fx-next" aria-label="${T("Próxima foto", "Next photo")}">${ico("M9 5l7 7-7 7")}</button>`;
    document.body.appendChild(root);
    img = root.querySelector("img");
    cap = root.querySelector("figcaption");
    root.querySelector(".fx-close").addEventListener("click", close);
    root.querySelector(".fx-prev").addEventListener("click", () => go(-1));
    root.querySelector(".fx-next").addEventListener("click", () => go(1));
    root.addEventListener("click", (e) => { if (e.target === root || e.target.tagName === "FIGURE") close(); });
    document.addEventListener("keydown", (e) => {
      if (root.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    });
    root.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    root.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      x0 = null;
    }, { passive: true });
  }

  function show() {
    const p = list[idx];
    img.src = p.src;
    img.alt = p.cap || "";
    cap.textContent = `${p.cap ? p.cap + " · " : ""}${idx + 1}/${list.length}`;
    const many = list.length > 1;
    root.querySelector(".fx-prev").hidden = !many;
    root.querySelector(".fx-next").hidden = !many;
    // Já carrega a próxima para a troca ficar instantânea
    if (many) new Image().src = list[(idx + 1) % list.length].src;
  }
  function go(d) { idx = (idx + d + list.length) % list.length; show(); }
  function open(l, i) {
    if (!root) build();
    list = l; idx = i || 0;
    show();
    root.hidden = false;
    document.documentElement.style.overflow = "hidden";
    root.querySelector(".fx-close").focus({ preventScroll: true });
  }
  function close() {
    root.hidden = true;
    document.documentElement.style.overflow = "";
  }
  return { open, close };
})();
