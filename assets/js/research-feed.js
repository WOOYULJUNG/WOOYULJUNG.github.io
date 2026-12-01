// Research Stories: each card is a small carousel (cover, method, result).
// Clicking a card enlarges it in the grid; the other cards move aside.
(() => {
  if (window.__researchFeedInitialized) return;
  window.__researchFeedInitialized = true;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const carousels = Array.from(document.querySelectorAll("[data-carousel]"));

  const parts = (carousel) => ({
    track: carousel.querySelector("[data-carousel-track]"),
    slides: carousel.querySelectorAll("[data-carousel-slide]"),
    dots: carousel.querySelectorAll(".research-post__dots span"),
    prev: carousel.querySelector("[data-carousel-prev]"),
    next: carousel.querySelector("[data-carousel-next]"),
  });

  const current = (track) => (track.clientWidth ? Math.round(track.scrollLeft / track.clientWidth) : 0);

  const update = (carousel) => {
    const { track, slides, dots, prev, next } = parts(carousel);
    const index = current(track);
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
    prev.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  };

  const go = (carousel, index, behavior = "smooth") => {
    const { track, slides } = parts(carousel);
    const target = Math.min(slides.length - 1, Math.max(0, index));
    track.scrollTo({ left: target * track.clientWidth, behavior });
  };

  const withTransition = (change) => {
    if (document.startViewTransition && !reduceMotion.matches) {
      document.startViewTransition(change);
    } else {
      change();
    }
  };

  const setExpanded = (carousel, expand) => {
    const indexes = new Map(carousels.map((c) => [c, current(parts(c).track)]));
    withTransition(() => {
      carousels.forEach((c) => c.classList.toggle("is-expanded", expand && c === carousel));
      carousels.forEach((c) => go(c, indexes.get(c), "instant"));
    });
    if (expand) {
      window.setTimeout(() => carousel.scrollIntoView({ block: "nearest", behavior: reduceMotion.matches ? "auto" : "smooth" }), 320);
    }
  };

  carousels.forEach((carousel) => {
    const { track, prev, next } = parts(carousel);
    let index = 0;

    prev.addEventListener("click", () => go(carousel, current(track) - 1));
    next.addEventListener("click", () => go(carousel, current(track) + 1));
    carousel.querySelector("[data-carousel-close]").addEventListener("click", () => setExpanded(carousel, false));

    carousel.addEventListener("click", (event) => {
      if (event.target.closest("button, a")) return;
      if (!carousel.classList.contains("is-expanded")) setExpanded(carousel, true);
    });

    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") go(carousel, current(track) - 1);
      if (event.key === "ArrowRight") go(carousel, current(track) + 1);
      if (event.key === "Enter" && !carousel.classList.contains("is-expanded")) setExpanded(carousel, true);
      if (event.key === "Escape" && carousel.classList.contains("is-expanded")) setExpanded(carousel, false);
    });

    let scheduled = false;
    track.addEventListener(
      "scroll",
      () => {
        if (scheduled) return;
        scheduled = true;
        window.requestAnimationFrame(() => {
          index = current(track);
          update(carousel);
          scheduled = false;
        });
      },
      { passive: true }
    );

    // Keep the same slide in view when the card changes size.
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        track.scrollTo({ left: index * track.clientWidth, behavior: "instant" });
      }).observe(track);
    }

    update(carousel);
  });
})();
