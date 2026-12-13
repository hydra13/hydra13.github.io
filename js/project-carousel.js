(() => {
  const carousel = document.querySelector(".project-carousel");
  const stage = carousel.querySelector(".assembly-stage");
  const plates = stage.querySelector(".assembly-slides");
  const slides = [...plates.querySelectorAll(".assembly")];
  const controls = carousel.querySelector(".assembly-controls");
  const toggle = controls.querySelector(".assembly-play");
  const position = controls.querySelector(".assembly-position");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const interval = 7000;
  let current = 0;
  let rotating = !motion.matches;
  let hovering = false;
  let timer;

  // Keep the focused project link in place while the drawings crossfade.
  const openProject = document.createElement("a");
  openProject.className = "assembly-open";
  stage.append(openProject);
  plates.inert = true;

  function show(index) {
    if (index !== current) plates.classList.add("can-fade");
    current = (index + slides.length) % slides.length;
    const active = slides[current];
    slides.forEach((slide) => slide.classList.toggle("is-current", slide === active));
    openProject.href = active.getAttribute("href");
    openProject.setAttribute("aria-label", `View the ${active.querySelector("strong").textContent} project`);
    openProject.setAttribute("aria-description", active.querySelector("img").alt);
    position.textContent = [current + 1, slides.length]
      .map((number) => String(number).padStart(2, "0")).join(" / ");
  }

  function schedule() {
    window.clearTimeout(timer);
    if (!rotating || hovering || document.hidden) return;
    timer = window.setTimeout(() => {
      show(current + 1);
      schedule();
    }, interval);
  }

  function setRotation(enabled) {
    rotating = enabled;
    toggle.textContent = enabled ? "Pause" : "Play";
    toggle.setAttribute("aria-label", `${toggle.textContent} project rotation`);
    schedule();
  }

  function select(index) {
    setRotation(false);
    show(index);
  }

  controls.querySelector(".assembly-prev").addEventListener("click", () => select(current - 1));
  controls.querySelector(".assembly-next").addEventListener("click", () => select(current + 1));
  carousel.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const targets = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1 };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    select(targets[event.key]);
  });

  // A pointer press on Pause can focus it before the click reaches the button.
  let pointerWantsRotation;
  toggle.addEventListener("pointerdown", () => { pointerWantsRotation = !rotating; });
  toggle.addEventListener("click", (event) => {
    setRotation(event.detail > 0 ? pointerWantsRotation ?? !rotating : !rotating);
  });
  carousel.addEventListener("focusin", () => setRotation(false));
  stage.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch") return;
    hovering = true;
    schedule();
  });
  stage.addEventListener("pointerleave", () => {
    hovering = false;
    schedule();
  });

  let touchStart;
  let swiped = false;
  stage.addEventListener("pointerdown", (event) => {
    swiped = false;
    if (event.pointerType !== "touch") return;
    setRotation(false);
    touchStart = event.isPrimary ? event : null;
  });
  stage.addEventListener("pointercancel", () => { touchStart = null; });
  stage.addEventListener("pointerup", (event) => {
    if (touchStart?.pointerId !== event.pointerId) return;
    const dx = event.clientX - touchStart.clientX;
    const dy = event.clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
    swiped = true;
    select(current + (dx < 0 ? 1 : -1));
  });
  openProject.addEventListener("click", (event) => {
    if (swiped && event.detail > 0) event.preventDefault();
  });

  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", () => {
    if (motion.matches) setRotation(false);
  });

  show(0);
  carousel.setAttribute("aria-roledescription", "carousel");
  carousel.dataset.enhanced = "";
  controls.hidden = false;
  setRotation(rotating);
})();
