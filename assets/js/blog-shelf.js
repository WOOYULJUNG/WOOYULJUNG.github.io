// GSAP-driven "차르륵" book-riffle hover animation for /blog/ shelf cards.
(() => {
  const grid = document.querySelector(".blog-cards");
  if (!grid) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  if (reduceMotion || isTouchOnly || typeof window.gsap === "undefined") return;

  const { gsap } = window;
  grid.classList.add("is-gsap");

  grid.querySelectorAll(".blog-card").forEach((card) => {
    const pages = Array.from(card.querySelectorAll(".blog-card__page"));
    const cover = card.querySelector(".blog-card__cover");
    const content = card.querySelector(".blog-card__content");
    const overlay = card.querySelector(".blog-card__overlay");
    const choiceItems = Array.from(card.querySelectorAll(".blog-card__choice, .blog-card__choice-sep"));
    if (!cover || !pages.length) return;

    // Order pages from front-most (1) to back-most (N) so the riffle ripples outward cleanly
    const orderedPages = pages.sort((a, b) => Number(a.dataset.page || 0) - Number(b.dataset.page || 0));

    // Initial closed book block state
    orderedPages.forEach((p, idx) => {
      gsap.set(p, {
        x: (idx + 1) * 0.8,
        y: 0,
        rotation: 0,
        transformOrigin: "0% 100%",
      });
    });
    if (overlay) gsap.set(overlay, { autoAlpha: 0 });
    if (choiceItems.length) gsap.set(choiceItems, { y: 8, opacity: 0 });

    const tl = gsap.timeline({ paused: true });

    // Front cover lifts gently
    tl.to(
      cover,
      {
        x: -3,
        y: -4,
        rotation: -0.6,
        boxShadow: "8px 16px 32px rgba(0, 0, 0, 0.085)",
        borderColor: "var(--global-text-color-light)",
        duration: 0.42,
        ease: "power3.out",
      },
      0
    );

    // 6 inner paper sheets riffle out sequentially ("차르륵") with subtle paper spring
    orderedPages.forEach((p, idx) => {
      const k = idx + 1;
      tl.to(
        p,
        {
          x: k * 3.6,
          y: -k * 0.65,
          rotation: k * 0.95,
          boxShadow: `${2 + k * 0.5}px ${5 + k}px ${12 + k * 2}px rgba(0, 0, 0, 0.032)`,
          duration: 0.46,
          ease: "back.out(1.45)",
        },
        0.02 + idx * 0.034
      );
    });

    // Cover content softly blurs while Book | Scroll choices glide cleanly into focus
    if (content) {
      tl.to(
        content,
        {
          filter: "blur(3px)",
          opacity: 0.3,
          duration: 0.3,
          ease: "power2.out",
        },
        0.05
      );
    }

    if (overlay) {
      tl.to(
        overlay,
        {
          autoAlpha: 1,
          duration: 0.22,
          ease: "power2.out",
        },
        0.08
      );
    }

    if (choiceItems.length) {
      tl.to(
        choiceItems,
        {
          y: 0,
          opacity: 1,
          duration: 0.28,
          stagger: 0.04,
          ease: "power3.out",
        },
        0.1
      );
    }

    const open = () => tl.timeScale(1).play();
    const close = () => tl.timeScale(1.45).reverse();

    card.addEventListener("mouseenter", open);
    card.addEventListener("mouseleave", close);
    card.addEventListener("focusin", open);
    card.addEventListener("focusout", (e) => {
      if (!card.contains(e.relatedTarget)) close();
    });
  });
})();
