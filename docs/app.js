/* Ambient Studio — Offline-First Static PWA Frontend */

const STAGE_LABELS = {
  sketch: "Sketch",
  layering: "Layering",
  arrangement: "Arrangement",
  mix: "Mix",
  finished: "Finished",
};

const Store = window.AmbientStore;

const state = {
  view: "today",
  session: null,
  progress: null,
  tracks: [],
  curriculum: [],
  plugins: [],
  categories: [],
  stages: ["sketch", "layering", "arrangement", "mix", "finished"],
  pluginFilterFormat: "ALL",
  pluginFilterCategory: "ALL",
  pluginSearch: "",
  timerRunning: false,
  timerInterval: null,
  notesDebounce: null,
  deferredInstallPrompt: null,
};

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function showToast(msg) {
  const container = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

function openModal(html) {
  const backdrop = document.getElementById("modal-backdrop");
  const box = document.getElementById("modal-box");
  box.innerHTML = html;
  backdrop.classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-backdrop").classList.add("hidden");
}

function formatPillClass(fmt) {
  if (fmt === "Bitwig") return "pill-amber";
  if (fmt === "VST3") return "pill-teal";
  if (fmt === "CLAP") return "pill-indigo";
  return "pill-muted";
}

// ---------------------------------------------------------------------------
// Data Loading
// ---------------------------------------------------------------------------
function loadToday() {
  const data = Store.getToday();
  state.session = data.session;
  state.progress = data.progress;
  state.tracks = data.tracks;
  state.categories = data.categories;
  state.stages = data.stages;
  renderTopbarStats();
  renderToday();
}

function loadCurriculum() {
  const data = Store.getCurriculum();
  state.curriculum = data.lessons;
  state.progress = data.progress;
  renderTopbarStats();
  renderCurriculum();
}

function loadTracks() {
  const data = Store.getTracks();
  state.tracks = data.tracks;
  renderTracks();
}

function loadPlugins() {
  const data = Store.getPlugins();
  state.plugins = data.plugins;
  state.categories = data.categories;
  renderPlugins();
}

function switchView(viewName) {
  state.view = viewName;
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });
  document.querySelectorAll(".view").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });

  if (viewName === "today") loadToday();
  if (viewName === "curriculum") loadCurriculum();
  if (viewName === "tracks") loadTracks();
  if (viewName === "plugins") loadPlugins();
}

// ---------------------------------------------------------------------------
// Topbar Stats & Backup Modal
// ---------------------------------------------------------------------------
function renderTopbarStats() {
  const p = state.progress;
  if (!p) return;
  document.getElementById("topbar-stats").innerHTML = `
    <span class="stat-chip">Path: <strong>${p.completed_days}/${p.total_lessons}</strong></span>
    <span class="stat-chip">Tracks: <strong>${p.finished_tracks}</strong> done · <strong>${p.active_tracks}</strong> active</span>
    <span class="stat-chip">Plugins: <strong>${p.third_party_plugins}</strong> 3rd-party</span>
  `;
}

function openBackupModal() {
  openModal(`
    <h3>Backup &amp; Restore Local Data</h3>
    <p style="margin: 0 0 14px; color: var(--text-muted); font-size: 0.86rem;">
      Your progress, tracks, and plugin rack are stored locally in this browser for 100% offline use.
      Export a JSON backup anytime to transfer between devices.
    </p>
    <div class="form-grid">
      <button class="btn btn-primary" id="btn-export-json">⬇ Download Studio Backup (.json)</button>
      <div style="border-top: 1px solid var(--border); padding-top: 14px;">
        <label class="field-label">Restore from Backup File</label>
        <input type="file" id="input-restore-json" accept="application/json,.json" style="padding: 8px; background: var(--bg); border: 1px solid var(--border-strong); border-radius: 9px; width: 100%;" />
      </div>
      <div class="row" style="justify-content: flex-end; margin-top: 6px;">
        <button class="btn" id="btn-cancel-modal">Close</button>
      </div>
    </div>
  `);

  document.getElementById("btn-cancel-modal")?.addEventListener("click", closeModal);
  document.getElementById("btn-export-json")?.addEventListener("click", () => {
    const json = Store.exportBackupJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ambient-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded studio backup JSON");
  });

  document.getElementById("input-restore-json")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      Store.importBackupJson(text);
      closeModal();
      showToast("Restored backup successfully");
      switchView(state.view);
    } catch (err) {
      showToast(err.message || "Could not restore backup");
    }
  });
}

