// Research Stories: each card is a small carousel (cover, method, result).
// Clicking a card enlarges it in the grid; the other cards move aside.
// A card that is not enlarged always returns to its cover slide.
(() => {
  if (window.__researchFeedInitialized) return;
  window.__researchFeedInitialized = true;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const carousels = Array.from(document.querySelectorAll("[data-carousel]"));
  const state = new Map(carousels.map((c) => [c, { index: 0 }]));

  const parts = (carousel) => ({
    track: carousel.querySelector("[data-carousel-track]"),
    slides: carousel.querySelectorAll("[data-carousel-slide]"),
    dots: carousel.querySelectorAll(".research-post__dots span"),
    prev: carousel.querySelector("[data-carousel-prev]"),
    next: carousel.querySelector("[data-carousel-next]"),
  });

  const update = (carousel) => {
    const { slides, dots, prev, next } = parts(carousel);
    const index = state.get(carousel).index;
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
    prev.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  };

  const go = (carousel, index, smooth = true) => {
    const { track, slides } = parts(carousel);
    const target = Math.min(slides.length - 1, Math.max(0, index));
    state.get(carousel).index = target;
    track.scrollTo({ left: target * track.clientWidth, behavior: smooth && !reduceMotion.matches ? "smooth" : "instant" });
    update(carousel);
  };

  const withTransition = (change) => {
    if (document.startViewTransition && !reduceMotion.matches) {
      document.startViewTransition(change);
    } else {
      change();
    }
  };

  const setExpanded = (carousel, expand) => {
    withTransition(() => {
      carousels.forEach((c) => {
        const isOpen = expand && c === carousel;
        c.classList.toggle("is-expanded", isOpen);
        go(c, isOpen ? state.get(c).index : 0, false);
      });
    });
    if (expand) {
      window.setTimeout(() => carousel.scrollIntoView({ block: "nearest", behavior: reduceMotion.matches ? "auto" : "smooth" }), 320);
    }
  };

  carousels.forEach((carousel) => {
    const { track, prev, next } = parts(carousel);

    prev.addEventListener("click", () => go(carousel, state.get(carousel).index - 1));
    next.addEventListener("click", () => go(carousel, state.get(carousel).index + 1));
    carousel.querySelector("[data-carousel-close]").addEventListener("click", () => setExpanded(carousel, false));

    carousel.addEventListener("click", (event) => {
      if (event.target.closest("button, a")) return;
      if (!carousel.classList.contains("is-expanded")) setExpanded(carousel, true);
    });

    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") go(carousel, state.get(carousel).index - 1);
      if (event.key === "ArrowRight") go(carousel, state.get(carousel).index + 1);
      if (event.key === "Enter" && !carousel.classList.contains("is-expanded")) setExpanded(carousel, true);
      if (event.key === "Escape" && carousel.classList.contains("is-expanded")) setExpanded(carousel, false);
    });

    // Swiping by touch or trackpad: record the slide once scrolling settles.
    let settle = null;
    track.addEventListener(
      "scroll",
      () => {
        window.clearTimeout(settle);
        settle = window.setTimeout(() => {
          if (!track.clientWidth) return;
          state.get(carousel).index = Math.round(track.scrollLeft / track.clientWidth);
          update(carousel);
        }, 120);
      },
      { passive: true }
    );

    // Keep the same slide in view when the card changes size.
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        track.scrollTo({ left: state.get(carousel).index * track.clientWidth, behavior: "instant" });
      }).observe(track);
    }

    update(carousel);
  });
})();
