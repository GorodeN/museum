export default function initScrollToTop() {
  let btn = document.querySelector(".scroll-to-top");

  if (!btn) {
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "scroll-to-top";
    btn.setAttribute("aria-label", "Scroll to top");
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6l-8 8h5v4h6v-4h5z"/></svg>';
    document.body.appendChild(btn);
  }

  function check() {
    const show = window.scrollY > 300;
    if (show) btn.classList.add("show");
    else btn.classList.remove("show");
  }

  window.addEventListener("scroll", check, { passive: true });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  check();
}