// ---------------------------------------------------------------------------
// VIEW 1: TODAY'S SESSION
// ---------------------------------------------------------------------------
function renderToday() {
  const container = document.getElementById("view-today");
  const s = state.session;
  if (!s) {
    container.innerHTML = `<div class="card empty-state">Loading today's session...</div>`;
    return;
  }

  const doneCount = s.steps.filter((st) => st.done).length;
  const totalSteps = s.steps.length || 1;
  const stepPct = Math.round((doneCount / totalSteps) * 100);
  const targetSecs = (s.duration_minutes || 30) * 60;
  const remaining = Math.max(0, targetSecs - (s.elapsed_seconds || 0));
  const timerPct = Math.min(100, Math.round(((s.elapsed_seconds || 0) / targetSecs) * 100));
  const isCompleted = s.status === "completed";

  const badgeHtml =
    s.mode === "curriculum"
      ? `<span class="pill pill-teal">Day ${s.lesson_day} of 28</span>`
      : `<span class="pill pill-indigo">Free Practice Prompt</span>`;

  const statusHtml = isCompleted
    ? `<span class="pill pill-green">✓ Completed</span>`
    : `<span class="pill pill-amber">In Progress</span>`;

  const canPickFolder = Store.supportsDirectoryPicker();
  const scanBanner =
    state.progress && state.progress.third_party_plugins === 0
      ? `<div class="scan-prompt-banner">
           <span>Add your installed VST3/CLAP/VST2 plugins so daily prompts use your real studio gear alongside Bitwig devices.</span>
           <div class="row" style="gap: 6px;">
             ${canPickFolder ? `<button class="btn btn-amber btn-sm" id="btn-quick-scan">📂 Pick Plugin Folder</button>` : ""}
             <button class="btn btn-sm" id="btn-goto-plugins">Open Plugin Rack</button>
           </div>
         </div>`
      : "";

  const trackOptions = state.tracks
    .map(
      (t) =>
        `<option value="${t.id}" ${s.track_id === t.id ? "selected" : ""}>[${STAGE_LABELS[t.stage]}] ${escapeHtml(t.title)}</option>`
    )
    .join("");

  container.innerHTML = `
    <div class="today-grid">
      <div class="stack">
        <div class="card">
          <div class="row-between">
            <div class="row">
              ${badgeHtml}
              ${statusHtml}
              <span class="pill pill-muted mono">${s.session_date}</span>
            </div>
            <div class="row">
              <button class="btn btn-sm" id="btn-free-prompt">✦ New Free Prompt</button>
              ${isCompleted && state.progress?.next_day ? `<button class="btn btn-primary btn-sm" id="btn-next-day">Start Day ${state.progress.next_day} →</button>` : ""}
            </div>
          </div>
          <h2 class="session-title">${escapeHtml(s.title)}</h2>
          <p class="session-focus">${escapeHtml(s.focus_area)}</p>
        </div>

        <div class="card">
          <div class="row-between" style="margin-bottom: 12px;">
            <h3 class="section-heading" style="margin: 0;">Today's Bitwig &amp; Plugin Constraint</h3>
            <button class="btn btn-sm" id="btn-reroll-plugins">↻ Reroll Plugins</button>
          </div>
          <div class="plugin-slots-grid">
            ${s.assigned_plugins
              .map(
                (p) => `
              <div class="plugin-slot-card">
                <div class="row-between">
                  <span class="slot-role">${escapeHtml(p.slot || p.category)}</span>
                  <span class="pill ${formatPillClass(p.format)} mono">${escapeHtml(p.format)}</span>
                </div>
                <div class="plugin-name">${escapeHtml(p.name)}</div>
                ${p.notes ? `<div class="plugin-note">${escapeHtml(p.notes)}</div>` : ""}
              </div>
            `
              )
              .join("")}
          </div>
          ${scanBanner}
        </div>

        <div class="card">
          <div class="row-between" style="margin-bottom: 10px;">
            <h3 class="section-heading" style="margin: 0;">Step-by-Step Bitwig Exercise</h3>
            <span class="mono" style="font-size: 0.8rem; color: var(--text-muted);">${doneCount}/${s.steps.length} steps (${stepPct}%)</span>
          </div>
          <div class="progress-bar" style="margin-top: 4px;"><div class="progress-fill" style="width: ${stepPct}%"></div></div>
          <ul class="checklist" id="session-checklist">
            ${s.steps
              .map(
                (st, idx) => `
              <li class="checklist-item ${st.done ? "done" : ""}" data-step-idx="${idx}">
                <input type="checkbox" ${st.done ? "checked" : ""} />
                <span>${escapeHtml(st.text)}</span>
              </li>
            `
              )
              .join("")}
          </ul>

          ${
            s.bitwig_tips
              ? `<div class="bitwig-tip-box">
                   <strong>Bitwig Studio Tip</strong>
                   ${escapeHtml(s.bitwig_tips)}
                 </div>`
              : ""
          }
        </div>
      </div>

      <div class="stack">
        <div class="card timer-card ${state.timerRunning ? "running" : ""}" id="timer-card">
          <h3 class="section-heading">Practice Timer</h3>
          <div class="timer-display" id="timer-display">${formatTime(remaining)}</div>
          <div class="timer-sub" id="timer-sub">Elapsed: ${formatTime(s.elapsed_seconds || 0)} / ${s.duration_minutes}m target</div>
          <div class="progress-bar"><div class="progress-fill" id="timer-progress" style="width: ${timerPct}%"></div></div>
          <div class="row" style="justify-content: center;">
            <button class="btn ${state.timerRunning ? "btn-amber" : "btn-primary"}" id="btn-timer-toggle">
              ${state.timerRunning ? "⏸ Pause" : "▶ Start Session"}
            </button>
            <button class="btn btn-sm" id="btn-timer-reset">Reset</button>
          </div>
          <div class="preset-row">
            ${[15, 25, 30, 45, 60]
              .map(
                (m) =>
                  `<button class="preset-btn ${s.duration_minutes === m ? "active" : ""}" data-preset-min="${m}">${m}m</button>`
              )
              .join("")}
          </div>
        </div>

        <div class="card">
          <div class="row-between" style="margin-bottom: 10px;">
            <h3 class="section-heading" style="margin: 0;">Linked Track (Escape the Loop Trap)</h3>
            <button class="btn btn-sm" id="btn-quick-new-track">+ New Sketch</button>
          </div>
          <label class="field-label" for="session-track-select">Active Track in Pipeline</label>
          <select id="session-track-select">
            <option value="">— Standalone practice study —</option>
            ${trackOptions}
          </select>

          <div style="margin-top: 16px;">
            <label class="field-label" for="session-notes">Session Notes &amp; Sound Design Ideas</label>
            <textarea id="session-notes" placeholder="What patch, modulation, or Bitwig chain worked well today? What's the next step for this track?">${escapeHtml(s.reflection_notes || "")}</textarea>
          </div>

          <div class="row-between" style="margin-top: 16px;">
            <span style="font-size: 0.78rem; color: var(--text-dim);" id="notes-save-hint">Saved offline in browser</span>
            <button class="btn ${isCompleted ? "" : "btn-primary"}" id="btn-complete-session">
              ${isCompleted ? "Reopen Session" : "✓ Complete Session"}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  bindTodayEvents();
}

function bindTodayEvents() {
  const s = state.session;
  if (!s) return;

  document.getElementById("btn-reroll-plugins")?.addEventListener("click", () => {
    const data = Store.rerollSessionPlugins(s.id);
    state.session = data.session;
    renderToday();
    showToast("Rolled a fresh Bitwig + plugin combination");
  });

  document.getElementById("btn-free-prompt")?.addEventListener("click", () => {
    stopTimer(false);
    const data = Store.startSession({ mode: "free_prompt", track_id: s.track_id });
    state.session = data.session;
    state.progress = data.progress;
    renderTopbarStats();
    renderToday();
    showToast("Generated a new offline ambient prompt");
  });

  document.getElementById("btn-next-day")?.addEventListener("click", () => {
    stopTimer(false);
    const nextDay = state.progress?.next_day;
    if (!nextDay) return;
    const data = Store.startSession({ mode: "curriculum", day_number: nextDay, track_id: s.track_id });
    state.session = data.session;
    state.progress = data.progress;
    renderTopbarStats();
    renderToday();
    showToast(`Loaded Day ${nextDay}`);
  });

  document.getElementById("btn-quick-scan")?.addEventListener("click", async () => {
    try {
      const data = await Store.scanBrowserFolder();
      showToast(`Found ${data.summary.total_found} plugins (${data.summary.newly_added} new)`);
      loadToday();
      if (data.summary.total_found > 0) {
        state.session = Store.rerollSessionPlugins(state.session.id).session;
        renderToday();
      }
    } catch (err) {
      if (err.name !== "AbortError") showToast(err.message);
    }
  });

  document.getElementById("btn-goto-plugins")?.addEventListener("click", () => switchView("plugins"));

  document.querySelectorAll("#session-checklist .checklist-item").forEach((item) => {
    item.addEventListener("click", () => {
      const idx = Number(item.dataset.stepIdx);
      const updatedSteps = s.steps.map((st, i) => (i === idx ? { ...st, done: !st.done } : st));
      state.session = Store.updateSession(s.id, { steps: updatedSteps }).session;
      renderToday();
    });
  });

  document.getElementById("btn-timer-toggle")?.addEventListener("click", () => {
    if (state.timerRunning) stopTimer(true);
    else startTimer();
    renderToday();
  });

  document.getElementById("btn-timer-reset")?.addEventListener("click", () => {
    stopTimer(false);
    state.session = Store.updateSession(s.id, { elapsed_seconds: 0 }).session;
    renderToday();
  });

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mins = Number(btn.dataset.presetMin);
      state.session = Store.updateSession(s.id, { duration_minutes: mins }).session;
      renderToday();
    });
  });

  document.getElementById("session-track-select")?.addEventListener("change", (e) => {
    const val = e.target.value ? Number(e.target.value) : null;
    state.session = Store.updateSession(s.id, { track_id: val }).session;
    showToast(val ? "Linked session to track" : "Unlinked track");
  });

  document.getElementById("btn-quick-new-track")?.addEventListener("click", () => {
    openTrackFormModal(null, (newTrack) => {
      state.tracks.unshift(newTrack);
      state.session = Store.updateSession(s.id, { track_id: newTrack.id }).session;
      renderToday();
      showToast(`Created & linked "${newTrack.title}"`);
    });
  });

  document.getElementById("session-notes")?.addEventListener("input", (e) => {
    state.session.reflection_notes = e.target.value;
    const hint = document.getElementById("notes-save-hint");
    if (hint) hint.textContent = "Saving...";
    clearTimeout(state.notesDebounce);
    state.notesDebounce = setTimeout(() => {
      Store.updateSession(s.id, { reflection_notes: state.session.reflection_notes });
      if (hint) hint.textContent = "Saved offline";
    }, 350);
  });

  document.getElementById("btn-complete-session")?.addEventListener("click", () => {
    stopTimer(false);
    const nextStatus = s.status === "completed" ? "in_progress" : "completed";
    const data = Store.updateSession(s.id, {
      status: nextStatus,
      elapsed_seconds: state.session.elapsed_seconds || 0,
      reflection_notes: state.session.reflection_notes || "",
    });
    state.session = data.session;
    state.progress = data.progress;
    renderTopbarStats();
    renderToday();
    showToast(nextStatus === "completed" ? "Session completed! Great daily work." : "Session reopened");
  });
}

function startTimer() {
  if (state.timerRunning) return;
  state.timerRunning = true;
  let ticks = 0;
  state.timerInterval = setInterval(() => {
    if (!state.session) return;
    state.session.elapsed_seconds = (state.session.elapsed_seconds || 0) + 1;
    ticks += 1;

    const targetSecs = (state.session.duration_minutes || 30) * 60;
    const remaining = Math.max(0, targetSecs - state.session.elapsed_seconds);
    const pct = Math.min(100, Math.round((state.session.elapsed_seconds / targetSecs) * 100));

    const disp = document.getElementById("timer-display");
    const sub = document.getElementById("timer-sub");
    const bar = document.getElementById("timer-progress");
    if (disp) disp.textContent = formatTime(remaining);
    if (sub) sub.textContent = `Elapsed: ${formatTime(state.session.elapsed_seconds)} / ${state.session.duration_minutes}m target`;
    if (bar) bar.style.width = `${pct}%`;

    if (ticks % 5 === 0) {
      Store.updateSession(state.session.id, { elapsed_seconds: state.session.elapsed_seconds });
    }
  }, 1000);
}

function stopTimer(persist = true) {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  state.timerRunning = false;
  if (persist && state.session) {
    Store.updateSession(state.session.id, { elapsed_seconds: state.session.elapsed_seconds || 0 });
  }
}

// ---------------------------------------------------------------------------
// VIEW 2: 28-DAY CURRICULUM
// ---------------------------------------------------------------------------
function renderCurriculum() {
  const container = document.getElementById("view-curriculum");
  const lessons = state.curriculum;
  const nextDay = state.progress?.next_day;
  const weeks = [1, 2, 3, 4];

  container.innerHTML = `
    <div class="row-between" style="margin-bottom: 18px;">
      <div>
        <h2 style="margin: 0 0 4px;">28-Day Ambient Production Path</h2>
        <p style="margin: 0; color: var(--text-muted); font-size: 0.9rem;">
          Structured daily Bitwig Studio exercises from single-note drones to finished, mastered ambient tracks.
        </p>
      </div>
      <span class="pill pill-teal mono">${state.progress?.completed_days || 0} / ${lessons.length} Days Completed</span>
    </div>

    ${weeks
      .map((w) => {
        const weekLessons = lessons.filter((l) => l.week_number === w);
        const phaseName = weekLessons[0]?.phase_name || `Week ${w}`;
        const doneInWeek = weekLessons.filter((l) => l.completed).length;
        return `
        <div class="week-block">
          <div class="week-header">
            <h3 style="margin: 0; font-size: 1.05rem;">${escapeHtml(phaseName)}</h3>
            <span class="pill ${doneInWeek === weekLessons.length ? "pill-green" : "pill-muted"} mono">${doneInWeek}/${weekLessons.length}</span>
          </div>
          <div class="lesson-grid">
            ${weekLessons
              .map(
                (l) => `
              <div class="lesson-card ${l.completed ? "completed" : ""} ${l.day_number === nextDay ? "current" : ""}">
                <div>
                  <div class="row-between">
                    <span class="pill ${l.completed ? "pill-green" : l.day_number === nextDay ? "pill-teal" : "pill-muted"} mono">
                      ${l.completed ? "✓ " : ""}Day ${l.day_number}
                    </span>
                    <span class="mono" style="font-size: 0.76rem; color: var(--text-dim);">${l.duration_minutes}m</span>
                  </div>
                  <h4>${escapeHtml(l.title)}</h4>
                  <p>${escapeHtml(l.summary)}</p>
                </div>
                <div>
                  <div class="row" style="margin-bottom: 10px; gap: 5px;">
                    ${l.plugin_slots.map((sl) => `<span class="pill pill-muted">${escapeHtml(sl)}</span>`).join("")}
                  </div>
                  <button class="btn btn-sm ${l.day_number === nextDay ? "btn-primary" : ""}" data-start-day="${l.day_number}" style="width: 100%;">
                    ${l.completed ? "Practice Again" : l.day_number === nextDay ? "Start Next Lesson →" : "Load as Today's Session"}
                  </button>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `;
      })
      .join("")}
  `;

  container.querySelectorAll("[data-start-day]").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopTimer(false);
      const day = Number(btn.dataset.startDay);
      const data = Store.startSession({ mode: "curriculum", day_number: day });
      state.session = data.session;
      state.progress = data.progress;
      showToast(`Loaded Day ${day}: ${data.session.title}`);
      switchView("today");
    });
  });
}

