export default function initBurgerMenu() {
  const burger = document.querySelector(".header__burger");
  const nav = document.querySelector(".header__nav");
  const body = document.body;

  burger.addEventListener("click", function (e) {
    e.stopPropagation();
    nav.classList.toggle("active");
    burger.classList.toggle("active");
    body.classList.toggle("menu-open");

    const burgerIcon = burger.querySelector(".burger-icon");
    const closeIcon = burger.querySelector(".close-icon");

    if (nav.classList.contains("active")) {
      burgerIcon.style.display = "none";
      closeIcon.style.display = "block";
    } else {
      burgerIcon.style.display = "block";
      closeIcon.style.display = "none";
    }
  });

  const navLinks = document.querySelectorAll(".header__nav-list a");
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("active");
      burger.classList.remove("active");
      body.classList.remove("menu-open");

      const burgerIcon = burger.querySelector(".burger-icon");
      const closeIcon = burger.querySelector(".close-icon");
      burgerIcon.style.display = "block";
      closeIcon.style.display = "none";
    });
  });

  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target) && !burger.contains(e.target)) {
      nav.classList.remove("active");
      burger.classList.remove("active");
      body.classList.remove("menu-open");

      const burgerIcon = burger.querySelector(".burger-icon");
      const closeIcon = burger.querySelector(".close-icon");
      burgerIcon.style.display = "block";
      closeIcon.style.display = "none";
    }
  });
}
