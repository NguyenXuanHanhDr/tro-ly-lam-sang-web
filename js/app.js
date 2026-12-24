/* Bộ điều khiển giao diện chính cho ứng dụng web tĩnh
 * Trợ lý Hỗ trợ Chẩn đoán & Điều trị Lâm sàng - Dr Xuân Hạnh
 */
(function () {
  "use strict";

  const DATA = window.CDSS_DATA;
  const SAFETY = window.CDSS_SAFETY;
  const GEMINI = window.CDSS_GEMINI;

  const state = {
    activeTab: "analysis",
    activeDemoId: "",
    symptoms: [],
    vitals: {},
    labs: {},
    obsExpanded: false,
    safetyResult: { alerts: [], news2: null, abnormalItems: [] },
    analysisResult: null,
    analysisSources: [],
    analysisModel: "",
    analysisTime: "",
    analysisAbort: null,
    chatTurns: [],
    chatBusy: false,
    chatAbort: null
  };

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  /* ------------------ Giao diện Sáng / Tối ------------------ */
  function initTheme() {
    let saved = "";
    try { saved = localStorage.getItem("cdss_drxh_theme") || ""; } catch (_) {}
    if (saved === "dark" || saved === "light") {
      document.documentElement.dataset.theme = saved;
    }
    updateThemeIcon();

    $("theme-toggle-btn").addEventListener("click", () => {
      const current = document.documentElement.dataset.theme;
      const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      const isDark = current ? current === "dark" : sysDark;
      const next = isDark ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("cdss_drxh_theme", next); } catch (_) {}
      updateThemeIcon();
    });
  }

  function updateThemeIcon() {
    const current = document.documentElement.dataset.theme;
    const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = current ? current === "dark" : sysDark;
    $("theme-icon").textContent = isDark ? "☀️" : "🌙";
  }

  /* ------------------ Chuyển Tab ------------------ */
  function switchTab(tab) {
    state.activeTab = tab;
    ["analysis", "chat", "library"].forEach((name) => {
      const sec = $(`tab-${name}`);
      const btn = $(`tab-btn-${name}`);
      if (name === tab) {
        sec.classList.remove("hidden");
        btn.classList.add("active");
      } else {
        sec.classList.add("hidden");
        btn.classList.remove("active");
      }
    });
  }

  /* ------------------ Trạng thái API Key ------------------ */
  function updateApiStatusUI() {
    const cfg = GEMINI.getConfig();
    const hasKey = Boolean(cfg.apiKey);
    $("api-status-dot").classList.toggle("ready", hasKey);
    $("setup-banner").classList.toggle("hidden", hasKey);
  }

  function openApiModal() {
    const cfg = GEMINI.getConfig();
    const primarySel = $("primary-model-select");
    const fallbackSel = $("fallback-model-select");
    primarySel.innerHTML = GEMINI.AVAILABLE_MODELS.map(
      (m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.label)}</option>`
    ).join("");
    fallbackSel.innerHTML = GEMINI.AVAILABLE_MODELS.map(
      (m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.id)}</option>`
    ).join("");
    primarySel.value = cfg.primaryModel;
    fallbackSel.value = cfg.fallbackModel;

    $("api-key-input").value = "";
    $("api-key-input").type = "password";
    $("toggle-key-visibility-btn").textContent = "Hiện";
    $("api-feedback").classList.add("hidden");

    const statusEl = $("api-current-status");
    if (cfg.apiKey) {
      statusEl.className = "status-banner ok";
      statusEl.textContent = `Đã lưu khóa API: ${GEMINI.maskKey(cfg.apiKey)} · Mô hình chính: ${cfg.primaryModel} · Dự phòng: ${cfg.fallbackModel}`;
      $("delete-key-btn").classList.remove("hidden");
    } else {
      statusEl.className = "status-banner info";
      statusEl.textContent = "Chưa có khóa API nào được lưu trên thiết bị này.";
      $("delete-key-btn").classList.add("hidden");
    }

    $("api-modal").classList.remove("hidden");
    setTimeout(() => $("api-key-input").focus(), 60);
  }

  function closeApiModal() {
    $("api-modal").classList.add("hidden");
  }

  function initApiModal() {
    $("open-api-modal-btn").addEventListener("click", openApiModal);
    $("banner-open-api-btn").addEventListener("click", openApiModal);
    $("close-api-modal-btn").addEventListener("click", closeApiModal);
    $("cancel-api-modal-btn").addEventListener("click", closeApiModal);
    $("api-modal").addEventListener("click", (e) => {
      if (e.target === $("api-modal")) closeApiModal();
    });

    $("toggle-key-visibility-btn").addEventListener("click", () => {
      const inp = $("api-key-input");
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      $("toggle-key-visibility-btn").textContent = show ? "Ẩn" : "Hiện";
    });

    $("delete-key-btn").addEventListener("click", () => {
      GEMINI.clearApiKey();
      updateApiStatusUI();
      const fb = $("api-feedback");
      fb.className = "status-banner info";
      fb.textContent = "Đã xóa khóa API khỏi trình duyệt này.";
      fb.classList.remove("hidden");
      $("api-current-status").className = "status-banner info";
      $("api-current-status").textContent = "Chưa có khóa API nào được lưu trên thiết bị này.";
      $("delete-key-btn").classList.add("hidden");
      showToast("Đã xóa khóa API");
    });

    $("api-settings-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const rawKey = $("api-key-input").value.trim();
      const primaryModel = $("primary-model-select").value;
      const fallbackModel = $("fallback-model-select").value;
      const existingKey = GEMINI.getConfig().apiKey;
      const keyToUse = rawKey || existingKey;
      const fb = $("api-feedback");
      const saveBtn = $("save-api-btn");

      if (!keyToUse) {
        fb.className = "status-banner err";
        fb.textContent = "Vui lòng dán khóa API Google Gemini trước khi lưu.";
        fb.classList.remove("hidden");
        return;
      }

      saveBtn.disabled = true;
      saveBtn.textContent = "Đang kiểm tra...";
      fb.className = "status-banner info";
      fb.textContent = "Đang kiểm tra kết nối trực tiếp tới Google Gemini...";
      fb.classList.remove("hidden");

      try {
        const res = await GEMINI.testApiKey(keyToUse);
        const saved = GEMINI.saveConfig({ apiKey: keyToUse, primaryModel, fallbackModel });
        updateApiStatusUI();
        $("api-current-status").className = "status-banner ok";
        $("api-current-status").textContent = `Đã lưu khóa API: ${GEMINI.maskKey(saved.apiKey)} · Mô hình chính: ${saved.primaryModel} · Dự phòng: ${saved.fallbackModel}`;
        $("delete-key-btn").classList.remove("hidden");
        $("api-key-input").value = "";

        const modelNote = res.has25
          ? "Tài khoản hỗ trợ tốt cả mô hình ưu tiên gemini-2.5-flash."
          : res.has20
          ? "Hệ thống sẽ tự động dùng mô hình dự phòng gemini-2.0-flash nếu cần."
          : "Kết nối hợp lệ.";
        fb.className = "status-banner ok";
        fb.textContent = `Lưu thành công và kết nối ổn định! ${modelNote}`;
        showToast("Đã lưu khóa API Google Gemini");
      } catch (err) {
        fb.className = "status-banner err";
        fb.textContent = err.message || "Không thể xác minh khóa API. Vui lòng kiểm tra lại.";
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Lưu & Kiểm tra kết nối";
      }
    });
  }

  /* ------------------ Modal Nguồn Tham Khảo ------------------ */
  function openSourceModal(n) {
    const src = state.analysisSources.find((s) => s.n === n);
    if (!src) return;
    $("source-modal-title").textContent = `Nguồn [${src.n}] — ${src.title}`;
    $("source-modal-meta").textContent =
      src.kind === "record"
        ? "Dữ liệu bệnh cảnh do bác sĩ nhập trực tiếp"
        : `Tài liệu tham khảo y khoa · Chuyên mục: ${src.category || "Lâm sàng"}`;
    $("source-modal-text").textContent = src.text;
    $("source-modal").classList.remove("hidden");
  }

  function closeSourceModal() {
    $("source-modal").classList.add("hidden");
  }

  /* ------------------ Biểu mẫu Ca bệnh & Sinh hiệu/Xét nghiệm ------------------ */
  function renderDemoCasesBar() {
    const bar = $("demo-cases-bar");
    bar.innerHTML = DATA.DEMO_CASES.map(
      (c) =>
        `<button type="button" class="chip-btn demo ${state.activeDemoId === c.id ? "active" : ""}" data-demo-id="${escapeHtml(c.id)}">${escapeHtml(c.label)}</button>`
    ).join("");
    bar.querySelectorAll("[data-demo-id]").forEach((btn) => {
      btn.addEventListener("click", () => loadDemoCase(btn.dataset.demoId));
    });
  }

  function renderSymptomChips() {
    const sel = $("selected-symptoms");
    sel.innerHTML = state.symptoms
      .map(
        (s) =>
          `<span class="symptom-tag">${escapeHtml(s)}<button type="button" data-remove-symptom="${escapeHtml(s)}" aria-label="Xóa ${escapeHtml(s)}">×</button></span>`
      )
      .join("");
    sel.querySelectorAll("[data-remove-symptom]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.symptoms = state.symptoms.filter((x) => x !== btn.dataset.removeSymptom);
        renderSymptomChips();
        refreshLiveSafety();
      });
    });

    const bar = $("common-symptoms-bar");
    bar.innerHTML = DATA.COMMON_SYMPTOMS.map((s) => {
      const selected = state.symptoms.includes(s);
      return `<button type="button" class="chip-btn ${selected ? "selected" : ""}" data-toggle-symptom="${escapeHtml(s)}">${selected ? "✓ " : "+ "}${escapeHtml(s)}</button>`;
    }).join("");
    bar.querySelectorAll("[data-toggle-symptom]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = btn.dataset.toggleSymptom;
        if (state.symptoms.includes(s)) {
          state.symptoms = state.symptoms.filter((x) => x !== s);
        } else {
          state.symptoms.push(s);
        }
        renderSymptomChips();
        refreshLiveSafety();
      });
    });
  }

  function addDraftSymptom() {
    const inp = $("symptom-draft");
    const raw = inp.value.trim();
    if (!raw) return;
    raw.split(",").forEach((part) => {
      const s = part.trim().toLowerCase();
      if (s && !state.symptoms.includes(s)) state.symptoms.push(s);
    });
    inp.value = "";
    renderSymptomChips();
    refreshLiveSafety();
  }

  function renderObsFields() {
    const vGrid = $("vitals-grid");
    const lGrid = $("labs-grid");
    vGrid.innerHTML = "";
    lGrid.innerHTML = "";

    Object.values(DATA.OBS_CATALOG).forEach((def) => {
      const wrap = document.createElement("div");
      wrap.className = "obs-item";
      const refParts = [];
      if (def.refLow !== null && def.refHigh !== null) refParts.push(`${def.refLow}–${def.refHigh}`);
      else if (def.refLow !== null) refParts.push(`≥ ${def.refLow}`);
      else if (def.refHigh !== null) refParts.push(`≤ ${def.refHigh}`);

      wrap.innerHTML = `
        <label class="obs-label" for="obs-${def.key}">
          <span>${escapeHtml(def.name)}</span>
          <span class="obs-unit">${escapeHtml(def.unit)}</span>
        </label>
        <input id="obs-${def.key}" class="input" type="number" inputmode="decimal" step="${def.step}" placeholder="${escapeHtml(def.placeholder)}" data-obs-key="${def.key}" data-obs-cat="${def.category}">
        <div id="obs-hint-${def.key}" class="obs-hint">${refParts.length ? `Bình thường: ${refParts.join("")}` : ""}</div>
      `;
      if (def.category === "vital") vGrid.appendChild(wrap);
      else lGrid.appendChild(wrap);
    });

    document.querySelectorAll("[data-obs-key]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const key = inp.dataset.obsKey;
        const cat = inp.dataset.obsCat;
        const v = inp.value.trim();
        if (cat === "vital") {
          if (v === "") delete state.vitals[key];
          else state.vitals[key] = v;
        } else {
          if (v === "") delete state.labs[key];
          else state.labs[key] = v;
        }
        updateObsFlags();
        refreshLiveSafety();
      });
    });
  }

  function updateObsFlags() {
    let count = 0;
    Object.values(DATA.OBS_CATALOG).forEach((def) => {
      const inp = $(`obs-${def.key}`);
      const hint = $(`obs-hint-${def.key}`);
      if (!inp || !hint) return;
      const raw = def.category === "vital" ? state.vitals[def.key] : state.labs[def.key];
      const refText =
        def.refLow !== null && def.refHigh !== null ? `${def.refLow}–${def.refHigh}` :
        def.refLow !== null ? `≥ ${def.refLow}` :
        def.refHigh !== null ? `≤ ${def.refHigh}` : "";

      inp.classList.remove("flag-high", "flag-low", "flag-crit");
      hint.className = "obs-hint";

      if (raw === undefined || raw === null || raw === "") {
        hint.textContent = refText ? `Bình thường: ${refText}` : "";
        return;
      }
      count += 1;
      const numVal = Number(String(raw).replace(",", "."));
      const flag = DATA.interpretValue(def, numVal);
      if (flag === "HH" || flag === "LL") {
        inp.classList.add("flag-crit");
        hint.classList.add("crit");
        hint.textContent = flag === "HH" ? `NGUY KỊCH CAO (bình thường ${refText})` : `NGUY KỊCH THẤP (bình thường ${refText})`;
      } else if (flag === "H") {
        inp.classList.add("flag-high");
        hint.classList.add("high");
        hint.textContent = `Cao (bình thường ${refText})`;
      } else if (flag === "L") {
        inp.classList.add("flag-low");
        hint.classList.add("low");
        hint.textContent = `Thấp (bình thường ${refText})`;
      } else {
        hint.textContent = refText ? `Trong giới hạn (${refText})` : "Đã nhập";
      }
    });
    $("obs-count-badge").textContent = `${count} chỉ số`;
  }

  function setObsExpanded(expanded) {
    state.obsExpanded = expanded;
    $("obs-body").classList.toggle("hidden", !expanded);
    $("toggle-obs-btn").setAttribute("aria-expanded", String(expanded));
    $("obs-chevron").textContent = expanded ? "▴" : "▾";
  }

  function loadDemoCase(id) {
    const c = DATA.DEMO_CASES.find((x) => x.id === id);
    if (!c) return;
    state.activeDemoId = id;
    $("patient-age").value = c.age;
    $("patient-sex").value = c.sex;
    $("patient-conditions").value = c.conditions;
    $("patient-medications").value = c.medications;
    $("patient-allergies").value = c.allergies;
    $("patient-notes").value = c.notes;
    state.symptoms = c.symptoms.slice();
    state.vitals = Object.assign({}, c.vitals);
    state.labs = Object.assign({}, c.labs);

    Object.values(DATA.OBS_CATALOG).forEach((def) => {
      const inp = $(`obs-${def.key}`);
      if (!inp) return;
      const val = def.category === "vital" ? state.vitals[def.key] : state.labs[def.key];
      inp.value = val !== undefined && val !== null ? val : "";
    });

    setObsExpanded(true);
    renderDemoCasesBar();
    renderSymptomChips();
    updateObsFlags();
    refreshLiveSafety();
    $("analysis-error").classList.add("hidden");
    showToast(`Đã nạp ca mẫu: ${c.label}`);
  }

  function clearCaseForm() {
    state.activeDemoId = "";
    $("patient-age").value = "";
    $("patient-sex").value = "Nam";
    $("patient-conditions").value = "";
    $("patient-medications").value = "";
    $("patient-allergies").value = "";
    $("patient-notes").value = "";
    $("symptom-draft").value = "";
    state.symptoms = [];
    state.vitals = {};
    state.labs = {};
    state.analysisResult = null;
    state.analysisSources = [];

    document.querySelectorAll("[data-obs-key]").forEach((inp) => { inp.value = ""; });
    renderDemoCasesBar();
    renderSymptomChips();
    updateObsFlags();
    refreshLiveSafety();
    $("analysis-result-area").classList.add("hidden");
    $("analysis-error").classList.add("hidden");
  }

  function collectCaseData() {
    const age = $("patient-age").value.trim();
    const sex = $("patient-sex").value;
    const allergies = $("patient-allergies").value.trim();
    const conditions = $("patient-conditions").value.trim();
    const medications = $("patient-medications").value.trim();
    const notes = $("patient-notes").value.trim();
    const symptoms = state.symptoms.slice();

    const parts = [];
    if (age || sex) parts.push(`Bệnh nhân ${sex}${age ? `, ${age} tuổi` : ""}`);
    if (symptoms.length) parts.push(`Triệu chứng vào viện: ${symptoms.join(", ")}`);
    if (notes) parts.push(`Bệnh sử và thăm khám: ${notes}`);
    if (conditions) parts.push(`Bệnh nền: ${conditions}`);
    if (medications) parts.push(`Thuốc đang sử dụng: ${medications}`);
    if (allergies) parts.push(`Tiền sử dị ứng: ${allergies}`);

    const vitText = [];
    const labText = [];
    Object.values(DATA.OBS_CATALOG).forEach((def) => {
      const val = def.category === "vital" ? state.vitals[def.key] : state.labs[def.key];
      if (val === undefined || val === null || val === "") return;
      const numVal = Number(String(val).replace(",", "."));
      const flag = DATA.interpretValue(def, numVal);
      const flagLabel =
        flag === "HH" ? " [cao nguy kịch]" :
        flag === "LL" ? " [thấp nguy kịch]" :
        flag === "H" ? " [cao]" :
        flag === "L" ? " [thấp]" : "";
      const item = `${def.name}: ${val} ${def.unit}${flagLabel}`;
      if (def.category === "vital") vitText.push(item);
      else labText.push(item);
    });
    if (vitText.length) parts.push(`Dấu hiệu sinh tồn: ${vitText.join("; ")}`);
    if (labText.length) parts.push(`Xét nghiệm cận lâm sàng: ${labText.join("; ")}`);

    return {
      age,
      sex,
      allergies,
      conditions,
      medications,
      notes,
      symptoms,
      vitals: Object.assign({}, state.vitals),
      labs: Object.assign({}, state.labs),
      presentationText: parts.join(".\n")
    };
  }

  function refreshLiveSafety() {
    const cd = collectCaseData();
    const res = SAFETY.evaluateSafety({
      vitals: cd.vitals,
      labs: cd.labs,
      medications: cd.medications,
      conditions: cd.conditions,
      presentation: `${cd.symptoms.join(", ")} ${cd.notes}`
    });
    state.safetyResult = res;

    const card = $("live-safety-card");
    const newsRow = $("live-news2-row");
    const alertsEl = $("live-alerts-list");

    const hasAnything = Boolean(res.news2) || res.alerts.length > 0;
    card.classList.toggle("hidden", !hasAnything);
    if (!hasAnything) return;

    if (res.news2) {
      const n = res.news2;
      const badgeCls =
        n.risk === "high" ? "badge-critical" :
        n.risk === "low" ? "badge-ok" : "badge-warning";
      const breakdown = Object.entries(n.components)
        .filter(([, s]) => s > 0)
        .map(([k, s]) => `${k} +${s}`)
        .join(" · ");
      newsRow.innerHTML = `
        <span class="section-label" style="margin:0;">NEWS2</span>
        <span class="badge ${badgeCls}">${n.score} điểm · ${escapeHtml(n.riskLabel)}</span>
        <span style="font-size:12.5px;color:var(--muted);">${escapeHtml(breakdown || "Các sinh hiệu cơ bản trong giới hạn")}</span>
      `;
      newsRow.classList.remove("hidden");
    } else {
      newsRow.classList.add("hidden");
    }

    if (res.alerts.length) {
      alertsEl.innerHTML = res.alerts.map((a) => `
        <div class="alert-box ${a.severity === "critical" ? "critical" : ""}">
          <div class="alert-title">
            <span class="badge ${a.severity === "critical" ? "badge-critical" : "badge-warning"}">${a.severity === "critical" ? "Cờ đỏ / Nguy kịch" : "Cảnh báo"}</span>
            <span>${escapeHtml(a.title)}</span>
          </div>
          <div class="alert-detail">${escapeHtml(a.detail)}</div>
          ${a.evidence && a.evidence.length ? `<div class="alert-evidence">Bằng chứng ghi nhận: ${escapeHtml(a.evidence.join(" · "))}</div>` : ""}
        </div>
      `).join("");
    } else {
      alertsEl.innerHTML = `<div style="font-size:13px;color:var(--ok);">Chưa phát hiện cảnh báo nguy kịch tự động từ các chỉ số đã nhập.</div>`;
    }
  }

  /* ------------------ Phân tích 5 phần bằng Gemini ------------------ */
  async function runAnalysis() {
    const cd = collectCaseData();
    const errBox = $("analysis-error");
    errBox.classList.add("hidden");

    if (!cd.symptoms.length && !cd.notes && !Object.keys(cd.vitals).length && !Object.keys(cd.labs).length) {
      errBox.textContent = "Vui lòng chọn ít nhất một triệu chứng, nhập bệnh sử hoặc chọn một ca bệnh mẫu trước khi phân tích.";
      errBox.classList.remove("hidden");
      return;
    }

    if (!GEMINI.getConfig().apiKey) {
      openApiModal();
      const fb = $("api-feedback");
      fb.className = "status-banner info";
      fb.textContent = "Hãy dán khóa Google Gemini API miễn phí tại đây để bắt đầu phân tích 5 phần.";
      fb.classList.remove("hidden");
      return;
    }

    const kbSources = SAFETY.retrieveKnowledge(`${cd.symptoms.join(" ")} ${cd.notes} ${cd.conditions} ${cd.medications}`, 5);
    const ac = new AbortController();
    state.analysisAbort = ac;

    $("analyze-btn").disabled = true;
    $("cancel-analyze-btn").classList.remove("hidden");
    $("analyze-status").classList.remove("hidden");
    $("analyze-status-text").textContent = "Đang tổng hợp dữ liệu và tra cứu thư viện y khoa...";

    try {
      const out = await GEMINI.runClinicalAnalysis(
        cd,
        cd.presentationText,
        state.safetyResult,
        kbSources,
        {
          signal: ac.signal,
          onStatus: (msg) => { $("analyze-status-text").textContent = msg; }
        }
      );
      state.analysisResult = out.result;
      state.analysisSources = out.sources;
      state.analysisModel = out.modelUsed;
      state.analysisTime = new Date().toLocaleString("vi-VN");

      updatePrintHeader(cd);
      renderAnalysisResult();
      $("analysis-result-area").classList.remove("hidden");
      $("analysis-result-area").scrollIntoView({ behavior: "smooth", block: "start" });
      showToast("Đã hoàn tất phân tích lâm sàng 5 phần");
    } catch (err) {
      errBox.textContent = err.message || "Có lỗi xảy ra khi phân tích ca bệnh. Vui lòng thử lại.";
      errBox.classList.remove("hidden");
    } finally {
      state.analysisAbort = null;
      $("analyze-btn").disabled = false;
      $("cancel-analyze-btn").classList.add("hidden");
      $("analyze-status").classList.add("hidden");
    }
  }

  function updatePrintHeader(cd) {
    $("print-meta").textContent = `Báo cáo tham khảo · Thời điểm: ${state.analysisTime} · Mô hình: ${state.analysisModel}`;
    const info = [
      cd.sex ? `Giới: ${cd.sex}` : "",
      cd.age ? `Tuổi: ${cd.age}` : "",
      cd.symptoms.length ? `Triệu chứng: ${cd.symptoms.join(", ")}` : ""
    ].filter(Boolean).join(" | ");
    $("print-patient").textContent = info;
  }

  function renderFindingChips(items) {
    if (!items || !items.length) return `<div style="color:var(--muted);">Chưa ghi nhận</div>`;
    return `<ul>${items.map((f) => {
      const chip = f.source ? `<button type="button" class="cite-chip" data-open-source="${f.source}" title="Xem nguồn ${f.source}">${f.source}</button>` : "";
      return `<li>${escapeHtml(f.finding)}${chip}</li>`;
    }).join("")}</ul>`;
  }

  function renderAnalysisResult() {
    const r = state.analysisResult;
    if (!r) return;
    $("result-meta-text").textContent = `Kết quả phân tích 5 phần · ${state.analysisTime} · Mô hình: ${state.analysisModel}`;

    const likelihoodMeta = {
      high: { label: "Khả năng cao", badge: "badge-critical-soft" },
      moderate: { label: "Khả năng trung bình", badge: "badge-warning" },
      low: { label: "Khả năng thấp", badge: "badge-muted" }
    };

    const diffsHtml = r.differentials.map((d, idx) => {
      const lk = likelihoodMeta[d.likelihood] || likelihoodMeta.low;
      return `
        <div class="diff-card ${d.cant_miss ? "cant-miss" : ""}">
          <div class="diff-header">
            <span style="color:var(--muted);font-weight:700;">${idx + 1}.</span>
            <h3 class="diff-name">${escapeHtml(d.condition)}</h3>
            ${d.icd10 ? `<span class="icd-code">${escapeHtml(d.icd10)}</span>` : ""}
            <span class="badge ${lk.badge}">${escapeHtml(lk.label)}</span>
            ${d.cant_miss ? `<span class="badge badge-critical">Không được bỏ sót</span>` : ""}
          </div>
          <div class="meter-track"><div class="meter-fill ${escapeHtml(d.likelihood)}"></div></div>
          ${d.reasoning ? `<p class="diff-reasoning">${escapeHtml(d.reasoning)}</p>` : ""}
          <div class="diff-cols">
            <div class="diff-col">
              <strong style="color:var(--ok);">Bằng chứng ủng hộ</strong>
              ${renderFindingChips(d.supporting)}
            </div>
            <div class="diff-col">
              <strong style="color:var(--critical);">Bằng chứng chống lại</strong>
              ${renderFindingChips(d.against)}
            </div>
            <div class="diff-col">
              <strong style="color:var(--accent);">Bước kiểm chứng tiếp</strong>
              ${d.next_steps && d.next_steps.length ? `<ul>${d.next_steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>` : `<div style="color:var(--muted);">Chưa ghi nhận</div>`}
            </div>
          </div>
        </div>
      `;
    }).join("");

    const tx = r.treatment_guidance || { principles: [], medications: [], contraindications_interactions: [] };
    const lf = r.lifestyle_followup || { nutrition: [], rest_activity: [], warning_signs_followup: [] };

    const container = $("analysis-result-content");
    container.innerHTML = `
      <!-- PHẦN 1 -->
      <section class="report-section">
        <h2 class="report-heading">1. Chẩn đoán sơ bộ &amp; Xếp hạng Chẩn đoán phân biệt</h2>
        ${r.summary ? `<p class="report-summary">${escapeHtml(r.summary)}</p>` : ""}
        ${diffsHtml}
      </section>

      <!-- PHẦN 2 -->
      <section class="report-section red-flag-section">
        <h2 class="report-heading">2. Cảnh báo Cờ đỏ (Bệnh lý nguy hiểm, cấp cứu không được bỏ sót)</h2>
        ${r.red_flags && r.red_flags.length
          ? `<ul class="report-list">${r.red_flags.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>`
          : `<p style="margin:0;font-size:14px;">Chưa ghi nhận dấu hiệu cờ đỏ cấp cứu đặc hiệu từ dữ liệu hiện tại, vẫn cần theo dõi diễn tiến sát.</p>`}
      </section>

      <!-- PHẦN 3 -->
      <section class="report-section">
        <h2 class="report-heading">3. Đề xuất xét nghiệm cận lâm sàng cần làm thêm</h2>
        ${r.recommended_workup && r.recommended_workup.length
          ? `<ol class="report-list">${r.recommended_workup.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ol>`
          : `<p style="margin:0;font-size:14px;">Chưa có đề xuất bổ sung.</p>`}
        ${r.information_gaps && r.information_gaps.length
          ? `<div class="warn-panel" style="background:var(--info-soft);border-color:rgba(23,92,211,0.22);color:var(--info);">
              <strong>Thông tin bệnh sử/thăm khám cần khai thác thêm:</strong>
              <ul class="report-list">${r.information_gaps.map((g) => `<li>${escapeHtml(g)}</li>`).join("")}</ul>
            </div>`
          : ""}
      </section>

      <!-- PHẦN 4 -->
      <section class="report-section">
        <h2 class="report-heading">4. Hướng dẫn điều trị tham khảo</h2>
        ${tx.principles && tx.principles.length
          ? `<div><strong style="font-size:13.5px;">Nguyên tắc xử trí chính:</strong><ul class="report-list">${tx.principles.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul></div>`
          : ""}
        ${tx.medications && tx.medications.length
          ? `<div style="margin-top:10px;">
              <strong style="font-size:13.5px;">Thuốc tham khảo theo hoạt chất gốc (INN):</strong>
              <table class="med-table">
                <thead>
                  <tr>
                    <th>Hoạt chất gốc (INN)</th>
                    <th>Mục đích / Nguyên tắc sử dụng</th>
                    <th>Lưu ý chống chỉ định / Tương tác thuốc</th>
                  </tr>
                </thead>
                <tbody>
                  ${tx.medications.map((m) => `
                    <tr>
                      <td data-label="Hoạt chất gốc (INN)"><strong>${escapeHtml(m.active_ingredient)}</strong></td>
                      <td data-label="Mục đích sử dụng">${escapeHtml(m.indication)}</td>
                      <td data-label="Chống chỉ định / Tương tác" class="med-caution">${escapeHtml(m.cautions)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>`
          : ""}
        ${tx.contraindications_interactions && tx.contraindications_interactions.length
          ? `<div class="warn-panel">
              <strong style="color:var(--warning);">Lưu ý chống chỉ định &amp; Tương tác thuốc quan trọng:</strong>
              <ul class="report-list">${tx.contraindications_interactions.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>
            </div>`
          : ""}
      </section>

      <!-- PHẦN 5 -->
      <section class="report-section">
        <h2 class="report-heading">5. Tư vấn dinh dưỡng, nghỉ ngơi và dấu hiệu cần tái khám</h2>
        <div class="grid-3">
          <div class="lifestyle-box">
            <h4>Chế độ dinh dưỡng</h4>
            ${lf.nutrition && lf.nutrition.length ? `<ul class="report-list" style="padding-left:16px;">${lf.nutrition.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : `<div style="color:var(--muted);">Chưa ghi nhận</div>`}
          </div>
          <div class="lifestyle-box">
            <h4>Nghỉ ngơi &amp; Sinh hoạt</h4>
            ${lf.rest_activity && lf.rest_activity.length ? `<ul class="report-list" style="padding-left:16px;">${lf.rest_activity.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : `<div style="color:var(--muted);">Chưa ghi nhận</div>`}
          </div>
          <div class="lifestyle-box warn">
            <h4>Dấu hiệu cần tái khám / cấp cứu ngay</h4>
            ${lf.warning_signs_followup && lf.warning_signs_followup.length ? `<ul class="report-list" style="padding-left:16px;">${lf.warning_signs_followup.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : `<div style="color:var(--muted);">Chưa ghi nhận</div>`}
          </div>
        </div>
      </section>

      <!-- Nguồn bằng chứng -->
      <section class="report-section">
        <span class="section-label">Nguồn bằng chứng tham khảo (${state.analysisSources.length})</span>
        <div class="source-pills">
          ${state.analysisSources.map((s) => `<button type="button" class="source-pill" data-open-source="${s.n}"><strong>[${s.n}]</strong> <span>${escapeHtml(s.title)}</span></button>`).join("")}
        </div>
        <p style="margin:12px 0 0;font-size:12.5px;color:var(--muted);">${escapeHtml(DATA.DISCLAIMER)}</p>
      </section>
    `;

    container.querySelectorAll("[data-open-source]").forEach((btn) => {
      btn.addEventListener("click", () => openSourceModal(Number(btn.dataset.openSource)));
    });
  }

  function formatAnalysisAsPlainText() {
    const r = state.analysisResult;
    if (!r) return "";
    const cd = collectCaseData();
    const lines = [
      DATA.APP_TITLE,
      `Thời điểm phân tích: ${state.analysisTime} | Mô hình: ${state.analysisModel}`,
      "--------------------------------------------------",
      "THÔNG TIN CA BỆNH ĐÃ NHẬP:",
      cd.presentationText || "(Chưa nhập thông tin)",
      "",
      "1. CHẨN ĐOÁN SƠ BỘ & XẾP HẠNG CHẨN ĐOÁN PHÂN BIỆT",
      r.summary || ""
    ];
    const lkVi = { high: "Khả năng cao", moderate: "Khả năng trung bình", low: "Khả năng thấp" };
    r.differentials.forEach((d, i) => {
      lines.push(`${i + 1}. ${d.condition}${d.icd10 ? ` (${d.icd10})` : ""} — ${lkVi[d.likelihood] || ""}${d.cant_miss ? " [KHÔNG ĐƯỢC BỎ SÓT]" : ""}`);
      if (d.reasoning) lines.push(`   Lý giải: ${d.reasoning}`);
      if (d.supporting.length) lines.push(`   Ủng hộ: ${d.supporting.map((s) => s.finding).join("; ")}`);
      if (d.against.length) lines.push(`   Chống lại: ${d.against.map((s) => s.finding).join("; ")}`);
    });
    lines.push("", "2. CẢNH BÁO CỜ ĐỎ");
    (r.red_flags || []).forEach((x) => lines.push(`- ${x}`));
    lines.push("", "3. ĐỀ XUẤT XÉT NGHIỆM CẬN LÂM SÀNG CẦN LÀM THÊM");
    (r.recommended_workup || []).forEach((x, i) => lines.push(`${i + 1}. ${x}`));
    lines.push("", "4. HƯỚNG DẪN ĐIỀU TRỊ THAM KHẢO");
    ((r.treatment_guidance && r.treatment_guidance.principles) || []).forEach((x) => lines.push(`- ${x}`));
    ((r.treatment_guidance && r.treatment_guidance.medications) || []).forEach((m) => {
      lines.push(`* ${m.active_ingredient}: ${m.indication}${m.cautions ? ` | Lưu ý: ${m.cautions}` : ""}`);
    });
    ((r.treatment_guidance && r.treatment_guidance.contraindications_interactions) || []).forEach((x) => lines.push(`! Lưu ý: ${x}`));
    lines.push("", "5. TƯ VẤN DINH DƯỠNG, NGHỈ NGƠI & DẤU HIỆU TÁI KHÁM");
    const lf = r.lifestyle_followup || {};
    if ((lf.nutrition || []).length) lines.push(`- Dinh dưỡng: ${lf.nutrition.join("; ")}`);
    if ((lf.rest_activity || []).length) lines.push(`- Nghỉ ngơi & sinh hoạt: ${lf.rest_activity.join("; ")}`);
    if ((lf.warning_signs_followup || []).length) lines.push(`- Dấu hiệu cần tái khám/cấp cứu ngay: ${lf.warning_signs_followup.join("; ")}`);
    lines.push("", DATA.DISCLAIMER);
    return lines.join("\n");
  }

  /* ------------------ Hỏi đáp Lâm sàng (Markdown an toàn) ------------------ */
  function renderSimpleMarkdown(mdText) {
    const safe = escapeHtml(mdText || "");
    const lines = safe.split(/\r?\n/);
    const out = [];
    let listType = null;

    function closeList() {
      if (listType) {
        out.push(`</${listType}>`);
        listType = null;
      }
    }

    function inlineFmt(s) {
      return s
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/`([^`]+)`/g, "<code>$1</code>");
    }

    lines.forEach((line) => {
      const t = line.trim();
      if (!t) {
        closeList();
        return;
      }
      if (/^###\s+/.test(t)) {
        closeList();
        out.push(`<h3>${inlineFmt(t.replace(/^###\s+/, ""))}</h3>`);
      } else if (/^##\s+/.test(t)) {
        closeList();
        out.push(`<h3>${inlineFmt(t.replace(/^##\s+/, ""))}</h3>`);
      } else if (/^####\s+/.test(t)) {
        closeList();
        out.push(`<h4>${inlineFmt(t.replace(/^####\s+/, ""))}</h4>`);
      } else if (/^[-*•]\s+/.test(t)) {
        if (listType !== "ul") {
          closeList();
          listType = "ul";
          out.push("<ul>");
        }
        out.push(`<li>${inlineFmt(t.replace(/^[-*•]\s+/, ""))}</li>`);
      } else if (/^\d+\.\s+/.test(t)) {
        if (listType !== "ol") {
          closeList();
          listType = "ol";
          out.push("<ol>");
        }
        out.push(`<li>${inlineFmt(t.replace(/^\d+\.\s+/, ""))}</li>`);
      } else {
        closeList();
        out.push(`<p>${inlineFmt(t)}</p>`);
      }
    });
    closeList();
    return out.join("");
  }

  function renderChatSuggestions() {
    const box = $("chat-suggestions");
    if (state.chatTurns.length > 0) {
      box.classList.add("hidden");
      return;
    }
    box.classList.remove("hidden");
    box.innerHTML = DATA.CHAT_SUGGESTIONS.map(
      (q) => `<button type="button" class="chat-suggest-btn" data-chat-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`
    ).join("");
    box.querySelectorAll("[data-chat-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        $("chat-input").value = btn.dataset.chatQ;
        sendChatMessage();
      });
    });
  }

  function renderChatMessages() {
    const box = $("chat-messages");
    if (!state.chatTurns.length) {
      box.innerHTML = `<div style="color:var(--muted);font-size:13.5px;text-align:center;padding:18px 8px;">Chọn một câu hỏi gợi ý bên trên hoặc nhập câu hỏi chuyên môn để bắt đầu trao đổi.</div>`;
      return;
    }
    box.innerHTML = state.chatTurns.map((t, idx) => {
      if (t.role === "user") {
        return `<div class="chat-bubble user">${escapeHtml(t.content).replace(/\n/g, "<br>")}</div>`;
      }
      if (t.loading) {
        return `<div class="chat-bubble assistant"><span class="status-text"><span class="spinner"></span><span>${escapeHtml(t.status || "Đang tra cứu và tổng hợp...")}</span></span></div>`;
      }
      return `
        <div class="chat-bubble assistant">
          <div class="md-content">${renderSimpleMarkdown(t.content)}</div>
          <div class="chat-bubble-actions">
            <span style="font-size:12px;color:var(--muted);">Mô hình: ${escapeHtml(t.modelUsed || "Gemini")}</span>
            <button type="button" class="btn btn-secondary btn-sm" data-copy-chat="${idx}">Sao chép kết quả</button>
          </div>
        </div>
      `;
    }).join("");
    box.querySelectorAll("[data-copy-chat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const turn = state.chatTurns[Number(btn.dataset.copyChat)];
        if (turn && turn.content) {
          copyTextSafe(`${turn.content}\n\n${DATA.DISCLAIMER}`).then((ok) => {
            showToast(ok ? "Đã sao chép câu trả lời" : "Không thể tự sao chép, vui lòng chọn văn bản để chép");
          });
        }
      });
    });
    box.scrollTop = box.scrollHeight;
  }

  async function sendChatMessage() {
    const inp = $("chat-input");
    const question = inp.value.trim();
    const errBox = $("chat-error");
    errBox.classList.add("hidden");
    if (!question || state.chatBusy) return;

    if (!GEMINI.getConfig().apiKey) {
      openApiModal();
      const fb = $("api-feedback");
      fb.className = "status-banner info";
      fb.textContent = "Hãy dán khóa Google Gemini API miễn phí để bắt đầu hỏi đáp.";
      fb.classList.remove("hidden");
      return;
    }

    const history = state.chatTurns.filter((t) => !t.loading).map((t) => ({ role: t.role, content: t.content }));
    const includeCase = $("chat-include-case").checked;
    const caseSummary = includeCase ? collectCaseData().presentationText : "";
    const kbSources = SAFETY.retrieveKnowledge(`${question} ${caseSummary}`, 4);

    inp.value = "";
    state.chatBusy = true;
    $("chat-send-btn").disabled = true;
    state.chatTurns.push({ role: "user", content: question });
    state.chatTurns.push({ role: "assistant", loading: true, status: "Đang tra cứu thư viện y khoa..." });
    renderChatSuggestions();
    renderChatMessages();

    try {
      const res = await GEMINI.runClinicalChat(question, history, caseSummary, kbSources, {
        onStatus: (msg) => {
          const last = state.chatTurns[state.chatTurns.length - 1];
          if (last && last.loading) {
            last.status = msg;
            renderChatMessages();
          }
        }
      });
      state.chatTurns[state.chatTurns.length - 1] = {
        role: "assistant",
        content: res.text,
        modelUsed: res.modelUsed
      };
    } catch (err) {
      state.chatTurns.pop();
      errBox.textContent = err.message || "Không thể gửi câu hỏi. Vui lòng thử lại.";
      errBox.classList.remove("hidden");
    } finally {
      state.chatBusy = false;
      $("chat-send-btn").disabled = false;
      renderChatMessages();
    }
  }

  /* ------------------ Thư viện Y khoa ------------------ */
  function renderLibrary(query) {
    const q = SAFETY.normalizeVi(query || "");
    const list = DATA.KNOWLEDGE_BASE.filter((doc) => {
      if (!q) return true;
      const hay = SAFETY.normalizeVi(`${doc.title} ${doc.category} ${doc.keywords.join(" ")} ${doc.summary} ${doc.content}`);
      return hay.includes(q);
    });
    $("kb-count-badge").textContent = `${list.length} / ${DATA.KNOWLEDGE_BASE.length} tài liệu`;
    const grid = $("kb-grid");
    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;color:var(--muted);padding:16px 0;text-align:center;">Không tìm thấy tài liệu phù hợp với từ khóa "${escapeHtml(query)}".</div>`;
      return;
    }
    grid.innerHTML = list.map((doc) => `
      <article class="kb-card">
        <span class="badge badge-info" style="align-self:flex-start;">${escapeHtml(doc.category)}</span>
        <h3 class="kb-card-title">${escapeHtml(doc.title)}</h3>
        <p class="kb-card-summary">${escapeHtml(doc.summary)}</p>
        <div class="kb-card-body">${escapeHtml(doc.content)}</div>
      </article>
    `).join("");
  }

  /* ------------------ Khởi tạo sự kiện ------------------ */
  function initEvents() {
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    $("brand-home").addEventListener("click", (e) => {
      e.preventDefault();
      switchTab("analysis");
    });

    $("add-symptom-btn").addEventListener("click", addDraftSymptom);
    $("symptom-draft").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addDraftSymptom();
      }
    });

    ["patient-age", "patient-sex", "patient-conditions", "patient-medications", "patient-allergies", "patient-notes"].forEach((id) => {
      $(id).addEventListener("input", refreshLiveSafety);
    });

    $("toggle-obs-btn").addEventListener("click", () => setObsExpanded(!state.obsExpanded));
    $("clear-form-btn").addEventListener("click", clearCaseForm);
    $("analyze-btn").addEventListener("click", runAnalysis);
    $("cancel-analyze-btn").addEventListener("click", () => {
      if (state.analysisAbort) state.analysisAbort.abort();
    });

    $("copy-result-btn").addEventListener("click", () => {
      const txt = formatAnalysisAsPlainText();
      if (!txt) return;
      copyTextSafe(txt).then((ok) => {
        showToast(ok ? "Đã sao chép toàn bộ kết quả 5 phần" : "Không thể tự sao chép, vui lòng chọn văn bản để chép");
      });
    });

    $("print-result-btn").addEventListener("click", () => {
      updatePrintHeader(collectCaseData());
      window.print();
    });

    $("chat-send-btn").addEventListener("click", sendChatMessage);
    $("chat-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage();
      }
    });
    $("clear-chat-btn").addEventListener("click", () => {
      state.chatTurns = [];
      $("chat-error").classList.add("hidden");
      renderChatSuggestions();
      renderChatMessages();
    });
    $("print-chat-btn").addEventListener("click", () => window.print());

    $("kb-search-input").addEventListener("input", (e) => renderLibrary(e.target.value));

    $("close-source-modal-btn").addEventListener("click", closeSourceModal);
    $("ok-source-modal-btn").addEventListener("click", closeSourceModal);
    $("source-modal").addEventListener("click", (e) => {
      if (e.target === $("source-modal")) closeSourceModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeApiModal();
        closeSourceModal();
      }
    });
  }

  function init() {
    initTheme();
    initApiModal();
    initEvents();
    renderDemoCasesBar();
    renderSymptomChips();
    renderObsFields();
    updateObsFlags();
    updateApiStatusUI();
    renderChatSuggestions();
    renderChatMessages();
    renderLibrary("");
    refreshLiveSafety();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