// ---------------------------------------------------------------------------
// VIEW 3: TRACK PIPELINE
// ---------------------------------------------------------------------------
function renderTracks() {
  const container = document.getElementById("view-tracks");
  const stages = state.stages;

  container.innerHTML = `
    <div class="row-between" style="margin-bottom: 18px;">
      <div>
        <h2 style="margin: 0 0 4px;">Track Pipeline</h2>
        <p style="margin: 0; color: var(--text-muted); font-size: 0.9rem;">
          Turn daily Bitwig sketches into finished ambient tracks—always leave a clear Next Action so you never stall in the loop trap.
        </p>
      </div>
      <button class="btn btn-primary" id="btn-add-track">+ New Track</button>
    </div>

    <div class="pipeline-board">
      ${stages
        .map((st, stageIdx) => {
          const colTracks = state.tracks.filter((t) => t.stage === st);
          return `
          <div class="pipeline-col">
            <div class="pipeline-col-header">
              <span>${STAGE_LABELS[st]}</span>
              <span class="mono">${colTracks.length}</span>
            </div>
            ${
              colTracks.length === 0
                ? `<div class="empty-state">No tracks here yet</div>`
                : colTracks
                    .map(
                      (t) => `
                  <div class="track-card" data-open-track="${t.id}">
                    <div class="track-card-title">${escapeHtml(t.title)}</div>
                    ${t.mood_key ? `<div class="track-card-meta">${escapeHtml(t.mood_key)}</div>` : ""}
                    ${t.next_action ? `<div class="track-card-next">Next: ${escapeHtml(t.next_action)}</div>` : ""}
                    <div class="track-card-footer">
                      <span style="font-size: 0.74rem; color: var(--text-dim);">${t.session_count || 0} sessions</span>
                      <div class="row" style="gap: 4px;">
                        ${stageIdx > 0 ? `<button class="btn btn-sm btn-icon" title="Move back" data-move-track="${t.id}" data-target-stage="${stages[stageIdx - 1]}">←</button>` : ""}
                        ${stageIdx < stages.length - 1 ? `<button class="btn btn-sm btn-icon" title="Advance stage" data-move-track="${t.id}" data-target-stage="${stages[stageIdx + 1]}">→</button>` : ""}
                      </div>
                    </div>
                  </div>
                `
                    )
                    .join("")
            }
          </div>
        `;
        })
        .join("")}
    </div>
  `;

  document.getElementById("btn-add-track")?.addEventListener("click", () => {
    openTrackFormModal(null, () => {
      loadTracks();
      state.progress = Store.getToday().progress;
      renderTopbarStats();
    });
  });

  container.querySelectorAll("[data-move-track]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.moveTrack);
      const targetStage = btn.dataset.targetStage;
      Store.updateTrack(id, { stage: targetStage });
      showToast(`Moved track to ${STAGE_LABELS[targetStage]}`);
      loadTracks();
      state.progress = Store.getToday().progress;
      renderTopbarStats();
    });
  });

  container.querySelectorAll("[data-open-track]").forEach((card) => {
    card.addEventListener("click", () => {
      const id = Number(card.dataset.openTrack);
      const data = Store.getTrack(id);
      openTrackFormModal(data.track, () => loadTracks());
    });
  });
}

