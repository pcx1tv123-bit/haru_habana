
        sessionStorage.setItem('visited_index', 'true');
  
;

const DB_KEY = "figuraHub.db.v8";
const PROFILES_BY_EMAIL_KEY = "figuraHub.profilesByEmail.v1";
const ACTIVE_EMAIL_KEY = "figuraHub.activeEmail.v1";
const DEFAULT_ADMIN_EMAILS = ["pcx1tv@gmail.com"];

const normEmail = e => (e || "").trim().toLowerCase();
const $ = id => document.getElementById(id);

function updateThaiTime() {
  const el = $("thaiTimeText");
  if (!el) return;
  const now = new Date();
  const datePart = new Intl.DateTimeFormat("th-TH", {
    timeZone: "Asia/Bangkok",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(now);
  const timePart = new Intl.DateTimeFormat("th-TH", {
    timeZone: "Asia/Bangkok",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(now);
  el.textContent = `${datePart} \n ${timePart} น.`;
}

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { settings: { siteName: "Figura Hub", theme: "light", colorMain: "#df6b84", colorSoft: "#ec8ea2", favicon: "", adminEmails: DEFAULT_ADMIN_EMAILS } };
}

function getAdminEmails(db) {
  const list = Array.isArray(db?.settings?.adminEmails) && db.settings.adminEmails.length
    ? db.settings.adminEmails
    : DEFAULT_ADMIN_EMAILS;
  return new Set([...list, ...DEFAULT_ADMIN_EMAILS].map(normEmail).filter(Boolean));
}

function applyTheme() {
  const db = loadDB();
  const s = db.settings || {};
  document.body.classList.toggle("theme-dark", s.theme === "dark");
  document.documentElement.style.setProperty("--pink-deep", s.colorMain || "#df6b84");
  document.documentElement.style.setProperty("--pink", s.colorSoft || "#ec8ea2");
  if (s.siteName) {
    $("brandTitle").textContent = s.siteName;
    document.title = `เข้าสู่ระบบ — ${s.siteName}`;
  }
  if (s.favicon) {
    $("siteFavicon").href = s.favicon;
    $("logoBox").innerHTML = `<img src="${s.favicon.replace(/"/g, "&quot;")}" alt=""><span class="badge">↓</span>`;
  }
}

function loadProfilesMap() {
  try {
    const m = JSON.parse(localStorage.getItem(PROFILES_BY_EMAIL_KEY));
    if (m && typeof m === "object") return m;
  } catch (_) {}
  return {};
}

function renderRecent() {
  const db = loadDB();
  const admins = getAdminEmails(db);
  const map = loadProfilesMap();
  const emails = Object.keys(map).filter(Boolean);
  if (!emails.length) {
    $("recentBox").innerHTML = "";
    return;
  }
  $("recentBox").innerHTML = emails.slice(0, 5).map(em => {
    const isAdm = admins.has(normEmail(em));
    return `<button type="button" class="recent-btn" data-em="${em.replace(/"/g, "&quot;")}"><span>${em}</span><span class="tag">${isAdm ? "admin.html" : "general.html"}</span></button>`;
  }).join("");
  $("recentBox").querySelectorAll("[data-em]").forEach(btn => {
    btn.addEventListener("click", () => loginWithEmail(btn.dataset.em));
  });
}

function loginWithEmail(rawEmail) {
  const email = normEmail(rawEmail);
  if (!email) return;
  const db = loadDB();
  const admins = getAdminEmails(db);
  const map = loadProfilesMap();
  if (!map[email]) {
    map[email] = {
      email,
      name: email.split("@")[0] || "ผู้ใช้งาน",
      avatar: admins.has(email) ? "👑" : "🐧",
      photo: "",
      favorites: []
    };
  }
  localStorage.setItem(PROFILES_BY_EMAIL_KEY, JSON.stringify(map));
  localStorage.setItem(ACTIVE_EMAIL_KEY, email);
  location.href = admins.has(email) ? "./admin.html" : "./general.html";
}

$("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  loginWithEmail($("emailInput").value);
});

window.addEventListener("storage", e => {
  if (e.key === DB_KEY) applyTheme();
  if (e.key === PROFILES_BY_EMAIL_KEY || e.key === ACTIVE_EMAIL_KEY) renderRecent();
});

const prevActive = normEmail(localStorage.getItem(ACTIVE_EMAIL_KEY));
if (prevActive) $("emailInput").value = prevActive;
applyTheme();
renderRecent();
updateThaiTime();
setInterval(updateThaiTime, 1000);
