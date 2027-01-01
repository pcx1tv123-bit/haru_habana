
        (function checkAccess() {
            if (!sessionStorage.getItem('visited_index')) {
                alert('กรุณาเริ่มต้นเข้าใช้งานจากหน้าแรกก่อนครับ');
                window.location.href = 'index.html';
            }
        })();
    
;

const DB_KEY="figuraHub.db.v8", PROFILE_KEY="figuraHub.profile.v3", ROUTE_KEY="figuraHub.route.v2", UI_KEY="figuraHub.ui.v2";

const DEFAULT_CATS={
  addon:{label:"Add-on",emoji:"🧩",c1:"#ec8ea2",c2:"#df6b84"},
  pack:{label:"Resource Pack",emoji:"🎨",c1:"#f3a8b8",c2:"#e17089"},
  figura:{label:"Figura",emoji:"🧍",c1:"#2f3136",c2:"#4b4e57"},
  map:{label:"Map / แผนที่",emoji:"🗺️",c1:"#64748b",c2:"#334155"},
  skin:{label:"Skin",emoji:"🎭",c1:"#d45b76",c2:"#b2435d"}
};
const DEFAULT_SETTINGS={
  siteName:"Figura Hub",tagline:"Add-on · Resource Pack · Figura · Map · Skin",
  theme:"light",colorMain:"#df6b84",colorSoft:"#ec8ea2",
  favicon:"",heroImg:"",
  heroTag:"ศูนย์รวมของแจก Minecraft สำหรับชุมชน",
  heroT1:"รวม Add-on, Pack, Figura,",heroT2:"Map และสกิน",
  heroLead:"เว็บรวมลิงก์ดาวน์โหลดสิ่งของแต่งเกม แบ่งตามหมวดหมู่ชัดเจน ค้นหาง่าย และเปิดดูรายละเอียดพร้อมรูปภาพก่อนดาวน์โหลดได้ในที่เดียว",
  catTitle:"คลังดาวน์โหลด",annTitle:"ประกาศข่าวสาร",footNote:"โหมดแอดมินเปิดอัตโนมัติ (ไม่ต้อง Login)"
};
const SEED_ITEMS=[
  {id:"s1",cat:"addon",title:"Better Combat — ต่อสู้สไตล์แอ็กชัน",desc:"มอดปรับระบบต่อสู้ให้ลื่นไหล มีคอมโบและท่าทางใหม่ ๆ",url:"https://modrinth.com/mod/better-combat",img:"",images:[],date:"2026-12-28",locked:false,keyHint:"",publishAt:"",schedMode:"countdown_lock",announcedOnRelease:false},
  {id:"s2",cat:"pack",title:"Faithful 32x — เท็กซ์เจอร์ชัดเหมือนเดิม",desc:"แพ็กเท็กซ์เจอร์ความละเอียด 32x คมชัดทุกบล็อก",url:"https://modrinth.com/resourcepack/faithful-32x",img:"",images:[],date:"2026-12-26",locked:false,keyHint:"",publishAt:"",schedMode:"countdown_lock",announcedOnRelease:false},
  {id:"s3",cat:"figura",title:"Figura Default Avatar — อวตารเริ่มต้น",desc:"อวตารพื้นฐานพร้อมแอนิเมชันวิ่ง/กระโดด",url:"https://wiki.figura.moe/",img:"",images:[],date:"2026-12-24",locked:false,keyHint:"",publishAt:"",schedMode:"countdown_lock",announcedOnRelease:false},
  {id:"s4",cat:"map",title:"Skyblock Classic — แมพเกาะลอยฟ้า",desc:"แผนที่เอาชีวิตรอดบนเกาะลอยฟ้าพร้อมภารกิจ",url:"https://www.minecraftmaps.com/",img:"",images:[],date:"2026-12-23",locked:false,keyHint:"",publishAt:"",schedMode:"countdown_lock",announcedOnRelease:false},
  {id:"s5",cat:"skin",title:"NameMC — ค้นหาสกินและผู้เล่น",desc:"ค้นสกินยอดนิยมและดาวน์โหลดสกิน",url:"https://namemc.com/skins",img:"",images:[],date:"2026-12-22",locked:false,keyHint:"",publishAt:"",schedMode:"countdown_lock",announcedOnRelease:false}
];
const SEED_ANNS=[
  {id:"a1",title:"เปิดหน้าแอดมินทันทีโดยไม่ต้อง Login",body:"เข้าเว็บมาจะอยู่ที่โซน Admin ทันที พร้อมหน้าตั้งค่าเว็บเต็มจอ จัดการหมวดหมู่ ประกาศ คีย์ และแจ้งปัญหาได้ครบครับ",img:"",date:"2026-12-31",pinned:true}
];

