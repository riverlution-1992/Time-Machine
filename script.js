const STORAGE_KEY = "timeMachineArchiveV1";
const COMMENT_KEY = "timeMachineCommentsV1";
const STICKER_KEY = "timeMachineStickersV1";
const PLACED_STICKER_KEY = "timeMachinePlacedStickersV1";
const IMAGE_DB_NAME = "timeMachineImages";
const IMAGE_STORE_NAME = "images";
const IMAGE_DB_VERSION = 1;
const PRESENCE_KEY = "tmPresenceClientsV1";
const CHAT_KEY = "tmSenseChatV1";
const BGM_PREF_KEY = "tmBgmEnabledV1";
const BGM_SOURCE_KEY = "tmBgmSourceV1";
const BGM_CUSTOM_LABEL_KEY = "tmBgmCustomLabelV1";
const BGM_DB_NAME = "timeMachineBgm";
const BGM_DB_VERSION = 1;
const BGM_CUSTOM_STORE = "custom";
const PARTNER_BELL_TS_KEY = "tmPartnerBellTs";
const PRESENCE_TTL_MS = 5200;
const SESSION_AUTH_KEY = "tmSessionAuthV1";
const BGM_TRACK_IDX_KEY = "tmBgmTrackIdxV1";

/** 前端静态口令仅供俩人自用；勿当作真正安全认证。 */
const LOGIN_ACCOUNTS = [
  { user: "77", pass: "000922" },
  { user: "lus", pass: "921015" },
];

/** 相邻两张照片在拨盘上相隔 360°/15；中间仍为「搜台」空隙半步，故每步角度再除以 2 */
const PHOTOS_PER_REVOLUTION = 15;
const anglePerStep = (360 / PHOTOS_PER_REVOLUTION / 2);

/** 配乐：Kevin MacLeod（incompetech.com），站点注明署名即可，详见 incompetech 许可说明 */
const BGM_TRACKS = [
  { src: "./assets/bgm.mp3", label: "流光轻声 · 一" },
  { src: "./assets/bgm2.mp3", label: "迷雾钢琴 · 二" },
  { src: "./assets/bgm3.mp3", label: "静谧絮语 · 三" },
  { src: "./assets/bgm4.mp3", label: "崭新晨光 · 四" },
  { src: "./assets/bgm5.mp3", label: "梦回柔和 · 五" },
];

const defaultStickers = [
  "😂",
  "🥹",
  "❤️",
  "😭",
  "🤣",
  "😍",
  "🙏",
  "👍",
  "😘",
  "🥰",
  "🤔",
  "😎",
  "😡",
  "🎉",
  "💕",
  "😋",
  "😴",
  "👀",
  "🙈",
  "🌹",
];

const seedTimeline = [
  {
    id: "seed-2022-03-14",
    date: "2022-03-14",
    title: "第一次一起看春天的树影",
    description: "那天风很轻，你说以后想把每个平凡日子都记录下来。",
    season: "spring",
    image:
      "https://images.unsplash.com/photo-1523712999610-f77fbcfc3843?auto=format&fit=crop&w=1600&q=80",
    ambient: "春风和街角白噪音",
  },
  {
    id: "seed-2022-08-07",
    date: "2022-08-07",
    title: "热浪午后，冰可乐和知了声",
    description: "汗水和笑声黏在空气里，时间好像慢了下来。",
    season: "summer",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80",
    ambient: "夏日知了和远处车流",
  },
  {
    id: "seed-2023-10-01",
    date: "2023-10-01",
    title: "秋天的灯光和慢慢散步",
    description: "街灯把影子拉长，我们聊着未来像聊一部电影。",
    season: "autumn",
    image:
      "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1600&q=80",
    ambient: "落叶和微风",
  },
  {
    id: "seed-2024-01-12",
    date: "2024-01-12",
    title: "冬夜热红酒，笑到停不下来",
    description: "窗外很冷，屋里很暖，世界只剩你我两个人。",
    season: "winter",
    image:
      "https://images.unsplash.com/photo-1482517967863-00e15c9b44be?auto=format&fit=crop&w=1600&q=80",
    ambient: "暖气轻响和冬夜静音",
  },
  {
    id: "seed-2024-06-21",
    date: "2024-06-21",
    title: "雨后地铁口，伞下的拥抱",
    description: "下过雨的城市反着光，你抬眼那一刻特别好看。",
    season: "summer",
    image:
      "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&q=80",
    ambient: "雨滴与地铁广播",
  },
  {
    id: "seed-2025-02-14",
    date: "2025-02-14",
    title: "写给彼此的时间胶囊",
    description: "把没说出口的话都交给时间，约定未来一起打开。",
    season: "winter",
    image:
      "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1600&q=80",
    ambient: "房间木钟与低声对话",
  },
];

const seasonPalettes = {
  spring: ["#f5f6ef", "#eceee5"],
  summer: ["#f4efe5", "#eee7dc"],
  autumn: ["#f3ede5", "#ece2d6"],
  winter: ["#f1f3f5", "#e9edf0"],
};

function inferSeasonFromDate(dateStr) {
  const m = /^(\d{4})[-/](\d{1,2})/.exec(String(dateStr || "").trim());
  if (!m) return null;
  const month = Number(m[2]);
  if (!Number.isFinite(month) || month < 1 || month > 12) return null;
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter";
}

/** 云端 season 常为空或非英文；特效与背景渐变色统一用此键 */
function normalizeSeasonKey(entry) {
  const raw = String(entry?.season ?? "").trim().toLowerCase();
  const cn = { 春: "spring", 夏: "summer", 秋: "autumn", 冬: "winter" };
  if (cn[raw]) return cn[raw];
  if (raw === "fall") return "autumn";
  if (raw in seasonPalettes) return raw;
  const inferred = inferSeasonFromDate(entry?.date);
  if (inferred) return inferred;
  return "spring";
}

/** 四季贴图：始终相对「当前页的 script.js」所在目录解析，避免预览/子路径下 location 与静态根不一致导致 404 裂图 */
function seasonFxSpriteUrl(filename) {
  const scripts = [...document.querySelectorAll("script[src]")];
  for (let i = scripts.length - 1; i >= 0; i--) {
    try {
      const abs = new URL(scripts[i].getAttribute("src") || "", window.location.href).href;
      const path = new URL(abs).pathname;
      if (!/\/script\.js$/i.test(path)) continue;
      const basePath = path.replace(/\/[^/]+$/, "");
      return `${window.location.origin}${basePath}/assets/seasonfx/${filename}`;
    } catch {
      /* continue */
    }
  }

  let dir = window.location.pathname || "/";
  if (!dir.endsWith("/")) {
    const leaf = dir.split("/").pop() || "";
    dir = /\.[^/.]+$/.test(leaf) ? dir.replace(/\/[^/]+$/, "") : `${dir}/`;
  }
  return `${window.location.origin}${dir}assets/seasonfx/${filename}`.replace(/([^:])\/{2,}/g, "$1/");
}

