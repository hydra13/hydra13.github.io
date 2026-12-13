(() => {
  const gallery = document.querySelector(".project-gallery");
  const controls = gallery.querySelector(".gallery-controls");
  const picker = gallery.querySelector(".gallery-picker");
  const views = gallery.querySelector(".gallery-views");
  const slides = [...views.querySelectorAll(".gallery-slide")];
  const status = gallery.querySelector(".gallery-status");
  let current = 0;

  const buttons = slides.map((slide, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = slide.querySelector("strong").textContent;
    button.addEventListener("click", () => select(index));
    picker.append(button);
    return button;
  });

  function select(index, focusPicker = false) {
    const focusSlide = slides[current] === document.activeElement;
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      buttons[i].setAttribute("aria-pressed", String(i === current));
    });
    if (focusPicker) buttons[current].focus();
    else if (focusSlide) slides[current].focus({ preventScroll: true });
    const position = `${buttons[current].textContent}, ${current + 1} of ${slides.length}`;
    const description = slides[current].querySelector("[data-announce]");
    status.textContent = description ? `${position}. ${description.textContent}` : position;
  }

  gallery.querySelector(".gallery-prev").addEventListener("click", () => select(current - 1));
  gallery.querySelector(".gallery-next").addEventListener("click", () => select(current + 1));
  gallery.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const positions = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1 };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    select(positions[event.key], picker.contains(event.target));
  });

  let touchStart;
  views.addEventListener("touchstart", (event) => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  views.addEventListener("touchcancel", () => { touchStart = null; });
  views.addEventListener("touchend", (event) => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
    if (event.cancelable) event.preventDefault();
    select(current + (dx < 0 ? 1 : -1));
  }, { passive: false });

  gallery.setAttribute("aria-roledescription", "carousel");
  select(0);
  controls.hidden = false;
})();
