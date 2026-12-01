// Research Stories: each card is a small carousel (cover, method, result).
(() => {
  if (window.__researchFeedInitialized) return;
  window.__researchFeedInitialized = true;

  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector("[data-carousel-track]");
    const slides = carousel.querySelectorAll("[data-carousel-slide]");
    const dots = carousel.querySelectorAll(".research-post__dots span");
    const prev = carousel.querySelector("[data-carousel-prev]");
    const next = carousel.querySelector("[data-carousel-next]");

    const current = () => (track.clientWidth ? Math.round(track.scrollLeft / track.clientWidth) : 0);

    const update = () => {
      const index = current();
      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
      prev.disabled = index === 0;
      next.disabled = index === slides.length - 1;
    };

    const go = (index) => {
      const target = Math.min(slides.length - 1, Math.max(0, index));
      track.scrollTo({ left: target * track.clientWidth, behavior: "smooth" });
    };

    prev.addEventListener("click", () => go(current() - 1));
    next.addEventListener("click", () => go(current() + 1));
    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") go(current() - 1);
      if (event.key === "ArrowRight") go(current() + 1);
    });

    let scheduled = false;
    track.addEventListener(
      "scroll",
      () => {
        if (scheduled) return;
        scheduled = true;
        window.requestAnimationFrame(() => {
          update();
          scheduled = false;
        });
      },
      { passive: true }
    );

    update();
  });
})();
