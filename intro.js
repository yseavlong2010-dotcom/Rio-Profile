(function () {
  const overlay = document.getElementById("intro-overlay");
  const video = document.getElementById("intro-video");
  const skipBtn = document.getElementById("intro-skip");
  const soundBtn = document.getElementById("intro-sound");

  if (!overlay || !video) {
    window.dispatchEvent(new Event("rio:intro-done"));
    return;
  }

  let finished = false;

  function finishIntro() {
    if (finished) return;
    finished = true;

    overlay.classList.add("is-hidden");
    document.body.classList.remove("intro-active");
    window.dispatchEvent(new Event("rio:intro-done"));

    setTimeout(() => {
      video.pause();
      overlay.remove();
    }, 800);
  }

  // Bắt đầu mờ dần 0.45s trước khi video hết để chuyển cảnh sang trang chính thật mượt
  video.addEventListener("timeupdate", () => {
    if (video.duration && video.duration - video.currentTime <= 0.45) {
      finishIntro();
    }
  });

  video.addEventListener("ended", finishIntro);
  video.addEventListener("error", finishIntro);

  // Tự động phát (bắt buộc muted ban đầu để trình duyệt điện thoại không chặn)
  const playPromise = video.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => {
      overlay.addEventListener(
        "click",
        () => {
          video.play().catch(finishIntro);
        },
        { once: true }
      );
    });
  }

  // Nút bật / tắt tiếng video intro
  if (soundBtn) {
    soundBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      video.muted = !video.muted;
      if (!video.muted) {
        video.volume = 0.85;
        soundBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i> Tắt tiếng';
      } else {
        soundBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i> Bật tiếng';
      }
    });
  }

  // Nút bỏ qua intro
  if (skipBtn) {
    skipBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      finishIntro();
    });
  }

  // Dự phòng tối đa 7.5 giây nếu mạng yếu làm video tải chậm
  setTimeout(finishIntro, 7500);
})();
