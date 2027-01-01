
        (function checkAccess() {
            if (!sessionStorage.getItem('visited_index')) {
                alert('กรุณาเริ่มต้นเข้าใช้งานจากหน้าแรกก่อนครับ');
                window.location.href = 'index.html';
            }
        })();
    
;

const DB_KEY="figuraHub.db.v8", PROFILE_KEY="figuraHub.profile.v3", ROUTE_KEY="figuraHub.userRoute.v1", UI_KEY="figuraHub.userUi.v1";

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
  catTitle:"คลังดาวน์โหลด",annTitle:"ประกาศข่าวสาร",footNote:"เชื่อมต่อการตั้งค่ากับหน้าแอดมินอัตโนมัติ"
};
const SEED_ITEMS=[
  {id:"s1",cat:"addon",title:"Better Combat — ต่อสู้สไตล์แอ็กชัน",desc:"มอดปรับระบบต่อสู้ให้ลื่นไหล มีคอมโบและท่าทางใหม่ ๆ",url:"https://modrinth.com/mod/better-combat",img:"",images:[],date:"2026-12-28",locked:false,keyHint:""},
  {id:"s2",cat:"pack",title:"Faithful 32x — เท็กซ์เจอร์ชัดเหมือนเดิม",desc:"แพ็กเท็กซ์เจอร์ความละเอียด 32x คมชัดทุกบล็อก",url:"https://modrinth.com/resourcepack/faithful-32x",img:"",images:[],date:"2026-12-26",locked:false,keyHint:""},
  {id:"s3",cat:"figura",title:"Figura Default Avatar — อวตารเริ่มต้น",desc:"อวตารพื้นฐานพร้อมแอนิเมชันวิ่ง/กระโดด",url:"https://wiki.figura.moe/",img:"",images:[],date:"2026-12-24",locked:false,keyHint:""},
  {id:"s4",cat:"map",title:"Skyblock Classic — แมพเกาะลอยฟ้า",desc:"แผนที่เอาชีวิตรอดบนเกาะลอยฟ้าพร้อมภารกิจ",url:"https://www.minecraftmaps.com/",img:"",images:[],date:"2026-12-23",locked:false,keyHint:""},
  {id:"s5",cat:"skin",title:"NameMC — ค้นหาสกินและผู้เล่น",desc:"ค้นสกินยอดนิยมและดาวน์โหลดสกิน",url:"https://namemc.com/skins",img:"",images:[],date:"2026-12-22",locked:false,keyHint:""}
];
const SEED_ANNS=[
  {id:"a1",title:"ยินดีต้อนรับสู่หน้าผู้ใช้ทั่วไป",body:"หน้านี้รับข้อมูลและธีมจากหน้าแอดมินผ่านฐานข้อมูลกลาง Cloud Firestore แบบเรียลไทม์ครับ",img:"",date:"2026-12-31",pinned:true}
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
  el.textContent=`${datePart} · ${timePart} น.`;
}
function getItemImages(it){return Array.isArray(it.images)&&it.images.length?it.images.filter(Boolean):(it.img?[it.img]:[]);}

function defaultDB(){
  return{settings:{...DEFAULT_SETTINGS},categories:JSON.parse(JSON.stringify(DEFAULT_CATS)),items:SEED_ITEMS.slice(),announcements:SEED_ANNS.slice(),keys:[],redeemed:{},keyLogs:[],downloads:[],reports:[]};
}
let dbCache=null;
function loadDB(force=false){
  if(dbCache&&!force)return dbCache;
  try{
    const raw=localStorage.getItem(DB_KEY);
    if(raw){
      const d=JSON.parse(raw);
      dbCache={...defaultDB(),...d,settings:{...DEFAULT_SETTINGS,...(d.settings||{})},categories:(d.categories&&Object.keys(d.categories).length)?d.categories:JSON.parse(JSON.stringify(DEFAULT_CATS))};
      return dbCache;
    }
  }catch(_){}
  dbCache=defaultDB();return dbCache;
}
let db=loadDB(true);
function save(){dbCache=db;localStorage.setItem(DB_KEY,JSON.stringify(db));}

function loadProfile(){
  try{const p=JSON.parse(localStorage.getItem(PROFILE_KEY));if(p)return{id:"user-local",name:"ผู้ใช้งาน",email:"",avatar:"🐧",photo:"",favorites:[],...p};}catch(_){}
  return{id:"user-local",name:"ผู้ใช้งาน",email:"",avatar:"🐧",photo:"",favorites:[]};
}
let profile=loadProfile();
function saveProfile(){localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));}