const app = document.getElementById("app");
const introLoader = document.getElementById("introLoader");
const photoWall = document.getElementById("photoWall");
const stagePhotoBg = document.getElementById("stagePhotoBg");
const seasonFxEl = document.getElementById("seasonFx");
const dial = document.getElementById("dial");
const dialPointer = document.querySelector(".dial-pointer");
const dialWrap = document.getElementById("dialWrap");
const dialTicks = document.getElementById("dialTicks");
const dateMain = document.getElementById("dateMain");
const statusPill = document.getElementById("statusPill");
const storyTitle = document.getElementById("storyTitle");
const storyDesc = document.getElementById("storyDesc");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxStickers = document.getElementById("lightboxStickers");
const photoForm = document.getElementById("photoForm");
const photoTitle = document.getElementById("photoTitle");
const photoDate = document.getElementById("photoDate");
const photoImage = document.getElementById("photoImage");
const photoDescription = document.getElementById("photoDescription");
const photoSeason = document.getElementById("photoSeason");
const deletePhotoButton = document.getElementById("deletePhotoButton");
const clearStorageButton = document.getElementById("clearStorageButton");
const commentForm = document.getElementById("commentForm");
const commentInput = document.getElementById("commentInput");
const commentsList = document.getElementById("commentsList");
const stickerPalette = document.getElementById("stickerPalette");
const photoBubbleBtn = document.getElementById("photoBubbleBtn");
const musicBubbleBtn = document.getElementById("musicBubbleBtn");
const senseBubbleBtn = document.getElementById("senseBubbleBtn");
const musicBubbleHint = document.getElementById("musicBubbleHint");
const senseBubbleHint = document.getElementById("senseBubbleHint");
const photoBubbleDialog = document.getElementById("photoBubbleDialog");
const photoBubbleDialogClose = document.getElementById("photoBubbleDialogClose");
const senseChatDialog = document.getElementById("senseChatDialog");
const senseChatDialogClose = document.getElementById("senseChatDialogClose");
const senseChatList = document.getElementById("senseChatList");
const senseChatForm = document.getElementById("senseChatForm");
const senseChatInput = document.getElementById("senseChatInput");
const bgmAudio = document.getElementById("bgmAudio");
const introLoginForm = document.getElementById("introLoginForm");
const introUser = document.getElementById("introUser");
const introPass = document.getElementById("introPass");
const introLoginError = document.getElementById("introLoginError");
const musicBubbleDialog = document.getElementById("musicBubbleDialog");
const musicBubbleDialogClose = document.getElementById("musicBubbleDialogClose");
const musicPlayPauseBtn = document.getElementById("musicPlayPauseBtn");
const musicBuiltinNextBtn = document.getElementById("musicBuiltinNextBtn");
const musicTrackList = document.getElementById("musicTrackList");
const musicCustomFile = document.getElementById("musicCustomFile");
const musicCustomNameDisplay = document.getElementById("musicCustomNameDisplay");
const musicClearCustomBtn = document.getElementById("musicClearCustomBtn");
const musicPullCloudBtn = document.getElementById("musicPullCloudBtn");
const musicAttributionLine = document.getElementById("musicAttributionLine");

const useCloudSync = typeof tmCloud !== "undefined" && tmCloud.boot();

let timeline = useCloudSync ? [] : loadTimeline();
let commentsByPhoto = loadJson(COMMENT_KEY, {});
let stickers = loadJson(STICKER_KEY, defaultStickers);
let placedStickersByPhoto = loadJson(PLACED_STICKER_KEY, {});
let maxStep = getMaxStep();
let currentStep = 0;
let isDragging = false;
let dragLastAngle = 0;
let dragFloatingStep = 0;
let lastStepTs = performance.now();
let ffTimer = null;
let isStickerMoving = false;
let prevPresenceCount = 0;
/** @type {BroadcastChannel | null} */
let presenceBc = null;
/** @type {BroadcastChannel | null} */
let chatBc = null;
let bubblesReady = false;
/** @type {string | null} */
let pendingFocusPhotoId = null;
/** @type {Array<{ id: string; text: string; authorLabel: string; tsMillis: number }>} */
let cloudSenseMessages = [];

const audioState = {
  ctx: null,
  customObjectUrl: null,
};

initApp();

function getBgmTrackIndex() {
  const raw = Number(localStorage.getItem(BGM_TRACK_IDX_KEY) || "0");
  if (!Number.isFinite(raw)) return 0;
  return ((Math.floor(raw) % BGM_TRACKS.length) + BGM_TRACKS.length) % BGM_TRACKS.length;
}

function setBgmTrackIndex(i) {
  const idx = ((Math.floor(i) % BGM_TRACKS.length) + BGM_TRACKS.length) % BGM_TRACKS.length;
  localStorage.setItem(BGM_TRACK_IDX_KEY, String(idx));
}

function applyBgmTrackSource(index) {
  const idx = ((Math.floor(index) % BGM_TRACKS.length) + BGM_TRACKS.length) % BGM_TRACKS.length;
  const track = BGM_TRACKS[idx];
  bgmAudio.pause();
  bgmAudio.src = track.src;
  bgmAudio.load();
}

function revokeCustomBgmUrl() {
  if (audioState.customObjectUrl) {
    URL.revokeObjectURL(audioState.customObjectUrl);
    audioState.customObjectUrl = null;
  }
}

function getBgmSourceMode() {
  return localStorage.getItem(BGM_SOURCE_KEY) === "custom" ? "custom" : "builtin";
}

function openBgmDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(BGM_DB_NAME, BGM_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(BGM_CUSTOM_STORE)) {
        db.createObjectStore(BGM_CUSTOM_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadCustomBgmRecord() {
  try {
    const db = await openBgmDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(BGM_CUSTOM_STORE, "readonly");
      const getReq = tx.objectStore(BGM_CUSTOM_STORE).get("bgm");
      getReq.onsuccess = () => {
        db.close();
        resolve(getReq.result || null);
      };
      getReq.onerror = () => reject(getReq.error);
    });
  } catch {
    return null;
  }
}

async function saveCustomBgmRecord(file) {
  const db = await openBgmDb();
  const buffer = await file.arrayBuffer();
  const mime = file.type || "audio/mpeg";
  const name = file.name;
  await new Promise((resolve, reject) => {
    const tx = db.transaction(BGM_CUSTOM_STORE, "readwrite");
    tx.objectStore(BGM_CUSTOM_STORE).put({
      id: "bgm",
      buffer,
      mime,
      name,
    });
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error);
  });
  localStorage.setItem(BGM_CUSTOM_LABEL_KEY, name);
  localStorage.setItem(BGM_SOURCE_KEY, "custom");
  return { buffer, mime, name };
}

