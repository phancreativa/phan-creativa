
document.addEventListener("DOMContentLoaded", () => {

  /* =====================================
     1. LOGO EXPRESS — DESPLEGABLE
  ===================================== */

  const toggle = document.querySelector(".logo-express-toggle");
  const details = document.querySelector("#logo-express-details");
  const plus = document.querySelector(".logo-express-plus");

  if (toggle && details && plus) {
    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";

      toggle.setAttribute("aria-expanded", String(!isOpen));
      details.hidden = isOpen;
      plus.textContent = isOpen ? "+" : "−";
      plus.style.transform = isOpen
        ? "rotate(0deg)"
        : "rotate(180deg)";
    });
  }


  /* =====================================
     2. SELECTOR DESCUBRE / COMPARA
  ===================================== */

  const viewButtons = document.querySelectorAll(".plans-view-button");
  const carouselSection = document.querySelector(".plans-carousel-section");
  const comparison = document.querySelector("#plans-comparison");

  if (viewButtons.length && carouselSection && comparison) {

    viewButtons.forEach(button => {
      button.addEventListener("click", () => {

        const selectedView = button.dataset.view;

        viewButtons.forEach(btn => {
          btn.classList.remove("is-active");
        });

        button.classList.add("is-active");

        if (selectedView === "comparison") {
          carouselSection.style.display = "none";
          comparison.style.display = "block";

          comparison.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });

        } else {
          comparison.style.display = "none";
          carouselSection.style.display = "block";

          carouselSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }

      });
    });
  }


  /* =====================================
     3. CARRUSEL DE PLANES
  ===================================== */

  const track = document.querySelector(".plans-carousel-track");
  const prevButton = document.querySelector(".plans-carousel-prev");
  const nextButton = document.querySelector(".plans-carousel-next");

  const dots = Array.from(
    document.querySelectorAll(".plans-carousel-dots button")
  );

  if (!track || !prevButton || !nextButton) return;

  const originalCards = Array.from(
    track.querySelectorAll(".plan-card")
  );

  if (!originalCards.length) return;

  let currentIndex = 0;
  let cloneCount = 0;
  let isMoving = false;
  let resizeTimer;

  /* Número de tarjetas visibles según pantalla */

  function getVisibleCards() {
    if (window.innerWidth <= 680) return 1;
    if (window.innerWidth <= 950) return 2;
    return 3;
  }

  /* Crear clones para el recorrido circular */

  function rebuildCarousel() {

    track.querySelectorAll(".plan-card.is-clone").forEach(clone => {
      clone.remove();
    });

    cloneCount = Math.min(
      getVisibleCards(),
      originalCards.length
    );

    const beforeClones = originalCards
      .slice(-cloneCount)
      .map(card => card.cloneNode(true));

    const afterClones = originalCards
      .slice(0, cloneCount)
      .map(card => card.cloneNode(true));

    [...beforeClones, ...afterClones].forEach(clone => {
      clone.classList.add("is-clone");
      clone.setAttribute("aria-hidden", "true");

      clone.querySelectorAll("a, button").forEach(element => {
        element.setAttribute("tabindex", "-1");
      });
    });

    beforeClones.forEach(clone => {
      track.prepend(clone);
    });

    afterClones.forEach(clone => {
      track.append(clone);
    });

    currentIndex = cloneCount;
    isMoving = false;

    moveCarousel(false);
  }

  /* Actualizar indicador activo */

  function updateDots() {

    const activeIndex =
      (currentIndex - cloneCount + originalCards.length) %
      originalCards.length;

    dots.forEach((dot, index) => {

      const isActive = index === activeIndex;

      dot.classList.toggle("is-active", isActive);

      dot.setAttribute(
        "aria-current",
        isActive ? "true" : "false"
      );

    });
  }

  /* Calcular posición del carrusel */

  function moveCarousel(animate = true) {

    const firstCard = track.querySelector(".plan-card");

    if (!firstCard) return;

    const gap = parseFloat(
      getComputedStyle(track).gap
    ) || 0;

    const cardWidth = firstCard.getBoundingClientRect().width;

    const distance = currentIndex * (cardWidth + gap);

    track.style.transition = animate
      ? "transform .45s ease"
      : "none";

    track.style.transform = `translateX(-${distance}px)`;

    updateDots();

  }

  /* Avanzar un plan */

  function nextPlan() {

    if (isMoving) return;

    isMoving = true;
    currentIndex++;

    moveCarousel();
  }

  /* Retroceder un plan */

  function previousPlan() {

    if (isMoving) return;

    isMoving = true;
    currentIndex--;

    moveCarousel();
  }

  /* Flechas */

  nextButton.addEventListener("click", nextPlan);
  prevButton.addEventListener("click", previousPlan);

  /* Indicadores */

  dots.forEach((dot, index) => {

    dot.addEventListener("click", () => {

      if (isMoving) return;

      const targetIndex = cloneCount + index;

      if (targetIndex === currentIndex) return;

      isMoving = true;
      currentIndex = targetIndex;

      moveCarousel();

    });

  });

  /* Finalizar movimiento y gestionar el ciclo */

  track.addEventListener("transitionend", event => {

    if (event.propertyName !== "transform") return;

    const lastOriginalIndex =
      cloneCount + originalCards.length - 1;

    if (currentIndex > lastOriginalIndex) {

      currentIndex = cloneCount;
      moveCarousel(false);

    } else if (currentIndex < cloneCount) {

      currentIndex = lastOriginalIndex;
      moveCarousel(false);

    }

    isMoving = false;

  });

  /* Recalcular al cambiar el tamaño de pantalla */

  window.addEventListener("resize", () => {

    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      rebuildCarousel();
    }, 150);

  });

  /* Iniciar carrusel */

  rebuildCarousel();

});
