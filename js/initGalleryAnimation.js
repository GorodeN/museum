export default function initGalleryAnimation() {
  const gallerySection = document.querySelector(".gallery");

  if (!gallerySection) return;

  const images = gallerySection.querySelectorAll(".gallery__col img");

  function isElementInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
      rect.top <=
        (window.innerHeight || document.documentElement.clientHeight) * 1.15 &&
      rect.bottom >= 0
    );
  }

  function handleScroll() {
    images.forEach((img) => {
      if (isElementInViewport(img) && !img.classList.contains("animate")) {
        img.classList.add("animate");
      } else if (
        !isElementInViewport(img) &&
        img.classList.contains("animate")
      ) {
        img.classList.remove("animate");
      }
    });
  }

  window.addEventListener("load", () => {
    images.forEach((img) => {
      if (isElementInViewport(img)) {
        img.classList.add("animate");
      }
    });
  });

  window.addEventListener("scroll", handleScroll, { passive: true });

  handleScroll();
}