function openTrackFormModal(track, onSaved) {
  const isEdit = Boolean(track);
  const sessionsHtml =
    isEdit && track.sessions && track.sessions.length
      ? `<div style="margin-top: 14px; border-top: 1px solid var(--border); padding-top: 12px;">
           <label class="field-label">Linked Practice Sessions (${track.sessions.length})</label>
           <div class="stack" style="gap: 6px;">
             ${track.sessions
               .map(
                 (s) => `
               <div class="folder-row">
                 <div>
                   <strong>${escapeHtml(s.title)}</strong>
                   <div style="font-size: 0.75rem; color: var(--text-dim);">${s.session_date} · ${formatTime(s.elapsed_seconds)} · ${s.status}</div>
                 </div>
               </div>
             `
               )
               .join("")}
           </div>
         </div>`
      : "";

  openModal(`
    <h3>${isEdit ? "Edit Track" : "New Track Sketch"}</h3>
    <form id="track-form" class="form-grid">
      <div>
        <label class="field-label">Track Title</label>
        <input type="text" name="title" required value="${escapeHtml(track?.title || "")}" placeholder="e.g., Polar Drift" />
      </div>
      <div class="row" style="gap: 12px;">
        <div style="flex: 1;">
          <label class="field-label">Key / BPM / Mood</label>
          <input type="text" name="mood_key" value="${escapeHtml(track?.mood_key || "")}" placeholder="e.g., D Dorian · 66 BPM" />
        </div>
        <div style="width: 170px;">
          <label class="field-label">Stage</label>
          <select name="stage">
            ${state.stages
              .map((st) => `<option value="${st}" ${(track?.stage || "sketch") === st ? "selected" : ""}>${STAGE_LABELS[st]}</option>`)
              .join("")}
          </select>
        </div>
      </div>
      <div>
        <label class="field-label">Next Action (to resume effortlessly)</label>
        <input type="text" name="next_action" value="${escapeHtml(track?.next_action || "")}" placeholder="e.g., Lay out 4-min arrangement skeleton & add B-section" />
      </div>
      <div>
        <label class="field-label">Bitwig Project Path / File Name</label>
        <input type="text" name="bitwig_project_path" value="${escapeHtml(track?.bitwig_project_path || "")}" placeholder="e.g., D:\\Music\\Bitwig\\Polar Drift\\Polar Drift.bwproject" />
      </div>
      <div>
        <label class="field-label">Production Notes</label>
        <textarea name="notes" placeholder="Key synths, presets, reverb chains, reference tracks...">${escapeHtml(track?.notes || "")}</textarea>
      </div>
      <div class="row-between" style="margin-top: 6px;">
        ${isEdit ? `<button type="button" class="btn btn-danger btn-sm" id="btn-delete-track">Delete Track</button>` : `<span></span>`}
        <div class="row">
          <button type="button" class="btn" id="btn-cancel-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Create Track"}</button>
        </div>
      </div>
    </form>
    ${sessionsHtml}
  `);

  document.getElementById("btn-cancel-modal")?.addEventListener("click", closeModal);
  document.getElementById("btn-delete-track")?.addEventListener("click", () => {
    Store.deleteTrack(track.id);
    closeModal();
    showToast("Track deleted");
    onSaved();
  });

  document.getElementById("track-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    const saved = isEdit ? Store.updateTrack(track.id, payload).track : Store.createTrack(payload).track;
    closeModal();
    onSaved(saved);
  });
}

