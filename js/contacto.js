
document.addEventListener("DOMContentLoaded", () => {

  // Elementos del formulario
  const form = document.getElementById("contactForm");
  const planSelect = document.getElementById("plan");
  const serviceSelect = document.getElementById("servicio");

  // 1. Seleccionar automáticamente el plan elegido
  const params = new URLSearchParams(window.location.search);
  const selectedPlan = params.get("plan");

  if (selectedPlan && planSelect) {
    const option = Array.from(planSelect.options).find(
      item => item.value.toLowerCase() === selectedPlan.toLowerCase()
    );

    if (option) {
      planSelect.value = option.value;

      if (serviceSelect) {
        serviceSelect.value = "Plan de identidad";
      }

      setTimeout(() => {
        const contactCard = document.querySelector(".contact-form-card");

        if (contactCard) {
          contactCard.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }
      }, 150);
    }
  }

  // 2. Desplazamiento del botón "Trabajemos juntos"
  const contactButton = document.querySelector(".contact-scroll-trigger");
  const contactForm = document.querySelector("#contact-form");

  if (contactButton && contactForm) {
    contactButton.addEventListener("click", (event) => {
      event.preventDefault();

      contactForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  }

  // 3. Aviso temporal: el formulario aún no está conectado
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      alert(
        "¡Gracias por tu interés! El formulario todavía está en configuración. Por el momento, puedes contactarme por WhatsApp."
      );
    });
  }

});

