// Lightweight PPT-style slide navigation:
// - Single wheel tick / trackpad flick advances cleanly 1 slide at a time (desktop)
// - Syncs right-side dot / hover-TOC rail via IntersectionObserver
// - Supports ArrowUp / ArrowDown / PageUp / PageDown / Space
(() => {
  const slides = Array.from(document.querySelectorAll("[data-cut-slide]"));
  if (!slides.length) return;

  const railItems = Array.from(document.querySelectorAll(".cut-rail__item[data-slide-target]"));
  const jumpTriggers = Array.from(document.querySelectorAll("[data-slide-target]"));
  const slideById = new Map(slides.map((el) => [el.id, el]));
  let activeIdx = 0;
  let wheelLockUntil = 0;

  const isDeckMode = () => window.innerWidth > 820 && window.innerHeight >= 620;

  const setActive = (idx) => {
    if (idx < 0 || idx >= slides.length) return;
    activeIdx = idx;
    const activeId = slides[idx].id;
    railItems.forEach((btn) => {
      const on = btn.dataset.slideTarget === activeId;
      btn.classList.toggle("is-active", on);
      if (on) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
    });
  };

  const scrollToIndex = (idx) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    const target = slides[clamped];
    if (!target) return;
    setActive(clamped);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  jumpTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = slideById.get(btn.dataset.slideTarget);
      if (!target) return;
      const idx = slides.indexOf(target);
      if (idx !== -1) scrollToIndex(idx);
    });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        let best = null;
        for (const entry of entries) {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        }
        if (best) {
          const idx = slides.indexOf(best.target);
          if (idx !== -1) setActive(idx);
        }
      },
      { threshold: [0.45, 0.65] }
    );
    slides.forEach((s) => observer.observe(s));
  }

  // PPT-style discrete wheel stepping on desktop (prevents small wheel ticks from snapping back
  // and prevents trackpad momentum from skipping multiple slides)
  let lastWheelTime = 0;
  let lastDeltaMag = 0;
  window.addEventListener(
    "wheel",
    (event) => {
      if (!isDeckMode()) return;
      if (event.ctrlKey || event.metaKey) return;
      if (Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;

      const cur = slides[activeIdx];
      const navH = 57;
      // Allow normal inner scrolling if a slide happens to be taller than the viewport
      if (cur && cur.scrollHeight > window.innerHeight - navH + 8) {
        const rect = cur.getBoundingClientRect();
        if (event.deltaY > 0 && rect.bottom > window.innerHeight + 4) return;
        if (event.deltaY < 0 && rect.top < navH - 4) return;
      }

      event.preventDefault();

      const now = performance.now();
      const mag = Math.abs(event.deltaY);
      const isInertiaTail = now - lastWheelTime < 140 && mag <= lastDeltaMag * 1.05;
      lastWheelTime = now;
      lastDeltaMag = mag;

      if (mag < 10) return;
      if (now < wheelLockUntil) return;
      if (isInertiaTail && now < wheelLockUntil + 320) return;

      const dir = event.deltaY > 0 ? 1 : -1;
      const next = activeIdx + dir;
      if (next >= 0 && next < slides.length) {
        wheelLockUntil = now + 520;
        scrollToIndex(next);
      }
    },
    { passive: false }
  );

  document.addEventListener("keydown", (event) => {
    if (!isDeckMode()) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.target.closest("input, textarea, select, [contenteditable]")) return;

    if (event.key === "ArrowDown" || event.key === "PageDown" || (event.key === " " && !event.shiftKey)) {
      if (activeIdx < slides.length - 1) {
        event.preventDefault();
        scrollToIndex(activeIdx + 1);
      }
    } else if (event.key === "ArrowUp" || event.key === "PageUp" || (event.key === " " && event.shiftKey)) {
      if (activeIdx > 0) {
        event.preventDefault();
        scrollToIndex(activeIdx - 1);
      }
    }
  });

  setActive(0);
})();