const $=id=>document.getElementById(id);
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
function nowThai(){return new Date().toLocaleString("th-TH",{dateStyle:"short",timeStyle:"short"});}
function updateThaiClock(){
  const el=$("thaiClockText");
  if(!el)return;
  const now=new Date();
  const datePart=new Intl.DateTimeFormat("th-TH",{timeZone:"Asia/Bangkok",weekday:"short",day:"numeric",month:"short",year:"numeric"}).format(now);
  const timePart=new Intl.DateTimeFormat("th-TH",{timeZone:"Asia/Bangkok",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(now);
  el.textContent=`เวลาไทย ${datePart} · ${timePart} น.`;
}
function getItemImages(it){return Array.isArray(it.images)&&it.images.length?it.images.filter(Boolean):(it.img?[it.img]:[]);}

/* Schedule / Cool Down Helpers (Asia/Bangkok +07:00) */
function parsePublishTs(val){
  if(!val)return 0;
  if(typeof val==="number")return val;
  if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(val)){
    const ts=Date.parse(`${val}:00+07:00`);
    return Number.isNaN(ts)?0:ts;
  }
  const ts=Date.parse(val);
  return Number.isNaN(ts)?0:ts;
}
function toBangkokDatetimeLocal(ts){
  const d=new Date(ts+7*3600*1000);
  const pad=n=>String(n).padStart(2,"0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}
function getBangkokDateParts(ts=Date.now()){
  const d=new Date(ts+7*3600*1000);
  const pad=n=>String(n).padStart(2,"0");
  return {y:d.getUTCFullYear(),m:pad(d.getUTCMonth()+1),day:pad(d.getUTCDate())};
}
function getRemainingMs(it,now=Date.now()){
  const ts=parsePublishTs(it?.publishAt);
  if(!ts)return 0;
  return ts-now;
}
function isItemScheduled(it,now=Date.now()){return getRemainingMs(it,now)>0;}
function formatCoolDown(ms){
  if(ms<=0)return "00:00:00";
  const totalSec=Math.floor(ms/1000);
  const days=Math.floor(totalSec/86400);
  const hrs=Math.floor((totalSec%86400)/3600);
  const mins=Math.floor((totalSec%3600)/60);
  const secs=totalSec%60;
  const pad=n=>String(n).padStart(2,"0");
  return days>0?`${days}วัน ${pad(hrs)}:${pad(mins)}:${pad(secs)}`:`${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}
function formatPublishThai(val){
  const ts=parsePublishTs(val);
  if(!ts)return "";
  return new Date(ts).toLocaleString("th-TH",{timeZone:"Asia/Bangkok",dateStyle:"medium",timeStyle:"short"})+" น.";
}
function processSchedules(){
  const now=Date.now();
  let changed=false;
  const released=[];
  db.items.forEach(it=>{
    const ts=parsePublishTs(it.publishAt);
    if(ts>0 && now>=ts && !it.announcedOnRelease){
      it.announcedOnRelease=true;
      changed=true;
      released.push(it);
      if(it.schedMode==="auto_announce"){
        db.announcements.unshift({
          id:"a"+Date.now()+"_"+it.id,
          title:`เปิดให้ดาวน์โหลดแล้ว: ${it.title}`,
          body:`ถึงเวลาตามที่ตั้งไว้แล้วครับ สามารถเข้าไปดูรายละเอียดและดาวน์โหลด ${it.title} ได้เลย`,
          img:getItemImages(it)[0]||"",
          date:new Date().toISOString().slice(0,10),
          pinned:false
        });
      }
    }
  });
  if(changed){
    save();
    scheduleRender();
    if(currentRoute()==="admin")renderAdminView();
    released.forEach(it=>toast(`🎉 ถึงเวลาลงแล้ว: ${it.title}`));
  }
}

function defaultDB(){
  return{settings:{...DEFAULT_SETTINGS},categories:JSON.parse(JSON.stringify(DEFAULT_CATS)),items:SEED_ITEMS.slice(),announcements:SEED_ANNS.slice(),keys:[],redeemed:{},keyLogs:[],downloads:[],reports:[]};
}
let dbCache=null;
function loadDB(){
  if(dbCache)return dbCache;
  try{
    const raw=localStorage.getItem(DB_KEY)||localStorage.getItem("figuraHub.db.v7")||localStorage.getItem("figuraHub.db.v6");
    if(raw){
      const d=JSON.parse(raw);
      dbCache={...defaultDB(),...d,settings:{...DEFAULT_SETTINGS,...(d.settings||{})},categories:(d.categories&&Object.keys(d.categories).length)?d.categories:JSON.parse(JSON.stringify(DEFAULT_CATS))};
      return dbCache;
    }
  }catch(_){}
  dbCache=defaultDB();return dbCache;
}
let db=loadDB();
// Serialize shared-site writes so rapid Admin edits cannot arrive out of order.
let cloudWriteQueue=Promise.resolve();
let cloudWriteVersion=0;
function save(){
  dbCache=db;
  const payload=JSON.stringify(db);
  localStorage.setItem(DB_KEY,payload);
  const version=++cloudWriteVersion;
  if(!window.FHCloud)return Promise.resolve(false);
  return window.FHCloud.ready.then(user=>{
    if(!window.FHCloud.isAdmin(user))throw new Error('ยังไม่ได้ยืนยันสิทธิ์ Admin กับ Google');
    cloudWriteQueue=cloudWriteQueue.catch(()=>{}).then(async()=>{
      const snapshot=JSON.parse(payload);
      // Site artwork must live in Firebase Storage, not inside the Firestore document.
      for(const key of ['favicon','heroImg']){
        const value=snapshot.settings && snapshot.settings[key];
        if(typeof value==='string' && value.startsWith('data:image/')){
          snapshot.settings[key]=await window.FHCloud.uploadDataUrl(value,'site-assets',key);
        }
      }
      await window.FHCloud.writeSiteData(snapshot);
      // Keep local cache aligned with the canonical URLs saved in Cloud.
      if(version===cloudWriteVersion){
        db.settings.favicon=snapshot.settings.favicon;
        db.settings.heroImg=snapshot.settings.heroImg;
        dbCache=db;
        localStorage.setItem(DB_KEY,JSON.stringify(db));
      }
      return version;
    });
    return cloudWriteQueue;
  }).catch(err=>{
    console.error('[Figura Hub] Cloud save failed:',err);
    toast('บันทึกไม่สำเร็จ: '+(err.message||'กรุณาตรวจสอบ Firebase Storage Rules'));
    return false;
  });
}

function loadProfile(){
  try{const p=JSON.parse(localStorage.getItem(PROFILE_KEY));if(p)return{id:"admin-local",name:"แอดมิน",email:"",avatar:"👑",photo:"",favorites:[],...p};}catch(_){}
  return{id:"admin-local",name:"แอดมิน",email:"",avatar:"👑",photo:"",favorites:[]};
}
let profile=loadProfile();
function saveProfile(){localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));}

let state={cat:"all",q:""};
const AVATARS=["👑","🐧","🐱","🐸","🦊","🐼","🐰","🎮"];

/* Custom Confirm */
let confirmCb=null;
function askConfirm(message,title="ยืนยันการทำรายการ"){
  return new Promise(resolve=>{
    $("confirmTitle").textContent=title;$("confirmMessage").textContent=message;
    $("confirmOverlay").classList.add("open");confirmCb=resolve;
  });
}
function closeConfirm(res){$("confirmOverlay").classList.remove("open");if(confirmCb){const fn=confirmCb;confirmCb=null;fn(res);}}
$("confirmOkBtn").addEventListener("click",()=>closeConfirm(true));
$("confirmCancelBtn").addEventListener("click",()=>closeConfirm(false));
$("confirmCloseX").addEventListener("click",()=>closeConfirm(false));
$("confirmOverlay").addEventListener("click",e=>{if(e.target===$("confirmOverlay"))closeConfirm(false);});

function fileToDataURL(file,maxW,cb){
  if(!file)return cb(null);
  const r=new FileReader();
  r.onload=()=>{const img=new Image();img.onload=()=>{let w=img.width,h=img.height;if(w>maxW){h=Math.round(h*maxW/w);w=maxW;}const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(img,0,0,w,h);cb(c.toDataURL("image/jpeg",0.86));};img.onerror=()=>cb(null);img.src=r.result;};
  r.onerror=()=>cb(null);r.readAsDataURL(file);
}

function buildFaviconDataURI(baseImg,colorMain,colorSoft){
  const c=document.createElement("canvas");c.width=64;c.height=64;const ctx=c.getContext("2d");
  const drawBadge=()=>{
    ctx.fillStyle="#2f3136";ctx.beginPath();ctx.arc(50,50,13,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#fff";ctx.font="bold 16px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("↓",50,51);
    return c.toDataURL("image/png");
  };
  if(baseImg){
    const img=new Image();img.crossOrigin="anonymous";
    img.onload=()=>{ctx.drawImage(img,0,0,64,64);$("siteFavicon").href=drawBadge();};
    img.onerror=()=>{ctx.fillStyle=colorMain;ctx.fillRect(0,0,64,64);$("siteFavicon").href=drawBadge();};
    img.src=baseImg;return baseImg;
  }
  const g=ctx.createLinearGradient(0,0,64,64);g.addColorStop(0,colorSoft);g.addColorStop(1,colorMain);
  ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(0,0,64,64,16);ctx.fill();
  ctx.fillStyle="#fff";ctx.font="32px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("🧩",32,33);
  return drawBadge();
}

/* Router (default -> admin) */
function currentRoute(){const h=(location.hash||"").replace(/^#\/?/,"");return h||"admin";}
function renderRoute(){
  const r=currentRoute();
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.dataset.view===r));
  document.querySelectorAll("[data-route]").forEach(el=>el.classList.toggle("active",el.dataset.route===r));
  localStorage.setItem(ROUTE_KEY,r);
  if(r==="admin")renderAdminView();
  if(r==="settings")renderSettingsPage();
  if(r==="profile")renderProfileView();
  if(r==="announcements")renderAnn();
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",renderRoute);
function getCat(k){return db.categories[k]||{label:k,emoji:"📁",c1:db.settings.colorSoft,c2:db.settings.colorMain};}

/* Renderers */
function renderSettings(){
  const s=db.settings;
  document.body.classList.toggle("theme-dark",s.theme==="dark");
  document.body.classList.add("is-admin");
  document.documentElement.style.setProperty("--pink-deep",s.colorMain||"#df6b84");
  document.documentElement.style.setProperty("--pink",s.colorSoft||"#ec8ea2");
  document.documentElement.style.setProperty("--pink-light",`color-mix(in srgb,${s.colorSoft||"#ec8ea2"} 42%,#ffffff)`);
  $("brandName").textContent=s.siteName;$("brandSub").textContent=s.tagline;
  $("heroTagText").textContent=s.heroTag;$("heroTitle").textContent=`${s.heroT1} ${s.heroT2}`;
  $("heroDesc").textContent=s.heroLead;$("catTitle").textContent=s.catTitle;$("annTitle").textContent=s.annTitle;
  $("footNote").textContent=s.footNote;$("footBrand").textContent=s.siteName;
  document.title=`${s.siteName} — โซนแอดมิน`;
  $("siteFavicon").href=buildFaviconDataURI(s.favicon,s.colorMain||"#df6b84",s.colorSoft||"#ec8ea2");
  $("siteLogoBox").innerHTML=(s.favicon?`<img src="${esc(s.favicon)}" alt="">`:"🧩")+'<span class="logo-dl-badge">↓</span>';
  const fSel=$("f_cat"),cur=fSel.value;
  fSel.innerHTML=Object.entries(db.categories).map(([k,c])=>`<option value="${esc(k)}">${esc(c.emoji)} ${esc(c.label)}</option>`).join("");
  if(cur&&db.categories[cur])fSel.value=cur;
}
function renderAccountHeader(){
  $("profAvatar").innerHTML=profile.photo?`<img src="${esc(profile.photo)}" alt="">`:esc(profile.avatar||"👑");
  $("profNameLabel").textContent=profile.name||"แอดมิน";
  const n=(profile.favorites||[]).length,b=$("favCount");
  b.textContent=n;b.classList.toggle("show",n>0);
  const unread=db.reports.some(r=>r.adminReply&&!r.seenByUser);
  $("reportNotifyDot").classList.toggle("show",unread);
}
function renderHome(){
  const it=db.items.find(x=>!x.locked&&!isItemScheduled(x))||db.items[0];
  $("heroArt").innerHTML=db.settings.heroImg?`<img src="${esc(db.settings.heroImg)}" alt="">`:`<span class="hero-emoji">${it?getCat(it.cat).emoji:"🧩"}</span>`;
  $("featuredGrid").innerHTML=db.items.slice(0,2).map(i=>{const c=getCat(i.cat),imgs=getItemImages(i);return `<button type="button" class="scene-card" data-open-detail="${i.id}"><div class="scene-thumb" style="background:linear-gradient(135deg,${c.c1},${c.c2})">${imgs[0]?`<img src="${esc(imgs[0])}" alt="">`:c.emoji}</div><div class="scene-name">${esc(i.title)}</div></button>`;}).join("");
  const palette=["color-mix(in srgb,var(--pink) 55%,#fff)","var(--pink)","var(--pink-deep)","var(--charcoal)","#475569","#64748b"];
  const keys=[["all",{label:"ทั้งหมด",emoji:"📂"}],...Object.entries(db.categories)];
  $("homeCatPills").innerHTML=keys.map(([k,c],idx)=>{const cnt=k==="all"?db.items.length:db.items.filter(x=>x.cat===k).length;return `<a class="cat-pill-row" style="background:${palette[idx%palette.length]};color:${idx===0?"#3b1f27":"#fff"}" href="#/catalog" data-jump-cat="${esc(k)}">${esc(c.emoji)} <span>${esc(c.label)}</span><span class="cnt">${cnt}</span></a>`;}).join("");
  const favCol=$("homeFavCol");
  favCol.innerHTML="";
  favCol.style.display="none";
  if(favCol.parentElement?.classList.contains("right-split"))favCol.parentElement.style.gridTemplateColumns="1fr";
  $("homeRecList").innerHTML=db.items.slice(0,3).map(i=>{
    const c=getCat(i.cat),imgs=getItemImages(i),rem=getRemainingMs(i);
    const sub=rem>0?`⏳ Cool Down ${formatCoolDown(rem)}`:`${c.label} · ${i.desc||""}`;
    return `<div class="item-mini-row" data-open-detail="${i.id}"><div class="item-mini-thumb" style="background:linear-gradient(135deg,${c.c1},${c.c2})">${imgs[0]?`<img src="${esc(imgs[0])}" alt="">`:c.emoji}</div><div class="item-mini-meta"><b>${esc(i.title)}</b><span>${esc(sub)}</span></div><button type="button" class="btn btn-soft btn-sm" data-open-detail="${i.id}">ดูรายละเอียด</button></div>`;
  }).join("");
}
function renderChips(){
  const counts={all:db.items.length};
  Object.keys(db.categories).forEach(k=>counts[k]=db.items.filter(i=>i.cat===k).length);
  let html=`<button class="chip ${state.cat==='all'?'active':''}" data-cat="all">ทั้งหมด <span class="n">${counts.all}</span></button>`;
  Object.entries(db.categories).forEach(([k,c])=>{html+=`<button class="chip ${state.cat===k?'active':''}" data-cat="${esc(k)}">${esc(c.emoji)} ${esc(c.label)} <span class="n">${counts[k]}</span></button>`;});
  $("chips").innerHTML=html;
  $("chips").querySelectorAll(".chip").forEach(b=>b.addEventListener("click",()=>{state.cat=b.dataset.cat;localStorage.setItem(UI_KEY,JSON.stringify(state));renderChips();renderCards();}));
}
function renderCards(){
  const q=state.q.trim().toLowerCase();
  const list=db.items.filter(i=>(state.cat==="all"||i.cat===state.cat)&&(!q||(i.title+(i.desc||"")).toLowerCase().includes(q)));
  $("resultCount").textContent=`พบ ${list.length} รายการ`;
  if(!list.length){$("cardGrid").innerHTML="";$("emptyState").style.display="block";return;}
  $("emptyState").style.display="none";
  const now=Date.now();
  $("cardGrid").innerHTML=list.map(i=>{
    const c=getCat(i.cat),unlocked=db.redeemed[i.id],fav=(profile.favorites||[]).includes(i.id),imgs=getItemImages(i);
    const dlCount=db.downloads.filter(d=>d.itemId===i.id).reduce((s,d)=>s+d.count,0);
    const rem=getRemainingMs(i,now);
    const isSched=rem>0;
    const statusBadge=isSched?`<span class="sched-badge">⏳ ${esc(formatCoolDown(rem))}</span>`:(i.locked?`<span class="lock-badge">🔒 คีย์</span>`:"");
    const action=isSched
      ?`<button class="dl-btn scheduled" data-open-detail="${i.id}">⏳ รอลง ${esc(formatCoolDown(rem))}</button>`
      :((i.locked&&!unlocked)?`<button class="dl-btn locked" data-lock="${i.id}">🔒 ใส่คีย์เพื่อดาวน์โหลด</button>`:`<button class="dl-btn" data-open-detail="${i.id}">📖 ดูรายละเอียด / โหลด (${dlCount})</button>`);
    return `<article class="card ${isSched?'is-scheduled':''}"><div class="cover" data-open-detail="${i.id}" style="background:linear-gradient(135deg,${c.c1},${c.c2})">${imgs[0]?`<img src="${esc(imgs[0])}" alt="">`:`<span class="cover-emoji">${esc(c.emoji)}</span>`}<button class="fav-btn" data-fav="${i.id}">${fav?"❤️":"🤍"}</button><span class="cat-badge">${esc(c.emoji)} ${esc(c.label)}</span>${imgs.length>1?`<span class="img-count-badge">🖼️ ${imgs.length}</span>`:""}${statusBadge}<span class="card-actions"><button data-edit="${i.id}">✏️</button><button data-del="${i.id}">🗑️</button></span></div><div class="card-body"><h3 data-open-detail="${i.id}">${esc(i.title)}</h3>${i.desc?`<p class="desc">${esc(i.desc)}</p>`:""}<div class="card-meta"><span>📅 ${esc(isSched?`ลง ${formatPublishThai(i.publishAt)}`:(i.date||""))}</span></div>${action}</div></article>`;
  }).join("");
  $("cardGrid").querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();openItem(b.dataset.edit);}));
  $("cardGrid").querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click",async e=>{e.stopPropagation();if(await askConfirm("ลบรายการนี้?")){db.items=db.items.filter(x=>x.id!==b.dataset.del);save();scheduleRender();toast("ลบรายการแล้ว");}}));
  $("cardGrid").querySelectorAll("[data-lock]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();openKeyGate(b.dataset.lock);}));
}

/* Detail & Gallery */
let activeDetailId=null,activeDetailImgIdx=0;
function openDetailModal(id){activeDetailId=id;activeDetailImgIdx=0;renderDetailModal();$("detailOverlay").classList.add("open");}
function renderDetailModal(){
  const it=db.items.find(x=>x.id===activeDetailId);if(!it)return;
  const c=getCat(it.cat),imgs=getItemImages(it),fav=(profile.favorites||[]).includes(it.id),unlocked=db.redeemed[it.id];
  const dlCount=db.downloads.filter(d=>d.itemId===it.id).reduce((s,d)=>s+d.count,0);
  const rem=getRemainingMs(it);
  $("detailTitle").textContent=it.title;
  const main=$("detailMainMedia");
  if(imgs.length){
    if(activeDetailImgIdx>=imgs.length)activeDetailImgIdx=0;
    main.innerHTML=`<img src="${esc(imgs[activeDetailImgIdx])}" alt="">`+(imgs.length>1?`<button type="button" class="gal-nav prev" id="galPrev">‹</button><button type="button" class="gal-nav next" id="galNext">›</button>`:"");
    if(imgs.length>1){
      $("galPrev").addEventListener("click",()=>{activeDetailImgIdx=(activeDetailImgIdx-1+imgs.length)%imgs.length;renderDetailModal();});
      $("galNext").addEventListener("click",()=>{activeDetailImgIdx=(activeDetailImgIdx+1)%imgs.length;renderDetailModal();});
    }
  }else{main.style.background=`linear-gradient(135deg,${c.c1},${c.c2})`;main.innerHTML=`<span style="color:#fff">${esc(c.emoji)}</span>`;}
  $("detailThumbs").innerHTML=imgs.length>1?imgs.map((u,idx)=>`<div class="detail-thumb ${idx===activeDetailImgIdx?'active':''}" data-thumb-idx="${idx}"><img src="${esc(u)}" alt=""></div>`).join(""):"";
  $("detailThumbs").querySelectorAll("[data-thumb-idx]").forEach(el=>el.addEventListener("click",()=>{activeDetailImgIdx=Number(el.dataset.thumbIdx);renderDetailModal();}));
  $("detailBadges").innerHTML=`<span class="badge-admin">${esc(c.emoji)} ${esc(c.label)}</span><span class="badge-admin">⬇️ ${dlCount} ครั้ง</span>`+(rem>0?`<span class="badge-sched">⏳ Cool Down ${esc(formatCoolDown(rem))} · ลง ${esc(formatPublishThai(it.publishAt))}</span>`:`<span class="badge-live">✓ พร้อมดาวน์โหลด</span>`);
  $("detailDesc").textContent=it.desc||"ไม่มีรายละเอียดเพิ่มเติม";
  $("detailFavBtn").textContent=fav?"❤️ บันทึกไว้แล้ว":"🤍 บันทึกไว้";
  if(rem>0){
    $("detailActionBox").innerHTML=`<button type="button" class="btn btn-dark" id="detailPublishNowBtn">⚡ ลงทันที</button><button type="button" class="btn btn-outline" id="detailEditSchedBtn">⏱️ แก้เวลา</button>`;
    $("detailPublishNowBtn").addEventListener("click",()=>publishItemNow(it.id));
    $("detailEditSchedBtn").addEventListener("click",()=>{$("detailOverlay").classList.remove("open");openItem(it.id);});
  }else{
    $("detailActionBox").innerHTML=(it.locked&&!unlocked)?`<button type="button" class="btn btn-dark" id="detailLockBtn">🔒 ใส่คีย์</button>`:`<a class="btn btn-pink" data-dl="${it.id}" href="${esc(it.url)}" target="_blank" rel="noopener">⬇️ ดาวน์โหลดไฟล์</a>`;
    if($("detailLockBtn"))$("detailLockBtn").addEventListener("click",()=>openKeyGate(it.id));
  }
}
$("detailFavBtn").addEventListener("click",()=>{if(activeDetailId){toggleFav(activeDetailId);renderDetailModal();}});

/* Reports */
$("detailReportBtn").addEventListener("click",()=>{const it=db.items.find(x=>x.id===activeDetailId);if(!it)return;$("r_itemTitle").value=it.title;$("r_message").value="";$("reportOverlay").classList.add("open");});
$("reportForm").addEventListener("submit",e=>{
  e.preventDefault();const it=db.items.find(x=>x.id===activeDetailId),msg=$("r_message").value.trim();if(!it||!msg)return;
  db.reports.unshift({id:"rep"+Date.now(),itemId:it.id,itemTitle:it.title,userName:profile.name||"ผู้ใช้งาน",message:msg,status:"open",adminReply:"",createdAt:nowThai(),seenByUser:true});
  save();$("reportOverlay").classList.remove("open");toast("ส่งแจ้งปัญหาแล้ว");
});

/* Announcements */
function renderAnn(){
  const list=db.announcements.slice().sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||b.date.localeCompare(a.date));
  $("annEmpty").style.display=list.length?"none":"block";
  $("annList").innerHTML=list.map(a=>`<article class="ann-card"><span class="ann-actions"><button data-aedit="${a.id}">✏️</button><button data-adel="${a.id}">🗑️</button></span><div class="ann-head"><h3>${esc(a.title)}</h3>${a.pinned?'<span class="pinned-tag">📌 ปักหมุด</span>':""}<span class="ann-date">🗓️ ${esc(a.date)}</span></div><p class="ann-body">${esc(a.body)}</p>${a.img?`<div class="ann-media"><img src="${esc(a.img)}" alt=""></div>`:""}</article>`).join("");
  $("annList").querySelectorAll("[data-aedit]").forEach(b=>b.addEventListener("click",()=>openAnn(b.dataset.aedit)));
  $("annList").querySelectorAll("[data-adel]").forEach(b=>b.addEventListener("click",async()=>{if(await askConfirm("ลบประกาศนี้?")){db.announcements=db.announcements.filter(x=>x.id!==b.dataset.adel);save();scheduleRender();toast("ลบประกาศแล้ว");}}));
}

/* Profile */
function renderProfileView(){
  let changed=false;db.reports.forEach(r=>{if(!r.seenByUser){r.seenByUser=true;changed=true;}});
  if(changed){save();renderAccountHeader();}
  $("p_name").value=profile.name||"";$("p_email").value=profile.email||"";
  $("p_imgUrl").value=profile.photo&&!profile.photo.startsWith("data:")?profile.photo:"";
  $("pfPreview").innerHTML=profile.photo?`<img src="${esc(profile.photo)}" alt="">`:esc(profile.avatar||"👑");
  $("avatarPick").innerHTML=AVATARS.map(a=>`<button type="button" class="av ${!profile.photo&&a===profile.avatar?'sel':''}" data-av="${a}">${a}</button>`).join("");
  $("avatarPick").querySelectorAll("[data-av]").forEach(b=>b.addEventListener("click",()=>{profile.photo="";profile.avatar=b.dataset.av;saveProfile();renderAccountHeader();renderProfileView();}));
  const totalDls=db.downloads.reduce((s,d)=>s+d.count,0);
  $("profStats").innerHTML=`<span class="badge-admin">โหมดแอดมินเปิดอยู่</span><span class="badge-admin">ดาวน์โหลด ${totalDls} ครั้ง</span>`;
  const rows=(profile.favorites||[]).map(id=>db.items.find(x=>x.id===id)).filter(Boolean);
  $("favNum").textContent=rows.length;
  $("profList").innerHTML=rows.length?rows.map(i=>{const c=getCat(i.cat),imgs=getItemImages(i);return `<div class="prof-row clickable" data-open-detail="${i.id}"><div class="prof-row-thumb">${imgs[0]?`<img src="${esc(imgs[0])}" alt="">`:c.emoji}</div><span class="grow">${esc(i.title)}</span><button type="button" class="btn btn-danger btn-sm" data-favdel="${i.id}">ลบ</button></div>`;}).join(""):`<p style="font-size:13px;color:var(--muted)">ยังไม่มีรายการที่บันทึก</p>`;
  $("profDownloads").innerHTML=db.downloads.length?db.downloads.map(d=>`<div class="prof-row clickable" data-open-detail="${d.itemId}"><span class="grow">${esc(d.itemTitle)}</span><b>${d.count} ครั้ง</b></div>`).join(""):`<p style="font-size:13px;color:var(--muted)">ยังไม่เคยดาวน์โหลด</p>`;
  $("profReports").innerHTML=db.reports.length?db.reports.map(r=>`<div class="report-bubble"><div class="report-bubble-head"><b>${esc(r.itemTitle)}</b><span class="status-pill ${r.status}">${r.status==='resolved'?'✓ แก้แล้ว':'⏳ รอตรวจสอบ'}</span><small style="color:var(--muted);margin-left:auto">${esc(r.createdAt)}</small></div><p style="font-size:13.5px">${esc(r.message)}</p>${r.adminReply?`<div class="admin-reply-box"><b>แอดมินตอบกลับ:</b> ${esc(r.adminReply)}</div>`:""}</div>`).join(""):`<p style="font-size:13px;color:var(--muted)">ยังไม่มีประวัติการแจ้งปัญหา</p>`;
}
$("p_name").addEventListener("input",e=>{profile.name=e.target.value;saveProfile();renderAccountHeader();});
$("p_email").addEventListener("change",e=>{profile.email=e.target.value.trim();saveProfile();});
$("p_imgUrl").addEventListener("change",e=>{profile.photo=e.target.value.trim();saveProfile();renderAccountHeader();renderProfileView();});
$("pfFile").addEventListener("change",e=>fileToDataURL(e.target.files[0],320,u=>{if(u){profile.photo=u;saveProfile();renderAccountHeader();renderProfileView();}}));
$("pfClearImg").addEventListener("click",()=>{profile.photo="";saveProfile();renderAccountHeader();renderProfileView();});
$("favClear").addEventListener("click",async()=>{if(await askConfirm("ล้างรายการที่บันทึก?")){profile.favorites=[];saveProfile();scheduleRender();renderProfileView();}});

function toggleFav(id){
  profile.favorites=profile.favorites||[];
  const idx=profile.favorites.indexOf(id);if(idx>=0)profile.favorites.splice(idx,1);else profile.favorites.push(id);
  saveProfile();scheduleRender();if(currentRoute()==="profile")renderProfileView();
}

/* Admin View */
function renderAdminView(){
  $("adminDash").style.display="block";
  renderScheduleQueue();renderAdminReports();renderManageItems();renderManageAnns();renderKeyList();renderActivitySummary();
}
function publishItemNow(id){
  const it=db.items.find(x=>x.id===id);if(!it)return;
  it.publishAt="";it.announcedOnRelease=true;
  save();scheduleRender();renderAdminView();
  if($("detailOverlay").classList.contains("open"))renderDetailModal();
  toast(`เผยแพร่ "${it.title}" แล้ว`);
}
function renderScheduleQueue(){
  const now=Date.now();
  const queued=db.items
    .filter(i=>getRemainingMs(i,now)>0)
    .sort((a,b)=>parsePublishTs(a.publishAt)-parsePublishTs(b.publishAt));
  $("schedQueueCount").textContent=`${queued.length} รายการรอลง`;
  if(!queued.length){
    $("adminScheduleQueue").innerHTML=`<p style="font-size:13px;color:var(--muted)">ยังไม่มี Add-on ที่ตั้งเวลาไว้ — กด「＋ เพิ่มรายการ」หรือ「แก้ไข」เพื่อตั้งเวลาลงและนับ Cool Down ได้เลย</p>`;
    return;
  }
  $("adminScheduleQueue").innerHTML=queued.map(i=>{
    const c=getCat(i.cat),rem=getRemainingMs(i,now);
    return `<div class="queue-row">
      <div style="min-width:0;flex:1">
        <b>${esc(c.emoji)} ${esc(i.title)}</b>
        <span>กำหนดลง: ${esc(formatPublishThai(i.publishAt))} · ${i.schedMode==="auto_announce"?"ประกาศอัตโนมัติ":"นับ Cool Down"}</span>
      </div>
      <span class="queue-cd">⏳ ${esc(formatCoolDown(rem))}</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" class="btn btn-dark btn-sm" data-qnow="${i.id}">ลงทันที</button>
        <button type="button" class="btn btn-outline btn-sm" data-qedit="${i.id}">แก้เวลา</button>
        <button type="button" class="btn btn-danger btn-sm" data-qcancel="${i.id}">ยกเลิกเวลา</button>
      </div>
    </div>`;
  }).join("");
  $("adminScheduleQueue").querySelectorAll("[data-qnow]").forEach(b=>b.addEventListener("click",()=>publishItemNow(b.dataset.qnow)));
  $("adminScheduleQueue").querySelectorAll("[data-qedit]").forEach(b=>b.addEventListener("click",()=>openItem(b.dataset.qedit)));
  $("adminScheduleQueue").querySelectorAll("[data-qcancel]").forEach(b=>b.addEventListener("click",()=>{
    const it=db.items.find(x=>x.id===b.dataset.qcancel);
    if(!it)return;
    it.publishAt="";it.announcedOnRelease=false;
    save();scheduleRender();renderAdminView();toast("ยกเลิกการตั้งเวลาแล้ว");
  }));
}
function renderAdminReports(){
  $("adminReportCount").textContent=`${db.reports.length} รายการ`;
  $("adminReportList").innerHTML=db.reports.length?db.reports.map(r=>`<div class="report-bubble"><div class="report-bubble-head"><b>${esc(r.userName)} · ${esc(r.itemTitle)}</b><span class="status-pill ${r.status}">${r.status==='resolved'?'✓ แก้แล้ว':'⏳ รอตรวจสอบ'}</span><small style="color:var(--muted);margin-left:auto">${esc(r.createdAt)}</small></div><p style="font-size:13.5px;margin-bottom:8px">${esc(r.message)}</p><div class="file-row"><input type="text" data-rep-input="${r.id}" value="${esc(r.adminReply||"")}" placeholder="ตอบกลับผู้ใช้…" style="flex:1;padding:7px 11px;border:1.5px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)"><select data-rep-status="${r.id}" style="padding:7px 10px;border:1.5px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)"><option value="open" ${r.status!=='resolved'?'selected':''}>⏳ รอตรวจสอบ</option><option value="resolved" ${r.status==='resolved'?'selected':''}>✓ แก้แล้ว</option></select><button type="button" class="btn btn-pink btn-sm" data-rep-save="${r.id}">บันทึก</button><button type="button" class="btn btn-danger btn-sm" data-rep-del="${r.id}">ลบ</button></div></div>`).join(""):`<p style="font-size:13px;color:var(--muted)">ยังไม่มีการแจ้งปัญหา</p>`;
  $("adminReportList").querySelectorAll("[data-rep-save]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.repSave,rep=db.reports.find(x=>x.id===id);if(!rep)return;rep.adminReply=document.querySelector(`[data-rep-input="${id}"]`).value.trim();rep.status=document.querySelector(`[data-rep-status="${id}"]`).value;rep.seenByUser=false;save();renderAdminReports();renderAccountHeader();toast("บันทึกคำตอบกลับแล้ว");}));
  $("adminReportList").querySelectorAll("[data-rep-del]").forEach(b=>b.addEventListener("click",async()=>{if(await askConfirm("ลบรายการแจ้งปัญหานี้?")){db.reports=db.reports.filter(x=>x.id!==b.dataset.repDel);save();renderAdminReports();}}));
}
function renderManageItems(){
  const now=Date.now();
  $("manageCount").textContent=`${db.items.length} รายการ`;
  $("manageItems").innerHTML=db.items.map(i=>{
    const c=getCat(i.cat),dl=db.downloads.filter(d=>d.itemId===i.id).reduce((s,d)=>s+d.count,0),rem=getRemainingMs(i,now);
    const schedInfo=rem>0?` · ⏳ ${formatCoolDown(rem)}`:"";
    return `<div class="m-row"><span class="m-thumb" style="background:linear-gradient(135deg,${c.c1},${c.c2})">${c.emoji}</span><div class="m-meta"><b>${esc(i.title)}</b><span>${esc(c.label)} · โหลด ${dl} · รูป ${getItemImages(i).length}${esc(schedInfo)}</span></div><button class="btn btn-outline btn-sm" data-medit="${i.id}">แก้ไข</button><button class="btn btn-danger btn-sm" data-mdel="${i.id}">ลบ</button></div>`;
  }).join("");
  $("manageItems").querySelectorAll("[data-medit]").forEach(b=>b.addEventListener("click",()=>openItem(b.dataset.medit)));
  $("manageItems").querySelectorAll("[data-mdel]").forEach(b=>b.addEventListener("click",async()=>{if(await askConfirm("ลบรายการนี้?")){db.items=db.items.filter(x=>x.id!==b.dataset.mdel);save();scheduleRender();renderAdminView();}}));
}
function renderManageAnns(){
  $("manageAnns").innerHTML=db.announcements.map(a=>`<div class="m-row"><span class="m-thumb" style="background:var(--pink-deep)">📣</span><div class="m-meta"><b>${esc(a.title)}</b><span>${esc(a.date)}</span></div><button class="btn btn-outline btn-sm" data-aedit2="${a.id}">แก้ไข</button><button class="btn btn-danger btn-sm" data-adel2="${a.id}">ลบ</button></div>`).join("");
  $("manageAnns").querySelectorAll("[data-aedit2]").forEach(b=>b.addEventListener("click",()=>openAnn(b.dataset.aedit2)));
  $("manageAnns").querySelectorAll("[data-adel2]").forEach(b=>b.addEventListener("click",async()=>{if(await askConfirm("ลบประกาศนี้?")){db.announcements=db.announcements.filter(x=>x.id!==b.dataset.adel2);save();scheduleRender();renderAdminView();}}));
}
function renderKeyList(){
  $("keyList").innerHTML=db.keys.length?db.keys.map(k=>{const uses=db.keyLogs.filter(l=>l.key===k.key).reduce((s,l)=>s+l.count,0);return `<div class="key-row"><code>${esc(k.key)}</code><span>${esc(k.note||"")}</span>${uses?`<span class="used">ใช้ ${uses}</span>`:""}<span style="flex:1"></span><button type="button" class="btn btn-danger btn-sm" data-kdel="${esc(k.key)}">ลบ</button></div>`;}).join(""):`<div style="font-size:12.5px;color:var(--muted)">ยังไม่มีคีย์</div>`;
  $("keyList").querySelectorAll("[data-kdel]").forEach(b=>b.addEventListener("click",()=>{db.keys=db.keys.filter(k=>k.key!==b.dataset.kdel);save();renderKeyList();}));
}
$("keyAddBtn").addEventListener("click",()=>{const k=$("newKey").value.trim(),note=$("newKeyNote").value.trim();if(!k)return toast("พิมพ์คีย์ก่อน");db.keys.push({key:k,note});save();$("newKey").value="";$("newKeyNote").value="";renderKeyList();toast("เพิ่มคีย์แล้ว");});
function renderActivitySummary(){$("adminActivitySummary").innerHTML=db.keyLogs.length?db.keyLogs.slice(0,5).map(l=>`<div class="m-row"><div class="m-meta"><b>${esc(l.userName)} · <code>${esc(l.key)}</code></b><span>${esc(l.itemTitle)} · ${l.count} ครั้ง</span></div></div>`).join(""):`<p style="font-size:12.5px;color:var(--muted)">ยังไม่มีประวัติคีย์</p>`;}
function openHistoryDialog(){$("dialogKeyLogs").innerHTML=db.keyLogs.length?db.keyLogs.map(l=>`<div class="key-row"><b>${esc(l.userName)}</b> <code>${esc(l.key)}</code> <span>${esc(l.itemTitle)}</span> <span class="used">${l.count}</span></div>`).join(""):`<p style="font-size:13px;color:var(--muted)">ไม่มีข้อมูล</p>`;$("dialogDownloadLogs").innerHTML=db.downloads.length?db.downloads.map(d=>`<div class="key-row"><b>${esc(d.userName)}</b> <span>${esc(d.itemTitle)}</span> <span class="used">${d.count}</span></div>`).join(""):`<p style="font-size:13px;color:var(--muted)">ไม่มีข้อมูล</p>`;$("historyOverlay").classList.add("open");}
$("openHistoryDialogBtn").addEventListener("click",openHistoryDialog);$("openHistoryDialogBtn2").addEventListener("click",openHistoryDialog);
$("clearLogsBtn").addEventListener("click",async()=>{if(await askConfirm("ล้างประวัติทั้งหมด?")){db.keyLogs=[];db.downloads=[];save();scheduleRender();renderAdminView();openHistoryDialog();}});

/* Settings Page */
let favImgData=null,heroImgData=null;
function renderCatManager(){
  $("catManagerList").innerHTML=Object.entries(db.categories).map(([k,c])=>`<div class="key-row"><code>${esc(k)}</code> <span>${esc(c.emoji)} <b>${esc(c.label)}</b></span><span style="flex:1"></span><button type="button" class="btn btn-danger btn-sm" data-catdel="${esc(k)}">ลบหมวดนี้</button></div>`).join("");
  $("catManagerList").querySelectorAll("[data-catdel]").forEach(b=>b.addEventListener("click",async()=>{const k=b.dataset.catdel;if(Object.keys(db.categories).length<=1)return toast("ต้องมีอย่างน้อย 1 หมวด");if(await askConfirm(`ลบหมวด "${db.categories[k].label}"?`)){delete db.categories[k];save();scheduleRender();renderCatManager();}}));
}
$("addCatBtn").addEventListener("click",()=>{const id=$("newCatId").value.trim().toLowerCase().replace(/[^a-z0-9_-]/g,""),label=$("newCatLabel").value.trim(),emoji=$("newCatEmoji").value.trim()||"📁";if(!id||!label)return toast("กรอกรหัสและชื่อหมวด");if(db.categories[id])return toast("รหัสซ้ำ");db.categories[id]={label,emoji,c1:db.settings.colorSoft,c2:db.settings.colorMain};save();$("newCatId").value="";$("newCatLabel").value="";$("newCatEmoji").value="";scheduleRender();renderCatManager();toast("เพิ่มหมวดหมู่แล้ว");});
function renderSettingsPage(){
  const s=db.settings;favImgData=null;heroImgData=null;
  $("s_siteName").value=s.siteName;$("s_tagline").value=s.tagline;
  $("s_theme").value=s.theme||"light";$("s_colorMain").value=s.colorMain||"#df6b84";$("s_colorSoft").value=s.colorSoft||"#ec8ea2";
  $("s_favUrl").value=s.favicon&&!s.favicon.startsWith("data:")?s.favicon:"";$("s_heroUrl").value=s.heroImg&&!s.heroImg.startsWith("data:")?s.heroImg:"";
  $("s_favPreview").classList.toggle("show",!!s.favicon);$("s_favPreview").innerHTML=s.favicon?`<img src="${esc(s.favicon)}" alt="">`:"";
  $("s_heroPreview").classList.toggle("show",!!s.heroImg);$("s_heroPreview").innerHTML=s.heroImg?`<img src="${esc(s.heroImg)}" alt="">`:"";
  $("s_heroTag").value=s.heroTag;$("s_heroT1").value=s.heroT1;$("s_heroT2").value=s.heroT2;$("s_heroLead").value=s.heroLead;$("s_catTitle").value=s.catTitle;$("s_annTitle").value=s.annTitle;$("s_footNote").value=s.footNote;
  renderCatManager();
}
$("s_favFile").addEventListener("change",e=>fileToDataURL(e.target.files[0],128,u=>{favImgData=u;$("s_favPreview").classList.toggle("show",!!u);$("s_favPreview").innerHTML=u?`<img src="${u}" alt="">`:"";}));
$("s_heroFile").addEventListener("change",e=>fileToDataURL(e.target.files[0],1000,u=>{heroImgData=u;$("s_heroPreview").classList.toggle("show",!!u);$("s_heroPreview").innerHTML=u?`<img src="${u}" alt="">`:"";}));
$("settingsPageForm").addEventListener("submit",e=>{
  e.preventDefault();const s=db.settings;
  s.siteName=$("s_siteName").value.trim()||s.siteName;s.tagline=$("s_tagline").value.trim();
  s.theme=$("s_theme").value;s.colorMain=$("s_colorMain").value;s.colorSoft=$("s_colorSoft").value;
  s.favicon=favImgData||$("s_favUrl").value.trim()||s.favicon;s.heroImg=heroImgData||$("s_heroUrl").value.trim()||s.heroImg;
  s.heroTag=$("s_heroTag").value.trim();s.heroT1=$("s_heroT1").value.trim();s.heroT2=$("s_heroT2").value.trim();
  s.heroLead=$("s_heroLead").value.trim();s.catTitle=$("s_catTitle").value.trim();s.annTitle=$("s_annTitle").value.trim();s.footNote=$("s_footNote").value.trim();
  save().then(ok=>{scheduleRender();if(ok!==false)toast("บันทึกการตั้งค่าและซิงก์ไปยังผู้ใช้ทุกคนแล้ว");});
});
$("settingsReset").addEventListener("click",async()=>{if(await askConfirm("คืนค่าการตั้งค่าทั้งหมด?")){db.settings={...DEFAULT_SETTINGS};db.categories=JSON.parse(JSON.stringify(DEFAULT_CATS));save();scheduleRender();renderSettingsPage();toast("คืนค่าแล้ว");}});

/* Item & Announcement Forms */
let formGallery=[],annImgData=null;
function updateSchedulePreview(){
  const enabled=$("f_schedEnabled").checked;
  $("f_schedWrap").style.display=enabled?"flex":"none";
  if(!enabled)return;
  const val=$("f_publishAt").value;
  const ts=parsePublishTs(val);
  if(!ts){$("f_schedPreview").textContent="เลือกวันเวลาเพื่อดู Cool Down";return;}
  const diff=ts-Date.now();
  if(diff<=0){
    $("f_schedPreview").textContent="เวลาที่เลือกผ่านไปแล้ว — บันทึกแล้วจะลงทันที";
  }else{
    $("f_schedPreview").textContent=`⏳ Cool Down เหลือ ${formatCoolDown(diff)} (ลง ${formatPublishThai(val)})`;
  }
}
function renderFormGallery(){
  $("f_galleryPreview").innerHTML=formGallery.map((url,idx)=>`<div class="gallery-edit-item">${idx===0?'<span class="cover-pill">หน้าปก</span>':''}<img src="${esc(url)}" alt=""><div class="gallery-edit-controls"><button type="button" data-mv-left="${idx}">◀</button><button type="button" data-rm-img="${idx}">✕</button><button type="button" data-mv-right="${idx}">▶</button></div></div>`).join("");
  $("f_galleryPreview").querySelectorAll("[data-rm-img]").forEach(b=>b.addEventListener("click",()=>{formGallery.splice(Number(b.dataset.rmImg),1);renderFormGallery();}));
  $("f_galleryPreview").querySelectorAll("[data-mv-left]").forEach(b=>b.addEventListener("click",()=>{const i=Number(b.dataset.mvLeft);if(i>0){[formGallery[i-1],formGallery[i]]=[formGallery[i],formGallery[i-1]];renderFormGallery();}}));
  $("f_galleryPreview").querySelectorAll("[data-mv-right]").forEach(b=>b.addEventListener("click",()=>{const i=Number(b.dataset.mvRight);if(i<formGallery.length-1){[formGallery[i+1],formGallery[i]]=[formGallery[i],formGallery[i+1]];renderFormGallery();}}));
}
function openItem(id){
  renderSettings();const it=db.items.find(x=>x.id===id);formGallery=it?getItemImages(it).slice():[];
  $("formTitle").textContent=it?"แก้ไขรายการ":"เพิ่มรายการใหม่";$("f_id").value=it?it.id:"";$("f_title").value=it?it.title:"";
  $("f_cat").value=it&&db.categories[it.cat]?it.cat:Object.keys(db.categories)[0];$("f_locked").checked=it?!!it.locked:false;
  $("f_hintWrap").style.display=(it&&it.locked)?"block":"none";$("f_keyhint").value=it?(it.keyHint||""):"";
  const hasFutureSched=it&&getRemainingMs(it)>0;
  $("f_schedEnabled").checked=!!hasFutureSched;
  $("f_publishAt").value=hasFutureSched?toBangkokDatetimeLocal(parsePublishTs(it.publishAt)):toBangkokDatetimeLocal(Date.now()+3600*1000);
  $("f_schedMode").value=(it&&it.schedMode)||"countdown_lock";
  updateSchedulePreview();
  $("f_desc").value=it?(it.desc||""):"";
  $("f_url").value=it?it.url:"";$("f_files").value="";$("f_imgUrlAdd").value="";renderFormGallery();$("formOverlay").classList.add("open");
}
$("addBtn").addEventListener("click",()=>openItem(null));$("addBtn2").addEventListener("click",()=>openItem(null));
$("f_locked").addEventListener("change",()=>{$("f_hintWrap").style.display=$("f_locked").checked?"block":"none";});
$("f_schedEnabled").addEventListener("change",updateSchedulePreview);
$("f_publishAt").addEventListener("change",updateSchedulePreview);
document.querySelectorAll("[data-sched-preset]").forEach(btn=>btn.addEventListener("click",()=>{
  const hm=btn.dataset.schedPreset;
  const now=Date.now();
  let p=getBangkokDateParts(now);
  let targetTs=Date.parse(`${p.y}-${p.m}-${p.day}T${hm}:00+07:00`);
  if(targetTs<=now)targetTs+=86400*1000;
  $("f_publishAt").value=toBangkokDatetimeLocal(targetTs);
  updateSchedulePreview();
}));
document.querySelectorAll("[data-sched-plus]").forEach(btn=>btn.addEventListener("click",()=>{
  const sec=Number(btn.dataset.schedPlus)||3600;
  $("f_publishAt").value=toBangkokDatetimeLocal(Date.now()+sec*1000);
  updateSchedulePreview();
}));
$("f_publishNowBtn").addEventListener("click",()=>{
  $("f_schedEnabled").checked=false;
  $("f_publishAt").value="";
  updateSchedulePreview();
  toast("ตั้งเป็นลงทันทีแล้ว");
});
$("itemForm").addEventListener("submit",e=>{
  e.preventDefault();
  const schedEnabled=$("f_schedEnabled").checked;
  const rawPub=$("f_publishAt").value.trim();
  const pubTs=schedEnabled?parsePublishTs(rawPub):0;
  const isFuture=schedEnabled&&pubTs>Date.now();
  const data={
    title:$("f_title").value.trim(),cat:$("f_cat").value,locked:$("f_locked").checked,keyHint:$("f_keyhint").value.trim(),
    desc:$("f_desc").value.trim(),url:$("f_url").value.trim(),images:formGallery.slice(),img:formGallery[0]||"",
    publishAt:isFuture?rawPub:"",schedMode:$("f_schedMode").value||"countdown_lock",announcedOnRelease:!isFuture
  };
  const id=$("f_id").value;
  if(id)Object.assign(db.items.find(x=>x.id===id),data);
  else db.items.unshift({id:"i"+Date.now(),date:new Date().toISOString().slice(0,10),...data});
  save();$("formOverlay").classList.remove("open");scheduleRender();renderAdminView();
  toast(isFuture?`ตั้งเวลาลงและเริ่มนับ Cool Down แล้ว (${formatCoolDown(pubTs-Date.now())})`:"บันทึกรายการแล้ว");
});

function openAnn(id){const a=db.announcements.find(x=>x.id===id);annImgData=null;$("annFormTitle").textContent=a?"แก้ไขประกาศ":"ประกาศใหม่";$("a_id").value=a?a.id:"";$("a_title").value=a?a.title:"";$("a_body").value=a?a.body:"";$("a_img").value=a&&a.img&&!a.img.startsWith("data:")?a.img:"";$("a_pinned").checked=a?!!a.pinned:false;$("a_file").value="";const pv=$("a_preview");pv.classList.toggle("show",!!(a&&a.img));pv.innerHTML=(a&&a.img)?`<img src="${esc(a.img)}" alt="">`:"";$("annOverlay").classList.add("open");}
$("annAddBtn").addEventListener("click",()=>openAnn(null));$("annAddBtn2").addEventListener("click",()=>openAnn(null));
$("a_file").addEventListener("change",e=>fileToDataURL(e.target.files[0],960,u=>{annImgData=u;const pv=$("a_preview");pv.classList.toggle("show",!!u);pv.innerHTML=u?`<img src="${u}" alt="">`:"";}));
$("annForm").addEventListener("submit",e=>{e.preventDefault();const data={title:$("a_title").value.trim(),body:$("a_body").value.trim(),img:annImgData||$("a_img").value.trim(),pinned:$("a_pinned").checked};const id=$("a_id").value;if(id)Object.assign(db.announcements.find(x=>x.id===id),data);else db.announcements.unshift({id:"a"+Date.now(),date:new Date().toISOString().slice(0,10),...data});save();$("annOverlay").classList.remove("open");scheduleRender();renderAdminView();toast("บันทึกประกาศแล้ว");});

/* Key & Export/Import */
let pendingItemId=null;
function openKeyGate(id){pendingItemId=id;const it=db.items.find(x=>x.id===id);$("keyItemLabel").textContent=`รายการ: ${it?it.title:""}`;$("keyHintText").textContent=it?.keyHint||"";$("keyInput").value="";$("keyErr").classList.remove("show");$("keyOverlay").classList.add("open");}
$("keyForm").addEventListener("submit",e=>{e.preventDefault();const val=$("keyInput").value.trim(),hit=db.keys.find(k=>k.key===val);if(hit){db.redeemed[pendingItemId]={key:val,at:new Date().toISOString()};const ex=db.keyLogs.find(l=>l.key===val&&l.itemId===pendingItemId);if(ex)ex.count+=1;else db.keyLogs.push({key:val,itemId:pendingItemId,itemTitle:db.items.find(x=>x.id===pendingItemId)?.title||"",userName:profile.name||"แอดมิน",count:1});save();scheduleRender();renderAdminView();if($("detailOverlay").classList.contains("open"))renderDetailModal();$("keyOverlay").classList.remove("open");toast("ปลดล็อกแล้ว");}else $("keyErr").classList.add("show");});
$("exportBtn").addEventListener("click",()=>{const b=new Blob([JSON.stringify(db,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="figura-hub-data.json";a.click();URL.revokeObjectURL(a.href);});
$("importBtn").addEventListener("click",()=>$("fileInput").click());
$("fileInput").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.items))throw 0;db={...defaultDB(),...d,settings:{...DEFAULT_SETTINGS,...(d.settings||{})}};save();scheduleRender();renderAdminView();toast("นำเข้าแล้ว");}catch(_){toast("ไฟล์ไม่ถูกต้อง");}};r.readAsText(f);e.target.value="";});