// ---------------------------------------------------------------------------
// VIEW 4: PLUGIN RACK
// ---------------------------------------------------------------------------
function renderPlugins() {
  const container = document.getElementById("view-plugins");
  const q = state.pluginSearch.trim().toLowerCase();

  const filtered = state.plugins.filter((p) => {
    if (state.pluginFilterFormat !== "ALL" && p.format !== state.pluginFilterFormat) return false;
    if (state.pluginFilterCategory !== "ALL" && p.category !== state.pluginFilterCategory) return false;
    if (q && !p.name.toLowerCase().includes(q) && !p.notes.toLowerCase().includes(q)) return false;
    return true;
  });

  const formats = ["ALL", "VST3", "CLAP", "VST2", "Bitwig"];
  const canPickFolder = Store.supportsDirectoryPicker();

  container.innerHTML = `
    <div class="row-between" style="margin-bottom: 18px;">
      <div>
        <h2 style="margin: 0 0 4px;">Bitwig &amp; Installed Plugin Rack</h2>
        <p style="margin: 0; color: var(--text-muted); font-size: 0.9rem;">
          Pick a local VST3/CLAP/VST2 folder in Chrome/Edge, paste a list, or add plugins manually so daily prompts use your studio gear.
        </p>
      </div>
      <div class="row">
        <button class="btn" id="btn-bulk-import">▤ Bulk Import</button>
        <button class="btn" id="btn-add-plugin">+ Add Plugin</button>
        ${canPickFolder ? `<button class="btn btn-primary" id="btn-scan-plugins">📂 Pick Plugin Folder</button>` : ""}
      </div>
    </div>

    <div class="card">
      <div class="plugin-controls">
        <input type="search" id="plugin-search" value="${escapeHtml(state.pluginSearch)}" placeholder="Search plugins by name or note..." />
        <select id="plugin-cat-filter">
          <option value="ALL">All Categories</option>
          ${state.categories
            .map((c) => `<option value="${c}" ${state.pluginFilterCategory === c ? "selected" : ""}>${c}</option>`)
            .join("")}
        </select>
        <div class="row" style="justify-content: flex-end;">
          <span class="mono" style="font-size: 0.82rem; color: var(--text-muted);">${filtered.length} shown</span>
        </div>
      </div>

      <div class="filter-pills">
        ${formats
          .map(
            (fmt) =>
              `<button class="filter-pill ${state.pluginFilterFormat === fmt ? "active" : ""}" data-fmt-filter="${fmt}">${fmt}</button>`
          )
          .join("")}
      </div>

      <div class="plugin-table-wrap">
        <table class="plugin-table">
          <thead>
            <tr>
              <th style="width: 44px;">Fav</th>
              <th>Plugin</th>
              <th style="width: 90px;">Format</th>
              <th style="width: 185px;">Category</th>
              <th style="width: 105px;">In Prompts</th>
              <th style="width: 60px;"></th>
            </tr>
          </thead>
          <tbody>
            ${
              filtered.length === 0
                ? `<tr><td colspan="6" class="empty-state">No plugins match your filters.</td></tr>`
                : filtered
                    .map(
                      (p) => `
                  <tr>
                    <td>
                      <button class="star-btn ${p.favorite ? "active" : ""}" data-fav-plugin="${p.id}" title="Prioritize in daily prompts">
                        ${p.favorite ? "★" : "☆"}
                      </button>
                    </td>
                    <td>
                      <div style="font-weight: 600;">${escapeHtml(p.name)}</div>
                      ${p.notes ? `<div style="font-size: 0.76rem; color: var(--text-dim);">${escapeHtml(p.notes)}</div>` : ""}
                    </td>
                    <td><span class="pill ${formatPillClass(p.format)} mono">${escapeHtml(p.format)}</span></td>
                    <td>
                      <select data-cat-plugin="${p.id}" style="padding: 5px 8px; font-size: 0.82rem;">
                        ${state.categories
                          .map((c) => `<option value="${c}" ${p.category === c ? "selected" : ""}>${c}</option>`)
                          .join("")}
                      </select>
                    </td>
                    <td>
                      <label class="row" style="gap: 6px; cursor: pointer; font-size: 0.8rem; color: var(--text-muted);">
                        <input type="checkbox" data-enable-plugin="${p.id}" ${p.enabled ? "checked" : ""} style="accent-color: var(--teal);" />
                        ${p.enabled ? "Active" : "Muted"}
                      </label>
                    </td>
                    <td>
                      ${p.source !== "native" ? `<button class="btn btn-sm btn-icon" data-del-plugin="${p.id}" title="Remove plugin">✕</button>` : ""}
                    </td>
                  </tr>
                `
                    )
                    .join("")
            }
          </tbody>
        </table>
      </div>
    </div>
  `;

  bindPluginEvents();
}

