// Deterministic book viewer: closed cover (Page 0) opening into a stable two-page
// spread with clean state switching (zero scroll-snap fighting) + touch swipe & keyboard.
(() => {
  const root = document.querySelector("[data-card-post]");
  if (!root) return;

  const cover = root.querySelector("[data-book-cover]");
  const openBtn = root.querySelector("[data-book-open]");
  const deck = root.querySelector("[data-cut-deck]");
  const article = root.querySelector("[data-cut-article]");
  const modeButtons = Array.from(root.querySelectorAll("[data-card-mode-set]"));
  if (!deck) return;

  const slides = Array.from(deck.querySelectorAll("[data-cut-slide]"));
  const prevBtn = deck.querySelector("[data-cut-prev-btn]");
  const nextBtn = deck.querySelector("[data-cut-next-btn]");
  const counter = deck.querySelector("[data-cut-counter]");
  const detailBox = deck.querySelector("[data-cut-detail-box]");
  const detailPanels = Array.from(deck.querySelectorAll("[data-cut-detail]"));

  const total = slides.length;
  let isOpen = !cover;
  let isArticle = false;
  let index = 0;

  const syncView = () => {
    if (cover) cover.hidden = isArticle || isOpen;
    deck.hidden = isArticle || !isOpen;
    if (article) article.hidden = !isArticle;

    modeButtons.forEach((btn) => {
      const active = (btn.dataset.cardModeSet === "article") === isArticle;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === index));
    detailPanels.forEach((panel, i) => panel.classList.toggle("is-active", i === index));
    if (detailBox) detailBox.scrollTop = 0;

    const atStart = index === 0;
    const atEnd = index === total - 1;
    if (prevBtn) {
      prevBtn.disabled = !cover && atStart;
      prevBtn.innerHTML = atStart && cover ? "&larr; Cover" : "&larr; Prev";
    }
    if (nextBtn) nextBtn.disabled = atEnd;
    if (counter) counter.textContent = `${index + 1} / ${total}`;

    if (window.MathJax && window.MathJax.typesetPromise && isOpen && !isArticle) {
      const activePanel = detailPanels[index];
      if (activePanel && !activePanel.dataset.mathTypeset) {
        activePanel.dataset.mathTypeset = "1";
        window.MathJax.typesetPromise([activePanel]).catch(() => {});
      }
    }
  };

  const go = (nextIndex) => {
    if (nextIndex < 0 && cover) {
      isOpen = false;
      syncView();
      return;
    }
    index = Math.min(total - 1, Math.max(0, nextIndex));
    isOpen = true;
    syncView();
  };

  const openBook = () => {
    isOpen = true;
    index = 0;
    syncView();
  };

  openBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    openBook();
  });
  cover?.querySelector(".book-cover__card")?.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    openBook();
  });
  cover?.querySelectorAll("[data-book-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = Number(btn.dataset.bookJump);
      if (!Number.isNaN(target)) go(target);
    });
  });

  prevBtn?.addEventListener("click", () => go(index - 1));
  nextBtn?.addEventListener("click", () => go(index + 1));

  // Keyboard navigation
  document.addEventListener("keydown", (event) => {
    if (isArticle) return;
    if (event.target.closest("input, textarea, select")) return;

    if (!isOpen) {
      if (event.key === "ArrowRight" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openBook();
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1);
    }
  });

  // Clean horizontal touch swipe without scroll-snap fighting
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
        else go(index - 1);
      }
    },
    { passive: true }
  );

  // Switch cleanly between Book view and vertical Read-all essay view
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      isArticle = btn.dataset.cardModeSet === "article";
      syncView();
      window.scrollTo({ top: 0, behavior: "instant" });
      if (isArticle && window.MathJax && window.MathJax.typesetPromise) {
        window.MathJax.typesetPromise([article]).catch(() => {});
      }
    });
  });

  syncView();
})();