let state={cat:"all",q:""};
const AVATARS=["🐧","🐱","🐸","🦊","🐼","🐰","🎮","👑"];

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

function currentRoute(){const h=(location.hash||"").replace(/^#\/?/,"");return h||"home";}
function renderRoute(){
  const r=currentRoute();
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.dataset.view===r));
  document.querySelectorAll("[data-route]").forEach(el=>el.classList.toggle("active",el.dataset.route===r));
  localStorage.setItem(ROUTE_KEY,r);
  if(r==="profile")renderProfileView();
  if(r==="announcements")renderAnn();
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",renderRoute);
function getCat(k){return db.categories[k]||{label:k,emoji:"📁",c1:db.settings.colorSoft,c2:db.settings.colorMain};}

function renderSettings(){
  const s=db.settings;
  document.body.classList.toggle("theme-dark",s.theme==="dark");
  document.documentElement.style.setProperty("--pink-deep",s.colorMain||"#df6b84");
  document.documentElement.style.setProperty("--pink",s.colorSoft||"#ec8ea2");
  document.documentElement.style.setProperty("--pink-light",`color-mix(in srgb,${s.colorSoft||"#ec8ea2"} 42%,#ffffff)`);
  $("brandName").textContent=s.siteName;$("brandSub").textContent=s.tagline;
  $("heroTagText").textContent=s.heroTag;$("heroTitle").textContent=`${s.heroT1} ${s.heroT2}`;
  $("heroDesc").textContent=s.heroLead;$("catTitle").textContent=s.catTitle;$("annTitle").textContent=s.annTitle;
  $("footNote").textContent=s.footNote;$("footBrand").textContent=s.siteName;
  document.title=`${s.siteName} — ศูนย์รวมดาวน์โหลด`;
  $("siteFavicon").href=buildFaviconDataURI(s.favicon,s.colorMain||"#df6b84",s.colorSoft||"#ec8ea2");
  $("siteLogoBox").innerHTML=(s.favicon?`<img src="${esc(s.favicon)}" alt="">`:"🧩")+'<span class="logo-dl-badge">↓</span>';
}

function renderHeader(){
  $("profAvatar").innerHTML=profile.photo?`<img src="${esc(profile.photo)}" alt="">`:esc(profile.avatar||"🐧");
  $("profNameLabel").textContent=profile.name||"ผู้ใช้งาน";
  const n=(profile.favorites||[]).length,b=$("favCount");
  b.textContent=n;b.classList.toggle("show",n>0);
  const unread=db.reports.some(r=>r.adminReply&&!r.seenByUser);
  $("reportNotifyDot").classList.toggle("show",unread);
}

function renderHome(){
  const it=db.items.find(x=>!x.locked)||db.items[0];
  $("heroArt").innerHTML=db.settings.heroImg?`<img src="${esc(db.settings.heroImg)}" alt="">`:`<span class="hero-emoji">${it?getCat(it.cat).emoji:"🧩"}</span>`;
  $("featuredGrid").innerHTML=db.items.slice(0,2).map(i=>{const c=getCat(i.cat),imgs=getItemImages(i);return `<button type="button" class="scene-card" data-open-detail="${i.id}"><div class="scene-thumb" style="background:linear-gradient(135deg,${c.c1},${c.c2})">${imgs[0]?`<img src="${esc(imgs[0])}" alt="">`:c.emoji}</div><div class="scene-name">${esc(i.title)}</div></button>`;}).join("");
  const palette=["color-mix(in srgb,var(--pink) 55%,#fff)","var(--pink)","var(--pink-deep)","var(--charcoal)","#475569","#64748b"];
  const keys=[["all",{label:"ทั้งหมด",emoji:"📂"}],...Object.entries(db.categories)];
  $("homeCatPills").innerHTML=keys.map(([k,c],idx)=>{const cnt=k==="all"?db.items.length:db.items.filter(x=>x.cat===k).length;return `<a class="cat-pill-row" style="background:${palette[idx%palette.length]};color:${idx===0?"#3b1f27":"#fff"}" href="#/catalog" data-jump-cat="${esc(k)}">${esc(c.emoji)} <span>${esc(c.label)}</span><span class="cnt">${cnt}</span></a>`;}).join("");
  const favCol=$("homeFavCol");
  favCol.innerHTML="";
  favCol.style.display="none";
  if(favCol.parentElement?.classList.contains("right-split"))favCol.parentElement.style.gridTemplateColumns="1fr";
  $("homeRecList").innerHTML=db.items.slice(0,3).map(i=>{const c=getCat(i.cat),imgs=getItemImages(i);return `<div class="item-mini-row" data-open-detail="${i.id}"><div class="item-mini-thumb" style="background:linear-gradient(135deg,${c.c1},${c.c2})">${imgs[0]?`<img src="${esc(imgs[0])}" alt="">`:c.emoji}</div><div class="item-mini-meta"><b>${esc(i.title)}</b><span>${esc(c.label)} · ${esc(i.desc||"")}</span></div><button type="button" class="btn btn-soft btn-sm" data-open-detail="${i.id}">ดูรายละเอียด</button></div>`;}).join("");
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
  $("cardGrid").innerHTML=list.map(i=>{
    const c=getCat(i.cat),unlocked=db.redeemed[i.id],fav=(profile.favorites||[]).includes(i.id),imgs=getItemImages(i);
    const dlCount=db.downloads.filter(d=>d.itemId===i.id).reduce((s,d)=>s+d.count,0);
    const action=(i.locked&&!unlocked)?`<button class="dl-btn locked" data-lock="${i.id}">🔒 ใส่คีย์เพื่อดาวน์โหลด</button>`:`<button class="dl-btn" data-open-detail="${i.id}">📖 ดูรายละเอียด / โหลด (${dlCount})</button>`;
    return `<article class="card"><div class="cover" data-open-detail="${i.id}" style="background:linear-gradient(135deg,${c.c1},${c.c2})">${imgs[0]?`<img src="${esc(imgs[0])}" alt="">`:`<span class="cover-emoji">${esc(c.emoji)}</span>`}<button class="fav-btn" data-fav="${i.id}">${fav?"❤️":"🤍"}</button><span class="cat-badge">${esc(c.emoji)} ${esc(c.label)}</span>${imgs.length>1?`<span class="img-count-badge">🖼️ ${imgs.length}</span>`:""}${i.locked?`<span class="lock-badge">🔒 คีย์</span>`:""}</div><div class="card-body"><h3 data-open-detail="${i.id}">${esc(i.title)}</h3>${i.desc?`<p class="desc">${esc(i.desc)}</p>`:""}<div class="card-meta"><span>📅 ${esc(i.date||"")}</span></div>${action}</div></article>`;
  }).join("");
  $("cardGrid").querySelectorAll("[data-lock]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();openKeyGate(b.dataset.lock);}));
}

function renderAnn(){
  const list=db.announcements.slice().sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||b.date.localeCompare(a.date));
  $("annEmpty").style.display=list.length?"none":"block";
  $("annList").innerHTML=list.map(a=>`<article class="ann-card"><div class="ann-head"><h3>${esc(a.title)}</h3>${a.pinned?'<span class="pinned-tag">📌 ปักหมุด</span>':""}<span class="ann-date">🗓️ ${esc(a.date)}</span></div><p class="ann-body">${esc(a.body)}</p>${a.img?`<div class="ann-media"><img src="${esc(a.img)}" alt=""></div>`:""}</article>`).join("");
}

let activeDetailId=null,activeDetailImgIdx=0;
function openDetailModal(id){activeDetailId=id;activeDetailImgIdx=0;renderDetailModal();$("detailOverlay").classList.add("open");}
function renderDetailModal(){
  const it=db.items.find(x=>x.id===activeDetailId);if(!it)return;
  const c=getCat(it.cat),imgs=getItemImages(it),fav=(profile.favorites||[]).includes(it.id),unlocked=db.redeemed[it.id];
  const dlCount=db.downloads.filter(d=>d.itemId===it.id).reduce((s,d)=>s+d.count,0);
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
  $("detailBadges").innerHTML=`<span class="badge-info">${esc(c.emoji)} ${esc(c.label)}</span>`;
  $("detailDesc").textContent=it.desc||"ไม่มีรายละเอียดเพิ่มเติม";
  $("detailFavBtn").textContent=fav?"❤️ บันทึกไว้แล้ว":"🤍 บันทึกไว้";
  $("detailActionBox").innerHTML=(it.locked&&!unlocked)?`<button type="button" class="btn btn-dark" id="detailLockBtn">🔒 ใส่คีย์</button>`:`<a class="btn btn-pink" data-dl="${it.id}" href="${esc(it.url)}" target="_blank" rel="noopener">⬇️ ดาวน์โหลดไฟล์</a>`;
  if($("detailLockBtn"))$("detailLockBtn").addEventListener("click",()=>openKeyGate(it.id));
}
$("detailFavBtn").addEventListener("click",()=>{if(activeDetailId){toggleFav(activeDetailId);renderDetailModal();}});

$("detailReportBtn").addEventListener("click",()=>{const it=db.items.find(x=>x.id===activeDetailId);if(!it)return;$("r_itemTitle").value=it.title;$("r_message").value="";$("reportOverlay").classList.add("open");});
$("reportForm").addEventListener("submit",e=>{
  e.preventDefault();const it=db.items.find(x=>x.id===activeDetailId),msg=$("r_message").value.trim();if(!it||!msg)return;
  db.reports.unshift({id:"rep"+Date.now(),itemId:it.id,itemTitle:it.title,userName:profile.name||"ผู้ใช้งาน",message:msg,status:"open",adminReply:"",createdAt:nowThai(),seenByUser:true});
  save();$("reportOverlay").classList.remove("open");toast("ส่งแจ้งปัญหาแล้ว");
});

let pendingItemId=null;
function openKeyGate(id){pendingItemId=id;const it=db.items.find(x=>x.id===id);$("keyItemLabel").textContent=`รายการ: ${it?it.title:""}`;$("keyHintText").textContent=it?.keyHint||"";$("keyInput").value="";$("keyErr").classList.remove("show");$("keyOverlay").classList.add("open");}
$("keyForm").addEventListener("submit",e=>{e.preventDefault();const val=$("keyInput").value.trim(),hit=db.keys.find(k=>k.key===val);if(hit){db.redeemed[pendingItemId]={key:val,at:new Date().toISOString()};const ex=db.keyLogs.find(l=>l.key===val&&l.itemId===pendingItemId);if(ex)ex.count+=1;else db.keyLogs.push({key:val,itemId:pendingItemId,itemTitle:db.items.find(x=>x.id===pendingItemId)?.title||"",userName:profile.name||"ผู้ใช้งาน",count:1});save();scheduleRender();if($("detailOverlay").classList.contains("open"))renderDetailModal();$("keyOverlay").classList.remove("open");toast("ปลดล็อกแล้ว");}else $("keyErr").classList.add("show");});

function renderProfileView(){
  let changed=false;db.reports.forEach(r=>{if(!r.seenByUser){r.seenByUser=true;changed=true;}});
  if(changed){save();renderHeader();}
  $("p_name").value=profile.name||"";$("p_email").value=profile.email||"";
  $("p_imgUrl").value=profile.photo&&!profile.photo.startsWith("data:")?profile.photo:"";
  $("pfPreview").innerHTML=profile.photo?`<img src="${esc(profile.photo)}" alt="">`:esc(profile.avatar||"🐧");
  $("avatarPick").innerHTML=AVATARS.map(a=>`<button type="button" class="av ${!profile.photo&&a===profile.avatar?'sel':''}" data-av="${a}">${a}</button>`).join("");
  $("avatarPick").querySelectorAll("[data-av]").forEach(b=>b.addEventListener("click",()=>{profile.photo="";profile.avatar=b.dataset.av;saveProfile();renderHeader();renderProfileView();}));
  const rows=(profile.favorites||[]).map(id=>db.items.find(x=>x.id===id)).filter(Boolean);
  $("favNum").textContent=rows.length;
  $("profList").innerHTML=rows.length?rows.map(i=>{const c=getCat(i.cat),imgs=getItemImages(i);return `<div class="prof-row clickable" data-open-detail="${i.id}"><div class="prof-row-thumb">${imgs[0]?`<img src="${esc(imgs[0])}" alt="">`:c.emoji}</div><span class="grow">${esc(i.title)}</span><button type="button" class="btn btn-danger btn-sm" data-favdel="${i.id}">ลบ</button></div>`;}).join(""):`<p style="font-size:13px;color:var(--muted)">ยังไม่มีรายการที่บันทึก</p>`;
  $("profReports").innerHTML=db.reports.length?db.reports.map(r=>`<div class="report-bubble"><div class="report-bubble-head"><b>${esc(r.itemTitle)}</b><span class="status-pill ${r.status}">${r.status==='resolved'?'✓ แก้แล้ว':'⏳ รอตรวจสอบ'}</span><small style="color:var(--muted);margin-left:auto">${esc(r.createdAt)}</small></div><p style="font-size:13.5px">${esc(r.message)}</p>${r.adminReply?`<div class="admin-reply-box"><b>แอดมินตอบกลับ:</b> ${esc(r.adminReply)}</div>`:""}</div>`).join(""):`<p style="font-size:13px;color:var(--muted)">ยังไม่มีประวัติการแจ้งปัญหา</p>`;
}
$("p_name").addEventListener("input",e=>{profile.name=e.target.value;saveProfile();renderHeader();});
$("p_email").addEventListener("change",e=>{profile.email=e.target.value.trim();saveProfile();});
$("p_imgUrl").addEventListener("change",e=>{profile.photo=e.target.value.trim();saveProfile();renderHeader();renderProfileView();});
$("pfFile").addEventListener("change",e=>fileToDataURL(e.target.files[0],320,u=>{if(u){profile.photo=u;saveProfile();renderHeader();renderProfileView();}}));
$("pfClearImg").addEventListener("click",()=>{profile.photo="";saveProfile();renderHeader();renderProfileView();});
$("favClear").addEventListener("click",async()=>{if(await askConfirm("ล้างรายการที่บันทึก?")){profile.favorites=[];saveProfile();scheduleRender();renderProfileView();}});

function toggleFav(id){
  profile.favorites=profile.favorites||[];
  const idx=profile.favorites.indexOf(id);if(idx>=0)profile.favorites.splice(idx,1);else profile.favorites.push(id);
  saveProfile();scheduleRender();if(currentRoute()==="profile")renderProfileView();
}

document.addEventListener("click",e=>{
  const favdel=e.target.closest("[data-favdel]");if(favdel){e.preventDefault();e.stopPropagation();toggleFav(favdel.dataset.favdel);return;}
  const fav=e.target.closest("[data-fav]");if(fav){e.preventDefault();e.stopPropagation();toggleFav(fav.dataset.fav);return;}
  const jc=e.target.closest("[data-jump-cat]");if(jc){state.cat=jc.dataset.jumpCat;localStorage.setItem(UI_KEY,JSON.stringify(state));renderChips();renderCards();return;}
  const od=e.target.closest("[data-open-detail]");if(od){e.preventDefault();openDetailModal(od.dataset.openDetail);return;}
  const dl=e.target.closest("[data-dl]");if(dl){const it=db.items.find(x=>x.id===dl.dataset.dl);if(it){const ex=db.downloads.find(d=>d.itemId===it.id);if(ex)ex.count+=1;else db.downloads.push({itemId:it.id,itemTitle:it.title,userName:profile.name||"ผู้ใช้งาน",count:1});save();scheduleRender();}}
});
$("searchInput").addEventListener("input",()=>{state.q=$("searchInput").value;localStorage.setItem(UI_KEY,JSON.stringify(state));renderCards();});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest(".overlay").classList.remove("open")));
document.querySelectorAll(".overlay").forEach(ov=>ov.addEventListener("click",e=>{if(e.target===ov&&ov.id!=="confirmOverlay")ov.classList.remove("open");}));

