/* Figura Hub Firebase shared database + Google Authentication.
   Firebase Web config is public by design. Access control is enforced by Firestore Rules. */
(function () {
  'use strict';
  const firebaseConfig = {
    apiKey: "AIzaSyDyP8G34UBeZx7uT1F6mOfecNS2Ke5V87I",
    authDomain: "figura-hub.firebaseapp.com",
    projectId: "figura-hub",
    storageBucket: "figura-hub.firebasestorage.app",
    messagingSenderId: "706821661819",
    appId: "1:706821661819:web:2b54068d06ad1908b2eede",
    measurementId: "G-9EZN8G7L57"
  };
  const ADMIN_EMAILS = ['pcx1tv@gmail.com'];
  const DOC = { collection: 'siteData', id: 'public' };
  let app, auth, firestore, storage;
  try {
    app = firebase.apps.length ? firebase.app() : firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    firestore = firebase.firestore();
    if (!firebase.storage) throw new Error('Firebase Storage SDK ยังไม่ได้โหลด');
    storage = firebase.storage();
  } catch (error) {
    console.error('[Figura Hub] Firebase initialization failed:', error);
  }

  const ready = new Promise(resolve => {
    if (!auth) return resolve(null);
    const unsub = auth.onAuthStateChanged(user => { unsub(); resolve(user || null); });
  });
  const isAdmin = user => !!user && ADMIN_EMAILS.includes(String(user.email || '').toLowerCase()) && user.emailVerified;
  const docRef = () => firestore.collection(DOC.collection).doc(DOC.id);

  window.FHCloud = {
    ready,
    getUser: () => auth ? auth.currentUser : null,
    isAdmin,
    async signInWithGoogle() {
      if (!auth) throw new Error('Firebase ยังเริ่มต้นไม่สำเร็จ');
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await auth.signInWithPopup(provider);
      return result.user;
    },
    async signOut() { if (auth) await auth.signOut(); },
    async readSiteData() {
      const snap = await docRef().get();
      return snap.exists ? snap.data().payload || null : null;
    },
    async uploadDataUrl(dataUrl, folder, fileName) {
      const user = auth && auth.currentUser;
      if (!isAdmin(user)) throw new Error('บัญชีนี้ไม่มีสิทธิ์อัปโหลดไฟล์เว็บไซต์');
      if (!storage) throw new Error('Firebase Storage ยังไม่พร้อมใช้งาน');
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return dataUrl;
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
      if (!match) throw new Error('รูปภาพไม่อยู่ในรูปแบบที่รองรับ');
      const mime = match[1];
      const ext = mime === 'image/jpeg' ? 'jpg' : (mime.split('/')[1] || 'png').replace('jpeg','jpg');
      const safeFolder = String(folder || 'site-assets').replace(/[^a-zA-Z0-9/_-]/g, '');
      const safeName = String(fileName || 'image').replace(/[^a-zA-Z0-9_-]/g, '');
      const path = `${safeFolder}/${safeName}-${Date.now()}.${ext}`;
      const ref = storage.ref().child(path);
      await ref.putString(dataUrl, 'data_url', { contentType: mime, cacheControl: 'public,max-age=31536000,immutable' });
      return await ref.getDownloadURL();
    },
    async writeSiteData(payload) {
      const user = auth && auth.currentUser;
      if (!isAdmin(user)) throw new Error('บัญชีนี้ไม่มีสิทธิ์ Admin');
      const json = JSON.stringify(payload);
      if (new Blob([json]).size > 900000) throw new Error('ข้อมูลมีขนาดใหญ่เกินไป กรุณาลดขนาดรูปภาพ');
      await docRef().set({ payload, updatedAt: firebase.firestore.FieldValue.serverTimestamp(), updatedBy: user.email }, { merge: true });
    },
    watchSiteData(callback, onError) {
      return docRef().onSnapshot(snap => callback(snap.exists ? snap.data().payload || null : null), onError);
    }
  };
})();
