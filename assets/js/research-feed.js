(() => {
  if (window.__researchFeedInitialized) return;
  window.__researchFeedInitialized = true;

  let activeModal = null;
  let activeOpener = null;

  const getStoryParts = (modal) => {
    const track = modal.querySelector("[data-story-track]");
    return {
      track,
      slides: Array.from(track.querySelectorAll("[data-story-slide]")),
      dots: Array.from(modal.querySelectorAll("[data-story-dot]")),
      previous: modal.querySelector("[data-story-prev]"),
      next: modal.querySelector("[data-story-next]"),
    };
  };

  const currentFrame = (track, slideCount) => {
    if (!track.clientWidth) return 0;
    return Math.min(slideCount - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth)));
  };

  const updateStory = (modal) => {
    const { track, slides, dots, previous, next } = getStoryParts(modal);
    const index = currentFrame(track, slides.length);

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === index;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-current", isActive ? "step" : "false");
    });

    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  };

  const goToFrame = (modal, index, behavior = "smooth") => {
    const { track, slides } = getStoryParts(modal);
    const nextIndex = Math.min(slides.length - 1, Math.max(0, index));
    track.scrollTo({ left: nextIndex * track.clientWidth, behavior });
    window.setTimeout(() => updateStory(modal), behavior === "smooth" ? 260 : 0);
  };

  const openStory = (id, opener) => {
    const modal = document.querySelector(`[data-story-modal="${CSS.escape(id)}"]`);
    if (!modal) return;

    activeModal = modal;
    activeOpener = opener;
    modal.hidden = false;
    document.body.classList.add("research-story-open");
    goToFrame(modal, 0, "instant");
    window.requestAnimationFrame(() => {
      modal.classList.add("is-open");
      modal.querySelector("[data-story-close]").focus();
    });
  };

  const closeStory = () => {
    if (!activeModal) return;
    const modal = activeModal;
    modal.classList.remove("is-open");
    document.body.classList.remove("research-story-open");
    window.setTimeout(() => {
      modal.hidden = true;
    }, 180);
    activeModal = null;
    activeOpener?.focus();
    activeOpener = null;
  };

  document.querySelectorAll("[data-story-track]").forEach((track) => {
    let scheduled = false;
    track.addEventListener(
      "scroll",
      () => {
        if (scheduled) return;
        scheduled = true;
        window.requestAnimationFrame(() => {
          updateStory(track.closest("[data-story-modal]"));
          scheduled = false;
        });
      },
      { passive: true }
    );
  });

  document.addEventListener("click", (event) => {
    const opener = event.target.closest("[data-story-open]");
    if (opener) {
      openStory(opener.dataset.storyOpen, opener);
      return;
    }

    if (!activeModal) return;
    if (event.target.closest("[data-story-close]")) {
      closeStory();
      return;
    }

    const { track, slides } = getStoryParts(activeModal);
    const index = currentFrame(track, slides.length);
    if (event.target.closest("[data-story-prev]")) goToFrame(activeModal, index - 1);
    if (event.target.closest("[data-story-next]")) goToFrame(activeModal, index + 1);

    const dot = event.target.closest("[data-story-dot]");
    if (dot) goToFrame(activeModal, Number(dot.dataset.storyDot));
  });

  document.addEventListener("keydown", (event) => {
    if (!activeModal) return;

    if (event.key === "Escape") {
      closeStory();
      return;
    }

    const { track, slides } = getStoryParts(activeModal);
    const index = currentFrame(track, slides.length);
    if (event.key === "ArrowLeft") goToFrame(activeModal, index - 1);
    if (event.key === "ArrowRight") goToFrame(activeModal, index + 1);

    if (event.key === "Tab") {
      const focusable = Array.from(activeModal.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')).filter(
        (element) => !element.hidden && element.getAttribute("tabindex") !== "-1"
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener("resize", () => {
    if (activeModal) goToFrame(activeModal, currentFrame(getStoryParts(activeModal).track, getStoryParts(activeModal).slides.length), "instant");
  });
})();