async function clearCustomBgmRecord() {
  try {
    const db = await openBgmDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(BGM_CUSTOM_STORE, "readwrite");
      tx.objectStore(BGM_CUSTOM_STORE).delete("bgm");
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
  localStorage.removeItem(BGM_CUSTOM_LABEL_KEY);
  localStorage.setItem(BGM_SOURCE_KEY, "builtin");
}

async function applyActiveBgmSource() {
  const mode = getBgmSourceMode();
  revokeCustomBgmUrl();
  bgmAudio.pause();
  if (mode === "custom") {
    if (useCloudSync && tmCloud.enabled && typeof tmCloud.fetchSharedMusicPrefs === "function") {
      try {
        const prefs = await tmCloud.fetchSharedMusicPrefs();
        if (prefs && prefs.storage_path && String(prefs.storage_path).trim()) {
          const url = await tmCloud.getMusicDownloadURL(String(prefs.storage_path).trim());
          bgmAudio.src = url;
          bgmAudio.load();
          if (prefs.label) localStorage.setItem(BGM_CUSTOM_LABEL_KEY, prefs.label);
          return;
        }
      } catch (err) {
        console.warn("云端配乐不可用，尝试本机缓存", err);
      }
    }
    const rec = await loadCustomBgmRecord();
    if (!rec || !rec.buffer) {
      localStorage.setItem(BGM_SOURCE_KEY, "builtin");
      applyBgmTrackSource(getBgmTrackIndex());
      return;
    }
    const blob = new Blob([rec.buffer], { type: rec.mime || "audio/mpeg" });
    audioState.customObjectUrl = URL.createObjectURL(blob);
    bgmAudio.src = audioState.customObjectUrl;
    bgmAudio.load();
    return;
  }
  applyBgmTrackSource(getBgmTrackIndex());
}

function getActiveBgmLabel() {
  if (getBgmSourceMode() === "custom") {
    return localStorage.getItem(BGM_CUSTOM_LABEL_KEY) || "自定义音乐";
  }
  return BGM_TRACKS[getBgmTrackIndex()].label;
}

function updateMusicAttributionVisibility() {
  if (!musicAttributionLine) return;
  musicAttributionLine.classList.toggle("is-hidden", getBgmSourceMode() === "custom");
}

function renderMusicTrackOptions() {
  if (!musicTrackList) return;
  musicTrackList.innerHTML = "";
  const mode = getBgmSourceMode();
  const idx = getBgmTrackIndex();
  BGM_TRACKS.forEach((track, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "music-track-option";
    btn.setAttribute("role", "listitem");
    btn.textContent = track.label;
    if (mode === "builtin" && i === idx) btn.classList.add("is-active");
    btn.addEventListener("click", async () => {
      localStorage.setItem(BGM_SOURCE_KEY, "builtin");
      setBgmTrackIndex(i);
      await applyActiveBgmSource();
      syncMusicBubbleUi();
      renderMusicTrackOptions();
      updateMusicPickerPlayLabel();
      if (localStorage.getItem(BGM_PREF_KEY) === "1") bgmAudio.play().catch(() => {});
    });
    musicTrackList.appendChild(btn);
  });
}

function updateMusicPickerPlayLabel() {
  if (!musicPlayPauseBtn) return;
  const on = localStorage.getItem(BGM_PREF_KEY) === "1";
  musicPlayPauseBtn.textContent = on ? "暂停" : "播放";
}

function syncMusicCustomUi() {
  const mode = getBgmSourceMode();
  if (musicClearCustomBtn) musicClearCustomBtn.hidden = mode !== "custom";
  if (musicCustomNameDisplay) {
    if (mode === "custom") {
      musicCustomNameDisplay.hidden = false;
      const cloudHint = useCloudSync && tmCloud.enabled ? " · 已与云端同步" : "";
      musicCustomNameDisplay.textContent = `当前自定义：${localStorage.getItem(BGM_CUSTOM_LABEL_KEY) || "本地文件"}${cloudHint}`;
    } else {
      musicCustomNameDisplay.hidden = true;
      musicCustomNameDisplay.textContent = "";
    }
  }
}

async function openMusicBubbleDialog() {
  renderMusicTrackOptions();
  syncMusicCustomUi();
  updateMusicPickerPlayLabel();
  if (musicPullCloudBtn) {
    musicPullCloudBtn.hidden = true;
    if (useCloudSync && tmCloud.enabled && typeof tmCloud.fetchSharedMusicPrefs === "function") {
      try {
        const prefs = await tmCloud.fetchSharedMusicPrefs();
        musicPullCloudBtn.hidden = !(prefs?.storage_path && getBgmSourceMode() === "builtin");
      } catch {
        musicPullCloudBtn.hidden = true;
      }
    }
  }
  if (typeof musicBubbleDialog.showModal === "function") {
    musicBubbleDialog.showModal();
  } else {
    musicBubbleDialog.setAttribute("open", "");
  }
}

function cloudAuthErrorZh(err) {
  const msg = String(err?.message || "");
  const code = String(err?.code || "");
  if (
    code === "invalid_credentials" ||
    /invalid login credentials/i.test(msg) ||
    code === "auth/user-not-found" ||
    code === "auth/wrong-password" ||
    code === "auth/invalid-credential"
  ) {
    return "账号或密码不对哦～（云端账号需在 Supabase 控制台提前创建）";
  }
  if (code === "auth/invalid-email" || (/invalid/i.test(msg) && /email/i.test(msg))) return "邮箱映射异常，请联系维护者。";
  if (code === "auth/too-many-requests" || (/rate/i.test(msg) && /limit/i.test(msg))) return "尝试太频繁，请稍后再试。";
  return msg || err?.message || "登录失败，请稍后再试。";
}

function applyCloudAlbumSnapshot(state) {
  const prevId = getActiveEntry()?.id;
  timeline = state.timeline;
  commentsByPhoto = state.commentsByPhoto;
  placedStickersByPhoto = state.placedStickersByPhoto;
  rebuildTimeline();
  if (pendingFocusPhotoId) {
    const idx = timeline.findIndex((x) => x.id === pendingFocusPhotoId);
    if (idx >= 0) {
      currentStep = idx * 2;
      pendingFocusPhotoId = null;
    }
  } else if (prevId) {
    const idx = timeline.findIndex((x) => x.id === prevId);
    if (idx >= 0) currentStep = idx * 2;
    else currentStep = Math.min(currentStep, maxStep);
  }
  updateStep(currentStep, true);
}

function attachCloudAlbumListener() {
  tmCloud.subscribeAlbum(applyCloudAlbumSnapshot);
}

function finishIntroAndBindCloud() {
  introLoader.classList.add("is-done");
  app.classList.remove("app--locked");
  attachCloudAlbumListener();
  if (!bubblesReady) {
    initBubblesPresenceMusicChat();
  }
}

async function initApp() {
  if (!useCloudSync) {
    timeline = await migrateTimelineImages(timeline);
    saveTimeline();
  } else {
    timeline = [];
    commentsByPhoto = {};
    placedStickersByPhoto = {};
  }

  renderStickers();
  rebuildTimeline();
  updateStep(0, true);
  void applyActiveBgmSource();

  if (useCloudSync) {
    tmCloud.onAuthStateChanged((user) => {
      if (user) {
        sessionStorage.setItem(SESSION_AUTH_KEY, "ok");
        finishIntroAndBindCloud();
      }
    });
    introLoginForm.addEventListener("submit", onIntroLoginSubmit);
    return;
  }

  if (sessionStorage.getItem(SESSION_AUTH_KEY) === "ok") {
    introLoader.classList.add("is-done");
    app.classList.remove("app--locked");
    initBubblesPresenceMusicChat();
    return;
  }

  introLoginForm.addEventListener("submit", onIntroLoginSubmit);
}

async function onIntroLoginSubmit(ev) {
  ev.preventDefault();
  introLoginError.hidden = true;
  introLoginError.textContent = "";

  const u = introUser.value.trim();
  const p = introPass.value.trim();

  if (useCloudSync) {
    const email = tmCloud.mapIntroUserToEmail(u);
    if (!email) {
      introLoginError.textContent = "用户名只能是 77 或 lus。";
      introLoginError.hidden = false;
      return;
    }
    try {
      sessionStorage.setItem("tmLoginDisplayName", u.trim());
      await tmCloud.signInEmailPassword(email, p);
    } catch (err) {
      introLoginError.textContent = cloudAuthErrorZh(err);
      introLoginError.hidden = false;
    }
    return;
  }

  const ok = LOGIN_ACCOUNTS.some((a) => a.user === u && a.pass === p);
  if (!ok) {
    introLoginError.textContent = "账号或密码不对哦～";
    introLoginError.hidden = false;
    return;
  }

  sessionStorage.setItem(SESSION_AUTH_KEY, "ok");
  sessionStorage.setItem("tmLoginDisplayName", u);
  introLoader.classList.add("is-done");
  app.classList.remove("app--locked");
  initBubblesPresenceMusicChat();
}

function loadJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value || fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("保存失败", error);
    window.alert("保存失败：图片可能太大，或者浏览器本地空间已满。请换一张小一点的图片再试。");
    return false;
  }
}

function loadTimeline() {
  const saved = loadJson(STORAGE_KEY, null);
  if (!Array.isArray(saved) || saved.length === 0) return [...seedTimeline];
  return saved;
}

function saveTimeline() {
  return saveJson(STORAGE_KEY, timeline);
}

function openImageDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(IMAGE_DB_NAME, IMAGE_DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IMAGE_STORE_NAME)) {
        db.createObjectStore(IMAGE_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function putStoredImage(id, dataUrl) {
  const db = await openImageDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE_NAME, "readwrite");
    tx.objectStore(IMAGE_STORE_NAME).put(dataUrl, id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function getStoredImage(id) {
  const db = await openImageDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE_NAME, "readonly");
    const request = tx.objectStore(IMAGE_STORE_NAME).get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    tx.oncomplete = () => db.close();
  });
}

async function deleteStoredImage(id) {
  const db = await openImageDb();
  return new Promise((resolve) => {
    const tx = db.transaction(IMAGE_STORE_NAME, "readwrite");
    tx.objectStore(IMAGE_STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      resolve();
    };
  });
}

function clearImageDb() {
  return new Promise((resolve) => {
    const request = indexedDB.deleteDatabase(IMAGE_DB_NAME);
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  });
}