/* Events & RAF Render */
document.addEventListener("click",e=>{
  const favdel=e.target.closest("[data-favdel]");if(favdel){e.preventDefault();e.stopPropagation();toggleFav(favdel.dataset.favdel);return;}
  const fav=e.target.closest("[data-fav]");if(fav){e.preventDefault();e.stopPropagation();toggleFav(fav.dataset.fav);return;}
  const jc=e.target.closest("[data-jump-cat]");if(jc){state.cat=jc.dataset.jumpCat;localStorage.setItem(UI_KEY,JSON.stringify(state));renderChips();renderCards();return;}
  const od=e.target.closest("[data-open-detail]");if(od){e.preventDefault();openDetailModal(od.dataset.openDetail);return;}
  const dl=e.target.closest("[data-dl]");if(dl){const it=db.items.find(x=>x.id===dl.dataset.dl);if(it){if(isItemScheduled(it)){e.preventDefault();toast("รายการนี้อยู่ระหว่างนับ Cool Down");return;}const ex=db.downloads.find(d=>d.itemId===it.id);if(ex)ex.count+=1;else db.downloads.push({itemId:it.id,itemTitle:it.title,userName:profile.name||"แอดมิน",count:1});save();scheduleRender();}}
});
$("searchInput").addEventListener("input",()=>{state.q=$("searchInput").value;localStorage.setItem(UI_KEY,JSON.stringify(state));renderCards();});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest(".overlay").classList.remove("open")));
document.querySelectorAll(".overlay").forEach(ov=>ov.addEventListener("click",e=>{if(e.target===ov&&ov.id!=="confirmOverlay")ov.classList.remove("open");}));

