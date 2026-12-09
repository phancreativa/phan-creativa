
document.addEventListener("DOMContentLoaded", () => {

  /* LOGO EXPRESS — DESPLEGABLE */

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

  /* SELECTOR: DESCUBRE / COMPARA */

  const viewButtons = document.querySelectorAll(".plans-view-button");
  const carouselSection = document.querySelector(".plans-carousel-section");
  const comparison = document.querySelector("#plans-comparison");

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

  /* CARRUSEL DE PLANES */

  const track = document.querySelector(".plans-carousel-track");
  const cards = Array.from(document.querySelectorAll(".plans-carousel-track .plan-card"));
  const prevButton = document.querySelector(".plans-carousel-prev");
  const nextButton = document.querySelector(".plans-carousel-next");
  const dotsContainer = document.querySelector(".plans-carousel-dots");
  const dots = dotsContainer
    ? Array.from(dotsContainer.querySelectorAll("button"))
    : [];

  if (!track || !cards.length || !prevButton || !nextButton) return;

  let currentIndex = 0;

  function getVisibleCards() {
    if (window.innerWidth <= 680) return 1;
    if (window.innerWidth <= 950) return 2;
    return 3;
  }

  function getMaxIndex() {
    return Math.max(0, cards.length - getVisibleCards());
  }

  function moveCarousel(index) {
    const maxIndex = getMaxIndex();

    currentIndex = Math.max(0, Math.min(index, maxIndex));

    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const cardWidth = cards[0].getBoundingClientRect().width;
    const distance = currentIndex * (cardWidth + gap);

    track.style.transform = `translateX(-${distance}px)`;

    prevButton.disabled = currentIndex === 0;
    nextButton.disabled = currentIndex === maxIndex;

    dots.forEach((dot, i) => {
      const isActive = i === currentIndex;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
  }

  nextButton.addEventListener("click", () => {
    moveCarousel(currentIndex + 1);
  });

  prevButton.addEventListener("click", () => {
    moveCarousel(currentIndex - 1);
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      moveCarousel(index);
    });
  });

  window.addEventListener("resize", () => {
    moveCarousel(currentIndex);
  });

  moveCarousel(0);

});
