import BurgerMenu from "./js/initBurgerMenu.js";
import ScrollToTop from "./js/initScrollToTop.js";
import WelcomeSlider from "./js/initWelcomeSlider.js";
import ExploreSlider from "./js/initImageComparisonSlider.js";
import VideoSection from "./js/initVideoSection.js";
import GalleryAnimation from "./js/initGalleryAnimation.js";
import TicketsCalculator from "./js/initTicketsCalculator.js";
import TicketsModal from "./js/initTicketsModal.js";
import ContactsMap from "./js/initContactsMap.js";

document.addEventListener("DOMContentLoaded", function () {
  window.addEventListener("keydown", function (event) {
    if (event.key === " " && event.target === document.body) {
      event.preventDefault();
    }
  });

  BurgerMenu();
  ScrollToTop();
  WelcomeSlider();
  ExploreSlider();
  VideoSection();
  GalleryAnimation();
  TicketsCalculator();
  TicketsModal();
  ContactsMap();
});