async function migrateTimelineImages(entries) {
  let changed = false;
  const migrated = [];

  for (const entry of entries) {
    if (typeof entry.image === "string" && entry.image.startsWith("data:image/")) {
      const imageId = entry.imageId || `image-${entry.id}`;
      await putStoredImage(imageId, entry.image);
      migrated.push({ ...entry, image: `idb:${imageId}`, imageId });
      changed = true;
    } else {
      migrated.push(entry);
    }
  }

  return changed ? migrated : entries;
}

function isIndexedImage(src) {
  return typeof src === "string" && src.startsWith("idb:");
}

function getImageId(src) {
  return src.replace("idb:", "");
}

async function resolveImageSource(entryOrSrc) {
  if (entryOrSrc == null) return "";

  if (typeof entryOrSrc === "string") {
    const src = entryOrSrc;
    if (!isIndexedImage(src)) return src;
    const stored = await getStoredImage(getImageId(src));
    return stored || "";
  }

  const entry = entryOrSrc;
  if (entry.storagePath && useCloudSync && tmCloud.enabled) {
    try {
      return await tmCloud.getDownloadURL(entry.storagePath);
    } catch {
      return entry.legacyImageUrl || "";
    }
  }

  const src = entry.image;
  if (!src) return entry.legacyImageUrl || "";
  if (!isIndexedImage(src)) return src;
  const stored = await getStoredImage(getImageId(src));
  return stored || "";
}

function getMaxStep() {
  return Math.max(0, timeline.length * 2 - 1);
}

function snapToPhotoStep(step) {
  const rounded = Math.round(step);
  if (rounded >= maxStep) return maxStep;
  const nearestPhotoStep = Math.round(rounded / 2) * 2;
  return Math.min(maxStep - (maxStep % 2), Math.max(0, nearestPhotoStep));
}

function getActiveEntry() {
  if (currentStep % 2 === 1) return null;
  return timeline[currentStep / 2] || null;
}

/** 当前照片的四季像素点缀（轻量，可随时关掉再上線） */
function syncSeasonFxOverlay() {
  if (!seasonFxEl) return;
  seasonFxEl.innerHTML = "";
  seasonFxEl.className = "season-fx";

  const entry = getActiveEntry();
  if (!entry) return;

  const s = normalizeSeasonKey(entry);

  const SPRITES = {
    spring: "spring-leaf.png",
    summer: "summer-bubble.png",
    autumn: "autumn-leaf.png",
    winter: "winter-snowflake.png",
  };

  seasonFxEl.classList.add("season-fx--active", `season-fx--${s}`);

  /** 同时出现的粒子不超过 10；动画时长 × (1/0.6) ≈ 整体节奏放慢到 60% */
  const MAX_SEASON_PARTICLES = 6;
  const n = MAX_SEASON_PARTICLES;
  const speedStretch = 1 / 0.6;

  const bases = {
    spring: "seasonfx-particle seasonfx-particle--spring",
    summer: "seasonfx-particle seasonfx-particle--summer",
    autumn: "seasonfx-particle seasonfx-particle--autumn",
    winter: "seasonfx-particle seasonfx-particle--winter",
  };
  const cls = bases[s];
  if (!cls) return;

  const rises = s === "spring" || s === "summer";

  for (let i = 0; i < n; i += 1) {
    const piece = document.createElement("span");
    piece.className = cls;
    const img = document.createElement("img");
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    img.src = seasonFxSpriteUrl(SPRITES[s]);
    piece.appendChild(img);

    const leftPct = 1 + ((i * 83 + 29 * (s.length + 1)) % 97);
    const delay = (i * 1.55 + (s === "winter" ? 0.35 : 0)).toFixed(2);
    const dur = ((13 + (i % 7) + (s === "summer" ? 1.2 : 0)) * speedStretch).toFixed(2);
    const dx = `${-44 + ((i * 67 + 13) % 89)}vw`;
    const r = `${(i * 41 + (s === "autumn" ? 17 : 0)) % 360}deg`;

    piece.style.setProperty("--sf-delay", `${delay}s`);
    piece.style.setProperty("--sf-dur", `${dur}s`);
    piece.style.setProperty("--sf-x", `${leftPct}%`);
    piece.style.setProperty("--sf-dx", dx);
    piece.style.setProperty("--sf-r", r);

    if (rises) {
      /* 起点不要太低，避免长时间落在 .stage / overlay 裁切区外看不见 */
      const bottomVh = 2 + ((i * 47 + 11) % 26);
      piece.style.setProperty("--sf-bottom-start", `${bottomVh}vh`);
      piece.style.setProperty("--sf-dy", `${-(98 + (i * 19 % 38))}vh`);
    } else {
      const topVh = -4 + ((i * 51 + 7) % 18);
      piece.style.setProperty("--sf-y-start", `${topVh}vh`);
      piece.style.setProperty("--sf-dy", `${92 + (i * 13 % 42)}vh`);
      const sway = `${-36 + ((i * 59 + 23) % 73)}vw`;
      piece.style.setProperty("--sf-dx", sway);
    }

    seasonFxEl.appendChild(piece);
  }
}

function rebuildTimeline() {
  maxStep = getMaxStep();
  currentStep = Math.min(currentStep, maxStep);
  buildTicks();
  buildCards();
  renderScene();
}

function buildTicks() {
  dialTicks.innerHTML = "";
  dialWrap.setAttribute("aria-valuemax", String(maxStep));
}

function buildCards() {
  photoWall.innerHTML = "";
  timeline.forEach((entry) => {
    const card = document.createElement("article");
    card.className = "photo-card";
    card.dataset.date = entry.date;
    card.dataset.season = entry.season;
    card.dataset.full = entry.image;
    card.innerHTML = `
      <img alt="${entry.title}" loading="lazy" />
    `;
    const image = card.querySelector("img");
    setCardImageSource(image, entry);
    card.addEventListener("click", (ev) => {
      if (isStickerMoving || ev.target.closest(".placed-sticker")) return;
      openLightbox(entry);
    });
    photoWall.appendChild(card);
  });

  const futureCard = document.createElement("div");
  futureCard.className = "future-card";
  futureCard.innerHTML = `
    <h3>期待下一场冒险</h3>
  `;
  photoWall.appendChild(futureCard);
}

async function setCardImageSource(image, entry) {
  image.src = await resolveImageSource(entry);
}

async function setStageBackground(entry) {
  const imageSrc = await resolveImageSource(entry);
  if (!imageSrc) return;
  stagePhotoBg.style.backgroundImage = `url("${imageSrc}")`;
  stagePhotoBg.style.opacity = "0.72";
}

function getPointerAngle(ev) {
  const rect = dialWrap.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = ev.clientX - cx;
  const dy = ev.clientY - cy;
  return Math.atan2(dy, dx) * (180 / Math.PI);
}

function wrapAngleDelta(delta) {
  if (delta > 180) return delta - 360;
  if (delta < -180) return delta + 360;
  return delta;
}

function updateStep(nextStep, isInitial = false) {
  const clamped = Math.min(maxStep, Math.max(0, Math.round(nextStep)));
  if (clamped === currentStep && !isInitial) return;

  const now = performance.now();
  const deltaMs = now - lastStepTs;
  lastStepTs = now;
  currentStep = clamped;

  dialPointer.style.transform = `rotate(${currentStep * anglePerStep}deg)`;
  dialWrap.setAttribute("aria-valuenow", String(currentStep));

  if (!isInitial) {
    playDetentClick();
    if ("vibrate" in navigator) navigator.vibrate(8);
  }

  if (deltaMs < 85) {
    photoWall.classList.add("fast-forward");
    clearTimeout(ffTimer);
    ffTimer = setTimeout(() => photoWall.classList.remove("fast-forward"), 220);
  }

  renderScene();
}