function bindPluginEvents() {
  document.getElementById("btn-scan-plugins")?.addEventListener("click", async () => {
    try {
      const data = await Store.scanBrowserFolder();
      state.plugins = data.plugins;
      const s = data.summary;
      showToast(`Scan complete: ${s.total_found} found (${s.newly_added} new, ${s.already_known} existing)`);
      renderPlugins();
      state.progress = Store.getToday().progress;
      renderTopbarStats();
    } catch (err) {
      if (err.name !== "AbortError") showToast(err.message);
    }
  });

  document.getElementById("btn-bulk-import")?.addEventListener("click", () => {
    openModal(`
      <h3>Bulk Import Plugins</h3>
      <p style="margin: 0 0 12px; color: var(--text-muted); font-size: 0.85rem;">
        Paste one plugin name (or filename like <code>ValhallaSupermassive.vst3</code>) per line. Categories are auto-detected.
      </p>
      <form id="bulk-import-form" class="form-grid">
        <div>
          <label class="field-label">Default Format</label>
          <select name="format">
            <option value="VST3">VST3</option>
            <option value="CLAP">CLAP</option>
            <option value="VST2">VST2</option>
          </select>
        </div>
        <div>
          <label class="field-label">Plugin List</label>
          <textarea name="lines" required style="min-height: 140px;" placeholder="ValhallaSupermassive&#10;Pigments&#10;Vital.clap&#10;FabFilter Pro-Q 3"></textarea>
        </div>
        <div class="row" style="justify-content: flex-end;">
          <button type="button" class="btn" id="btn-cancel-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Import Plugins</button>
        </div>
      </form>
    `);
    document.getElementById("btn-cancel-modal")?.addEventListener("click", closeModal);
    document.getElementById("bulk-import-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = Store.importPluginLines(fd.get("lines") || "", fd.get("format") || "VST3");
      closeModal();
      showToast(`Imported ${res.summary.newly_added} new plugins (${res.summary.already_known} already known)`);
      loadPlugins();
      state.progress = Store.getToday().progress;
      renderTopbarStats();
    });
  });

  document.getElementById("btn-add-plugin")?.addEventListener("click", () => {
    openModal(`
      <h3>Add Plugin Manually</h3>
      <form id="add-plugin-form" class="form-grid">
        <div>
          <label class="field-label">Plugin Name</label>
          <input type="text" name="name" required placeholder="e.g., Valhalla Supermassive" />
        </div>
        <div class="row" style="gap: 12px;">
          <div style="flex: 1;">
            <label class="field-label">Format</label>
            <select name="format">
              <option value="VST3">VST3</option>
              <option value="CLAP">CLAP</option>
              <option value="VST2">VST2</option>
              <option value="Bitwig">Bitwig</option>
            </select>
          </div>
          <div style="flex: 1;">
            <label class="field-label">Category</label>
            <select name="category">
              ${state.categories.map((c) => `<option value="${c}">${c}</option>`).join("")}
            </select>
          </div>
        </div>
        <div>
          <label class="field-label">Notes (optional)</label>
          <input type="text" name="notes" placeholder="e.g., Great for huge dark shimmer tails" />
        </div>
        <div class="row" style="justify-content: flex-end; margin-top: 6px;">
          <button type="button" class="btn" id="btn-cancel-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Add Plugin</button>
        </div>
      </form>
    `);
    document.getElementById("btn-cancel-modal")?.addEventListener("click", closeModal);
    document.getElementById("add-plugin-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      Store.addPlugin(payload);
      closeModal();
      showToast(`Added ${payload.name}`);
      loadPlugins();
      state.progress = Store.getToday().progress;
      renderTopbarStats();
    });
  });

  document.getElementById("plugin-search")?.addEventListener("input", (e) => {
    state.pluginSearch = e.target.value;
    renderPlugins();
    const input = document.getElementById("plugin-search");
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  });

  document.getElementById("plugin-cat-filter")?.addEventListener("change", (e) => {
    state.pluginFilterCategory = e.target.value;
    renderPlugins();
  });

  document.querySelectorAll("[data-fmt-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pluginFilterFormat = btn.dataset.fmtFilter;
      renderPlugins();
    });
  });

  document.querySelectorAll("[data-fav-plugin]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.favPlugin);
      const p = state.plugins.find((x) => x.id === id);
      if (!p) return;
      Object.assign(p, Store.updatePlugin(id, { favorite: !p.favorite }).plugin);
      renderPlugins();
    });
  });

  document.querySelectorAll("[data-cat-plugin]").forEach((sel) => {
    sel.addEventListener("change", () => {
      const id = Number(sel.dataset.catPlugin);
      const p = state.plugins.find((x) => x.id === id);
      const updated = Store.updatePlugin(id, { category: sel.value }).plugin;
      if (p) Object.assign(p, updated);
      showToast(`Updated category to ${sel.value}`);
    });
  });

  document.querySelectorAll("[data-enable-plugin]").forEach((chk) => {
    chk.addEventListener("change", () => {
      const id = Number(chk.dataset.enablePlugin);
      const p = state.plugins.find((x) => x.id === id);
      const updated = Store.updatePlugin(id, { enabled: chk.checked }).plugin;
      if (p) Object.assign(p, updated);
      renderPlugins();
    });
  });

  document.querySelectorAll("[data-del-plugin]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.delPlugin);
      Store.deletePlugin(id);
      state.plugins = state.plugins.filter((p) => p.id !== id);
      renderPlugins();
      state.progress = Store.getToday().progress;
      renderTopbarStats();
      showToast("Plugin removed");
    });
  });
}

// ---------------------------------------------------------------------------
// PWA Registration & Install Prompt
// ---------------------------------------------------------------------------
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  state.deferredInstallPrompt = e;
  const btn = document.getElementById("btn-install-pwa");
  if (btn) btn.style.display = "inline-flex";
});

document.getElementById("btn-install-pwa")?.addEventListener("click", async () => {
  const prompt = state.deferredInstallPrompt;
  if (!prompt) return;
  prompt.prompt();
  await prompt.userChoice;
  state.deferredInstallPrompt = null;
  document.getElementById("btn-install-pwa").style.display = "none";
});

document.getElementById("btn-backup")?.addEventListener("click", openBackupModal);

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------
document.querySelectorAll(".nav-tab").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.getElementById("modal-backdrop").addEventListener("click", (e) => {
  if (e.target.id === "modal-backdrop") closeModal();
});

loadToday();
