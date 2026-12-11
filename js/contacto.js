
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

  /* SELECTOR DE PLANES EN LA TABLA COMPARATIVA */
  const comparisonTable = document.querySelector(".comparison-table");
  const comparisonButtons = Array.from(
    document.querySelectorAll(".comparison-plan-button")
  );
  const comparisonHelp = document.querySelector(".comparison-picker-help");

  if (comparisonTable && comparisonButtons.length) {
    const originalHeader = Array.from(
      comparisonTable.querySelectorAll("thead th")
    );

    const originalRows = Array.from(
      comparisonTable.querySelectorAll("tbody tr")
    );

    const planHeaders = originalHeader.slice(1).map(cell => cell.innerHTML);

    const featureRows = originalRows.map(row => {
      const cells = Array.from(row.querySelectorAll("td"));

      return {
        feature: cells[0].innerHTML,
        values: cells.slice(1).map(cell => cell.innerHTML)
      };
    });

    let selectedPlans = [1, 2];

    function renderComparison() {
      const headerRow = comparisonTable.querySelector("thead tr");

      headerRow.innerHTML = "<th>Incluye</th>" + selectedPlans
        .map(index => `<th>${planHeaders[index]}</th>`)
        .join("");

      const tbody = comparisonTable.querySelector("tbody");

      tbody.innerHTML = featureRows.map(row => {
        const values = selectedPlans
          .map(index => `<td>${row.values[index]}</td>`)
          .join("");

        return `<tr><td>${row.feature}</td>${values}</tr>`;
      }).join("");

      comparisonButtons.forEach((button, index) => {
        const isSelected = selectedPlans.includes(index);

        button.classList.toggle("is-selected", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
        button.disabled = !isSelected && selectedPlans.length >= 3;
      });

      if (comparisonHelp) {
        comparisonHelp.textContent = selectedPlans.length >= 3
          ? "Ya seleccionaste 3 planes. Quita uno para elegir otro."
          : `Has seleccionado ${selectedPlans.length} de 3 planes.`;
      }
    }

    comparisonButtons.forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.planIndex);

        if (selectedPlans.includes(index)) {
          if (selectedPlans.length === 1) {
            if (comparisonHelp) {
              comparisonHelp.textContent =
                "Selecciona al menos un plan para comparar.";
            }
            return;
          }

          selectedPlans = selectedPlans.filter(item => item !== index);
        } else {
          if (selectedPlans.length >= 3) return;

          selectedPlans.push(index);
          selectedPlans.sort((a, b) => a - b);
        }

        renderComparison();
      });
    });

    renderComparison();
  }

  /* CARRUSEL DE PLANES */
  const track = document.querySelector(".plans-carousel-track");
  const windowCarousel = document.querySelector(".plans-carousel-window");
  const prevButton = document.querySelector(".plans-carousel-prev");
  const nextButton = document.querySelector(".plans-carousel-next");
  const dots = Array.from(
    document.querySelectorAll(".plans-carousel-dots button")
  );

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

  /* NAVEGACIÓN DESDE LAS TARJETAS DE INICIO */
  const planNames = ["Origen", "Semilla", "Brote", "Florece", "Esencia"];
  const requestedPlan = new URLSearchParams(window.location.search).get("plan");
  const requestedIndex = planNames.indexOf(requestedPlan);

  if (requestedIndex !== -1) {
    currentIndex = Math.min(requestedIndex, getMaxPosition());
    updateCarousel(false);

    setTimeout(() => {
      carouselSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      setTimeout(() => {
        const direction = requestedIndex >= 2 ? -65 : 65;
        const finalPosition = getPosition();

        track.style.transition = "transform .65s ease";
        track.style.transform =
          `translateX(-${finalPosition + direction}px)`;

        setTimeout(() => {
          updateCarousel(true);
        }, 650);
      }, 450);
    }, 150);

  } else {
    /* ANIMACIÓN INICIAL PARA INDICAR QUE HAY MÁS PLANES */
    setTimeout(() => {
      const initialPosition = getPosition();

      track.style.transition = "transform .65s ease";
      track.style.transform = `translateX(-${initialPosition + 65}px)`;

      setTimeout(() => {
        updateCarousel(true);
      }, 650);

    }, 500);
  }

});
