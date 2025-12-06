export default function initVideoSection() {
  const videoPlayer = document.querySelector(".video__player");
  const mainVideo = document.querySelector(".player__video");
  const playButton = document.querySelector(".toogle__play");
  const centerPlayButton = document.querySelector(".center-play");
  const progressBar = document.querySelector(".playback");
  const volumeButton = document.querySelector(".toogle__volume");
  const volumeSlider = document.querySelector(".volume");
  const fullscreenButton = document.querySelector(".toogle__fullscreen");
  const playIcon = playButton ? playButton.querySelector(".play-icon") : null;
  const pauseIcon = playButton ? playButton.querySelector(".pause-icon") : null;
  const volumeIcon = volumeButton
    ? volumeButton.querySelector(".volume-icon")
    : null;
  const muteIcon = volumeButton
    ? volumeButton.querySelector(".mute-icon")
    : null;
  const fullscreenIcon = fullscreenButton
    ? fullscreenButton.querySelector(".fullscreen-icon")
    : null;
  const fullscreenExitIcon = fullscreenButton
    ? fullscreenButton.querySelector(".fullscreen-exit-icon")
    : null;

  let isPlaying = false;
  let isMuted = false;
  let isFullscreen = false;
  let lastVolume = 1;
  let currentYouTubePlayer = null;
  let isTransitioningSlides = false;

  let currentMainPoster = mainVideo ? mainVideo.poster || "" : "";

  const previewSwiper = new Swiper(".video__preview-slider", {
    loop: true,
    speed: 500,
    autoHeight: true,
    slidesPerView: 3,
    navigation: {
      nextEl: ".video__arrow-right",
      prevEl: ".video__arrow-left",
    },
    pagination: {
      el: ".video__pagination-buttons",
      clickable: true,
      bulletClass: "video__pagination-button",
      bulletActiveClass: "video__pagination-button--active",
      renderBullet: function (index, className) {
        return `<button type="button" class="${className}" aria-label="Go to slide ${
          index + 1
        }"></button>`;
      },
    },
    breakpoints: {
      320: { slidesPerView: 1, spaceBetween: 20 },
      420: { slidesPerView: 2, spaceBetween: 20 },
      768: { slidesPerView: 2, spaceBetween: 25 },
      1024: { slidesPerView: 3, spaceBetween: 40 },
    },
  });

  const videoOriginalHtml = new WeakMap();

  function resetMainVideo() {
    if (!mainVideo) return;

    try {
      mainVideo.pause();
    } catch (e) {}

    isPlaying = false;

    updatePlayButton();

    if (!isNaN(mainVideo.duration)) {
      try {
        mainVideo.currentTime = 0;
      } catch (e) {}
    }

    if (progressBar) {
      progressBar.value = 0;
      progressBar.style.setProperty("--progress-fill", "0%");
      progressBar.style.backgroundSize = "0% 100%";
    }
  }

  function closeAllYouTubePlayers(keepLocked = false) {
    if (!currentYouTubePlayer) {
      if (!keepLocked) {
        isTransitioningSlides = false;

        if (previewSwiper) previewSwiper.allowTouchMove = true;

        enableArrowButtons();
      }
      return;
    }

    const iframe = currentYouTubePlayer.querySelector("iframe.youtube-iframe");
    if (iframe) iframe.remove();

    currentYouTubePlayer.classList.remove("yt-playing");

    currentYouTubePlayer = null;

    try {
      if (previewSwiper && typeof previewSwiper.update === "function") {
        previewSwiper.update();
      }
    } catch (e) {}

    if (!keepLocked) {
      isTransitioningSlides = false;

      if (previewSwiper) previewSwiper.allowTouchMove = true;
      enableArrowButtons();
    }
  }

  function enableArrowButtons() {
    const arrowLeft = document.querySelector(".video__arrow-left");
    const arrowRight = document.querySelector(".video__arrow-right");

    if (arrowLeft) arrowLeft.disabled = false;

    if (arrowRight) arrowRight.disabled = false;

    const paginationButtons = document.querySelectorAll(
      ".video__pagination-button"
    );

    paginationButtons.forEach((btn) => (btn.disabled = false));
  }

  function disableArrowButtons() {
    const arrowLeft = document.querySelector(".video__arrow-left");

    const arrowRight = document.querySelector(".video__arrow-right");

    if (arrowLeft) arrowLeft.disabled = true;

    if (arrowRight) arrowRight.disabled = true;

    const paginationButtons = document.querySelectorAll(
      ".video__pagination-button"
    );

    paginationButtons.forEach((btn) => (btn.disabled = true));
  }

  function updateMainVideoFromSlideElement(slideEl) {
    if (!mainVideo || !slideEl) return;

    const yt = slideEl.querySelector(".yt-video");
    if (!yt) return;

    const data = yt.dataset || {};

    if (data.poster) {
      mainVideo.poster = data.poster;
      currentMainPoster = data.poster;
    } else if (currentMainPoster) {
      mainVideo.poster = currentMainPoster;
    }

    const sourceEl = mainVideo.querySelector("source");
    if (data.videoSrc && sourceEl) {
      sourceEl.src = data.videoSrc;

      try {
        mainVideo.load();
      } catch (e) {}
    } else {
      try {
        mainVideo.load();
      } catch (e) {}
    }
  }

  function updateMainVideoFromActiveSlide() {
    if (!previewSwiper || !previewSwiper.slides) {
      updateMainVideoFromSlideElement(
        document.querySelector(".video__preview-slider .swiper-slide-active")
      );

      return;
    }
    const slideEl =
      previewSwiper.slides[previewSwiper.activeIndex] ||
      document.querySelector(".video__preview-slider .swiper-slide-active");

    updateMainVideoFromSlideElement(slideEl);
  }

  function playYouTubeVideo(slideElement, youtubeId) {
    if (!slideElement) return;

    const videoContainer = slideElement.querySelector(".yt-video");
    if (!videoContainer) return;

    if (videoContainer.querySelector("iframe.youtube-iframe")) return;

    try {
      if (mainVideo && !mainVideo.paused) mainVideo.pause();
    } catch (e) {}

    closeAllYouTubePlayers();

    if (!videoOriginalHtml.has(videoContainer)) {
      videoOriginalHtml.set(videoContainer, videoContainer.innerHTML);
    }

    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`;
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    iframe.classList.add("youtube-iframe");

    iframe.style.position = "absolute";
    iframe.style.top = "0";
    iframe.style.left = "0";
    iframe.style.width = "100%";
    iframe.style.height = "100%";
    iframe.style.border = "none";
    iframe.style.zIndex = "10";
    iframe.style.background = "transparent";

    const computed = window.getComputedStyle(videoContainer);
    if (computed.position === "static") {
      videoContainer.style.position = "relative";
    }

    videoContainer.appendChild(iframe);
    videoContainer.classList.add("yt-playing");
    currentYouTubePlayer = videoContainer;

    isPlaying = false;

    updatePlayButton();

    try {
      if (!currentMainPoster) {
        const activeYt = slideElement.querySelector(".yt-video");
        if (activeYt && activeYt.dataset && activeYt.dataset.poster)
          currentMainPoster = activeYt.dataset.poster;
      }

      if (currentMainPoster && mainVideo) {
        mainVideo.poster = currentMainPoster;

        try {
          mainVideo.load();
        } catch (e) {}
      }
    } catch (e) {}
  }

  function togglePlay() {
    if (!mainVideo) return;

    closeAllYouTubePlayers();

    if (mainVideo.paused) {
      mainVideo
        .play()
        .then(() => {
          isPlaying = true;
          updatePlayButton();
        })
        .catch(() => {
          isPlaying = !mainVideo.paused;
          updatePlayButton();
        });
    } else {
      mainVideo.pause();
      isPlaying = false;
      updatePlayButton();
    }
  }

  function updatePlayButton() {
    if (!playIcon || !pauseIcon || !centerPlayButton) return;

    if (isPlaying) {
      playIcon.style.display = "none";
      pauseIcon.style.display = "block";
      centerPlayButton.style.display = "none";
    } else {
      playIcon.style.display = "block";
      pauseIcon.style.display = "none";
      centerPlayButton.style.display = "block";
    }
  }

  function updateProgress() {
    if (!mainVideo || !progressBar) return;

    let percent = 0;

    if (
      mainVideo.duration &&
      isFinite(mainVideo.duration) &&
      mainVideo.duration > 0
    ) {
      percent = (mainVideo.currentTime / mainVideo.duration) * 100;
    } else percent = 0;

    progressBar.value = percent;
    progressBar.style.setProperty("--progress-fill", `${percent}%`);
    progressBar.style.backgroundSize = `${percent}% 100%`;
  }

  function setProgress() {
    if (!mainVideo || !progressBar) return;

    if (!mainVideo.duration || !isFinite(mainVideo.duration)) return;

    const time = (progressBar.value / 100) * mainVideo.duration;

    mainVideo.currentTime = time;
  }

  function toggleMute() {
    if (!mainVideo || !volumeSlider) return;

    if (isMuted) {
      mainVideo.muted = false;
      volumeSlider.value = lastVolume > 0.02 ? lastVolume * 100 : 100;
      isMuted = false;
    } else {
      lastVolume = mainVideo.volume || 1;
      mainVideo.muted = true;
      volumeSlider.value = 0;
      isMuted = true;
    }

    setVolume();
  }

  function setVolume() {
    if (!mainVideo || !volumeSlider) return;

    const volume = (volumeSlider.value || 0) / 100;

    mainVideo.volume = volume;

    if (volume === 0) {
      isMuted = true;
      mainVideo.muted = true;
    } else {
      isMuted = false;
      mainVideo.muted = false;
      lastVolume = volume;
    }

    updateVolumeUI();
  }

  function updateVolumeUI() {
    if (!volumeIcon || !muteIcon || !volumeSlider) return;

    if (isMuted || volumeSlider.value == 0) {
      volumeIcon.style.display = "none";
      muteIcon.style.display = "block";
    } else {
      volumeIcon.style.display = "block";
      muteIcon.style.display = "none";
    }

    volumeSlider.style.setProperty("--progress-fill", `${volumeSlider.value}%`);
    volumeSlider.style.backgroundSize = `${volumeSlider.value}% 100%`;
  }

  function toggleFullscreen() {
    if (!videoPlayer) return;

    if (!document.fullscreenElement) {
      if (videoPlayer.requestFullscreen) videoPlayer.requestFullscreen();
      else if (videoPlayer.mozRequestFullScreen)
        videoPlayer.mozRequestFullScreen();
      else if (videoPlayer.webkitRequestFullscreen)
        videoPlayer.webkitRequestFullscreen();
      else if (videoPlayer.msRequestFullscreen)
        videoPlayer.msRequestFullscreen();

      isFullscreen = true;

      if (fullscreenIcon) fullscreenIcon.style.display = "none";

      if (fullscreenExitIcon) fullscreenExitIcon.style.display = "block";
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.mozCancelFullScreen) document.mozCancelFullScreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      else if (document.msExitFullscreen) document.msExitFullscreen();

      isFullscreen = false;

      if (fullscreenIcon) fullscreenIcon.style.display = "block";

      if (fullscreenExitIcon) fullscreenExitIcon.style.display = "none";
    }
  }

  function showPlaybackRate() {
    if (!mainVideo) return;

    const rateDisplay = document.createElement("div");
    rateDisplay.classList.add("playback-rate");
    rateDisplay.textContent = mainVideo.playbackRate.toFixed(2) + "×";
    document.body.appendChild(rateDisplay);

    setTimeout(() => rateDisplay.remove(), 1000);
  }

  if (progressBar) {
    progressBar.min = 0;
    progressBar.max = 100;
    progressBar.value = 0;
  }
  if (volumeSlider) {
    volumeSlider.min = 0;
    volumeSlider.max = 100;
    volumeSlider.value = 100;
  }

  if (playButton) playButton.addEventListener("click", togglePlay);

  if (centerPlayButton) centerPlayButton.addEventListener("click", togglePlay);

  if (mainVideo) {
    mainVideo.addEventListener("click", togglePlay);
    mainVideo.addEventListener("timeupdate", updateProgress);
    mainVideo.addEventListener("ended", () => {
      isPlaying = false;
      updatePlayButton();
    });

    mainVideo.addEventListener("loadedmetadata", updateProgress);
  }

  if (progressBar) progressBar.addEventListener("input", setProgress);

  if (volumeButton) volumeButton.addEventListener("click", toggleMute);

  if (volumeSlider) volumeSlider.addEventListener("input", setVolume);

  if (fullscreenButton)
    fullscreenButton.addEventListener("click", toggleFullscreen);

  document.addEventListener("keydown", (e) => {
    if (e.target && e.target.tagName === "INPUT") return;

    switch (e.key) {
      case " ":
        togglePlay();
        e.preventDefault();
        break;
      case "m":
      case "M":
      case "ь":
      case "Ь":
        toggleMute();
        break;
      case "f":
      case "F":
      case "а":
      case "А":
        toggleFullscreen();
        break;
      case ".":
      case ">":
      case "ю":
      case "Ю":
        if (e.shiftKey && mainVideo) {
          mainVideo.playbackRate = Math.min(mainVideo.playbackRate + 0.25, 2);
          showPlaybackRate();
        }
        break;
      case ",":
      case "<":
      case "б":
      case "Б":
        if (e.shiftKey && mainVideo) {
          mainVideo.playbackRate = Math.max(mainVideo.playbackRate - 0.25, 0.5);
          showPlaybackRate();
        }
        break;
    }
  });

  function handleFullscreenClass() {
    const playerEl = document.querySelector(".video__player");

    const fsEl =
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement;

    if (playerEl && fsEl) {
      if (fsEl === playerEl || fsEl === mainVideo || playerEl.contains(fsEl)) {
        playerEl.classList.add("is-fullscreen");
      } else {
        playerEl.classList.remove("is-fullscreen");
      }
    } else if (playerEl) {
      playerEl.classList.remove("is-fullscreen");
    }

    isFullscreen = !!document.fullscreenElement;

    if (fullscreenIcon)
      fullscreenIcon.style.display = isFullscreen ? "none" : "block";

    if (fullscreenExitIcon)
      fullscreenExitIcon.style.display = isFullscreen ? "block" : "none";
  }

  document.addEventListener("fullscreenchange", handleFullscreenClass);
  document.addEventListener("webkitfullscreenchange", handleFullscreenClass);
  document.addEventListener("mozfullscreenchange", handleFullscreenClass);
  document.addEventListener("MSFullscreenChange", handleFullscreenClass);

  const previewSliderEl = document.querySelector(".video__preview-slider");

  if (previewSliderEl) {
    previewSliderEl.addEventListener("click", function (e) {
      const ytContainer = e.target.closest(".yt-video");

      if (!ytContainer) return;

      const slide = ytContainer.closest(".swiper-slide");

      const youtubeId = ytContainer.dataset.youtubeId;
      if (youtubeId) {
        if (isTransitioningSlides) return;
        playYouTubeVideo(slide, youtubeId);
      } else {
        resetMainVideo();
        closeAllYouTubePlayers();
        const src = ytContainer.dataset.videoSrc;
        if (src && mainVideo) {
          mainVideo.poster = ytContainer.dataset.poster || "";
          currentMainPoster = mainVideo.poster || currentMainPoster;
          const source = mainVideo.querySelector("source");
          if (source) source.src = src;
          try {
            mainVideo.load();
          } catch (e) {}
        }
      }
    });
  }

  previewSwiper.on("slideChangeTransitionStart", function () {
    if (isTransitioningSlides) return;

    isTransitioningSlides = true;
    previewSwiper.allowTouchMove = false;

    disableArrowButtons();
    resetMainVideo();
    closeAllYouTubePlayers(true);

    const slideEl = this.slides ? this.slides[this.activeIndex] : null;

    if (slideEl) updateMainVideoFromSlideElement(slideEl);
  });

  previewSwiper.on("slideChangeTransitionEnd", function () {
    isTransitioningSlides = false;
    previewSwiper.allowTouchMove = true;

    enableArrowButtons();
  });

  const arrowLeftBtn = document.querySelector(".video__arrow-left");
  const arrowRightBtn = document.querySelector(".video__arrow-right");

  if (arrowLeftBtn) {
    arrowLeftBtn.addEventListener("click", () => {
      if (isTransitioningSlides) return;

      isTransitioningSlides = true;
      previewSwiper.allowTouchMove = false;

      disableArrowButtons();
      resetMainVideo();
      closeAllYouTubePlayers(true);

      if (currentMainPoster && mainVideo) {
        mainVideo.poster = currentMainPoster;

        try {
          mainVideo.load();
        } catch (e) {}
        isPlaying = false;
        updatePlayButton();
      }

      previewSwiper.slidePrev();
    });
  }

  if (arrowRightBtn) {
    arrowRightBtn.addEventListener("click", () => {
      if (isTransitioningSlides) return;

      isTransitioningSlides = true;
      previewSwiper.allowTouchMove = false;

      disableArrowButtons();
      resetMainVideo();
      closeAllYouTubePlayers(true);

      if (currentMainPoster && mainVideo) {
        mainVideo.poster = currentMainPoster;

        try {
          mainVideo.load();
        } catch (e) {}
        isPlaying = false;
        updatePlayButton();
      }

      previewSwiper.slideNext();
    });
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".video__pagination-button");

    if (!btn) return;

    closeAllYouTubePlayers();
  });

  if (
    previewSwiper &&
    previewSwiper.slides &&
    previewSwiper.slides[previewSwiper.activeIndex]
  ) {
    updateMainVideoFromSlideElement(
      previewSwiper.slides[previewSwiper.activeIndex]
    );
  } else {
    updateMainVideoFromSlideElement(
      document.querySelector(".video__preview-slider .swiper-slide-active") ||
        null
    );
  }

  updatePlayButton();
  updateVolumeUI();
}