function renderScene() {
  const isGap = currentStep % 2 === 1;
  const isFutureGap = currentStep === maxStep;
  const cards = [...photoWall.querySelectorAll(".photo-card")];

  app.classList.toggle("searching", isGap);
  photoWall.classList.toggle("is-future", isFutureGap);

  cards.forEach((card, index) => {
    const cardStep = index * 2;
    const delta = (cardStep - currentStep) / 2;
    const absDelta = Math.abs(delta);
    const isActive = absDelta < 0.5;
    const z = 340 - absDelta * 220;
    const x = delta * 230;
    const rotateY = delta * -8;
    const scale = isActive ? 1 : 0.82;
    const opacity = absDelta > 1.4 ? 0 : isActive ? 1 : 0.34;

    card.classList.toggle("is-active", isActive);
    card.style.transform = `translateX(${x}px) translateZ(${z}px) rotateY(${rotateY}deg) scale(${scale})`;
    card.style.opacity = String(opacity);
    card.style.zIndex = String(isActive ? 10 : 1);
    card.style.pointerEvents = isActive ? "auto" : "none";
  });

  if (!isGap) {
    const idx = currentStep / 2;
    const entry = timeline[idx];
    if (!entry) {
      dateMain.textContent = "--";
      statusPill.textContent = useCloudSync ? "云端相册 · 等待第一张图" : "尚未就绪";
      storyTitle.textContent = "相册还是空的";
      storyDesc.textContent = useCloudSync
        ? "任一方上传后，两台电脑都会立刻看到。"
        : "先在本地添加一张照片吧。";
      deletePhotoButton.disabled = true;
      stagePhotoBg.style.opacity = "0.34";
      renderComments();
      syncSeasonFxOverlay();
      return;
    }

    const seasonKey = normalizeSeasonKey(entry);
    const palette = seasonPalettes[seasonKey] || seasonPalettes.winter;
    document.documentElement.style.setProperty("--bg-a", palette[0]);
    document.documentElement.style.setProperty("--bg-b", palette[1]);

    dateMain.textContent = entry.date;
    statusPill.textContent = `频道已锁定：${entry.date}`;
    storyTitle.textContent = entry.title;
    storyDesc.textContent = entry.description;
    deletePhotoButton.disabled = timeline.length <= 1;
    setStageBackground(entry);
  } else {
    dateMain.textContent = isFutureGap ? "To Be Continued..." : "搜台中...";
    statusPill.textContent = isFutureGap ? "未来频道" : "寻找信号中";
    storyTitle.textContent = isFutureGap ? "To Be Continued..." : "信号微弱";
    storyDesc.textContent = isFutureGap ? "" : "还没完全对上频道，再轻轻拨动一下。";
    deletePhotoButton.disabled = true;
    stagePhotoBg.style.opacity = "0.34";
  }

  renderComments();
  syncSeasonFxOverlay();
}

function renderComments() {
  const entry = getActiveEntry();
  if (!entry) {
    commentsList.innerHTML = `<p class="empty-note">转到某张照片后，就可以在那一天留言。</p>`;
    commentForm.hidden = true;
    stickerPalette.hidden = true;
    return;
  }

  commentForm.hidden = false;
  stickerPalette.hidden = false;

  const comments = commentsByPhoto[entry.id] || [];
  if (comments.length === 0) {
    commentsList.innerHTML = `<p class="empty-note">还没有评论，写下第一句悄悄话吧。</p>`;
    return;
  }

  commentsList.innerHTML = comments
    .map(
      (comment) => `
        <article class="comment-item">
          <span>${escapeHtml(comment.text)}</span>
          <time>${new Date(comment.createdAt).toLocaleString("zh-CN", {
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          })}</time>
        </article>
      `,
    )
    .join("");
}

function addComment(text) {
  const entry = getActiveEntry();
  if (!entry) return;
  const label = sessionStorage.getItem("tmLoginDisplayName") || "";

  if (useCloudSync && tmCloud.enabled) {
    tmCloud.appendComment(entry.id, text, label).catch((err) => {
      window.alert(`评论发送失败：${err.message}`);
    });
    return;
  }

  const comment = {
    id: `comment-${Date.now()}`,
    text,
    createdAt: new Date().toISOString(),
  };

  commentsByPhoto[entry.id] = [...(commentsByPhoto[entry.id] || []), comment];
  saveJson(COMMENT_KEY, commentsByPhoto);
  renderComments();
}

function renderPlacedStickers(photoId, container) {
  const target = container || document.querySelector(`.photo-stickers[data-photo-id="${photoId}"]`);
  if (!target) return;

  const placed = placedStickersByPhoto[photoId] || [];
  target.innerHTML = "";

  placed.forEach((sticker) => {
    const stickerNode = document.createElement("div");
    stickerNode.className = "placed-sticker";
    stickerNode.style.left = `${sticker.x}%`;
    stickerNode.style.top = `${sticker.y}%`;
    stickerNode.dataset.id = sticker.id;
    stickerNode.innerHTML = `
      <span class="placed-sticker-emoji">${sticker.value}</span>
      <button class="placed-sticker-delete" type="button" aria-label="删除表情">×</button>
    `;
    stickerNode.setAttribute("role", "button");
    stickerNode.setAttribute("tabindex", "0");
    stickerNode.setAttribute("aria-label", `图片上的表情 ${sticker.value}，可拖动`);
    enableStickerDrag(stickerNode, photoId);
    target.appendChild(stickerNode);
  });
}

function addStickerToActivePhoto(value) {
  const entry = getActiveEntry();
  if (!entry) return;

  if (useCloudSync && tmCloud.enabled) {
    tmCloud.appendSticker(entry.id, value).catch((err) => {
      window.alert(`表情发送失败：${err.message}`);
    });
    return;
  }

  const placed = {
    id: `sticker-${Date.now()}`,
    value,
    x: 50,
    y: 50,
  };

  placedStickersByPhoto[entry.id] = [...(placedStickersByPhoto[entry.id] || []), placed];
  saveJson(PLACED_STICKER_KEY, placedStickersByPhoto);
  renderPlacedStickers(entry.id, lightboxStickers);
}

function enableStickerDrag(node, photoId) {
  const deleteButton = node.querySelector(".placed-sticker-delete");
  deleteButton.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    removePlacedSticker(photoId, node.dataset.id);
  });

  node.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
  });

  node.addEventListener("pointerdown", (ev) => {
    const dragArea = node.closest(".lightbox-image-wrap");
    if (!dragArea) return;
    if (ev.target.closest(".placed-sticker-delete")) return;

    ev.preventDefault();
    ev.stopPropagation();
    node.setPointerCapture(ev.pointerId);
    node.classList.add("is-moving");
    isStickerMoving = true;

    const moveSticker = (moveEv) => {
      const rect = dragArea.getBoundingClientRect();
      const x = ((moveEv.clientX - rect.left) / rect.width) * 100;
      const y = ((moveEv.clientY - rect.top) / rect.height) * 100;
      const clampedX = Math.min(94, Math.max(6, x));
      const clampedY = Math.min(88, Math.max(12, y));

      node.style.left = `${clampedX}%`;
      node.style.top = `${clampedY}%`;
      updatePlacedSticker(photoId, node.dataset.id, clampedX, clampedY);
    };

    const stopMove = (stopEv) => {
      node.classList.remove("is-moving");
      window.setTimeout(() => {
        isStickerMoving = false;
      }, 0);
      if (node.hasPointerCapture?.(stopEv.pointerId)) {
        node.releasePointerCapture(stopEv.pointerId);
      }
      node.removeEventListener("pointermove", moveSticker);
      node.removeEventListener("pointerup", stopMove);
      node.removeEventListener("pointercancel", stopMove);
    };

    node.addEventListener("pointermove", moveSticker);
    node.addEventListener("pointerup", stopMove);
    node.addEventListener("pointercancel", stopMove);
  });
}

function removePlacedSticker(photoId, stickerId) {
  if (useCloudSync && tmCloud.enabled) {
    tmCloud.removeSticker(photoId, stickerId).catch((err) => {
      window.alert(`删除表情失败：${err.message}`);
    });
    return;
  }

  placedStickersByPhoto[photoId] = (placedStickersByPhoto[photoId] || []).filter(
    (sticker) => sticker.id !== stickerId,
  );
  saveJson(PLACED_STICKER_KEY, placedStickersByPhoto);
  renderPlacedStickers(photoId);
}

