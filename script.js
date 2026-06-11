(function () {
  const header = document.querySelector("[data-elevate]");

  if (header) {
    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  document.querySelectorAll("[data-placeholder-link]").forEach((link) => {
    link.classList.add("is-placeholder");
    link.setAttribute("aria-disabled", "true");
    link.setAttribute("title", link.dataset.placeholderLink || "Add this link before publishing");

    link.addEventListener("click", (event) => {
      event.preventDefault();
    });
  });

  document.querySelectorAll("[data-scroll-top]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
})();
