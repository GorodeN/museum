export default function initWelcomeSlider() {
  const welcomeSwiper = new Swiper(".welcome .swiper", {
    loop: true,
    speed: 500,
    grabCursor: true,
    slidesPerView: "auto",
    navigation: {
      nextEl: ".welcome__arrow-right",
      prevEl: ".welcome__arrow-left",
    },
    pagination: {
      el: ".welcome__pagination-buttons",
      clickable: true,
      bulletClass: "welcome__pagination-button",
      bulletActiveClass: "welcome__pagination-button--active",
      renderBullet: function (index, className) {
        return `<button type="button" class="${className}" aria-label="Go to slide ${
          index + 1
        }"></button>`;
      },
    },
    on: {
      init: function () {
        updateSlideCounter(this);
      },
      slideChange: function () {
        updateSlideCounter(this);
      },
    },
  });

  function updateSlideCounter(swiper) {
    const current = swiper.realIndex + 1;

    document.querySelector(".left-count").textContent = current
      .toString()
      .padStart(2, "0");
  }

  let isMouseDown = false;
  let startX = 0;
  const swiperContainer = document.querySelector(".welcome .swiper");

  swiperContainer.addEventListener("mousedown", (e) => {
    isMouseDown = true;
    startX = e.clientX;
  });

  swiperContainer.addEventListener("mousemove", (e) => {
    if (!isMouseDown) return;

    const deltaX = e.clientX - startX;

    if (deltaX > 50) {
      welcomeSwiper.slidePrev();
      isMouseDown = false;
    } else if (deltaX < -50) {
      welcomeSwiper.slideNext();
      isMouseDown = false;
    }
  });

  swiperContainer.addEventListener("mouseup", () => (isMouseDown = false));
  swiperContainer.addEventListener("mouseleave", () => (isMouseDown = false));
}