function updatePlacedSticker(photoId, stickerId, x, y) {
  if (useCloudSync && tmCloud.enabled) {
    tmCloud.updateStickerPosition(photoId, stickerId, x, y).catch(() => {});
    return;
  }

  placedStickersByPhoto[photoId] = (placedStickersByPhoto[photoId] || []).map((sticker) =>
    sticker.id === stickerId ? { ...sticker, x, y } : sticker,
  );
  saveJson(PLACED_STICKER_KEY, placedStickersByPhoto);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return map[char];
  });
}

function ensureAudioContext() {
  if (!audioState.ctx) {
    audioState.ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioState.ctx.state === "suspended") {
    audioState.ctx.resume();
  }
}

function playDetentClick() {
  try {
    ensureAudioContext();
    const ctx = audioState.ctx;
    const t0 = ctx.currentTime;
    const vMul = 1.95 * 2;
    createBubblePop(ctx, t0, 420, 1180, 0.09, 0.075 * vMul);
    createBubblePop(ctx, t0 + 0.052, 620, 1500, 0.055, 0.042 * vMul);
  } catch {
    // 浏览器限制音频时静默失败，交互不受影响。
  }
}

function createBubblePop(ctx, startTime, fromFrequency, toFrequency, duration, volume) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = "sine";
  osc.frequency.setValueAtTime(fromFrequency, startTime);
  osc.frequency.exponentialRampToValueAtTime(toFrequency, startTime + duration * 0.42);
  osc.frequency.exponentialRampToValueAtTime(toFrequency * 0.72, startTime + duration);

  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1200, startTime);
  filter.Q.setValueAtTime(8, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(filter).connect(gain).connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.004);
}

function playBellChime() {
  try {
    ensureAudioContext();
    const ctx = audioState.ctx;
    const t0 = ctx.currentTime + 0.02;
    const base = 698.46;
    const ratios = [1, 1.2599, 1.4983];
    ratios.forEach((ratio, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = base * ratio;
      const start = t0 + index * 0.032;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.13, start + 0.028);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.05);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.2);
    });
  } catch {
    // ignore
  }
}

function maybePlayPartnerBell() {
  try {
    const now = Date.now();
    const last = Number(localStorage.getItem(PARTNER_BELL_TS_KEY) || "0");
    if (now - last < 1400) return;
    localStorage.setItem(PARTNER_BELL_TS_KEY, String(now));
  } catch {
    // ignore
  }
  playBellChime();
}

function getPresenceClientId() {
  let id = sessionStorage.getItem("tmPresenceClient");
  if (!id) {
    id = `p-${Math.random().toString(36).slice(2, 11)}`;
    sessionStorage.setItem("tmPresenceClient", id);
  }
  return id;
}

function readPresenceClients() {
  try {
    const raw = JSON.parse(localStorage.getItem(PRESENCE_KEY));
    return raw?.clients && typeof raw.clients === "object" ? { ...raw.clients } : {};
  } catch {
    return {};
  }
}

function writePresenceClients(clients) {
  try {
    localStorage.setItem(PRESENCE_KEY, JSON.stringify({ clients }));
  } catch {
    // ignore quota
  }
}

function touchPresence() {
  const now = Date.now();
  const clients = readPresenceClients();
  Object.keys(clients).forEach((id) => {
    if (now - clients[id] > PRESENCE_TTL_MS) delete clients[id];
  });
  clients[getPresenceClientId()] = now;
  writePresenceClients(clients);
  try {
    presenceBc?.postMessage({ type: "touch" });
  } catch {
    // ignore
  }
}

function countFreshPresenceClients() {
  const now = Date.now();
  const clients = readPresenceClients();
  return Object.keys(clients).filter((id) => now - clients[id] <= PRESENCE_TTL_MS).length;
}

function evaluatePresence() {
  const n = countFreshPresenceClients();
  if (n >= 2 && prevPresenceCount < 2) {
    maybePlayPartnerBell();
  }
  prevPresenceCount = n;
  senseBubbleBtn.classList.toggle("is-linked", n >= 2);
  if (senseBubbleHint) {
    senseBubbleHint.textContent =
      n >= 2 ? "感应同步中～对方也在线上 ✨" : "两个人同时在线时会闪亮 · 点进「超感应」聊天";
  }
}

function evaluateCloudPresence(n) {
  if (n >= 2 && prevPresenceCount < 2) {
    maybePlayPartnerBell();
  }
  prevPresenceCount = n;
  senseBubbleBtn.classList.toggle("is-linked", n >= 2);
  if (senseBubbleHint) {
    senseBubbleHint.textContent =
      n >= 2 ? "感应同步中～对方也在线上 ✨" : "两个人同时在线时会闪亮 · 点进「超感应」聊天";
  }
}

function loadSenseChat() {
  const data = loadJson(CHAT_KEY, []);
  return Array.isArray(data) ? data : [];
}

function saveSenseChat(messages) {
  saveJson(CHAT_KEY, messages.slice(-120));
}

function renderSenseChat(messages) {
  senseChatList.innerHTML = "";
  if (!messages.length) {
    senseChatList.innerHTML = `<p class="sense-chat-empty">还没有留言，先发一句试探电波吧～</p>`;
    return;
  }
  const myLabel = sessionStorage.getItem("tmLoginDisplayName") || "";
  const myLocalId = getPresenceClientId();

  messages.forEach((msg) => {
    let isSelf = false;
    let whoLabel = "Ta";
    let tsMs = Date.now();

    if (useCloudSync && tmCloud.enabled) {
      isSelf = myLabel !== "" && (msg.authorLabel || "") === myLabel;
      whoLabel = isSelf ? "你" : msg.authorLabel || "Ta";
      tsMs = msg.tsMillis || Date.now();
    } else {
      isSelf = msg.clientId === myLocalId;
      whoLabel = isSelf ? "你" : "Ta";
      tsMs = typeof msg.ts === "number" ? msg.ts : Date.parse(msg.ts || "");
    }

    const div = document.createElement("div");
    div.className = `sense-chat-msg ${isSelf ? "is-self" : ""}`;
    const who = document.createElement("span");
    who.className = "sense-chat-who";
    who.textContent = whoLabel;
    div.appendChild(who);
    const textSpan = document.createElement("span");
    textSpan.textContent = msg.text;
    div.appendChild(textSpan);
    const timeEl = document.createElement("time");
    timeEl.dateTime = new Date(tsMs).toISOString();
    timeEl.textContent = new Date(tsMs).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    div.appendChild(timeEl);
    senseChatList.appendChild(div);
  });
  senseChatList.scrollTop = senseChatList.scrollHeight;
}

async function appendSenseChatMessage(text) {
  if (useCloudSync && tmCloud.enabled) {
    try {
      await tmCloud.appendSenseChatMessage(text, sessionStorage.getItem("tmLoginDisplayName") || "");
    } catch (err) {
      window.alert(`发送失败：${err.message}`);
    }
    return;
  }

  const messages = loadSenseChat();
  messages.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    clientId: getPresenceClientId(),
    text,
    ts: Date.now(),
  });
  saveSenseChat(messages);
  try {
    chatBc?.postMessage({ type: "sync", messages });
  } catch {
    // ignore
  }
  renderSenseChat(messages);
}

function syncMusicBubbleUi() {
  const on = localStorage.getItem(BGM_PREF_KEY) === "1";
  const label = getActiveBgmLabel();
  musicBubbleBtn.classList.toggle("is-on", on);
  musicBubbleBtn.setAttribute("aria-pressed", on ? "true" : "false");
  musicBubbleHint.textContent = on ? `播放中：${label}` : `当前：${label} · 点泡泡选曲或上传`;
  updateMusicAttributionVisibility();
}

