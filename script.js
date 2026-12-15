// ==========================================
// 1. DỰ PHÒNG ẢNH AVATAR TỪ GOOGLE DRIVE
// ==========================================
const avatarImg = document.getElementById("avatar-img");
const DRIVE_ID = "1Zs2eR28v1IDJj8Kw4o53a9gPk97prnTp";
let avatarFallbackStep = 0;

avatarImg.addEventListener("error", () => {
  avatarFallbackStep += 1;
  if (avatarFallbackStep === 1) {
    avatarImg.src = `https://drive.google.com/thumbnail?id=${DRIVE_ID}&sz=w800`;
  } else if (avatarFallbackStep === 2) {
    avatarImg.src =
      "https://ui-avatars.com/api/?name=Rio&background=181826&color=ffffff&size=256&bold=true";
  }
});

// ==========================================
// 2. ĐỒNG HỒ THỜI GIAN THỰC (GIỜ VIỆT NAM)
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
  const icon = document.getElementById("time-icon");
  if (hourVN >= 6 && hourVN < 18) {
    icon.className = "fa-solid fa-sun";
    icon.style.color = "#fbbf24";
  } else {
    icon.className = "fa-solid fa-moon";
    icon.style.color = "#a5b4fc";
  }
}
updateClock();
setInterval(updateClock, 1000);

// ==========================================
// 3. ĐẾM LƯỢT XEM GỐC 8203 + CHECK THEO IP
// ==========================================
const BASE_VIEWS = 8203;
const COUNTER_NAMESPACE = "rio-profile-rioysl";
const COUNTER_KEY = "unique-ip-views";
let currentIpStatus = "Đang xác thực...";
let targetViews = BASE_VIEWS;
let introFinished = !document.body.classList.contains("intro-active");
let viewsReady = false;

function animateCount(el, start, end, duration = 1100) {
  const t0 = performance.now();
  function tick(now) {
    const p = Math.min((now - t0) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(start + (end - start) * eased).toLocaleString("vi-VN");
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function tryPlayViewAnimation() {
  if (!introFinished || !viewsReady) return;
  const viewEl = document.getElementById("view-count");
  animateCount(viewEl, BASE_VIEWS, targetViews);
}

window.addEventListener("rio:intro-done", () => {
  introFinished = true;
  tryPlayViewAnimation();
});

async function initIpViewCounter() {
  let ip = "unknown";

  try {
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    ip = data.ip || "unknown";
  } catch {
    ip = "fallback-client";
  }

  const countedIps = JSON.parse(localStorage.getItem("rio_counted_ips") || "[]");
  const isNewIp = !countedIps.includes(ip);
  let dynamicViews = Number(localStorage.getItem("rio_cached_views") || 0);

  try {
    const url = isNewIp
      ? `https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/${COUNTER_KEY}/up`
      : `https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/${COUNTER_KEY}`;
    const res = await fetch(url);
    if (res.ok) {
      const json = await res.json();
      if (typeof json.count === "number") dynamicViews = json.count;
      if (isNewIp) {
        countedIps.push(ip);
        localStorage.setItem("rio_counted_ips", JSON.stringify(countedIps));
      }
      localStorage.setItem("rio_cached_views", String(dynamicViews));
    }
  } catch {
    if (isNewIp) {
      dynamicViews += 1;
      countedIps.push(ip);
      localStorage.setItem("rio_counted_ips", JSON.stringify(countedIps));
      localStorage.setItem("rio_cached_views", String(dynamicViews));
    }
  }

  targetViews = BASE_VIEWS + dynamicViews;
  viewsReady = true;

  const masked = ip.includes(".")
    ? ip.split(".").slice(0, 2).join(".") + ".***.***"
    : "Đã xác thực";
  currentIpStatus = isNewIp ? `${masked} (+1 lượt mới)` : `${masked} (Đã ghi nhận)`;

  tryPlayViewAnimation();
}
initIpViewCounter();

// ==========================================
// 4. TOAST, COPY @RIOYSL, THÔNG BÁO & MENU
// ==========================================
let toastTimeout;
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2300);
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    showToast(text);
  }
}

