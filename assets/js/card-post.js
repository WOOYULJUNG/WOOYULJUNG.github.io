// Deterministic full-page two-column reader: click left/right half of screen to turn pages
// (left half on Cover returns to /blog/), plus keyboard arrows and touch swipe.
(() => {
  const root = document.querySelector("[data-card-post]");
  if (!root) return;

  const deck = root.querySelector("[data-cut-deck]");
  const article = root.querySelector("[data-cut-article]");
  const modeButtons = Array.from(root.querySelectorAll("[data-card-mode-set]"));
  if (!deck) return;

  const slides = Array.from(deck.querySelectorAll("[data-cut-slide]"));
  const counter = deck.querySelector("[data-cut-counter]");
  const detailBox = deck.querySelector("[data-cut-detail-box]");
  const detailPanels = Array.from(deck.querySelectorAll("[data-cut-detail]"));
  const blogUrl = deck.dataset.blogUrl || "/blog/";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = !reduceMotion && typeof window.gsap !== "undefined";
  if (hasGsap) deck.classList.add("is-gsap");

  const total = slides.length;
  const contentPages = Math.max(1, total - 1);
  const params = new URLSearchParams(window.location.search);
  let isArticle = params.get("view") === "scroll";
  let index = 0;

  const syncView = (dir = 0) => {
    deck.hidden = isArticle;
    if (article) article.hidden = !isArticle;

    modeButtons.forEach((btn) => {
      const active = (btn.dataset.cardModeSet === "article") === isArticle;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === index));
    detailPanels.forEach((panel, i) => panel.classList.toggle("is-active", i === index));
    if (detailBox) detailBox.scrollTop = 0;
    if (dir !== 0 && window.innerWidth <= 960) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    if (dir !== 0 && !isArticle && hasGsap) {
      const { gsap } = window;
      const activeSlide = slides[index];
      const activePanel = detailPanels[index];
      if (activeSlide) {
        gsap.fromTo(
          activeSlide,
          { x: dir * 14, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.3, ease: "power3.out", overwrite: "auto", clearProps: "transform" }
        );
      }
      if (activePanel) {
        gsap.fromTo(
          activePanel,
          { x: dir * 18, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.34, delay: 0.03, ease: "power3.out", overwrite: "auto", clearProps: "transform" }
        );
      }
    }

    if (counter) {
      counter.textContent = index === 0 ? "" : `${index} / ${contentPages}`;
    }

    if (window.MathJax && window.MathJax.typesetPromise) {
      if (isArticle) {
        if (article && !article.dataset.mathTypeset) {
          article.dataset.mathTypeset = "1";
          window.MathJax.typesetPromise([article]).catch(() => {});
        }
      } else {
        const activePanel = detailPanels[index];
        if (activePanel && !activePanel.dataset.mathTypeset) {
          activePanel.dataset.mathTypeset = "1";
          window.MathJax.typesetPromise([activePanel]).catch(() => {});
        }
      }
    }
  };

  const go = (nextIndex) => {
    const clamped = Math.min(total - 1, Math.max(0, nextIndex));
    if (clamped === index) return;
    const dir = clamped > index ? 1 : -1;
    index = clamped;
    syncView(dir);
  };

  const goPrev = () => {
    if (index === 0) {
      window.location.href = blogUrl;
      return;
    }
    go(index - 1);
  };

  const goNext = () => {
    if (index === total - 1) {
      window.location.href = blogUrl;
      return;
    }
    go(index + 1);
  };

  deck.querySelectorAll("[data-book-jump]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const target = Number(btn.dataset.bookJump);
      if (!Number.isNaN(target)) go(target);
    });
  });

  // Click left half -> previous page (or /blog/ on Cover); right half -> next page (or /blog/ on last page)
  deck.addEventListener("click", (event) => {
    if (isArticle) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target.closest("a, button, input, textarea, select, canvas, .cut-deck__sketch")) return;

    const sel = window.getSelection && window.getSelection().toString();
    if (sel && sel.trim().length > 0) return;

    const rect = deck.getBoundingClientRect();
    const midX = rect.left + rect.width * 0.5;
    if (event.clientX < midX) {
      goPrev();
    } else {
      goNext();
    }
  });

  // Keyboard navigation
  document.addEventListener("keydown", (event) => {
    if (isArticle) return;
    if (event.target.closest("input, textarea, select")) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (index > 0) go(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1);
    }
  });

  // Clean horizontal touch swipe
  let touchX = null;
  let touchY = null;
  deck.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    },
    { passive: true }
  );
  deck.addEventListener(
    "touchend",
    (e) => {
      if (touchX === null || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchX;
      const dy = e.changedTouches[0].clientY - touchY;
      touchX = null;
      touchY = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) go(index + 1);
        else if (index > 0) go(index - 1);
      }
    },
    { passive: true }
  );

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      isArticle = btn.dataset.cardModeSet === "article";
      syncView(0);
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  });

  syncView(0);
})();