function initBubblesPresenceMusicChat() {
  if (bubblesReady) return;
  bubblesReady = true;

  if (useCloudSync && clearStorageButton) {
    clearStorageButton.textContent = "退出登录（保留云端）";
  }

  syncMusicBubbleUi();
  bgmAudio.volume = 0.32;
  void applyActiveBgmSource().then(() => {
    if (localStorage.getItem(BGM_PREF_KEY) === "1") {
      bgmAudio.play().catch(() => {});
    }
  });

  photoBubbleBtn.addEventListener("click", () => {
    if (typeof photoBubbleDialog.showModal === "function") {
      photoBubbleDialog.showModal();
    } else {
      photoBubbleDialog.setAttribute("open", "");
    }
  });
  photoBubbleDialogClose.addEventListener("click", () => photoBubbleDialog.close());
  photoBubbleDialog.addEventListener("click", (ev) => {
    if (ev.target === photoBubbleDialog) photoBubbleDialog.close();
  });

  musicBubbleBtn.addEventListener("click", () => {
    ensureAudioContext();
    void openMusicBubbleDialog();
  });
  musicBubbleDialogClose.addEventListener("click", () => musicBubbleDialog.close());
  musicBubbleDialog.addEventListener("click", (ev) => {
    if (ev.target === musicBubbleDialog) musicBubbleDialog.close();
  });

  musicPlayPauseBtn.addEventListener("click", () => {
    ensureAudioContext();
    const nextOn = localStorage.getItem(BGM_PREF_KEY) !== "1";
    localStorage.setItem(BGM_PREF_KEY, nextOn ? "1" : "0");
    syncMusicBubbleUi();
    updateMusicPickerPlayLabel();
    if (nextOn) {
      bgmAudio.play().catch(() =>
        window.alert("暂时无法播放：请检查浏览器是否静音，或换一首曲目。"),
      );
    } else {
      bgmAudio.pause();
    }
  });

  musicBuiltinNextBtn.addEventListener("click", async () => {
    ensureAudioContext();
    localStorage.setItem(BGM_SOURCE_KEY, "builtin");
    const next = getBgmTrackIndex() + 1;
    setBgmTrackIndex(next);
    await applyActiveBgmSource();
    syncMusicBubbleUi();
    renderMusicTrackOptions();
    syncMusicCustomUi();
    if (localStorage.getItem(BGM_PREF_KEY) === "1") {
      bgmAudio.play().catch(() => {});
    }
  });

  musicCustomFile.addEventListener("change", async () => {
    const file = musicCustomFile.files?.[0];
    musicCustomFile.value = "";
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      window.alert("请选择音频文件。");
      return;
    }
    try {
      ensureAudioContext();
      const meta = await saveCustomBgmRecord(file);
      if (useCloudSync && tmCloud.enabled && typeof tmCloud.uploadSharedMusic === "function") {
        try {
          await tmCloud.uploadSharedMusic(meta.buffer, meta.mime, meta.name);
        } catch (cloudErr) {
          console.error(cloudErr);
          window.alert(
            `音乐已保存在本机，但上传到云端失败：${cloudErr.message || cloudErr}。对方设备可能听不到这首；请稍后再试或检查 Storage 权限。`,
          );
        }
      }
      await applyActiveBgmSource();
      localStorage.setItem(BGM_PREF_KEY, "1");
      syncMusicBubbleUi();
      renderMusicTrackOptions();
      syncMusicCustomUi();
      updateMusicPickerPlayLabel();
      await bgmAudio.play().catch(() => {});
    } catch (e) {
      console.error(e);
      window.alert("读取音频失败：文件可能过大或格式不支持，请换小一点的 mp3/m4a 再试。");
    }
  });

  musicClearCustomBtn.addEventListener("click", async () => {
    if (useCloudSync && tmCloud.enabled && typeof tmCloud.clearSharedMusic === "function") {
      try {
        await tmCloud.clearSharedMusic();
      } catch (e) {
        console.warn(e);
      }
    }
    revokeCustomBgmUrl();
    await clearCustomBgmRecord().catch(() => {});
    await applyActiveBgmSource();
    syncMusicBubbleUi();
    renderMusicTrackOptions();
    syncMusicCustomUi();
    updateMusicPickerPlayLabel();
    if (localStorage.getItem(BGM_PREF_KEY) === "1") {
      bgmAudio.play().catch(() => {});
    }
  });

  musicPullCloudBtn?.addEventListener("click", async () => {
    ensureAudioContext();
    localStorage.setItem(BGM_SOURCE_KEY, "custom");
    await applyActiveBgmSource();
    if (musicPullCloudBtn) musicPullCloudBtn.hidden = true;
    syncMusicBubbleUi();
    renderMusicTrackOptions();
    syncMusicCustomUi();
    updateMusicPickerPlayLabel();
    if (localStorage.getItem(BGM_PREF_KEY) === "1") {
      bgmAudio.play().catch(() => {});
    }
  });

  senseBubbleBtn.addEventListener("click", () => {
    const msgs = useCloudSync && tmCloud.enabled ? cloudSenseMessages : loadSenseChat();
    renderSenseChat(msgs);
    if (typeof senseChatDialog.showModal === "function") {
      senseChatDialog.showModal();
    } else {
      senseChatDialog.setAttribute("open", "");
    }
    senseChatInput.focus();
  });
  senseChatDialogClose.addEventListener("click", () => senseChatDialog.close());
  senseChatDialog.addEventListener("click", (ev) => {
    if (ev.target === senseChatDialog) senseChatDialog.close();
  });

  senseChatForm.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const text = senseChatInput.value.trim();
    if (!text) return;
    await appendSenseChatMessage(text);
    senseChatInput.value = "";
  });

  if (useCloudSync && tmCloud.enabled) {
    tmCloud.subscribeSenseChat((msgs) => {
      cloudSenseMessages = msgs;
      if (senseChatDialog.open) renderSenseChat(msgs);
    });
    tmCloud.subscribePresencePeers((n) => {
      evaluateCloudPresence(n);
    });
    tmCloud.startPresenceHeartbeat();
    tmCloud.subscribeSharedMusic(async () => {
      if (getBgmSourceMode() !== "custom") return;
      await applyActiveBgmSource();
      syncMusicBubbleUi();
      if (musicBubbleDialog.open) {
        renderMusicTrackOptions();
        syncMusicCustomUi();
        updateMusicPickerPlayLabel();
      }
      if (localStorage.getItem(BGM_PREF_KEY) === "1") {
        bgmAudio.play().catch(() => {});
      }
    });
  } else {
    try {
      presenceBc = new BroadcastChannel("tm-presence");
      presenceBc.onmessage = () => evaluatePresence();
    } catch {
      presenceBc = null;
    }

    try {
      chatBc = new BroadcastChannel("tm-sense-chat");
      chatBc.onmessage = (ev) => {
        if (ev.data?.type === "sync" && Array.isArray(ev.data.messages)) {
          try {
            localStorage.setItem(CHAT_KEY, JSON.stringify(ev.data.messages.slice(-120)));
          } catch {
            // ignore
          }
          renderSenseChat(ev.data.messages);
        }
      };
    } catch {
      chatBc = null;
    }

    window.addEventListener("storage", (ev) => {
      if (ev.key === PRESENCE_KEY) evaluatePresence();
      if (ev.key === CHAT_KEY && ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue);
          if (Array.isArray(parsed) && senseChatDialog.open) renderSenseChat(parsed);
        } catch {
          // ignore
        }
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        touchPresence();
        evaluatePresence();
      }
    });

    touchPresence();
    evaluatePresence();
    window.setInterval(() => {
      touchPresence();
      evaluatePresence();
    }, 2000);
  }
}

async function openLightbox(entry) {
  lightboxImage.src = await resolveImageSource(entry);
  lightboxCaption.textContent = `${entry.date} · ${entry.title}`;
  lightboxStickers.dataset.photoId = entry.id;
  renderPlacedStickers(entry.id, lightboxStickers);
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  renderComments();
  renderStickers();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
}

