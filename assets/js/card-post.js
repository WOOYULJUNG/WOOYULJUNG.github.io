// Book viewer: closed cover (Page 0) opening into a clean two-page spread,
// with a single page-turn control bar (+ keyboard arrows and touch swipe).
(() => {
  const root = document.querySelector("[data-card-post]");
  if (!root) return;

  const cover = root.querySelector("[data-book-cover]");
  const openBtn = root.querySelector("[data-book-open]");
  const deck = root.querySelector("[data-cut-deck]");
  const article = root.querySelector("[data-cut-article]");
  const modeToggle = root.querySelector("[data-card-mode-toggle]");
  const runningTitle = root.querySelector("[data-running-title]");
  if (!deck) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const track = deck.querySelector("[data-cut-track]");
  const slides = Array.from(deck.querySelectorAll("[data-cut-slide]"));
  const prevBtn = deck.querySelector("[data-cut-prev-btn]");
  const nextBtn = deck.querySelector("[data-cut-next-btn]");
  const counter = deck.querySelector("[data-cut-counter]");
  const detailPanels = Array.from(deck.querySelectorAll("[data-cut-detail]"));

  const total = slides.length;
  let isOpen = !cover;
  let index = 0;

  const syncView = () => {
    const isArticle = modeToggle?.getAttribute("aria-pressed") === "true";

    if (cover) cover.hidden = isArticle || isOpen;
    deck.hidden = isArticle || !isOpen;
    if (article) article.hidden = !isArticle;
    if (runningTitle) runningTitle.classList.toggle("is-visible", !isArticle && isOpen);

    detailPanels.forEach((panel, i) => {
      panel.classList.toggle("is-active", i === index);
    });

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

  const go = (nextIndex, smooth = true) => {
    if (nextIndex < 0 && cover) {
      isOpen = false;
      syncView();
      return;
    }
    const target = Math.min(total - 1, Math.max(0, nextIndex));
    index = target;
    isOpen = true;
    syncView();
    window.requestAnimationFrame(() => {
      if (track.clientWidth) {
        track.scrollTo({
          left: target * track.clientWidth,
          behavior: smooth && !reduceMotion.matches ? "smooth" : "instant",
        });
      }
    });
  };

  const openBook = () => {
    isOpen = true;
    index = 0;
    syncView();
    window.requestAnimationFrame(() => {
      if (track.clientWidth) {
        track.scrollTo({ left: 0, behavior: "instant" });
      }
    });
  };

  openBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    openBook();
  });
  cover?.querySelector(".book-cover__card")?.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    openBook();
  });

  prevBtn?.addEventListener("click", () => go(index - 1));
  nextBtn?.addEventListener("click", () => go(index + 1));

  // Keyboard navigation: Right/Enter opens cover, Left/Right turn pages.
  document.addEventListener("keydown", (event) => {
    const isArticle = modeToggle?.getAttribute("aria-pressed") === "true";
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

  // Sync active page after horizontal swipe settles.
  let settleTimer = null;
  track.addEventListener(
    "scroll",
    () => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        if (!track.clientWidth || !isOpen) return;
        const settled = Math.round(track.scrollLeft / track.clientWidth);
        if (settled !== index) {
          index = Math.min(total - 1, Math.max(0, settled));
          syncView();
        }
      }, 90);
    },
    { passive: true }
  );

  // Keep slide aligned on viewport resize.
  if (window.ResizeObserver) {
    new ResizeObserver(() => {
      if (isOpen && !deck.hidden && track.clientWidth) {
        track.scrollTo({ left: index * track.clientWidth, behavior: "instant" });
      }
    }).observe(track);
  }

  // Toggle between Book view and vertical Read-all essay view.
  modeToggle?.addEventListener("click", () => {
    const isArticle = modeToggle.getAttribute("aria-pressed") === "true";
    const nextArticle = !isArticle;
    modeToggle.setAttribute("aria-pressed", nextArticle ? "true" : "false");
    modeToggle.textContent = nextArticle ? "Book view" : "Read all";
    syncView();
    if (!nextArticle && isOpen) {
      window.requestAnimationFrame(() => {
        if (track.clientWidth) track.scrollTo({ left: index * track.clientWidth, behavior: "instant" });
      });
    } else if (nextArticle && window.MathJax && window.MathJax.typesetPromise) {
      window.MathJax.typesetPromise([article]).catch(() => {});
    }
  });

  syncView();
})();
