(function () {
  const STORAGE_KEY = "jcm_state_v1";
  const DATA = window.MENTOR_DATA;

  const STATUS_OPTIONS = [
    "NOT STARTED",
    "IN PROGRESS",
    "THEORY COMPLETED",
    "HANDS-ON COMPLETED",
    "MASTERED"
  ];

  const defaultState = {
    theme: "light",
    topicStatus: { "1.1": "IN PROGRESS" },
    capstoneStatus: {},
    weakAreas: "",
    strongAreas: "",
    labNotes: "",
    labCompleted: false,
    expandedModules: [1]
  };

  let state = loadState();
  let currentFilter = "ALL";
  let animFrameId = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneFallback(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...structuredCloneFallback(defaultState),
        ...parsed,
        topicStatus: { "1.1": "IN PROGRESS", ...(parsed.topicStatus || {}) },
        capstoneStatus: parsed.capstoneStatus || {},
        expandedModules: Array.isArray(parsed.expandedModules) ? parsed.expandedModules : [1]
      };
    } catch {
      return structuredCloneFallback(defaultState);
    }
  }

  function structuredCloneFallback(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  }

  function getTopicStatus(id) {
    return state.topicStatus[id] || "NOT STARTED";
  }

  function isTopicDone(status) {
    return status === "HANDS-ON COMPLETED" || status === "MASTERED";
  }

  function getAllTopics() {
    return DATA.modules.flatMap((m) =>
      m.topics.map((t) => ({ ...t, moduleId: m.id }))
    );
  }

  /* ==================== THEME ==================== */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const icon = document.getElementById("theme-icon");
    if (icon) icon.textContent = state.theme === "dark" ? "☀" : "☾";
  }

  function initTheme() {
    applyTheme();
    document.getElementById("theme-toggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      applyTheme();
    });
  }

  /* ==================== NAVIGATION ==================== */
  function switchView(viewName) {
    document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
    const target = document.getElementById("view-" + viewName);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function initNavigation() {
    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    document.querySelectorAll("[data-nav]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        switchView(link.dataset.nav);
      });
    });

    document.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const el = document.getElementById(btn.dataset.jump + "-section");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  /* ==================== LESSON INTERACTIONS ==================== */
  function initLessonTabs() {
    document.querySelectorAll("[data-sim-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.simTab;
        document.querySelectorAll("[data-sim-tab]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll(".sim-panel").forEach((p) => p.classList.remove("active"));
        document.getElementById("sim-panel-" + tab).classList.add("active");
      });
    });

    document.querySelectorAll("[data-code-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.codeTab;
        document.querySelectorAll("[data-code-tab]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll(".code-panel").forEach((p) => p.classList.remove("active"));
        document.getElementById("code-panel-" + tab).classList.add("active");
      });
    });
  }

  function renderArchDiagram(mode) {
    const stage = document.getElementById("arch-diagram");
    if (mode === "processes") {
      stage.innerHTML = `
        <div class="arch-grid-2">
          <div class="arch-process">
            <div class="arch-process-title">
              <span>OS Process 1 (House 1)</span>
              <span>PID: 4102</span>
            </div>
            <div class="arch-shared">
              <strong>Own Fridge 1 (JVM Heap + Metaspace)</strong><br/>
              Completely separate memory room. Heavy RAM usage.
            </div>
            <div class="arch-thread-box">
              <strong>Main Helper (Thread)</strong><br/>
              Personal Notebook (Stack) + Bookmark (PC)
            </div>
          </div>
          <div class="arch-process">
            <div class="arch-process-title">
              <span>OS Process 2 (House 2)</span>
              <span>PID: 4103</span>
            </div>
            <div class="arch-shared">
              <strong>Own Fridge 2 (JVM Heap + Metaspace)</strong><br/>
              Cannot reach Fridge 1 directly (must send slow messages / IPC).
            </div>
            <div class="arch-thread-box">
              <strong>Main Helper (Thread)</strong><br/>
              Personal Notebook (Stack) + Bookmark (PC)
            </div>
          </div>
        </div>
        <p class="arch-caption">
          <strong>Cost:</strong> Like building 2 separate kitchens—duplicates memory and makes sharing data slow.
        </p>
      `;
    } else {
      stage.innerHTML = `
        <div class="arch-process">
          <div class="arch-process-title">
            <span>Single JVM Process (1 Kitchen / App)</span>
            <span>PID: 4102</span>
          </div>
          <div class="arch-shared">
            <strong>Shared by All Helpers: Shared Fridge (Heap) + Notice Board (Metaspace)</strong><br/>
            All objects (<code>new</code>), <code>static</code> fields, caches, and database pools live here so every helper can see them.
          </div>
          <div class="arch-threads">
            <div class="arch-thread-box">
              <strong>Thread-1 (Helper A)</strong><br/>
              Bookmark (PC Register)<br/>
              Personal Notebook (Stack ~1 MB)<br/>
              <em>Own private local variables</em>
            </div>
            <div class="arch-thread-box">
              <strong>Thread-2 (Helper B)</strong><br/>
              Bookmark (PC Register)<br/>
              Personal Notebook (Stack ~1 MB)<br/>
              <em>Own private local variables</em>
            </div>
          </div>
        </div>
        <p class="arch-caption">
          <strong>Gain:</strong> Helpers share one fridge instantly and carry tiny personal notebooks—fast and memory-friendly!
        </p>
      `;
    }
  }

  function initArchToggle() {
    renderArchDiagram("threads");
    document.querySelectorAll("[data-arch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-arch]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderArchDiagram(btn.dataset.arch);
      });
    });
  }

  const SIM_SCENARIOS = {
    breakfast: {
      desc: "Boil Milk (4 min), Bake Muffins in Oven (12 min), Pack School Bag (5 min) — watch how doing them together saves waiting time!",
      unit: "min",
      tasks: [
        { label: "Boil Milk (4 min)", dur: 4 },
        { label: "Bake Muffins (12 min)", dur: 12 },
        { label: "Pack Bag (5 min)", dur: 5 }
      ],
      seqTotal: 21,
      concTotal: 12,
      animMsPerUnit: 100
    },
    download: {
      desc: "Downloading 3 Files: Notes PDF (4 sec), Movie Trailer (12 sec), Music Album (5 sec).",
      unit: "sec",
      tasks: [
        { label: "Notes PDF (4 sec)", dur: 4 },
        { label: "Movie Trailer (12 sec)", dur: 12 },
        { label: "Music Album (5 sec)", dur: 5 }
      ],
      seqTotal: 21,
      concTotal: 12,
      animMsPerUnit: 100
    },
    checkout: {
      desc: "Online Shopping /checkout API: Check Address DB (40 ms), Ask Bank HTTP (120 ms), Check Stock (50 ms).",
      unit: "ms",
      tasks: [
        { label: "Address DB (40 ms)", dur: 40 },
        { label: "Bank HTTP (120 ms)", dur: 120 },
        { label: "Stock Check (50 ms)", dur: 50 }
      ],
      seqTotal: 210,
      concTotal: 120,
      animMsPerUnit: 10
    }
  };

  let currentScenarioKey = "breakfast";

  function applyScenarioUI(key) {
    currentScenarioKey = key;
    const sc = SIM_SCENARIOS[key];
    document.getElementById("sim-scenario-desc").textContent = sc.desc;
    document.getElementById("label-t1").textContent = sc.tasks[0].label;
    document.getElementById("label-t2").textContent = sc.tasks[1].label;
    document.getElementById("label-t3").textContent = sc.tasks[2].label;
    document.getElementById("run-seq-btn").textContent = `▶ Run One-by-One (${sc.seqTotal} ${sc.unit})`;
    document.getElementById("run-conc-btn").textContent = `▶ Run Together (~${sc.concTotal} ${sc.unit})`;
    document.getElementById("sim-clock").textContent = `Elapsed: 0 ${sc.unit}`;
    document.getElementById("sim-summary").textContent = "Click a Run button above to compare one-by-one vs. together.";
    ["bar-db", "bar-pay", "bar-inv"].forEach((id) => {
      const el = document.getElementById(id);
      el.style.left = "0%";
      el.style.width = "0%";
    });
  }

  function runTimeline(mode) {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }

    const sc = SIM_SCENARIOS[currentScenarioKey];
    const bar1 = document.getElementById("bar-db");
    const bar2 = document.getElementById("bar-pay");
    const bar3 = document.getElementById("bar-inv");
    const clock = document.getElementById("sim-clock");
    const summary = document.getElementById("sim-summary");

    const d1 = sc.tasks[0].dur;
    const d2 = sc.tasks[1].dur;
    const d3 = sc.tasks[2].dur;
    const maxScale = sc.seqTotal;
    const totalLogical = mode === "seq" ? sc.seqTotal : sc.concTotal;
    const totalAnimMs = totalLogical * sc.animMsPerUnit;
    const startTime = performance.now();

    function setBar(el, startLogical, durLogical, currentLogical) {
      if (mode === "seq") {
        const leftPct = (startLogical / maxScale) * 100;
        const activeDur = Math.max(0, Math.min(durLogical, currentLogical - startLogical));
        const widthPct = (activeDur / maxScale) * 100;
        el.style.left = leftPct + "%";
        el.style.width = widthPct + "%";
      } else {
        const activeDur = Math.max(0, Math.min(durLogical, currentLogical));
        const widthPct = (activeDur / maxScale) * 100;
        el.style.left = "0%";
        el.style.width = widthPct + "%";
      }
    }

    function step(now) {
      const elapsedAnim = Math.min(totalAnimMs, now - startTime);
      const currentLogical = Math.round((elapsedAnim / totalAnimMs) * totalLogical);

      if (mode === "seq") {
        setBar(bar1, 0, d1, currentLogical);
        setBar(bar2, d1, d2, currentLogical);
        setBar(bar3, d1 + d2, d3, currentLogical);
      } else {
        setBar(bar1, 0, d1, currentLogical);
        setBar(bar2, 0, d2, currentLogical);
        setBar(bar3, 0, d3, currentLogical);
      }

      clock.textContent = `Elapsed: ${currentLogical} ${sc.unit}`;

      if (elapsedAnim < totalAnimMs) {
        animFrameId = requestAnimationFrame(step);
      } else {
        animFrameId = null;
        summary.textContent =
          mode === "seq"
            ? `One-by-one finished in ${sc.seqTotal} ${sc.unit} — each task waited idly for the previous one.`
            : `Together finished in ~${sc.concTotal} ${sc.unit} — all 3 waiting times overlapped, saving ~43% time!`;
      }
    }

    animFrameId = requestAnimationFrame(step);
  }

  function initTimelineSim() {
    applyScenarioUI("breakfast");
    document.querySelectorAll("[data-scenario]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (animFrameId) {
          cancelAnimationFrame(animFrameId);
          animFrameId = null;
        }
        document.querySelectorAll("[data-scenario]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        applyScenarioUI(btn.dataset.scenario);
      });
    });
    document.getElementById("run-seq-btn").addEventListener("click", () => runTimeline("seq"));
    document.getElementById("run-conc-btn").addEventListener("click", () => runTimeline("conc"));
  }

  function initCopyButtons() {
    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const codeEl = document.getElementById(btn.dataset.copy);
        if (!codeEl) return;
        const text = codeEl.textContent;
        const done = () => {
          const orig = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(() => (btn.textContent = orig), 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(() => {});
        } else {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          done();
        }
      });
    });
  }

  function initPredictQuiz() {
    document.getElementById("reveal-predict-btn").addEventListener("click", () => {
      const q1 = document.querySelector('input[name="q1"]:checked')?.value;
      const q2 = document.querySelector('input[name="q2"]:checked')?.value;
      const q3 = document.querySelector('input[name="q3"]:checked')?.value;
      const scoreEl = document.getElementById("predict-score");
      const box = document.getElementById("predict-answer");

      const score = (q1 === "no" ? 1 : 0) + (q2 === "no" ? 1 : 0) + (q3 === "wait" ? 1 : 0);
      let verdict = "";
      if (!q1 || !q2 || !q3) {
        verdict = "<strong>Tip:</strong> Try answering all 3 questions above first—here is the plain-English breakdown:";
      } else if (score === 3) {
        verdict = "<strong>Verdict: Correct and Complete (3/3)!</strong> You nailed private notebooks, unpredictable thread order, and <code>join()</code>.";
      } else if (score === 2) {
        verdict = "<strong>Verdict: Mostly Correct (2/3)!</strong> Almost there—check the explanation below for the one you missed.";
      } else if (score === 1) {
        verdict = "<strong>Verdict: Partially Understood (1/3).</strong> Read the simple explanation below to lock in the mental model.";
      } else {
        verdict = "<strong>Verdict: Misconception Alert (0/3).</strong> No worries—check the Fridge vs. Notebook explanation below!";
      }

      scoreEl.innerHTML = verdict;
      box.classList.remove("hidden");
    });
  }

  function initLab() {
    const hintBox = document.getElementById("hint-display");
    document.querySelectorAll(".hint-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.hint;
        hintBox.innerHTML = DATA.hints[id];
        hintBox.classList.remove("hidden");
      });
    });

    const notesEl = document.getElementById("lab-notes");
    const checkEl = document.getElementById("lab-complete-check");
    const statusSelect = document.getElementById("topic-status-select");

    notesEl.value = state.labNotes || "";
    checkEl.checked = Boolean(state.labCompleted);
    statusSelect.value = getTopicStatus("1.1");
    syncLessonStatusPill();

    notesEl.addEventListener("input", () => {
      state.labNotes = notesEl.value;
      saveState();
    });

    checkEl.addEventListener("change", () => {
      state.labCompleted = checkEl.checked;
      if (checkEl.checked) {
        if (getTopicStatus("1.1") !== "MASTERED") {
          state.topicStatus["1.1"] = "HANDS-ON COMPLETED";
        }
      } else if (getTopicStatus("1.1") === "HANDS-ON COMPLETED") {
        state.topicStatus["1.1"] = "IN PROGRESS";
      }
      statusSelect.value = getTopicStatus("1.1");
      saveState();
      syncAllProgressUI();
    });

    statusSelect.addEventListener("change", () => {
      state.topicStatus["1.1"] = statusSelect.value;
      state.labCompleted = isTopicDone(statusSelect.value);
      checkEl.checked = state.labCompleted;
      saveState();
      syncAllProgressUI();
    });
  }

  function syncLessonStatusPill() {
    const pill = document.getElementById("current-topic-status-pill");
    if (pill) pill.textContent = getTopicStatus("1.1");
  }

  /* ==================== ROADMAP & PROGRESS ==================== */
  function renderRoadmap() {
    const container = document.getElementById("roadmap-list");
    container.innerHTML = "";

    DATA.modules.forEach((mod) => {
      const filteredTopics = mod.topics.filter((t) => {
        const st = getTopicStatus(t.id);
        if (currentFilter === "ALL") return true;
        if (currentFilter === "COMPLETED") return isTopicDone(st);
        return st === currentFilter;
      });

      if (filteredTopics.length === 0) return;

      const doneInMod = mod.topics.filter((t) => isTopicDone(getTopicStatus(t.id))).length;
      const isExpanded = state.expandedModules.includes(mod.id) || currentFilter !== "ALL";

      const card = document.createElement("div");
      card.className = "module-card";

      const header = document.createElement("button");
      header.type = "button";
      header.className = "module-header";
      header.innerHTML = `
        <span class="module-title-wrap">
          <span class="module-num">Module ${mod.id}</span>
          <span class="module-name">${mod.title}</span>
        </span>
        <span class="module-meta-right">
          <span>${doneInMod}/${mod.topics.length} done</span>
          <span>${isExpanded ? "▾" : "▸"}</span>
        </span>
      `;

      header.addEventListener("click", () => {
        const idx = state.expandedModules.indexOf(mod.id);
        if (idx >= 0) state.expandedModules.splice(idx, 1);
        else state.expandedModules.push(mod.id);
        saveState();
        renderRoadmap();
      });

      const list = document.createElement("div");
      list.className = "topic-list" + (isExpanded ? "" : " collapsed");

      filteredTopics.forEach((t) => {
        const row = document.createElement("div");
        row.className = "topic-row";

        const nameWrap = document.createElement("div");
        nameWrap.className = "topic-name-wrap";
        nameWrap.innerHTML = `<span><strong>${t.id}</strong> ${t.title}</span>`;

        if (t.hasLesson) {
          const jumpBtn = document.createElement("button");
          jumpBtn.type = "button";
          jumpBtn.className = "topic-link";
          jumpBtn.textContent = "Open Lesson";
          jumpBtn.addEventListener("click", () => switchView("lesson"));
          nameWrap.appendChild(jumpBtn);
        }

        const select = document.createElement("select");
        select.className = "status-select";
        select.setAttribute("aria-label", `Status for ${t.title}`);
        STATUS_OPTIONS.forEach((opt) => {
          const o = document.createElement("option");
          o.value = opt;
          o.textContent = opt;
          if (getTopicStatus(t.id) === opt) o.selected = true;
          select.appendChild(o);
        });

        select.addEventListener("change", () => {
          state.topicStatus[t.id] = select.value;
          if (t.id === "1.1") {
            state.labCompleted = isTopicDone(select.value);
            document.getElementById("lab-complete-check").checked = state.labCompleted;
            document.getElementById("topic-status-select").value = select.value;
          }
          saveState();
          syncAllProgressUI();
        });

        row.appendChild(nameWrap);
        row.appendChild(select);
        list.appendChild(row);
      });

      card.appendChild(header);
      card.appendChild(list);
      container.appendChild(card);
    });
  }

  function updateSummaryMetrics() {
    const allTopics = getAllTopics();
    const total = allTopics.length;
    const completed = allTopics.filter((t) => isTopicDone(getTopicStatus(t.id))).length;
    const pct = total ? Math.round((completed / total) * 100) : 0;

    const inProg = allTopics.find((t) => getTopicStatus(t.id) === "IN PROGRESS");
    const firstOpen = allTopics.find((t) => !isTopicDone(getTopicStatus(t.id)));
    const focus = inProg || firstOpen;

    document.getElementById("nav-topic-progress").textContent = `${completed}/${total}`;
    document.getElementById("completed-count").textContent = `${completed} / ${total}`;
    document.getElementById("overall-percent").textContent = `${pct}%`;
    document.getElementById("overall-progress-bar").style.width = `${pct}%`;
    document.getElementById("current-focus-label").textContent = focus ? `Topic ${focus.id}` : "All Mastered";
  }

  function syncAllProgressUI() {
    syncLessonStatusPill();
    updateSummaryMetrics();
    renderRoadmap();
  }

  function initRoadmapControls() {
    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderRoadmap();
      });
    });

    const weakInput = document.getElementById("weak-areas-input");
    const strongInput = document.getElementById("strong-areas-input");
    weakInput.value = state.weakAreas || "";
    strongInput.value = state.strongAreas || "";

    weakInput.addEventListener("input", () => {
      state.weakAreas = weakInput.value;
      saveState();
    });

    strongInput.addEventListener("input", () => {
      state.strongAreas = strongInput.value;
      saveState();
    });

    document.getElementById("reset-progress-btn").addEventListener("click", () => {
      state = structuredCloneFallback(defaultState);
      saveState();
      weakInput.value = "";
      strongInput.value = "";
      document.getElementById("lab-notes").value = "";
      document.getElementById("lab-complete-check").checked = false;
      document.getElementById("topic-status-select").value = "IN PROGRESS";
      applyTheme();
      syncAllProgressUI();
      renderCapstones();
    });
  }

  /* ==================== CAPSTONES & METHODOLOGY ==================== */
  function renderCapstones() {
    const grid = document.getElementById("capstones-grid");
    grid.innerHTML = "";

    DATA.capstones.forEach((c) => {
      const current = state.capstoneStatus[c.id] || "NOT STARTED";
      const card = document.createElement("div");
      card.className = "capstone-card";
      card.innerHTML = `
        <div>
          <div class="capstone-top">
            <span class="pill pill-accent">Capstone ${c.id}</span>
            <select class="status-select capstone-select" data-cap-id="${c.id}" aria-label="Status for ${c.title}">
              <option value="NOT STARTED" ${current === "NOT STARTED" ? "selected" : ""}>NOT STARTED</option>
              <option value="IN PROGRESS" ${current === "IN PROGRESS" ? "selected" : ""}>IN PROGRESS</option>
              <option value="COMPLETED" ${current === "COMPLETED" ? "selected" : ""}>COMPLETED</option>
            </select>
          </div>
          <h3 style="margin-top:0.65rem;">${c.title}</h3>
          <p class="muted" style="font-size:0.9rem;margin-bottom:0.5rem;">${c.focus}</p>
        </div>
        <div class="muted" style="font-family:var(--font-mono);font-size:0.76rem;">Applies: ${c.modules}</div>
      `;

      card.querySelector(".capstone-select").addEventListener("change", (e) => {
        state.capstoneStatus[c.id] = e.target.value;
        saveState();
      });

      grid.appendChild(card);
    });
  }

  function renderMethodology() {
    const flow = document.getElementById("evolution-flow");
    flow.innerHTML = "";
    DATA.evolutionSteps.forEach((step, idx) => {
      const span = document.createElement("span");
      span.className = "flow-step";
      span.textContent = step;
      flow.appendChild(span);
      if (idx < DATA.evolutionSteps.length - 1) {
        const arrow = document.createElement("span");
        arrow.className = "flow-arrow";
        arrow.textContent = "→";
        flow.appendChild(arrow);
      }
    });
  }

  /* ==================== BOOT ==================== */
  initTheme();
  initNavigation();
  initLessonTabs();
  initArchToggle();
  initTimelineSim();
  initCopyButtons();
  initPredictQuiz();
  initLab();
  initRoadmapControls();
  renderCapstones();
  renderMethodology();
  syncAllProgressUI();
})();
