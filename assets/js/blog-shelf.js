// GSAP 3D spine-hinged hardcover book-opening riffle ("차르륵") for /blog/ shelf cards.
(() => {
  const grid = document.querySelector(".blog-cards");
  if (!grid) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  if (reduceMotion || isTouchOnly || typeof window.gsap === "undefined") return;

  const { gsap } = window;
  grid.classList.add("is-gsap");

  grid.querySelectorAll(".blog-card").forEach((card) => {
    const pages = Array.from(card.querySelectorAll(".blog-card__page")).sort(
      (a, b) => Number(a.dataset.page || 0) - Number(b.dataset.page || 0)
    );
    const cover = card.querySelector(".blog-card__cover");
    const content = card.querySelector(".blog-card__content");
    const overlay = card.querySelector(".blog-card__overlay");
    const choiceItems = Array.from(card.querySelectorAll(".blog-card__choice, .blog-card__choice-sep"));
    if (!cover || !pages.length) return;

    // Hinge everything vertically along the left book spine (true 3D book opening, not card fanning)
    gsap.set(cover, { transformOrigin: "0% 50%", rotateY: 0, force3D: true });
    pages.forEach((p, idx) => {
      gsap.set(p, {
        transformOrigin: "0% 50%",
        rotateY: 0,
        x: (idx + 1) * 1.1,
        force3D: true,
      });
    });
    if (overlay) gsap.set(overlay, { autoAlpha: 0 });
    if (choiceItems.length) gsap.set(choiceItems, { y: 6, opacity: 0 });

    const tl = gsap.timeline({ paused: true });

    // Front hardcover swings open cleanly around the vertical left spine
    tl.to(
      cover,
      {
        rotateY: -36,
        borderColor: "var(--global-text-color-light)",
        boxShadow: "14px 16px 32px rgba(0, 0, 0, 0.11)",
        duration: 0.48,
        ease: "power3.out",
      },
      0
    );

    // 5 inner paper sheets riffle open sequentially ("차르륵") behind the cover along the spine
    const angles = [-28, -21, -15, -9, -3.5];
    pages.forEach((p, idx) => {
      const ang = angles[idx] ?? -3;
      tl.to(
        p,
        {
          rotateY: ang,
          boxShadow: "6px 8px 16px rgba(0, 0, 0, 0.045)",
          duration: 0.44,
          ease: "back.out(1.2)",
        },
        0.04 + idx * 0.038
      );
    });

    // Soften/blur the cover face while keeping flat crisp Book | Scroll floating cleanly on top
    if (content) {
      tl.to(
        content,
        {
          filter: "blur(2.8px)",
          opacity: 0.34,
          duration: 0.28,
          ease: "power2.out",
        },
        0.06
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
        0.1
      );
    }

    if (choiceItems.length) {
      tl.to(
        choiceItems,
        {
          y: 0,
          opacity: 1,
          duration: 0.26,
          stagger: 0.035,
          ease: "power3.out",
        },
        0.12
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
