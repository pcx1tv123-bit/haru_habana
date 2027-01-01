sessionStorage.setItem('visited_index', 'true');
const DEFAULT_ADMIN_EMAILS = ['pcx1tv@gmail.com'];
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
  const email = normEmail(user.email);
  if (!email) throw new Error('ไม่พบอีเมลในบัญชี Google');
  const isAdmin = DEFAULT_ADMIN_EMAILS.includes(email);
  localStorage.setItem('figuraHub.activeEmail.v1', email);
  location.replace(isAdmin ? './admin.html' : './general.html');
}
$('googleLoginBtn').addEventListener('click', async () => {
  const btn = $('googleLoginBtn');
  btn.disabled = true; btn.textContent = 'กำลังเชื่อมต่อ Google...';
  try { const user = await window.FHCloud.signInWithGoogle(); await routeSignedInUser(user); }
  catch (error) {
    console.error(error);
    $('loginStatus').textContent = error?.code === 'auth/unauthorized-domain'
      ? 'โดเมนเว็บไซต์ยังไม่ได้เพิ่มใน Firebase Authentication → Settings → Authorized domains'
      : `เข้าสู่ระบบไม่สำเร็จ: ${error.message || 'กรุณาลองใหม่'}`;
    btn.disabled = false; btn.textContent = 'เข้าสู่ระบบด้วย Google';
  }
});
window.FHCloud.ready.then(async user => {
  if (user) { await routeSignedInUser(user); return; }
  try { const data = await window.FHCloud.readSiteData(); if (data) applyTheme(data); } catch (e) { console.warn(e); }
});
updateThaiTime(); setInterval(updateThaiTime, 1000);
