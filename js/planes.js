
document.addEventListener("DOMContentLoaded", () => {

  /* LOGO EXPRESS */
  const toggle = document.querySelector(".logo-express-toggle");
  const details = document.querySelector("#logo-express-details");
  const plus = document.querySelector(".logo-express-plus");

  if (toggle && details && plus) {
    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";

      toggle.setAttribute("aria-expanded", String(!isOpen));
      details.hidden = isOpen;
      plus.textContent = isOpen ? "+" : "−";
      plus.style.transform = isOpen ? "rotate(0deg)" : "rotate(180deg)";
    });
  }

  /* SELECTOR DESCUBRE / COMPARA */
  const viewButtons = document.querySelectorAll(".plans-view-button");
  const carouselSection = document.querySelector(".plans-carousel-section");
  const comparison = document.querySelector("#plans-comparison");

  if (viewButtons.length && carouselSection && comparison) {
    viewButtons.forEach(button => {
      button.addEventListener("click", () => {
        const selectedView = button.dataset.view;

        viewButtons.forEach(btn => btn.classList.remove("is-active"));
        button.classList.add("is-active");

        if (selectedView === "comparison") {
          carouselSection.style.display = "none";
          comparison.style.display = "block";
          comparison.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          comparison.style.display = "none";
          carouselSection.style.display = "block";
          carouselSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  /* SELECTORES DESPLEGABLES PARA COMPARAR PLANES */
  const comparisonTable = document.querySelector(".comparison-table");
  const comparisonSelects = Array.from(
    document.querySelectorAll(".comparison-plan-select")
  );

  if (comparisonTable && comparisonSelects.length) {
    const tableRows = Array.from(comparisonTable.querySelectorAll("tr"));

    // La primera columna es "Incluye"; las cinco restantes son los planes.
    tableRows.forEach(row => {
      Array.from(row.children).forEach((cell, cellIndex) => {
        if (cellIndex > 0) {
          cell.dataset.planIndex = String(cellIndex - 1);
        }
      });
    });

    function updatePlanComparison() {
      const selectedPlans = comparisonSelects
        .map(select => select.value)
        .filter(value => value !== "");

      tableRows.forEach(row => {
        Array.from(row.children).forEach((cell, cellIndex) => {
          if (cellIndex === 0) {
            cell.hidden = false;
            return;
          }

          const planIndex = String(cellIndex - 1);
          cell.hidden = !selectedPlans.includes(planIndex);
        });
      });

      comparisonSelects.forEach(select => {
        const currentValue = select.value;

        Array.from(select.options).forEach(option => {
          if (option.value === "") {
            option.disabled = false;
          } else {
            option.disabled =
              selectedPlans.includes(option.value) &&
              option.value !== currentValue;
          }
        });
      });
    }

    comparisonSelects.forEach(select => {
      select.addEventListener("change", updatePlanComparison);
    });

    updatePlanComparison();
  }

  /* CARRUSEL DE PLANES */
  const track = document.querySelector(".plans-carousel-track");
  const windowCarousel = document.querySelector(".plans-carousel-window");
  const prevButton = document.querySelector(".plans-carousel-prev");
  const nextButton = document.querySelector(".plans-carousel-next");
  const dots = Array.from(document.querySelectorAll(".plans-carousel-dots button"));

  if (!track || !windowCarousel || !prevButton || !nextButton) return;

  const cards = Array.from(track.querySelectorAll(".plan-card"));
  const totalCards = cards.length;

  if (!totalCards) return;

  let currentIndex = 0;
  let isDragging = false;
  let startX = 0;
  let currentDelta = 0;
  let basePosition = 0;
  let hasDragged = false;
  let resizeTimer;

  function getVisibleCards() {
    if (window.innerWidth <= 680) return 1;
    if (window.innerWidth <= 950) return 2;
    return 3;
  }

  function getMaxPosition() {
    return Math.max(0, totalCards - getVisibleCards());
  }

  function getCardStep() {
    const card = cards[0];
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    return card.getBoundingClientRect().width + gap;
  }

  function getPosition() {
    return Math.min(currentIndex, getMaxPosition()) * getCardStep();
  }

  function updateCarousel(animate = true) {
    const position = getPosition();
    const maxPosition = getMaxPosition();

    track.style.transition = animate ? "transform .45s ease" : "none";
    track.style.transform = `translateX(-${position}px)`;

    const activeDot = Math.round(
      (currentIndex / Math.max(maxPosition, 1)) * (dots.length - 1)
    );

    dots.forEach((dot, index) => {
      dot.classList.toggle("is-active", index === activeDot);
      dot.setAttribute(
        "aria-current",
        index === activeDot ? "true" : "false"
      );
    });

    prevButton.disabled = currentIndex <= 0;
    nextButton.disabled = currentIndex >= maxPosition;
  }

  function nextPlan() {
    if (isDragging || currentIndex >= getMaxPosition()) return;
    currentIndex++;
    updateCarousel();
  }

  function previousPlan() {
    if (isDragging || currentIndex <= 0) return;
    currentIndex--;
    updateCarousel();
  }

  nextButton.addEventListener("click", nextPlan);
  prevButton.addEventListener("click", previousPlan);

  /* INDICADORES */
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      const maxPosition = getMaxPosition();

      currentIndex = Math.round(
        (index / (dots.length - 1)) * maxPosition
      );

      updateCarousel();
    });
  });

  /* ARRASTRAR CON EL MOUSE O EL DEDO */
  windowCarousel.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target.closest("a, button")) return;

    isDragging = true;
    hasDragged = false;
    startX = event.clientX;
    currentDelta = 0;
    basePosition = getPosition();

    track.style.transition = "none";
    windowCarousel.setPointerCapture(event.pointerId);
  });

  windowCarousel.addEventListener("pointermove", event => {
    if (!isDragging) return;

    currentDelta = event.clientX - startX;

    if (Math.abs(currentDelta) > 5) {
      hasDragged = true;
    }

    const maxPosition = getMaxPosition() * getCardStep();
    const newPosition = Math.max(
      0,
      Math.min(maxPosition, basePosition - currentDelta)
    );

    track.style.transform = `translateX(-${newPosition}px)`;
  });

  function finishDrag() {
    if (!isDragging) return;

    isDragging = false;

    if (Math.abs(currentDelta) > 45) {
      if (currentDelta < 0) {
        currentIndex = Math.min(currentIndex + 1, getMaxPosition());
      } else {
        currentIndex = Math.max(currentIndex - 1, 0);
      }
    }

    updateCarousel();
  }

  windowCarousel.addEventListener("pointerup", finishDrag);
  windowCarousel.addEventListener("pointercancel", finishDrag);

  /* EVITAR ABRIR ENLACES DESPUÉS DE ARRASTRAR */
  windowCarousel.addEventListener("click", event => {
    if (hasDragged) {
      event.preventDefault();
      event.stopPropagation();
      hasDragged = false;
    }
  }, true);

  /* ACTUALIZAR AL CAMBIAR EL TAMAÑO */
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => updateCarousel(false), 150);
  });

  updateCarousel(false);


  /* NAVEGACIÓN DESDE LAS TARJETAS DE INICIO */
  const planNames = ["Origen", "Semilla", "Brote", "Florece", "Esencia"];
  const requestedPlan = new URLSearchParams(window.location.search).get("plan");
  const requestedIndex = planNames.indexOf(requestedPlan);

  if (requestedIndex !== -1) {
    // Evita que se ejecute también la animación automática.
  

    currentIndex = 0;
    updateCarousel(false);

    // Lleva al usuario a la sección Descubre los planes.
    setTimeout(() => {
      carouselSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      // Recorre el carrusel hasta el plan elegido.
      setTimeout(() => {
        currentIndex = Math.min(requestedIndex, getMaxPosition());
        updateCarousel(true);

        // Al terminar, reproduce la animación de movimiento.
        setTimeout(() => {
          const direction = requestedIndex === 4 ? -90 : 90;
          const finalPosition = getPosition();

          track.style.transition = "transform .65s ease";
          track.style.transform =
            `translateX(-${finalPosition + direction}px)`;

          setTimeout(() => {
            updateCarousel(true);
          }, 650);

        }, 500);

      }, 450);

    }, 150);

  } else {
    updateCarousel(false);

    /* ANIMACIÓN NORMAL AL LLEGAR A LA SECCIÓN */
    let hintPlayed = false;

    const carouselObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !hintPlayed) {
          hintPlayed = true;

          const initialPosition = getPosition();

          track.style.transition = "transform .65s ease";
          track.style.transform =
            `translateX(-${initialPosition + 90}px)`;

          setTimeout(() => {
            updateCarousel(true);
          }, 650);

          carouselObserver.disconnect();
        }
      });
    }, {
      threshold: 0.35
    });

    carouselObserver.observe(windowCarousel);
  }


});
