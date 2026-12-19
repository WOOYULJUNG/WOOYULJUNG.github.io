// Deterministic open-book viewer with true 3D spine-hinged GSAP page-turn animation.
(() => {
  const root = document.querySelector("[data-card-post]");
  if (!root) return;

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
  const flipStage = deck.querySelector("[data-book-flip-stage]");
  const blogUrl = deck.dataset.blogUrl || "/blog/";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = !reduceMotion && typeof window.gsap !== "undefined";
  if (hasGsap) deck.classList.add("is-gsap");

  const total = slides.length;
  const contentPages = Math.max(1, total - 1);
  const params = new URLSearchParams(window.location.search);
  let isArticle = params.get("view") === "scroll";
  let index = 0;
  let activeFlipTl = null;

  const typesetPanel = (el) => {
    if (window.MathJax && window.MathJax.typesetPromise && el && !el.dataset.mathTypeset) {
      el.dataset.mathTypeset = "1";
      window.MathJax.typesetPromise([el]).catch(() => {});
    }
  };

  const applyDOMState = (leftIdx, rightIdx) => {
    deck.hidden = isArticle;
    if (article) article.hidden = !isArticle;

    modeButtons.forEach((btn) => {
      const active = (btn.dataset.cardModeSet === "article") === isArticle;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === leftIdx));
    detailPanels.forEach((panel, i) => panel.classList.toggle("is-active", i === rightIdx));
    if (detailBox) detailBox.scrollTop = 0;

    if (prevBtn) {
      prevBtn.disabled = false;
      if (index === 0) prevBtn.innerHTML = "&larr; Blog";
      else if (index === 1) prevBtn.innerHTML = "&larr; Cover";
      else prevBtn.innerHTML = "&larr; Prev";
    }
    if (nextBtn) {
      nextBtn.disabled = index === total - 1;
    }
    if (counter) {
      counter.textContent = index === 0 ? "Cover" : `${index} / ${contentPages}`;
    }

    if (isArticle) typesetPanel(article);
    else typesetPanel(detailPanels[rightIdx]);
  };

  const finishActiveFlip = () => {
    if (activeFlipTl) {
      activeFlipTl.progress(1).kill();
      activeFlipTl = null;
    }
    if (flipStage) flipStage.innerHTML = "";
  };

  // True 3D book page turn hinged at the center spine (0 -> -180deg forward, 0 -> +180deg backward)
  const animatePageTurn = (fromIdx, toIdx) => {
    const isDesktopSpread = window.innerWidth > 960;
    if (!hasGsap || !flipStage || !isDesktopSpread || isArticle) {
      applyDOMState(toIdx, toIdx);
      return;
    }

    finishActiveFlip();
    const { gsap } = window;
    const forward = toIdx > fromIdx;

    // Build turning 3D leaf with front face, back face, and cast shadow on the spread
    const leaf = document.createElement("div");
    leaf.className = `cut-book__leaf ${forward ? "cut-book__leaf--forward" : "cut-book__leaf--backward"}`;

    const front = document.createElement("div");
    front.className = "cut-book__leaf-face cut-book__leaf-face--front";
    const frontShade = document.createElement("div");
    frontShade.className = "cut-book__leaf-shade";

    const back = document.createElement("div");
    back.className = "cut-book__leaf-face cut-book__leaf-face--back";
    const backShade = document.createElement("div");
    backShade.className = "cut-book__leaf-shade";

    // Clone real right-page prose onto the turning leaf so the text visibly turns in 3D
    const copyPanelToFace = (panelEl, faceEl) => {
      if (!panelEl) return;
      const cloneWrap = document.createElement("div");
      cloneWrap.className = "cut-book__leaf-copy";
      const clone = panelEl.cloneNode(true);
      clone.classList.add("is-active");
      clone.removeAttribute("data-cut-detail");
      cloneWrap.appendChild(clone);
      faceEl.appendChild(cloneWrap);
    };

    if (forward) {
      copyPanelToFace(detailPanels[fromIdx], front);
    } else {
      copyPanelToFace(detailPanels[toIdx], back);
    }

    front.appendChild(frontShade);
    back.appendChild(backShade);
    leaf.appendChild(front);
    leaf.appendChild(back);

    const shadow = document.createElement("div");
    shadow.className = `cut-book__cast-shadow ${forward ? "is-right" : "is-left"}`;

    flipStage.appendChild(shadow);
    flipStage.appendChild(leaf);

    // Reveal the destination underneath the lifting side right away
    if (forward) {
      applyDOMState(fromIdx, toIdx);
    } else {
      applyDOMState(toIdx, fromIdx);
    }

    const targetAngle = forward ? -180 : 180;
    let swapped = false;

    const tl = gsap.timeline({
      onUpdate: () => {
        if (!swapped && tl.progress() >= 0.76) {
          swapped = true;
          applyDOMState(toIdx, toIdx);
        }
      },
      onComplete: () => {
        if (!swapped) applyDOMState(toIdx, toIdx);
        flipStage.innerHTML = "";
        activeFlipTl = null;
      },
    });

    gsap.set(leaf, {
      rotateY: 0,
      transformOrigin: forward ? "0% 50%" : "100% 50%",
      force3D: true,
    });
    gsap.set(frontShade, { opacity: 0 });
    gsap.set(backShade, { opacity: 0.22 });
    gsap.set(shadow, { opacity: 0 });

    // Leaf swings smoothly 0 -> ±180deg over the spine
    tl.to(
      leaf,
      {
        rotateY: targetAngle,
        duration: 0.62,
        ease: "power2.inOut",
      },
      0
    );

    // Paper fold lighting: darkens as it lifts toward 90deg, brightens as it lands flat at 180deg
    tl.to(frontShade, { opacity: 0.22, duration: 0.31, ease: "power1.in" }, 0);
    tl.to(backShade, { opacity: 0, duration: 0.31, ease: "power1.out" }, 0.31);

    // Underlying cast shadow intensifies mid-flip then fades cleanly as page lands
    tl.to(shadow, { opacity: 0.16, duration: 0.24, ease: "power1.out" }, 0.04);
    tl.to(shadow, { opacity: 0, duration: 0.3, ease: "power1.in" }, 0.32);

    // Smooth handoff right as the leaf settles onto the live page
    tl.to(leaf, { opacity: 0, duration: 0.14, ease: "power1.out" }, 0.48);

    activeFlipTl = tl;
  };

  const go = (nextIndex) => {
    const clamped = Math.min(total - 1, Math.max(0, nextIndex));
    if (clamped === index) return;
    const prevIdx = index;
    index = clamped;
    animatePageTurn(prevIdx, index);
  };

  deck.querySelectorAll("[data-book-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = Number(btn.dataset.bookJump);
      if (!Number.isNaN(target)) go(target);
    });
  });

  prevBtn?.addEventListener("click", () => {
    if (index === 0) {
      window.location.href = blogUrl;
      return;
    }
    go(index - 1);
  });
  nextBtn?.addEventListener("click", () => go(index + 1));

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

  // Mode buttons (if present)
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      finishActiveFlip();
      isArticle = btn.dataset.cardModeSet === "article";
      applyDOMState(index, index);
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  });

  applyDOMState(index, index);
})();
