export default function initImageComparisonSlider() {
  const slider = document.querySelector(".explore__slider");

  if (!slider) return;

  const before = slider.querySelector(".explore__slider-before");
  const after = slider.querySelector(".explore__slider-after");
  const line = slider.querySelector(".explore__slider-line");
  const ring = slider.querySelector(".explore__slider-ring");

  let isDragging = false;

  function setSliderPosition(position) {
    const sliderWidth = slider.offsetWidth;
    const maxPosition = sliderWidth - ring.offsetWidth / 2;
    const minPosition = ring.offsetWidth / 2;

    let newPosition = position;

    if (newPosition < minPosition) newPosition = minPosition;
    if (newPosition > maxPosition) newPosition = maxPosition;

    line.style.left = `${newPosition}px`;
    before.style.width = `${newPosition}px`;
  }

  ring.addEventListener("mousedown", (e) => {
    isDragging = true;
    e.preventDefault();
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;

    const sliderRect = slider.getBoundingClientRect();
    const position = e.clientX - sliderRect.left;

    setSliderPosition(position);
  });

  document.addEventListener("mouseup", () => {
    isDragging = false;
  });

  ring.addEventListener("touchstart", (e) => {
    isDragging = true;
    e.preventDefault();
  });

  document.addEventListener("touchmove", (e) => {
    if (!isDragging) return;

    const sliderRect = slider.getBoundingClientRect();
    const position = e.touches[0].clientX - sliderRect.left;

    setSliderPosition(position);
  });

  document.addEventListener("touchend", () => {
    isDragging = false;
  });

  window.addEventListener("load", () => {
    const initialPosition = slider.offsetWidth / 1.64;
    setSliderPosition(initialPosition);
  });
}
