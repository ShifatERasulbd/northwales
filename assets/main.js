  /* =========================
       HERO SLIDER (auto + dots + arrows)
    ========================= */
    (function(){
      const slides = Array.from(document.querySelectorAll(".heroSlide"));
      const dotsWrap = document.getElementById("heroDots");
      const prevBtn = document.getElementById("heroPrev");
      const nextBtn = document.getElementById("heroNext");

      let idx = 0;
      let timer = null;
      const AUTOPLAY_MS = 5200;

      function renderDots(){
        dotsWrap.innerHTML = "";
        slides.forEach((_, i) => {
          const b = document.createElement("button");
          b.className = "heroDot" + (i === idx ? " is-active" : "");
          b.type = "button";
          b.setAttribute("aria-label", "Go to slide " + (i+1));
          b.addEventListener("click", () => goTo(i, true));
          dotsWrap.appendChild(b);
        });
      }

      function setActive(){
        slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
        Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle("is-active", i === idx));
      }

      function goTo(n, reset=false){
        idx = (n + slides.length) % slides.length;
        if (!dotsWrap.children.length) renderDots();
        setActive();
        if (reset) restart();
      }

      function next(){ goTo(idx + 1); }
      function prev(){ goTo(idx - 1); }

      function stop(){
        if (timer) { clearInterval(timer); timer = null; }
      }
      function start(){
        stop();
        timer = setInterval(next, AUTOPLAY_MS);
      }
      function restart(){ start(); }

      renderDots();
      setActive();
      start();

      nextBtn.addEventListener("click", () => { next(); restart(); });
      prevBtn.addEventListener("click", () => { prev(); restart(); });

      // pause on hover (desktop)
      const hero = document.querySelector(".hero");
      hero.addEventListener("mouseenter", stop);
      hero.addEventListener("mouseleave", start);
    })();

    /* =========================
       WHAT WE DO (simple track slider)
    ========================= */
    (function(){
      const track = document.getElementById("whatTrack");
      const viewport = document.getElementById("whatViewport");
      const prev = document.getElementById("whatPrev");
      const next = document.getElementById("whatNext");

      let page = 0;

      function cardsPerView(){
        const w = window.innerWidth;
        if (w <= 640) return 1;
        if (w <= 980) return 2;
        return 3;
      }

      function maxPage(){
        const cards = track.children.length;
        const per = cardsPerView();
        return Math.max(0, Math.ceil(cards / per) - 1);
      }

      function update(){
        const per = cardsPerView();
        const gap = parseFloat(getComputedStyle(track).gap) || 0;

        // card width from first card
        const card = track.querySelector(".wCard");
        const cardW = card ? card.getBoundingClientRect().width : 0;

        const step = (cardW + gap) * per;
        const maxP = maxPage();
        page = Math.max(0, Math.min(page, maxP));

        track.style.transform = `translateX(${-page * step}px)`;
      }

      prev.addEventListener("click", () => { page -= 1; update(); });
      next.addEventListener("click", () => { page += 1; update(); });

      window.addEventListener("resize", update, { passive:true });
      // first paint after layout
      setTimeout(update, 0);
    })();

    // Dropdowns (desktop)
(function () {
  const dropdowns = document.querySelectorAll("[data-dropdown]");

  function closeAll(except = null) {
    dropdowns.forEach(d => {
      if (d !== except) d.removeAttribute("data-open");
      const btn = d.querySelector("button");
      if (btn) btn.setAttribute("aria-expanded", d === except ? "true" : "false");
    });
  }

  dropdowns.forEach(d => {
    const btn = d.querySelector("button");
    if (!btn) return;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = d.getAttribute("data-open") === "true";
      closeAll();
      if (!isOpen) {
        d.setAttribute("data-open", "true");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  window.addEventListener("click", () => closeAll());
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });
})();

// Mobile burger + drawer
(function () {
  const burger = document.querySelector(".burger");
  const menu = document.getElementById("mobileMenu");
  if (!burger || !menu) return;

  function closeMenu() {
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    menu.hidden = true;
    document.body.style.overflow = "";
  }

  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-expanded", String(!open));
    burger.setAttribute("aria-label", open ? "Open menu" : "Close menu");
    if (open) {
      closeMenu();
    } else {
      menu.hidden = false;
      document.body.style.overflow = "hidden";
    }
  });

  // Close drawer when clicking a link
  menu.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    closeMenu();
  });

  // Close when tapping outside the drawer on mobile.
  document.addEventListener("click", (e) => {
    if (menu.hidden) return;
    if (menu.contains(e.target) || burger.contains(e.target)) return;
    closeMenu();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });
})();

// Map pins + tooltip
(function () {
  const layer = document.getElementById("pinLayer");
  const tip = document.getElementById("mapTip");
  const tipLabel = document.getElementById("mapTipLabel");
  const stage = document.getElementById("mapStage");
  if (!layer || !tip || !tipLabel || !stage) return;

  // x/y are in percentage of stage width/height
  const pins = [
    { label: "USA", x: 16, y: 45 },
    { label: "Brazil", x: 27, y: 70 },
    { label: "UK", x: 48, y: 42 },
    { label: "France", x: 50, y: 47 },
    { label: "UAE", x: 60, y: 55 },
    { label: "India", x: 66, y: 60 },
    { label: "Singapore", x: 72, y: 67 },
    { label: "Australia", x: 86, y: 82 },
    { label: "South Africa", x: 55, y: 83 },
  ];

  function showTip(xPct, yPct, text) {
    tip.hidden = false;
    tipLabel.textContent = text;
    tip.style.left = `${xPct}%`;
    tip.style.top = `${yPct}%`;
  }
  function hideTip() {
    tip.hidden = true;
  }

  pins.forEach(p => {
    const el = document.createElement("div");
    el.className = "pin";
    el.style.left = `${p.x}%`;
    el.style.top = `${p.y}%`;
    el.dataset.label = p.label;

    el.addEventListener("mouseenter", () => showTip(p.x, p.y, p.label));
    el.addEventListener("mouseleave", hideTip);
    layer.appendChild(el);
  });

  // Default tip similar to screenshot (India)
  const india = pins.find(p => p.label === "India");
  if (india) showTip(india.x, india.y, india.label);

  // Hide tip if user leaves map area
  stage.addEventListener("mouseleave", () => {
    // keep default like screenshot
    if (india) showTip(india.x, india.y, india.label);
  });
})(); 