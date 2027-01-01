sessionStorage.setItem('visited_index', 'true');
const $ = id => document.getElementById(id);
const normEmail = e => String(e || '').trim().toLowerCase();
function updateThaiTime() {
  const el = $('thaiTimeText'); if (!el) return;
  const now = new Date();
  const datePart = new Intl.DateTimeFormat('th-TH', { timeZone:'Asia/Bangkok', weekday:'short', day:'numeric', month:'short', year:'numeric' }).format(now);
  const timePart = new Intl.DateTimeFormat('th-TH', { timeZone:'Asia/Bangkok', hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false }).format(now);
  el.textContent = `${datePart} · ${timePart} น.`;
}
function applyTheme(db) {
  const s = db?.settings || {};
  document.body.classList.toggle('theme-dark', s.theme === 'dark');
  document.documentElement.style.setProperty('--pink-deep', s.colorMain || '#df6b84');
  document.documentElement.style.setProperty('--pink', s.colorSoft || '#ec8ea2');
  if (s.siteName) { $('brandTitle').textContent = s.siteName; document.title = `เข้าสู่ระบบ — ${s.siteName}`; }
  if (s.favicon) { $('siteFavicon').href = s.favicon; $('logoBox').innerHTML = `<img src="${String(s.favicon).replace(/"/g, '&quot;')}" alt=""><span class="badge">↓</span>`; }
}
async function routeSignedInUser(user) {
  if (!user) return;

  // Google users do not need to be on the Admin allowlist.
  // Only the explicitly configured Admin account is sent to admin.html.
  const email = normEmail(user.email);
  const isAdmin = window.FHCloud.isAdmin(user);

  if (email) localStorage.setItem('figuraHub.activeEmail.v1', email);
  else localStorage.setItem('figuraHub.activeUid.v1', user.uid);

  location.replace(isAdmin ? './admin.html' : './general.html');
}
$('googleLoginBtn').addEventListener('click', async () => {
  const btn = $('googleLoginBtn');
  btn.disabled = true; btn.textContent = 'กำลังเชื่อมต่อ Google...';
  try { const user = await window.FHCloud.signInWithGoogle(); await routeSignedInUser(user); }
  catch (error) {
    console.error(error);
    const code = error?.code || '';
    $('loginStatus').textContent = code === 'auth/unauthorized-domain'
      ? 'โดเมนเว็บไซต์ยังไม่ได้เพิ่มใน Firebase Authentication → Settings → Authorized domains'
      : code === 'auth/operation-not-allowed'
        ? 'Firebase ยังไม่ได้เปิด Google Sign-in ใน Authentication → Sign-in method'
        : code === 'auth/popup-blocked'
          ? 'เบราว์เซอร์บล็อกหน้าต่าง Google กรุณาอนุญาต Pop-ups แล้วลองอีกครั้ง'
          : `เข้าสู่ระบบไม่สำเร็จ: ${error.message || 'กรุณาลองใหม่'}`;
    btn.disabled = false; btn.textContent = 'เข้าสู่ระบบด้วย Google';
  }
});
window.FHCloud.ready.then(async user => {
  if (user) { await routeSignedInUser(user); return; }
  try { const data = await window.FHCloud.readSiteData(); if (data) applyTheme(data); } catch (e) { console.warn(e); }
});
updateThaiTime(); setInterval(updateThaiTime, 1000);
