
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

 
/* CARRUSEL DE PLANES */

const carousel = document.querySelector(".plans-carousel");
const track = document.querySelector(".plans-carousel-track");
const originalCards = Array.from(
  document.querySelectorAll(".plans-carousel-track .plan-card")
);
const prevButton = document.querySelector(".plans-carousel-prev");
const nextButton = document.querySelector(".plans-carousel-next");
const dots = Array.from(
  document.querySelectorAll(".plans-carousel-dots button")
);

if (carousel && track && originalCards.length && prevButton && nextButton) {

  const cloneCount = 2;
  let currentIndex = cloneCount;
  let isMoving = false;

  // Crear tarjetas clonadas para permitir un recorrido circular.
  const beforeClones = originalCards.slice(-cloneCount).map(card => {
    const clone = card.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    return clone;
  });

  const afterClones = originalCards.slice(0, cloneCount).map(card => {
    const clone = card.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    return clone;
  });

  beforeClones.forEach(clone => track.prepend(clone));
  afterClones.forEach(clone => track.append(clone));

  const allCards = Array.from(track.querySelectorAll(".plan-card"));

  function updateDots() {
    const activeIndex =
      (currentIndex - cloneCount + originalCards.length) %
      originalCards.length;

    dots.forEach((dot, index) => {
      const active = index === activeIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-current", active ? "true" : "false");
    });
  }

  function moveCarousel(animate = true) {
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const cardWidth = originalCards[0].getBoundingClientRect().width;
    const distance = currentIndex * (cardWidth + gap);

    track.style.transition = animate ? "transform .5s ease" : "none";
    track.style.transform = `translateX(-${distance}px)`;

    updateDots();
  }

  function nextPlan() {
    if (isMoving) return;
    isMoving = true;
    currentIndex++;
    moveCarousel();
  }

  function previousPlan() {
    if (isMoving) return;
    isMoving = true;
    currentIndex--;
    moveCarousel();
  }

  nextButton.addEventListener("click", nextPlan);
  prevButton.addEventListener("click", previousPlan);

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      if (isMoving) return;
      currentIndex = cloneCount + index;
      moveCarousel();
      isMoving = true;
    });
  });

  track.addEventListener("transitionend", () => {
    const lastOriginalIndex = cloneCount + originalCards.length - 1;

    if (currentIndex > lastOriginalIndex) {
      currentIndex = cloneCount;
      moveCarousel(false);
    } else if (currentIndex < cloneCount) {
      currentIndex = lastOriginalIndex;
      moveCarousel(false);
    }

    isMoving = false;
  });

  window.addEventListener("resize", () => {
    moveCarousel(false);
  });

  moveCarousel(false);
}
