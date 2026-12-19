// Volatiile Studios
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Idioma inicial: el guardado o el del navegador
  let lang;
  try { lang = localStorage.getItem("lang"); } catch {}
  if (lang !== "es" && lang !== "en") lang = (navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en";

  // Tráiler de portada, en español o inglés: 1440p en pantallas grandes o de alta densidad, 1080p en el resto
  const video = $("#hero-video");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const realWidth = Math.max(screen.width, screen.height) * (window.devicePixelRatio || 1);
  const slow = navigator.connection?.saveData || /(^|-)2g|3g/.test(navigator.connection?.effectiveType || "");
  const big = realWidth >= 2400 && matchMedia("(min-width: 1000px)").matches && !slow;
  const trailer = (l) => `media/trailer-${big ? "1440" : "1080"}-${l}.mp4`;
  video.src = trailer(lang);
  if (reduced) { video.removeAttribute("autoplay"); video.pause(); }
  else video.play().catch(() => {});

  // Pausa el vídeo cuando no se ve (ahorra batería)
  new IntersectionObserver(([e]) => {
    if (reduced && video.paused) return;
    e.isIntersecting ? video.play().catch(() => {}) : video.pause();
  }, { threshold: 0.1 }).observe(video);

  // Cabecera: transparente sobre el vídeo, negra al bajar
  const top = $(".top");
  new IntersectionObserver(([e]) => top.classList.toggle("solid", !e.isIntersecting),
    { rootMargin: "-70px 0px 0px 0px" }).observe($(".hero"));

  // Mientras el tráiler muestra un rótulo en el centro (segundos), el logo pasa a la cabecera
  // y el botón baja para no taparlo. Si cambias el vídeo, ajusta estos tramos.
  const titles = [[0, 7.3], [66, Infinity]];
  video.addEventListener("timeupdate", () => {
    const on = titles.some(([a, b]) => video.currentTime >= a && video.currentTime < b);
    top.classList.toggle("titles", on);
    $(".hero").classList.toggle("titles", on);
  });

  // Botón de sonido
  const sound = $(".sound");
  sound.addEventListener("click", () => {
    video.muted = !video.muted;
    if (!video.muted) { video.volume = 0.8; video.play().catch(() => {}); }
    sound.setAttribute("aria-pressed", String(!video.muted));
  });

  // Idioma ES / EN
  const langBtn = $(".lang");
  const setLang = (l) => {
    if (video.getAttribute("src") !== trailer(l)) { // mismo tráiler en el otro idioma, por el mismo segundo
      const t = video.currentTime, paused = video.paused;
      video.src = trailer(l);
      video.currentTime = t;
      if (!paused) video.play().catch(() => {});
    }
    document.documentElement.lang = l;
    $$("[data-es]").forEach((el) => { el.textContent = el.dataset[l]; });
    langBtn.textContent = l === "es" ? "EN" : "ES";
    try { localStorage.setItem("lang", l); } catch {}
  };
  if (lang !== "es") setLang(lang);
  langBtn.addEventListener("click", () => setLang(document.documentElement.lang === "es" ? "en" : "es"));

  // Visor de imágenes
  const figs = $$(".g");
  const viewer = $(".viewer");
  const vImg = $("img", viewer);
  let cur = 0;
  const show = (i) => {
    cur = (i + figs.length) % figs.length;
    const img = $("img", figs[cur]);
    vImg.src = img.src.replace("-800.webp", ".webp");
    vImg.alt = img.alt;
  };
  figs.forEach((f, i) => {
    f.tabIndex = 0;
    f.setAttribute("role", "button");
    const open = () => { show(i); viewer.showModal(); };
    f.addEventListener("click", open);
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  $(".close", viewer).addEventListener("click", () => viewer.close());
  $(".prev", viewer).addEventListener("click", () => show(cur - 1));
  $(".next", viewer).addEventListener("click", () => show(cur + 1));
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(cur - 1);
    if (e.key === "ArrowRight") show(cur + 1);
  });

  // Aparición suave al hacer scroll
  if (!reduced && "IntersectionObserver" in window) {
    const els = $$(".label, .game-head, .facts, .g, .cta, .statement, .mail, .social");
    els.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
  }

  $("#year").textContent = new Date().getFullYear();
})();