let toastTimer;function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2200);}

let rafPending=false;
function scheduleRender(){
  if(rafPending)return;rafPending=true;
  requestAnimationFrame(()=>{rafPending=false;renderSettings();renderAccountHeader();renderHome();renderChips();renderCards();renderAnn();});
}
try{const u=JSON.parse(localStorage.getItem(UI_KEY));if(u){state.cat=u.cat||"all";state.q=u.q||"";$("searchInput").value=state.q;}}catch(_){}
processSchedules();
scheduleRender();
updateThaiClock();
// Load the shared Cloud Firestore document before accepting remote updates.
window.FHCloud.ready.then(async user=>{
  if(!user){ location.replace('index.html'); return; }
  if(!window.FHCloud.isAdmin(user)){ alert('บัญชี Google นี้ไม่มีสิทธิ์เข้าใช้งาน Admin'); location.replace('general.html'); return; }
  try{
    const remote=await window.FHCloud.readSiteData();
    if(remote && Array.isArray(remote.items)){
      db={...defaultDB(),...remote,settings:{...DEFAULT_SETTINGS,...(remote.settings||{})}};
      dbCache=db; localStorage.setItem(DB_KEY,JSON.stringify(db));
    }else{
      await window.FHCloud.writeSiteData(db);
    }
    scheduleRender(); renderRoute();
    window.FHCloud.watchSiteData(remote=>{
      if(!remote || !Array.isArray(remote.items))return;
      db={...defaultDB(),...remote,settings:{...DEFAULT_SETTINGS,...(remote.settings||{})}};
      dbCache=db; localStorage.setItem(DB_KEY,JSON.stringify(db));
      scheduleRender(); if(currentRoute()==='settings')renderSettingsPage(); if(currentRoute()==='admin')renderAdminView();
    },err=>console.error('[Figura Hub] Cloud listener:',err));
  }catch(err){console.error(err);toast('เชื่อมต่อ Cloud ไม่สำเร็จ: '+(err.message||''));}
});
setInterval(()=>{
  updateThaiClock();
  processSchedules();
  if($("formOverlay").classList.contains("open"))updateSchedulePreview();
  if($("detailOverlay").classList.contains("open")&&activeDetailId){
    const it=db.items.find(x=>x.id===activeDetailId);
    if(it&&getRemainingMs(it)>0)renderDetailModal();
  }
  const r=currentRoute();
  if(r==="admin")renderScheduleQueue();
  if(r==="catalog")renderCards();
  if(r==="home")renderHome();
},1000);
if(!location.hash)location.hash="#/home";
renderRoute();