document.getElementById("copy-handle-btn").addEventListener("click", () => {
  copyText("@Rioysl", "Đã sao chép @Rioysl");
});

const modalBackdrop = document.getElementById("modal-backdrop");
const modalTitle = document.getElementById("modal-title");
const modalContent = document.getElementById("modal-content");
const notifDot = document.getElementById("notif-dot");

function openModal(title, html) {
  modalTitle.textContent = title;
  modalContent.innerHTML = html;
  modalBackdrop.classList.add("open");
}

function closeModal() {
  modalBackdrop.classList.remove("open");
}

document.getElementById("modal-close").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) closeModal();
});

document.getElementById("notif-btn").addEventListener("click", () => {
  if (notifDot) notifDot.style.display = "none";
  openModal(
    "Thông báo từ Rio",
    `
      <p>Chào mừng bạn ghé thăm trang chính thức của <strong>Rio</strong>.</p>
      <p>Nhấn nút <strong>Tham gia nhóm Telegram</strong> bên ngoài để vào cộng đồng hoặc nhắn trực tiếp qua <strong>@Rioysl</strong>.</p>
      <div class="ip-box">
        <span>Trạng thái IP:</span>
        <strong>${currentIpStatus}</strong>
      </div>
    `
  );
});

document.getElementById("menu-btn").addEventListener("click", () => {
  openModal(
    "Tiện ích nhanh",
    `
      <button class="modal-action-btn" id="menu-copy-user" type="button">
        <i class="fa-brands fa-telegram"></i> Sao chép @Rioysl
      </button>
      <button class="modal-action-btn" id="menu-share-link" type="button">
        <i class="fa-solid fa-share-nodes"></i> Chia sẻ trang này
      </button>
      <a class="modal-action-btn" href="https://t.me/+AkHzMcYfN2VhYTVl" target="_blank" rel="noopener noreferrer">
        <i class="fa-solid fa-arrow-up-right-from-square"></i> Mở nhóm Telegram
      </a>
    `
  );

  document.getElementById("menu-copy-user").addEventListener("click", () => {
    copyText("@Rioysl", "Đã sao chép @Rioysl");
    closeModal();
  });

  document.getElementById("menu-share-link").addEventListener("click", async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Rio • @Rioysl", url });
        closeModal();
        return;
      } catch {}
    }
    copyText(url, "Đã sao chép link trang");
    closeModal();
  });
});

// ==========================================
// 5. TRÌNH PHÁT NHẠC GÓC PHẢI
// ==========================================
const audio = document.getElementById("bg-music");
const musicBtn = document.getElementById("music-toggle");
const musicIcon = document.getElementById("music-icon");
const musicDots = document.getElementById("music-dots");

musicBtn.addEventListener("click", async () => {
  if (audio.paused) {
    try {
      await audio.play();
      musicIcon.className = "fa-solid fa-pause";
      musicDots.classList.add("playing");
    } catch {
      showToast("Up thêm file music.mp3 lên repo để phát nhạc");
    }
  } else {
    audio.pause();
    musicIcon.className = "fa-solid fa-play";
    musicDots.classList.remove("playing");
  }
});

// ==========================================
// 6. HẠT SÁNG NỀN MƯỢT 60FPS
// ==========================================
const canvas = document.getElementById("particles-canvas");
const ctx = canvas.getContext("2d");
const particles = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

for (let i = 0; i < 30; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.4 + 0.4,
    vx: (Math.random() - 0.5) * 0.2,
    vy: -Math.random() * 0.3 - 0.08,
    a: Math.random() * 0.45 + 0.12,
  });
}

function renderParticles() {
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
    ctx.fillStyle = `rgba(255, 255, 255, ${p.a})`;
    ctx.fill();
  }
  requestAnimationFrame(renderParticles);
}
renderParticles();
