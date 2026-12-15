// ==========================================
// 1. ĐỒNG HỒ THỜI GIAN THỰC (GIỜ VIỆT NAM)
// ==========================================
function updateClock() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const hourVN = Number(
    now.toLocaleTimeString("en-GB", {
      timeZone: "Asia/Ho_Chi_Minh",
      hour: "2-digit",
      hour12: false,
    })
  );

  document.getElementById("live-clock").textContent = timeStr;
  const timeIcon = document.getElementById("time-icon");
  if (hourVN >= 6 && hourVN < 18) {
    timeIcon.className = "fa-solid fa-sun";
    timeIcon.style.color = "#fbbf24";
  } else {
    timeIcon.className = "fa-solid fa-moon";
    timeIcon.style.color = "#a5b4fc";
  }
}
updateClock();
setInterval(updateClock, 1000);

// ==========================================
// 2. ĐẾM LƯỢT XEM GỐC 8203 + KIỂM TRA THEO IP
// ==========================================
const BASE_VIEWS = 8203;
const COUNTER_NAMESPACE = "rio-profile-rioysl";
const COUNTER_KEY = "unique-ip-views";

function animateNumber(element, start, end, duration = 1100) {
  const startTime = performance.now();
  function frame(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const easeOut = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(start + (end - start) * easeOut);
    element.textContent = current.toLocaleString("vi-VN");
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

async function initIpViewCounter() {
  const viewEl = document.getElementById("view-count");
  const ipStatusEl = document.getElementById("ip-status-text");

  let visitorIp = "unknown";
  try {
    const ipRes = await fetch("https://api.ipify.org?format=json");
    const ipData = await ipRes.json();
    visitorIp = ipData.ip || "unknown";
  } catch {
    visitorIp = "offline-fallback";
  }

  // Lưu danh sách IP đã tính trên trình duyệt để tránh F5 tăng ảo
  const storedIps = JSON.parse(localStorage.getItem("rio_counted_ips") || "[]");
  const isNewIp = !storedIps.includes(visitorIp);

  let dynamicCount = Number(localStorage.getItem("rio_fallback_count") || 0);

  try {
    const endpoint = isNewIp
      ? `https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/${COUNTER_KEY}/up`
      : `https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/${COUNTER_KEY}`;

    const res = await fetch(endpoint);
    if (res.ok) {
      const data = await res.json();
      dynamicCount = typeof data.count === "number" ? data.count : dynamicCount;

      if (isNewIp) {
        storedIps.push(visitorIp);
        localStorage.setItem("rio_counted_ips", JSON.stringify(storedIps));
      }
      localStorage.setItem("rio_fallback_count", String(dynamicCount));
    }
  } catch {
    // Dự phòng nếu người dùng bật chặn quảng cáo/API
    if (isNewIp) {
      dynamicCount += 1;
      storedIps.push(visitorIp);
      localStorage.setItem("rio_counted_ips", JSON.stringify(storedIps));
      localStorage.setItem("rio_fallback_count", String(dynamicCount));
    }
  }

  const finalViews = BASE_VIEWS + dynamicCount;
  animateNumber(viewEl, BASE_VIEWS, finalViews);

  if (ipStatusEl) {
    const maskedIp =
      visitorIp.includes(".")
        ? visitorIp.split(".").slice(0, 2).join(".") + ".***.***"
        : "Đã xác thực";
    ipStatusEl.textContent = isNewIp
      ? `${maskedIp} (+1 lượt mới)`
      : `${maskedIp} (Đã tính)`;
  }
}
initIpViewCounter();

// ==========================================
// 3. SAO CHÉP @RIOYSL, CHIA SẺ LINK & MODAL
// ==========================================
let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

document.getElementById("copy-handle-btn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("@Rioysl");
    showToast("Đã sao chép @Rioysl");
  } catch {
    showToast("Telegram: @Rioysl");
  }
});

document.getElementById("share-btn").addEventListener("click", async () => {
  const url = window.location.href;
  if (navigator.share) {
    try {
      await navigator.share({ title: "Rio • @Rioysl", url });
      return;
    } catch {}
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast("Đã sao chép liên kết trang");
  } catch {
    showToast("Hãy sao chép link trên thanh địa chỉ");
  }
});

const notifBtn = document.getElementById("notif-btn");
const notifDot = document.getElementById("notif-dot");
const notifModal = document.getElementById("notif-modal");
const closeModal = document.getElementById("close-modal");

notifBtn.addEventListener("click", () => {
  notifModal.classList.add("open");
  if (notifDot) notifDot.style.display = "none";
});

closeModal.addEventListener("click", () => notifModal.classList.remove("open"));
notifModal.addEventListener("click", (e) => {
  if (e.target === notifModal) notifModal.classList.remove("open");
});

// ==========================================
// 4. TRÌNH PHÁT NHẠC NỀN MINI
// ==========================================
const audio = document.getElementById("bg-music");
const musicToggle = document.getElementById("music-toggle");
const playIcon = document.getElementById("music-play-icon");
const equalizer = document.getElementById("equalizer");

musicToggle.addEventListener("click", async () => {
  if (audio.paused) {
    try {
      await audio.play();
      playIcon.className = "fa-solid fa-pause";
      equalizer.classList.add("playing");
    } catch {
      showToast("Thêm file music.mp3 vào GitHub để bật nhạc");
    }
  } else {
    audio.pause();
    playIcon.className = "fa-solid fa-play";
    equalizer.classList.remove("playing");
  }
});

// ==========================================
// 5. HIỆU ỨNG HẠT SÁNG NỀN (CANVAS 60FPS)
// ==========================================
const canvas = document.getElementById("particles-canvas");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

for (let i = 0; i < 38; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.6 + 0.4,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -Math.random() * 0.35 - 0.1,
    alpha: Math.random() * 0.55 + 0.15,
  });
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.y < -10) {
      p.y = canvas.height + 10;
      p.x = Math.random() * canvas.width;
    }
    if (p.x < -10) p.x = canvas.width + 10;
    if (p.x > canvas.width + 10) p.x = -10;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
    ctx.fill();
  }
  requestAnimationFrame(drawParticles);
}
drawParticles();