function renderStickers() {
  stickerPalette.innerHTML = "";
  stickerPalette.classList.remove("is-admin");

  stickers.forEach((sticker, index) => {
    const button = document.createElement("button");
    button.className = "sticker-button";
    button.type = "button";
    button.textContent = sticker;
    button.draggable = true;
    button.dataset.index = String(index);
    button.setAttribute("aria-label", `发送表情 ${sticker}`);

    button.addEventListener("click", () => {
      addStickerToActivePhoto(sticker);
    });

    button.addEventListener("dragstart", (ev) => {
      ev.dataTransfer.setData("text/plain", String(index));
      button.classList.add("dragging");
    });

    button.addEventListener("dragend", () => {
      button.classList.remove("dragging");
    });

    button.addEventListener("dragover", (ev) => {
      ev.preventDefault();
    });

    button.addEventListener("drop", (ev) => {
      ev.preventDefault();
      const from = Number(ev.dataTransfer.getData("text/plain"));
      const to = Number(button.dataset.index);
      if (Number.isNaN(from) || Number.isNaN(to) || from === to) return;
      const next = [...stickers];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      stickers = next;
      saveJson(STICKER_KEY, stickers);
      renderStickers();
    });

    stickerPalette.appendChild(button);
  });
}

photoForm.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const file = photoImage.files?.[0];
  if (!file) {
    window.alert("请先选择一张本地图片。");
    return;
  }

  let imageData;
  try {
    imageData = await readAndCompressImage(file);
  } catch (error) {
    console.error("读取图片失败", error);
    window.alert("读取图片失败，请换一张图片试试。");
    return;
  }

  if (useCloudSync && tmCloud.enabled) {
    try {
      pendingFocusPhotoId = await tmCloud.uploadPhoto(
        {
          title: photoTitle.value.trim(),
          date: photoDate.value,
          description: photoDescription.value.trim(),
          season: photoSeason.value,
          ambient: "你们当时的声音",
        },
        imageData,
      );
      photoForm.reset();
    } catch (error) {
      console.error("云端上传失败", error);
      window.alert(`上传失败：${error.message}`);
      pendingFocusPhotoId = null;
    }
    return;
  }

  const entryId = `photo-${Date.now()}`;
  const imageId = `image-${entryId}`;
  try {
    await putStoredImage(imageId, imageData);
  } catch (error) {
    console.error("保存图片失败", error);
    window.alert("保存图片失败。请先点「清理本地存储」，或者换一张小一点的图片。");
    return;
  }

  const entry = {
    id: entryId,
    title: photoTitle.value.trim(),
    date: photoDate.value,
    description: photoDescription.value.trim(),
    season: photoSeason.value,
    image: `idb:${imageId}`,
    imageId,
    ambient: "你们当时的声音",
  };

  const previousTimeline = timeline;
  timeline = [...timeline, entry].sort((a, b) => a.date.localeCompare(b.date));
  if (!saveTimeline()) {
    timeline = previousTimeline;
    return;
  }
  photoForm.reset();

  const nextIndex = timeline.findIndex((item) => item.id === entry.id);
  currentStep = nextIndex * 2;
  rebuildTimeline();
  updateStep(currentStep, true);
});

function readAndCompressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("请选择图片文件"));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSize = 900;
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.68));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

deletePhotoButton.addEventListener("click", async () => {
  const entry = getActiveEntry();
  if (!entry) {
    window.alert("请先把拨盘转到一张具体照片上，再删除。");
    return;
  }
  if (timeline.length <= 1) {
    window.alert("至少要保留一张照片。");
    return;
  }

  const shouldDelete = window.confirm(`确定删除「${entry.title}」吗？评论也会一起删除。`);
  if (!shouldDelete) return;

  if (useCloudSync && tmCloud.enabled) {
    try {
      await tmCloud.deletePhoto(entry);
    } catch (error) {
      window.alert(`删除失败：${error.message}`);
    }
    return;
  }

  if (entry.imageId) {
    deleteStoredImage(entry.imageId);
  } else if (isIndexedImage(entry.image)) {
    deleteStoredImage(getImageId(entry.image));
  }
  timeline = timeline.filter((item) => item.id !== entry.id);
  delete commentsByPhoto[entry.id];
  delete placedStickersByPhoto[entry.id];
  if (!saveTimeline()) return;
  saveJson(COMMENT_KEY, commentsByPhoto);
  saveJson(PLACED_STICKER_KEY, placedStickersByPhoto);

  currentStep = Math.min(currentStep, getMaxStep());
  if (currentStep % 2 === 1) currentStep -= 1;
  rebuildTimeline();
  updateStep(currentStep, true);
});

clearStorageButton.addEventListener("click", async () => {
  if (useCloudSync && tmCloud.enabled) {
    const shouldClear = window.confirm(
      "确定退出登录吗？会清除本机的表情包排序与配乐偏好；云端相册仍保留，重新登录即可同步回来。",
    );
    if (!shouldClear) return;
    tmCloud.detachAllCloudListeners();
    [STICKER_KEY, BGM_PREF_KEY, BGM_TRACK_IDX_KEY, PARTNER_BELL_TS_KEY].forEach((key) =>
      localStorage.removeItem(key),
    );
    try {
      await tmCloud.signOut();
    } catch {
      // ignore
    }
    sessionStorage.clear();
    window.location.reload();
    return;
  }

  const shouldClear = window.confirm(
    "确定清理本地存储吗？这会删除你本地上传的照片、评论和图片上的表情，恢复到示例数据。",
  );
  if (!shouldClear) return;

  [
    STORAGE_KEY,
    COMMENT_KEY,
    STICKER_KEY,
    PLACED_STICKER_KEY,
    PRESENCE_KEY,
    CHAT_KEY,
    BGM_PREF_KEY,
    PARTNER_BELL_TS_KEY,
    BGM_TRACK_IDX_KEY,
    BGM_SOURCE_KEY,
    BGM_CUSTOM_LABEL_KEY,
    "timeMachineArchiveV1",
    "timeMachineCommentsV1",
    "timeMachineStickersV1",
    "timeMachinePlacedStickersV1",
  ].forEach((key) => localStorage.removeItem(key));
  await clearImageDb();
  revokeCustomBgmUrl();
  await clearCustomBgmRecord().catch(() => {});

  timeline = [...seedTimeline];
  commentsByPhoto = {};
  stickers = [...defaultStickers];
  placedStickersByPhoto = {};
  currentStep = 0;
  renderStickers();
  rebuildTimeline();
  updateStep(0, true);
  syncMusicBubbleUi();
  bgmAudio.pause();
  await applyActiveBgmSource();
  touchPresence();
  evaluatePresence();
  window.alert("已清理本地存储。现在可以重新上传图片。");
});

commentForm.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const text = commentInput.value.trim();
  if (!text) return;
  addComment(text);
  commentInput.value = "";
});

dialWrap.addEventListener("wheel", (ev) => {
  ev.preventDefault();
  const direction = ev.deltaY > 0 ? 1 : -1;
  updateStep(snapToPhotoStep(currentStep + direction * 2));
});

dialWrap.addEventListener("pointerdown", (ev) => {
  isDragging = true;
  dialWrap.setPointerCapture(ev.pointerId);
  dragLastAngle = getPointerAngle(ev);
  dragFloatingStep = currentStep;
  ensureAudioContext();
});

dialWrap.addEventListener("pointermove", (ev) => {
  if (!isDragging) return;
  const angleNow = getPointerAngle(ev);
  const deltaDeg = wrapAngleDelta(angleNow - dragLastAngle);
  dragFloatingStep += deltaDeg / anglePerStep;
  dragLastAngle = angleNow;
  updateStep(dragFloatingStep);
});

dialWrap.addEventListener("pointerup", (ev) => {
  isDragging = false;
  dialWrap.releasePointerCapture(ev.pointerId);
  updateStep(snapToPhotoStep(currentStep));
});

dialWrap.addEventListener("pointercancel", (ev) => {
  isDragging = false;
  dialWrap.releasePointerCapture(ev.pointerId);
  updateStep(snapToPhotoStep(currentStep));
});

dialWrap.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowUp" || ev.key === "ArrowRight") {
    updateStep(snapToPhotoStep(currentStep + 2));
  } else if (ev.key === "ArrowDown" || ev.key === "ArrowLeft") {
    updateStep(snapToPhotoStep(currentStep - 2));
  }
});

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (ev) => {
  if (ev.target === lightbox) closeLightbox();
});
window.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") closeLightbox();
});
