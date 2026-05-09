/**
 * Firebase 云同步（Firestore + Storage + Auth）
 * 依赖全局 firebase compat SDK 与 TIME_MACHINE_FIREBASE_CONFIG。
 */
(function () {
  const TM = {
    enabled: false,
    db: null,
    auth: null,
    storage: null,
    unsubPhotos: null,
    unsubChat: null,
    unsubPresence: null,
    presenceInterval: null,
    sessionPresenceId: null,
  };

  function cfg() {
    return typeof TIME_MACHINE_FIREBASE_CONFIG !== "undefined" ? TIME_MACHINE_FIREBASE_CONFIG : null;
  }

  TM.boot = function () {
    const c = cfg();
    if (!c || !String(c.apiKey || "").trim() || typeof firebase === "undefined") {
      TM.enabled = false;
      return false;
    }
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(c);
      }
      TM.db = firebase.firestore();
      TM.auth = firebase.auth();
      TM.storage = firebase.storage();
      TM.enabled = true;
      return true;
    } catch (err) {
      console.error("Firebase 初始化失败", err);
      TM.enabled = false;
      return false;
    }
  };

  TM.mapIntroUserToEmail = function (username) {
    const u = String(username || "").trim().toLowerCase();
    if (u === "77") return "coupletm77@timemachine.invalid";
    if (u === "lus") return "coupletmlus@timemachine.invalid";
    return null;
  };

  TM.signInEmailPassword = function (email, password) {
    return TM.auth.signInWithEmailAndPassword(email, password);
  };

  TM.detachAlbumListener = function () {
    if (TM.unsubPhotos) {
      TM.unsubPhotos();
      TM.unsubPhotos = null;
    }
  };

  TM.detachSenseListeners = function () {
    if (TM.unsubChat) {
      TM.unsubChat();
      TM.unsubChat = null;
    }
    if (TM.unsubPresence) {
      TM.unsubPresence();
      TM.unsubPresence = null;
    }
  };

  TM.detachAllCloudListeners = function () {
    TM.detachAlbumListener();
    TM.detachSenseListeners();
    TM.stopPresenceHeartbeat();
  };

  TM.subscribeAlbum = function (onState) {
    if (!TM.enabled) return;
    TM.detachAlbumListener();
    TM.unsubPhotos = TM.db
      .collection("photos")
      .orderBy("date")
      .onSnapshot(
        (snap) => {
          const timeline = [];
          const commentsByPhoto = {};
          const placedStickersByPhoto = {};
          snap.forEach((doc) => {
            const x = doc.data();
            timeline.push({
              id: doc.id,
              title: x.title,
              date: x.date,
              description: x.description || "",
              season: x.season,
              ambient: x.ambient || "",
              storagePath: x.storagePath || null,
              legacyImageUrl: x.legacyImageUrl || "",
              image: x.legacyImageUrl || "",
            });
            commentsByPhoto[doc.id] = Array.isArray(x.comments) ? x.comments : [];
            placedStickersByPhoto[doc.id] = Array.isArray(x.stickers) ? x.stickers : [];
          });
          onState({ timeline, commentsByPhoto, placedStickersByPhoto });
        },
        (err) => console.error("Firestore photos", err),
      );
  };

  TM.getDownloadURL = function (storagePath) {
    return TM.storage.ref(storagePath).getDownloadURL();
  };

  TM.dataUrlToBlob = async function (dataUrl) {
    const res = await fetch(dataUrl);
    return res.blob();
  };

  TM.uploadPhoto = async function (fields, jpegDataUrl) {
    const id = TM.db.collection("photos").doc().id;
    const path = `photos/${id}/main.jpg`;
    const blob = await TM.dataUrlToBlob(jpegDataUrl);
    await TM.storage.ref(path).put(blob, { contentType: "image/jpeg" });
    await TM.db.collection("photos").doc(id).set({
      title: fields.title,
      date: fields.date,
      description: fields.description,
      season: fields.season,
      ambient: fields.ambient || "你们当时的声音",
      storagePath: path,
      comments: [],
      stickers: [],
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    return id;
  };

  TM.deletePhoto = async function (entry) {
    if (entry.storagePath) {
      await TM.storage.ref(entry.storagePath).delete().catch(() => {});
    }
    await TM.db.collection("photos").doc(entry.id).delete();
  };

  TM.appendComment = async function (photoId, text, authorLabel) {
    const ref = TM.db.collection("photos").doc(photoId);
    await TM.db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new Error("missing photo");
      const comments = snap.get("comments") || [];
      comments.push({
        id: `c_${Date.now()}`,
        text,
        createdAt: new Date().toISOString(),
        authorLabel: authorLabel || "",
      });
      tx.update(ref, { comments });
    });
  };

  TM.appendSticker = async function (photoId, value) {
    const ref = TM.db.collection("photos").doc(photoId);
    await TM.db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new Error("missing photo");
      const stickers = snap.get("stickers") || [];
      stickers.push({
        id: `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        value,
        x: 50,
        y: 50,
      });
      tx.update(ref, { stickers });
    });
  };

  TM.updateStickerPosition = async function (photoId, stickerId, x, y) {
    const ref = TM.db.collection("photos").doc(photoId);
    await TM.db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) return;
      const stickers = [...(snap.get("stickers") || [])];
      const idx = stickers.findIndex((s) => s.id === stickerId);
      if (idx === -1) return;
      stickers[idx] = { ...stickers[idx], x, y };
      tx.update(ref, { stickers });
    });
  };

  TM.removeSticker = async function (photoId, stickerId) {
    const ref = TM.db.collection("photos").doc(photoId);
    await TM.db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) return;
      const stickers = (snap.get("stickers") || []).filter((s) => s.id !== stickerId);
      tx.update(ref, { stickers });
    });
  };

  TM.subscribeSenseChat = function (onMessages) {
    if (!TM.enabled) return;
    if (TM.unsubChat) TM.unsubChat();
    TM.unsubChat = TM.db
      .collection("senseChatMessages")
      .orderBy("ts", "desc")
      .limit(120)
      .onSnapshot(
        (snap) => {
          const messages = [];
          snap.forEach((doc) => {
            const d = doc.data();
            messages.push({
              id: doc.id,
              text: d.text || "",
              authorLabel: d.authorLabel || "",
              tsMillis: d.ts && d.ts.toMillis ? d.ts.toMillis() : Date.now(),
            });
          });
          messages.sort((a, b) => a.tsMillis - b.tsMillis);
          onMessages(messages);
        },
        (err) => console.error("sense chat", err),
      );
  };

  TM.appendSenseChatMessage = async function (text, authorLabel) {
    await TM.db.collection("senseChatMessages").add({
      text,
      authorLabel: authorLabel || "",
      ts: firebase.firestore.FieldValue.serverTimestamp(),
    });
  };

  TM.subscribePresencePeers = function (onDistinctUidCount) {
    if (!TM.enabled) return;
    if (TM.unsubPresence) TM.unsubPresence();
    TM.unsubPresence = TM.db.collection("presence").onSnapshot(
      (snap) => {
        const now = Date.now();
        const uids = new Set();
        snap.forEach((doc) => {
          const d = doc.data();
          const ts = d.lastSeen && d.lastSeen.toMillis ? d.lastSeen.toMillis() : 0;
          if (now - ts < 9000 && d.uid) {
            uids.add(d.uid);
          }
        });
        onDistinctUidCount(uids.size);
      },
      (err) => console.error("presence", err),
    );
  };

  TM.stopPresenceHeartbeat = function () {
    if (TM.presenceInterval) {
      clearInterval(TM.presenceInterval);
      TM.presenceInterval = null;
    }
    if (TM.sessionPresenceId && TM.db) {
      TM.db.collection("presence").doc(TM.sessionPresenceId).delete().catch(() => {});
      TM.sessionPresenceId = null;
    }
  };

  TM.startPresenceHeartbeat = function () {
    TM.stopPresenceHeartbeat();
    const uid = TM.auth.currentUser?.uid;
    if (!uid) return;
    TM.sessionPresenceId = `p_${uid}_${Math.random().toString(36).slice(2, 11)}`;
    const docRef = TM.db.collection("presence").doc(TM.sessionPresenceId);
    const beat = () =>
      docRef.set({
        uid,
        lastSeen: firebase.firestore.FieldValue.serverTimestamp(),
      });
    beat();
    TM.presenceInterval = setInterval(beat, 2500);
  };

  window.tmCloud = TM;
})();