/* Local same-browser updates + shared Cloud Firestore live sync. */
window.addEventListener("storage",e=>{
  if(e.key===DB_KEY){db=loadDB(true);scheduleRender();if(currentRoute()==="profile")renderProfileView();if(currentRoute()==="announcements")renderAnn();if($("detailOverlay").classList.contains("open"))renderDetailModal();}
  if(e.key===PROFILE_KEY){profile=loadProfile();renderHeader();}
});
window.FHCloud.ready.then(async user=>{
  if(!user){location.replace('index.html');return;}
  try{
    const remote=await window.FHCloud.readSiteData();
    if(remote && Array.isArray(remote.items)){
      db={...defaultDB(),...remote,settings:{...DEFAULT_SETTINGS,...(remote.settings||{})}};
      dbCache=db;localStorage.setItem(DB_KEY,JSON.stringify(db));scheduleRender();
    }
    window.FHCloud.watchSiteData(remote=>{
      if(!remote || !Array.isArray(remote.items))return;
      db={...defaultDB(),...remote,settings:{...DEFAULT_SETTINGS,...(remote.settings||{})}};
      dbCache=db;localStorage.setItem(DB_KEY,JSON.stringify(db));
      scheduleRender();if(currentRoute()==="profile")renderProfileView();if(currentRoute()==="announcements")renderAnn();
      if($("detailOverlay").classList.contains("open"))renderDetailModal();
    },err=>console.error('[Figura Hub] Cloud listener:',err));
  }catch(err){console.error('[Figura Hub] Cloud read failed:',err);toast('โหลดข้อมูล Cloud ไม่สำเร็จ: '+(err.message||''));}
});

let toastTimer;function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2200);}

let rafPending=false;
function scheduleRender(){
  if(rafPending)return;rafPending=true;
  requestAnimationFrame(()=>{rafPending=false;renderSettings();renderHeader();renderHome();renderChips();renderCards();renderAnn();});
}
try{const u=JSON.parse(localStorage.getItem(UI_KEY));if(u){state.cat=u.cat||"all";state.q=u.q||"";$("searchInput").value=state.q;}}catch(_){}
scheduleRender();
updateThaiClock();
setInterval(updateThaiClock,1000);
if(!location.hash)location.hash="#/"+(localStorage.getItem(ROUTE_KEY)||"home");
renderRoute();
