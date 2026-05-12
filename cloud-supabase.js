/**
 * Supabase 云同步（Postgres + Storage + Auth + Realtime）
 * 依赖全局 supabase UMD（window.supabase.createClient）与 TIME_MACHINE_SUPABASE_CONFIG。
 */
(function () {
  const BUCKET = "photos";
  const BUCKET_AUDIO = "audio";

  const TM = {
    enabled: false,
    client: null,
    albumCb: null,
    chatCb: null,
    presenceCb: null,
    chPhotos: null,
    chChat: null,
    chPresence: null,
    chMusic: null,
    presenceInterval: null,
    sessionPresenceId: null,
    albumPending: false,
    chatPending: false,
    presencePending: false,
    presencePollTimer: null,
  };

  function cfg() {
    return typeof TIME_MACHINE_SUPABASE_CONFIG !== "undefined" ? TIME_MACHINE_SUPABASE_CONFIG : null;
  }

  function sbLib() {
    return typeof window !== "undefined" && window.supabase ? window.supabase : null;
  }

  TM.boot = function () {
    const c = cfg();
    const lib = sbLib();
    if (!c || !String(c.url || "").trim() || !String(c.anonKey || "").trim() || !lib || typeof lib.createClient !== "function") {
      TM.enabled = false;
      return false;
    }
    try {
      TM.client = lib.createClient(c.url, c.anonKey, {
        auth: {
          persistSession: true,
          detectSessionInUrl: true,
          storage: typeof window !== "undefined" ? window.localStorage : undefined,
        },
      });
      TM.enabled = true;
      return true;
    } catch (err) {
      console.error("Supabase 初始化失败", err);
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

  TM.signInEmailPassword = async function (email, password) {
    const { error } = await TM.client.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  TM.signOut = async function () {
    await TM.client.auth.signOut();
  };

  TM.onAuthStateChanged = function (callback) {
    TM.client.auth.onAuthStateChange((_event, session) => {
      callback(session?.user ?? null);
    });
  };

  function rowToTimelineShape(rows) {
    const timeline = [];
    const commentsByPhoto = {};
    const placedStickersByPhoto = {};
    const list = Array.isArray(rows) ? rows : [];
    list.forEach((row) => {
      timeline.push({
        id: row.id,
        title: row.title,
        date: row.date,
        description: row.description || "",
        season: row.season,
        ambient: row.ambient || "",
        storagePath: row.storage_path || null,
        legacyImageUrl: row.legacy_image_url || "",
        image: row.legacy_image_url || "",
      });
      commentsByPhoto[row.id] = Array.isArray(row.comments) ? row.comments : [];
      placedStickersByPhoto[row.id] = Array.isArray(row.stickers) ? row.stickers : [];
    });
    return { timeline, commentsByPhoto, placedStickersByPhoto };
  }

  async function fetchAlbumSnapshot() {
    const { data, error } = await TM.client.from("photos").select("*").order("date", { ascending: true });
    if (error) throw error;
    return rowToTimelineShape(data || []);
  }

  function scheduleAlbumRefresh() {
    if (!TM.albumCb || TM.albumPending) return;
    TM.albumPending = true;
    queueMicrotask(async () => {
      TM.albumPending = false;
      try {
        const snap = await fetchAlbumSnapshot();
        TM.albumCb(snap);
      } catch (err) {
        console.error("Supabase photos", err);
      }
    });
  }

  TM.detachAlbumListener = function () {
    TM.albumCb = null;
    if (TM.chPhotos && TM.client) {
      TM.client.removeChannel(TM.chPhotos);
      TM.chPhotos = null;
    }
  };

  TM.subscribeAlbum = function (onState) {
    TM.detachAlbumListener();
    TM.albumCb = onState;
    TM.chPhotos = TM.client
      .channel(`tm-photos-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "photos" }, () => scheduleAlbumRefresh())
      .subscribe((status) => {
        if (status === "SUBSCRIBED") scheduleAlbumRefresh();
      });
  };

  TM.getDownloadURL = async function (storagePath) {
    const { data, error } = await TM.client.storage.from(BUCKET).createSignedUrl(storagePath, 60 * 60 * 24 * 365);
    if (error) throw error;
    return data.signedUrl;
  };

  TM.fetchSharedMusicPrefs = async function () {
    const { data, error } = await TM.client
      .from("shared_music")
      .select("storage_path, mime, label, updated_at")
      .eq("singleton_key", "default")
      .maybeSingle();
    if (error) {
      console.error("shared_music", error);
      return null;
    }
    return data;
  };

  TM.getMusicDownloadURL = async function (storagePath) {
    const { data, error } = await TM.client.storage.from(BUCKET_AUDIO).createSignedUrl(storagePath, 60 * 60 * 24 * 365);
    if (error) throw error;
    return data.signedUrl;
  };

  function audioExtFromMime(mime) {
    const m = String(mime || "").toLowerCase();
    if (m.includes("mpeg") || m === "audio/mp3") return "mp3";
    if (m.includes("mp4") || m.includes("m4a")) return "m4a";
    if (m.includes("ogg")) return "ogg";
    if (m.includes("wav")) return "wav";
    if (m.includes("webm")) return "webm";
    return "bin";
  }

  async function clearAudioCoupleFolder() {
    const { data: files, error: listErr } = await TM.client.storage.from(BUCKET_AUDIO).list("couple", { limit: 100 });
    if (listErr || !files?.length) return;
    const paths = files.map((f) => `couple/${f.name}`);
    await TM.client.storage.from(BUCKET_AUDIO).remove(paths).catch(() => {});
  }

  TM.uploadSharedMusic = async function (arrayBuffer, mime, label) {
    await clearAudioCoupleFolder();
    const ext = audioExtFromMime(mime);
    const path = `couple/current.${ext}`;
    const blob = new Blob([arrayBuffer], { type: mime || "audio/mpeg" });
    const { error: upErr } = await TM.client.storage.from(BUCKET_AUDIO).upload(path, blob, {
      contentType: mime || "audio/mpeg",
      upsert: true,
    });
    if (upErr) throw upErr;
    const { error: dbErr } = await TM.client.from("shared_music").upsert(
      {
        singleton_key: "default",
        storage_path: path,
        mime: mime || "audio/mpeg",
        label: label || "自定义音乐",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "singleton_key" },
    );
    if (dbErr) throw dbErr;
  };

  TM.clearSharedMusic = async function () {
    await clearAudioCoupleFolder();
    await TM.client.from("shared_music").upsert(
      {
        singleton_key: "default",
        storage_path: null,
        mime: null,
        label: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "singleton_key" },
    );
  };

  TM.detachSharedMusicListener = function () {
    if (TM.chMusic && TM.client) {
      TM.client.removeChannel(TM.chMusic);
      TM.chMusic = null;
    }
  };

  TM.subscribeSharedMusic = function (onChange) {
    TM.detachSharedMusicListener();
    TM.chMusic = TM.client
      .channel(`tm-music-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "shared_music" }, () => {
        if (typeof onChange === "function") onChange();
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED" && typeof onChange === "function") onChange();
      });
  };

  TM.dataUrlToBlob = async function (dataUrl) {
    const res = await fetch(dataUrl);
    return res.blob();
  };

  TM.uploadPhoto = async function (fields, jpegDataUrl) {
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `p_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const storageRel = `${id}/main.jpg`;
    const blob = await TM.dataUrlToBlob(jpegDataUrl);
    const { error: upErr } = await TM.client.storage.from(BUCKET).upload(storageRel, blob, {
      contentType: "image/jpeg",
      upsert: true,
    });
    if (upErr) throw upErr;
    const { error: dbErr } = await TM.client.from("photos").insert({
      id,
      title: fields.title,
      date: fields.date,
      description: fields.description,
      season: fields.season,
      ambient: fields.ambient || "你们当时的声音",
      storage_path: storageRel,
      legacy_image_url: "",
      comments: [],
      stickers: [],
    });
    if (dbErr) {
      await TM.client.storage.from(BUCKET).remove([storageRel]).catch(() => {});
      throw dbErr;
    }
    return id;
  };

  TM.deletePhoto = async function (entry) {
    const rel = entry.storagePath;
    if (rel) await TM.client.storage.from(BUCKET).remove([rel]).catch(() => {});
    await TM.client.from("photos").delete().eq("id", entry.id);
  };

  TM.appendComment = async function (photoId, text, authorLabel) {
    const { data: row, error: rErr } = await TM.client.from("photos").select("comments").eq("id", photoId).single();
    if (rErr) throw rErr;
    const comments = Array.isArray(row.comments) ? [...row.comments] : [];
    comments.push({
      id: `c_${Date.now()}`,
      text,
      createdAt: new Date().toISOString(),
      authorLabel: authorLabel || "",
    });
    const { error } = await TM.client.from("photos").update({ comments }).eq("id", photoId);
    if (error) throw error;
  };

  TM.appendSticker = async function (photoId, value) {
    const { data: row, error: rErr } = await TM.client.from("photos").select("stickers").eq("id", photoId).single();
    if (rErr) throw rErr;
    const stickers = Array.isArray(row.stickers) ? [...row.stickers] : [];
    stickers.push({
      id: `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      value,
      x: 50,
      y: 50,
    });
    const { error } = await TM.client.from("photos").update({ stickers }).eq("id", photoId);
    if (error) throw error;
  };

  TM.updateStickerPosition = async function (photoId, stickerId, x, y) {
    const { data: row, error: rErr } = await TM.client.from("photos").select("stickers").eq("id", photoId).single();
    if (rErr) throw rErr;
    const stickers = [...(Array.isArray(row.stickers) ? row.stickers : [])];
    const idx = stickers.findIndex((s) => s.id === stickerId);
    if (idx === -1) return;
    stickers[idx] = { ...stickers[idx], x, y };
    await TM.client.from("photos").update({ stickers }).eq("id", photoId);
  };

  TM.removeSticker = async function (photoId, stickerId) {
    const { data: row, error: rErr } = await TM.client.from("photos").select("stickers").eq("id", photoId).single();
    if (rErr) throw rErr;
    const stickers = (Array.isArray(row.stickers) ? row.stickers : []).filter((s) => s.id !== stickerId);
    await TM.client.from("photos").update({ stickers }).eq("id", photoId);
  };

  async function fetchSenseMessagesOrdered() {
    const { data, error } = await TM.client
      .from("sense_chat_messages")
      .select("id, text, author_label, ts")
      .order("ts", { ascending: false })
      .limit(120);
    if (error) throw error;
    const messages = (data || []).map((row) => ({
      id: row.id,
      text: row.text || "",
      authorLabel: row.author_label || "",
      tsMillis: row.ts ? new Date(row.ts).getTime() : Date.now(),
    }));
    messages.sort((a, b) => a.tsMillis - b.tsMillis);
    return messages;
  }

  function scheduleChatRefresh() {
    if (!TM.chatCb || TM.chatPending) return;
    TM.chatPending = true;
    queueMicrotask(async () => {
      TM.chatPending = false;
      try {
        TM.chatCb(await fetchSenseMessagesOrdered());
      } catch (err) {
        console.error("sense chat", err);
      }
    });
  }

  TM.subscribeSenseChat = function (onMessages) {
    if (TM.chChat && TM.client) {
      TM.client.removeChannel(TM.chChat);
      TM.chChat = null;
    }
    TM.chatCb = onMessages;
    TM.chChat = TM.client
      .channel(`tm-chat-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "sense_chat_messages" }, () => scheduleChatRefresh())
      .subscribe((status) => {
        if (status === "SUBSCRIBED") scheduleChatRefresh();
      });
  };

  TM.appendSenseChatMessage = async function (text, authorLabel) {
    await TM.client.from("sense_chat_messages").insert({
      text,
      author_label: authorLabel || "",
    });
  };

  async function refreshPresenceCount() {
    if (!TM.presenceCb) return;
    const { data, error } = await TM.client.from("presence").select("uid, last_seen");
    if (error) {
      console.error("presence", error);
      return;
    }
    const now = Date.now();
    const uids = new Set();
    (data || []).forEach((row) => {
      const ts = row.last_seen ? new Date(row.last_seen).getTime() : 0;
      if (now - ts < 12500 && row.uid) uids.add(String(row.uid));
    });
    TM.presenceCb(uids.size);
  }

  function schedulePresenceRefresh() {
    if (!TM.presenceCb || TM.presencePending) return;
    TM.presencePending = true;
    queueMicrotask(async () => {
      TM.presencePending = false;
      await refreshPresenceCount();
    });
  }

  TM.stopPresencePolling = function () {
    if (TM.presencePollTimer) {
      clearInterval(TM.presencePollTimer);
      TM.presencePollTimer = null;
    }
  };

  /** 供定时轮询：Realtime 偶发不推送时仍能刷新在线人数 */
  TM.pollPresencePeers = function () {
    schedulePresenceRefresh();
  };

  TM.subscribePresencePeers = function (onDistinctUidCount) {
    if (TM.chPresence && TM.client) {
      TM.client.removeChannel(TM.chPresence);
      TM.chPresence = null;
    }
    TM.presenceCb = onDistinctUidCount;
    TM.chPresence = TM.client
      .channel(`tm-presence-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "presence" }, () => schedulePresenceRefresh())
      .subscribe((status) => {
        if (status === "SUBSCRIBED") schedulePresenceRefresh();
      });
    TM.stopPresencePolling();
    TM.presencePollTimer = setInterval(() => schedulePresenceRefresh(), 3200);
  };

  TM.stopPresenceHeartbeat = function () {
    if (TM.presenceInterval) {
      clearInterval(TM.presenceInterval);
      TM.presenceInterval = null;
    }
    if (TM.sessionPresenceId && TM.client) {
      TM.client.from("presence").delete().eq("id", TM.sessionPresenceId).then(() => {});
      TM.sessionPresenceId = null;
    }
  };

  TM.startPresenceHeartbeat = function () {
    TM.stopPresenceHeartbeat();
    TM.client.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user;
      if (!user) return;
      TM.sessionPresenceId = `p_${user.id}_${Math.random().toString(36).slice(2, 11)}`;
      const beat = () => {
        TM.client
          .from("presence")
          .upsert(
            {
              id: TM.sessionPresenceId,
              uid: user.id,
              last_seen: new Date().toISOString(),
            },
            { onConflict: "id" },
          )
          .then(({ error }) => {
            if (error) console.error("presence heartbeat", error);
          });
      };
      beat();
      TM.presenceInterval = setInterval(beat, 2500);
    });
  };

  TM.detachSenseListeners = function () {
    TM.chatCb = null;
    TM.presenceCb = null;
    TM.stopPresencePolling();
    TM.stopPresenceHeartbeat();
    if (TM.chChat && TM.client) {
      TM.client.removeChannel(TM.chChat);
      TM.chChat = null;
    }
    if (TM.chPresence && TM.client) {
      TM.client.removeChannel(TM.chPresence);
      TM.chPresence = null;
    }
  };

  TM.detachAllCloudListeners = function () {
    TM.detachAlbumListener();
    TM.detachSenseListeners();
    TM.detachSharedMusicListener();
  };

  window.tmCloud = TM;
})();
