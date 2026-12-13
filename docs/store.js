/* Ambient Studio PWA — Offline-First Local Store, Prompt Engine & Browser Plugin Scanner */

(function () {
  const STORAGE_KEY = "ambient_studio_pwa_state_v1";
  const D = window.AMBIENT_DATA;

  function nowIso() {
    return new Date().toISOString().slice(0, 19);
  }

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function inferCategory(pluginName, relPath = "") {
    const cleaned = `${pluginName} ${relPath}`.replace(/\bfabfilter\b/gi, "").toLowerCase();
    for (const [category, keywords] of D.CATEGORY_RULES) {
      for (const kw of keywords) {
        if (cleaned.includes(kw)) return category;
      }
    }
    return "Uncategorized";
  }

  function cleanDisplayName(rawStem) {
    const cleaned = rawStem
      .trim()
      .replace(/[\s_\-(]+(x64|64bit|64-bit|win64|vst3|vst2|clap)\)?$/i, "")
      .replace(/^[\s\-_]+|[\s\-_]+$/g, "");
    return cleaned || rawStem.trim();
  }

  function createInitialState() {
    const now = nowIso();
    let nextPluginId = 1;
    const plugins = D.BITWIG_NATIVE_DEVICES.map((dev) => ({
      id: nextPluginId++,
      name: dev.name,
      format: "Bitwig",
      category: dev.category,
      path: "Bitwig Studio Native",
      enabled: true,
      favorite: Boolean(dev.favorite),
      notes: dev.notes || "",
      source: "native",
      created_at: now,
      updated_at: now,
    }));

    return {
      version: 1,
      nextIds: { plugin: nextPluginId, track: 1, session: 1 },
      plugins,
      tracks: [],
      sessions: [],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createInitialState();
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.plugins)) {
        const fresh = createInitialState();
        saveState(fresh);
        return fresh;
      }
      return parsed;
    } catch {
      const fresh = createInitialState();
      saveState(fresh);
      return fresh;
    }
  }

  function saveState(st) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
  }

  function getNextUncompletedDay(st) {
    const completed = new Set(
      st.sessions
        .filter((s) => s.status === "completed" && s.lesson_day != null)
        .map((s) => s.lesson_day)
    );
    for (const lesson of D.CURRICULUM_LESSONS) {
      if (!completed.has(lesson.day_number)) return lesson.day_number;
    }
    return null;
  }

  function getProgressSummary(st) {
    const completedDays = new Set(
      st.sessions
        .filter((s) => s.status === "completed" && s.lesson_day != null)
        .map((s) => s.lesson_day)
    ).size;
    return {
      total_lessons: D.CURRICULUM_LESSONS.length,
      completed_days: completedDays,
      total_completed_sessions: st.sessions.filter((s) => s.status === "completed").length,
      finished_tracks: st.tracks.filter((t) => t.stage === "finished").length,
      active_tracks: st.tracks.filter((t) => t.stage !== "finished").length,
      third_party_plugins: st.plugins.filter((p) => p.format !== "Bitwig").length,
      next_day: getNextUncompletedDay(st),
    };
  }

  function weightedChoice(items, weights) {
    const total = weights.reduce((acc, w) => acc + w, 0);
    let r = Math.random() * total;
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  function resolvePluginsForSlots(st, slots, excludeNames = new Set()) {
    const enabled = st.plugins.filter((p) => p.enabled);
    const recentNames = new Set();
    for (const sess of st.sessions.slice(-2)) {
      for (const ap of sess.assigned_plugins || []) {
        if (ap.name) recentNames.add(ap.name);
      }
    }

    const picked = new Set();
    const assigned = [];

    slots.forEach((slot, idx) => {
      let candidates = enabled.filter((p) => p.category === slot && !picked.has(p.name));
      if (candidates.length === 0) {
        candidates = enabled.filter((p) => !picked.has(p.name));
      }
      if (candidates.length === 0) return;

      const fresh = candidates.filter((p) => !excludeNames.has(p.name));
      const pool = fresh.length ? fresh : candidates;

      const thirdParty = pool.filter((p) => p.format !== "Bitwig");
      const bitwigNative = pool.filter((p) => p.format === "Bitwig");

      let selectionPool = pool;
      if (thirdParty.length && (idx % 2 === 0 || !bitwigNative.length)) {
        selectionPool = thirdParty;
      } else if (bitwigNative.length && idx % 2 === 1 && Math.random() < 0.45) {
        selectionPool = bitwigNative;
      }

      const weights = selectionPool.map((p) => {
        let w = p.favorite ? 3.0 : 1.5;
        if (recentNames.has(p.name)) w *= 0.45;
        if (p.format !== "Bitwig") w *= 1.35;
        return w;
      });

      const chosen = weightedChoice(selectionPool, weights);
      picked.add(chosen.name);
      assigned.push({
        id: chosen.id,
        slot,
        name: chosen.name,
        format: chosen.format,
        category: chosen.category,
        notes: chosen.notes || "",
      });
    });

    return assigned;
  }

  function createCurriculumSession(st, dayNumber, trackId = null) {
    const lesson = D.CURRICULUM_LESSONS.find((l) => l.day_number === Number(dayNumber));
    if (!lesson) throw new Error(`Curriculum day ${dayNumber} not found`);
    const session = {
      id: st.nextIds.session++,
      session_date: todayIso(),
      mode: "curriculum",
      lesson_day: lesson.day_number,
      track_id: trackId,
      title: lesson.title,
      focus_area: `${lesson.phase_name} — ${lesson.summary}`,
      duration_minutes: lesson.duration_minutes,
      plugin_slots: [...lesson.plugin_slots],
      assigned_plugins: resolvePluginsForSlots(st, lesson.plugin_slots),
      steps: lesson.steps.map((text) => ({ text, done: false })),
      bitwig_tips: lesson.bitwig_tips,
      reflection_notes: "",
      status: "in_progress",
      elapsed_seconds: 0,
      created_at: nowIso(),
      completed_at: null,
    };
    st.sessions.push(session);
    saveState(st);
    return session;
  }

  function createFreePromptSession(st, trackId = null, durationMinutes = 30) {
    const mood = D.FREE_PROMPT_MOODS[Math.floor(Math.random() * D.FREE_PROMPT_MOODS.length)];
    const constraint =
      D.FREE_PROMPT_CONSTRAINTS[Math.floor(Math.random() * D.FREE_PROMPT_CONSTRAINTS.length)];
    const session = {
      id: st.nextIds.session++,
      session_date: todayIso(),
      mode: "free_prompt",
      lesson_day: null,
      track_id: trackId,
      title: `${constraint.title} · ${mood.mood}`,
      focus_area: `Mood: ${mood.mood} (${mood.key} · ~${mood.bpm} BPM) — ${mood.focus}.`,
      duration_minutes: Number(durationMinutes) || 30,
      plugin_slots: [...constraint.slots],
      assigned_plugins: resolvePluginsForSlots(st, constraint.slots),
      steps: constraint.steps.map((text) => ({ text, done: false })),
      bitwig_tips: constraint.tip,
      reflection_notes: "",
      status: "in_progress",
      elapsed_seconds: 0,
      created_at: nowIso(),
      completed_at: null,
    };
    st.sessions.push(session);
    saveState(st);
    return session;
  }

  function enrichTracks(st) {
    return [...st.tracks]
      .sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || "") || b.id - a.id)
      .map((t) => ({
        ...t,
        session_count: st.sessions.filter((s) => s.track_id === t.id).length,
        completed_sessions: st.sessions.filter((s) => s.track_id === t.id && s.status === "completed").length,
      }));
  }

  async function walkDirectoryHandle(dirHandle, relPrefix = "", found = []) {
    for await (const [name, handle] of dirHandle.entries()) {
      const lower = name.toLowerCase();
      const rel = relPrefix ? `${relPrefix}/${name}` : name;

      if (handle.kind === "directory") {
        if (lower.endsWith(".vst3")) {
          const clean = cleanDisplayName(name.slice(0, -5));
          found.push({
            name: clean,
            format: "VST3",
            category: inferCategory(clean, rel),
            path: rel,
          });
        } else {
          await walkDirectoryHandle(handle, rel, found);
        }
      } else if (handle.kind === "file") {
        if (lower.endsWith(".vst3")) {
          const clean = cleanDisplayName(name.slice(0, -5));
          found.push({
            name: clean,
            format: "VST3",
            category: inferCategory(clean, rel),
            path: rel,
          });
        } else if (lower.endsWith(".clap")) {
          const clean = cleanDisplayName(name.slice(0, -5));
          found.push({
            name: clean,
            format: "CLAP",
            category: inferCategory(clean, rel),
            path: rel,
          });
        } else if (lower.endsWith(".dll")) {
          if (D.IGNORED_DLL_PREFIXES.some((p) => lower.startsWith(p))) continue;
          const clean = cleanDisplayName(name.slice(0, -4));
          found.push({
            name: clean,
            format: "VST2",
            category: inferCategory(clean, rel),
            path: rel,
          });
        }
      }
    }
    return found;
  }

  function upsertPlugins(st, items, source = "scanned") {
    const now = nowIso();
    let newlyAdded = 0;
    let alreadyKnown = 0;

    for (const item of items) {
      const name = (item.name || "").trim();
      const format = (item.format || "VST3").trim();
      if (!name) continue;
      const existing = st.plugins.find(
        (p) => p.name.toLowerCase() === name.toLowerCase() && p.format === format
      );
      if (existing) {
        if (item.path && existing.path !== item.path) {
          existing.path = item.path;
          existing.updated_at = now;
        }
        alreadyKnown += 1;
      } else {
        st.plugins.push({
          id: st.nextIds.plugin++,
          name,
          format,
          category: item.category || inferCategory(name, item.path || ""),
          path: item.path || "",
          enabled: true,
          favorite: Boolean(item.favorite),
          notes: item.notes || "",
          source,
          created_at: now,
          updated_at: now,
        });
        newlyAdded += 1;
      }
    }
    saveState(st);
    return { total_found: items.length, newly_added: newlyAdded, already_known: alreadyKnown };
  }

  window.AmbientStore = {
    getToday() {
      const st = loadState();
      const today = todayIso();
      const todays = st.sessions.filter((s) => s.session_date === today);
      let session = todays.length ? todays[todays.length - 1] : null;
      if (!session) {
        const nextDay = getNextUncompletedDay(st);
        session =
          nextDay != null ? createCurriculumSession(st, nextDay) : createFreePromptSession(st);
      }
      return {
        session,
        progress: getProgressSummary(st),
        tracks: enrichTracks(st),
        categories: D.PLUGIN_CATEGORIES,
        stages: D.TRACK_STAGES,
      };
    },

    startSession({ mode = "curriculum", day_number = null, track_id = null, duration_minutes = 30 }) {
      const st = loadState();
      let session;
      if (mode === "free_prompt") {
        session = createFreePromptSession(st, track_id, duration_minutes);
      } else {
        const day = day_number != null ? Number(day_number) : getNextUncompletedDay(st) || 1;
        session = createCurriculumSession(st, day, track_id);
      }
      return { session, progress: getProgressSummary(st) };
    },

    updateSession(sessionId, updates) {
      const st = loadState();
      const sess = st.sessions.find((s) => s.id === Number(sessionId));
      if (!sess) throw new Error("Session not found");
      if ("steps" in updates) sess.steps = updates.steps;
      if ("assigned_plugins" in updates) sess.assigned_plugins = updates.assigned_plugins;
      if ("track_id" in updates) sess.track_id = updates.track_id;
      if ("reflection_notes" in updates) sess.reflection_notes = updates.reflection_notes;
      if ("duration_minutes" in updates) sess.duration_minutes = Number(updates.duration_minutes);
      if ("elapsed_seconds" in updates) sess.elapsed_seconds = Math.max(0, Number(updates.elapsed_seconds));
      if ("status" in updates) {
        sess.status = updates.status;
        sess.completed_at = updates.status === "completed" ? nowIso() : null;
      }
      saveState(st);
      return { session: sess, progress: getProgressSummary(st) };
    },

    rerollSessionPlugins(sessionId) {
      const st = loadState();
      const sess = st.sessions.find((s) => s.id === Number(sessionId));
      if (!sess) throw new Error("Session not found");
      const currentNames = new Set((sess.assigned_plugins || []).map((p) => p.name));
      const slots = sess.plugin_slots && sess.plugin_slots.length ? sess.plugin_slots : ["Synth", "Reverb", "Modulation/FX"];
      sess.assigned_plugins = resolvePluginsForSlots(st, slots, currentNames);
      saveState(st);
      return { session: sess };
    },

    getCurriculum() {
      const st = loadState();
      const compMap = new Map();
      for (const s of st.sessions) {
        if (s.status === "completed" && s.lesson_day != null) {
          compMap.set(s.lesson_day, (compMap.get(s.lesson_day) || 0) + 1);
        }
      }
      const lessons = D.CURRICULUM_LESSONS.map((l) => ({
        ...l,
        completed: compMap.has(l.day_number),
        completions: compMap.get(l.day_number) || 0,
      }));
      return { lessons, progress: getProgressSummary(st) };
    },

    getTracks() {
      const st = loadState();
      return { tracks: enrichTracks(st), stages: D.TRACK_STAGES };
    },

    getTrack(trackId) {
      const st = loadState();
      const track = st.tracks.find((t) => t.id === Number(trackId));
      if (!track) throw new Error("Track not found");
      const sessions = st.sessions
        .filter((s) => s.track_id === track.id)
        .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
      return { track: { ...track, sessions } };
    },

    createTrack(payload) {
      const st = loadState();
      const title = (payload.title || "").trim();
      if (!title) throw new Error("Track title is required");
      const stage = D.TRACK_STAGES.includes(payload.stage) ? payload.stage : "sketch";
      const now = nowIso();
      const track = {
        id: st.nextIds.track++,
        title,
        mood_key: (payload.mood_key || "").trim(),
        stage,
        bitwig_project_path: (payload.bitwig_project_path || "").trim(),
        next_action: (payload.next_action || "").trim(),
        notes: (payload.notes || "").trim(),
        created_at: now,
        updated_at: now,
      };
      st.tracks.push(track);
      saveState(st);
      return { track: { ...track, session_count: 0, completed_sessions: 0 } };
    },

    updateTrack(trackId, updates) {
      const st = loadState();
      const track = st.tracks.find((t) => t.id === Number(trackId));
      if (!track) throw new Error("Track not found");
      for (const k of ["title", "mood_key", "stage", "bitwig_project_path", "next_action", "notes"]) {
        if (k in updates) {
          track[k] = typeof updates[k] === "string" ? updates[k].trim() : updates[k];
        }
      }
      track.updated_at = nowIso();
      saveState(st);
      return this.getTrack(trackId);
    },

    deleteTrack(trackId) {
      const st = loadState();
      const id = Number(trackId);
      st.tracks = st.tracks.filter((t) => t.id !== id);
      st.sessions.forEach((s) => {
        if (s.track_id === id) s.track_id = null;
      });
      saveState(st);
      return { deleted: true };
    },

    getPlugins() {
      const st = loadState();
      const sorted = [...st.plugins].sort(
        (a, b) =>
          Number(b.favorite) - Number(a.favorite) ||
          a.format.localeCompare(b.format) ||
          a.name.localeCompare(b.name)
      );
      return { plugins: sorted, categories: D.PLUGIN_CATEGORIES };
    },

    addPlugin(payload) {
      const st = loadState();
      const name = (payload.name || "").trim();
      if (!name) throw new Error("Plugin name is required");
      const now = nowIso();
      const plugin = {
        id: st.nextIds.plugin++,
        name,
        format: (payload.format || "VST3").trim(),
        category: (payload.category || "Uncategorized").trim(),
        path: (payload.path || "").trim(),
        enabled: true,
        favorite: Boolean(payload.favorite),
        notes: (payload.notes || "").trim(),
        source: "manual",
        created_at: now,
        updated_at: now,
      };
      st.plugins.push(plugin);
      saveState(st);
      return { plugin };
    },

    updatePlugin(pluginId, updates) {
      const st = loadState();
      const p = st.plugins.find((x) => x.id === Number(pluginId));
      if (!p) throw new Error("Plugin not found");
      for (const k of ["name", "format", "category", "path", "enabled", "favorite", "notes"]) {
        if (k in updates) p[k] = updates[k];
      }
      p.updated_at = nowIso();
      saveState(st);
      return { plugin: p };
    },

    deletePlugin(pluginId) {
      const st = loadState();
      st.plugins = st.plugins.filter((x) => x.id !== Number(pluginId));
      saveState(st);
      return { deleted: true };
    },

    supportsDirectoryPicker() {
      return typeof window.showDirectoryPicker === "function";
    },

    async scanBrowserFolder() {
      if (!this.supportsDirectoryPicker()) {
        throw new Error("Folder picker requires Chrome or Edge on desktop. Use 'Import List' or '+ Add Plugin' instead.");
      }
      const dirHandle = await window.showDirectoryPicker({ mode: "read" });
      const discovered = await walkDirectoryHandle(dirHandle);
      const st = loadState();
      const summary = upsertPlugins(st, discovered, "scanned");
      return { summary, plugins: this.getPlugins().plugins };
    },

    importPluginLines(text, defaultFormat = "VST3") {
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const items = lines.map((line) => {
        const clean = cleanDisplayName(line.replace(/\.(vst3|clap|dll)$/i, ""));
        let fmt = defaultFormat;
        if (/\.clap$/i.test(line)) fmt = "CLAP";
        else if (/\.dll$/i.test(line)) fmt = "VST2";
        else if (/\.vst3$/i.test(line)) fmt = "VST3";
        return { name: clean, format: fmt, category: inferCategory(clean) };
      });
      const st = loadState();
      const summary = upsertPlugins(st, items, "manual");
      return { summary, plugins: this.getPlugins().plugins };
    },

    exportBackupJson() {
      return JSON.stringify(loadState(), null, 2);
    },

    importBackupJson(jsonText) {
      const parsed = JSON.parse(jsonText);
      if (!parsed || !Array.isArray(parsed.plugins) || !Array.isArray(parsed.tracks) || !Array.isArray(parsed.sessions)) {
        throw new Error("Invalid Ambient Studio backup file");
      }
      saveState(parsed);
      return { ok: true };
    },
  };
})();
