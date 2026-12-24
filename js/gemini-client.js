/* Trình kết nối Google Gemini API trực tiếp từ trình duyệt (fetch chuẩn)
 * - Tuyệt đối không ghi cứng khóa API vào mã nguồn
 * - Lưu khóa an toàn trong bộ nhớ trình duyệt (localStorage)
 * - Tự động chuyển dự phòng từ gemini-2.5-flash sang gemini-2.0-flash
 *   khi quá tải, hết hạn mức, lỗi 404/5xx hoặc lỗi mạng 4G/5G
 */
(function () {
  "use strict";

  const STORAGE_KEYS = {
    apiKey: "cdss_drxh_api_key",
    primaryModel: "cdss_drxh_primary_model",
    fallbackModel: "cdss_drxh_fallback_model"
  };

  const DEFAULT_PRIMARY = "gemini-2.5-flash";
  const DEFAULT_FALLBACK = "gemini-2.0-flash";

  const AVAILABLE_MODELS = [
    { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash (Ưu tiên — miễn phí, nhanh, ổn định)" },
    { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash (Dự phòng ổn định)" },
    { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro (Phân tích sâu, hạn mức thấp hơn)" }
  ];

  function safeStorageGet(key) {
    try {
      return localStorage.getItem(key) || "";
    } catch (_) {
      return "";
    }
  }

  function safeStorageSet(key, val) {
    try {
      if (val) localStorage.setItem(key, val);
      else localStorage.removeItem(key);
      return true;
    } catch (_) {
      return false;
    }
  }

  function getConfig() {
    return {
      apiKey: safeStorageGet(STORAGE_KEYS.apiKey).trim(),
      primaryModel: safeStorageGet(STORAGE_KEYS.primaryModel).trim() || DEFAULT_PRIMARY,
      fallbackModel: safeStorageGet(STORAGE_KEYS.fallbackModel).trim() || DEFAULT_FALLBACK
    };
  }

  function saveConfig(cfg) {
    if (cfg.apiKey !== undefined) {
      safeStorageSet(STORAGE_KEYS.apiKey, String(cfg.apiKey || "").trim());
    }
    if (cfg.primaryModel) {
      safeStorageSet(STORAGE_KEYS.primaryModel, String(cfg.primaryModel).trim());
    }
    if (cfg.fallbackModel) {
      safeStorageSet(STORAGE_KEYS.fallbackModel, String(cfg.fallbackModel).trim());
    }
    return getConfig();
  }

  function clearApiKey() {
    safeStorageSet(STORAGE_KEYS.apiKey, "");
  }

  function maskKey(key) {
    const k = String(key || "").trim();
    if (!k) return "";
    if (k.length <= 10) return "••••••";
    return `${k.slice(0, 6)}••••••${k.slice(-4)}`;
  }

  function parseJsonLoose(text) {
    let cleaned = String(text || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    try {
      return JSON.parse(cleaned);
    } catch (_) {
      const match = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
      if (match) return JSON.parse(match[1]);
      throw new Error("Phản hồi không đúng định dạng dữ liệu cấu trúc.");
    }
  }

  function isFallbackableError(err) {
    if (!err) return false;
    if (err.status === 429 || err.status === 404 || err.status === 500 || err.status === 502 || err.status === 503 || err.status === 504) {
      return true;
    }
    if (err.isNetworkOrTimeout) return true;
    const msg = String(err.message || err.raw || "").toUpperCase();
    return /RESOURCE_EXHAUSTED|QUOTA|RATE LIMIT|NOT_FOUND|UNAVAILABLE|INTERNAL|OVERLOADED|DEADLINE_EXCEEDED|FAILED TO FETCH|NETWORK/.test(msg);
  }

  function translateError(err, model) {
    const raw = String((err && (err.raw || err.message)) || "");
    const upper = raw.toUpperCase();
    const status = err && err.status;

    if (err && err.isUserAbort) {
      return new Error("Đã hủy yêu cầu theo thao tác của bạn.");
    }
    if (status === 401 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED|UNAUTHENTICATED|INVALID API KEY|API KEY NOT VALID/.test(upper)) {
      return new Error(
        "Khóa API Google Gemini không hợp lệ hoặc chưa được cấp quyền. Vui lòng mở nút 'Cài đặt API Key' để kiểm tra lại khóa lấy từ Google AI Studio."
      );
    }
    if (status === 429 || /RESOURCE_EXHAUSTED|QUOTA|RATE LIMIT/.test(upper)) {
      return new Error(
        `Đã chạm giới hạn lượt dùng miễn phí tạm thời của mô hình ${model}. Vui lòng đợi khoảng 30–60 giây rồi thử lại.`
      );
    }
    if (status === 404 || /NOT_FOUND/.test(upper)) {
      return new Error(
        `Mô hình ${model} hiện chưa khả dụng trên tài khoản của bạn. Vui lòng mở 'Cài đặt API Key' và chọn lại gemini-2.5-flash hoặc gemini-2.0-flash.`
      );
    }
    if (err && err.isTimeout) {
      return new Error(
        "Kết nối mạng di động/Internet quá thời gian chờ. Vui lòng kiểm tra sóng 4G/5G hoặc Wi-Fi rồi bấm thử lại."
      );
    }
    if (err && err.isNetworkOrTimeout) {
      return new Error(
        "Không thể kết nối tới máy chủ Google Gemini. Vui lòng kiểm tra kết nối Internet (4G/5G hoặc Wi-Fi) rồi thử lại."
      );
    }
    return new Error(`Không thể nhận phản hồi từ Google Gemini (${model}): ${raw.slice(0, 220) || "Lỗi không xác định"}`);
  }

  async function callSingleModel({ apiKey, model, systemInstruction, contents, jsonMode, timeoutMs, outerSignal }) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
      contents,
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 8192
      }
    };
    if (systemInstruction) {
      body.systemInstruction = { parts: [{ text: systemInstruction }] };
    }
    if (jsonMode) {
      body.generationConfig.responseMimeType = "application/json";
    }

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs || 45000);

    const onOuterAbort = () => controller.abort();
    if (outerSignal) {
      if (outerSignal.aborted) {
        clearTimeout(timer);
        const e = new Error("aborted");
        e.isUserAbort = true;
        throw e;
      }
      outerSignal.addEventListener("abort", onOuterAbort, { once: true });
    }

    try {
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal
      });

      let payload = null;
      try {
        payload = await resp.json();
      } catch (_) {
        payload = null;
      }

      if (!resp.ok) {
        const apiMsg = (payload && payload.error && payload.error.message) || `HTTP ${resp.status}`;
        const err = new Error(apiMsg);
        err.status = resp.status;
        err.raw = apiMsg;
        throw err;
      }

      const candidates = (payload && payload.candidates) || [];
      if (!candidates.length) {
        const blockReason = payload && payload.promptFeedback && payload.promptFeedback.blockReason;
        const err = new Error(blockReason ? `Nội dung bị chặn (${blockReason})` : "Mô hình không trả về nội dung.");
        err.raw = err.message;
        throw err;
      }

      const parts = (candidates[0].content && candidates[0].content.parts) || [];
      const text = parts
        .filter((p) => !p.thought && typeof p.text === "string")
        .map((p) => p.text)
        .join("")
        .replace(/<think>[\s\S]*?<\/think>/gi, "")
        .trim();

      if (!text) {
        const err = new Error("Phản hồi rỗng từ mô hình.");
        err.raw = err.message;
        throw err;
      }
      return text;
    } catch (e) {
      if (outerSignal && outerSignal.aborted) {
        const abortErr = new Error("aborted");
        abortErr.isUserAbort = true;
        throw abortErr;
      }
      if (timedOut) {
        const tErr = new Error("timeout");
        tErr.isTimeout = true;
        tErr.isNetworkOrTimeout = true;
        throw tErr;
      }
      if (e && e.name === "TypeError") {
        const nErr = new Error(e.message || "network");
        nErr.isNetworkOrTimeout = true;
        nErr.raw = e.message || "Lỗi kết nối mạng";
        throw nErr;
      }
      throw e;
    } finally {
      clearTimeout(timer);
      if (outerSignal) outerSignal.removeEventListener("abort", onOuterAbort);
    }
  }

  async function generateWithFallback(opts) {
    const cfg = getConfig();
    const apiKey = (opts.apiKey || cfg.apiKey || "").trim();
    if (!apiKey) {
      throw new Error(
        "Chưa nhập khóa API Google Gemini. Vui lòng nhấn nút 'Cài đặt API Key' ở góc trên màn hình để dán khóa miễn phí từ Google AI Studio."
      );
    }

    const candidates = [cfg.primaryModel || DEFAULT_PRIMARY];
    const fb = cfg.fallbackModel || DEFAULT_FALLBACK;
    if (fb && !candidates.includes(fb)) candidates.push(fb);

    let lastErr = null;
    for (let i = 0; i < candidates.length; i += 1) {
      const model = candidates[i];
      if (opts.onStatus) {
        opts.onStatus(i === 0 ? `Đang phân tích bằng mô hình ${model}...` : `Mô hình chính quá tải/lỗi mạng — tự động chuyển sang ${model}...`);
      }
      try {
        const text = await callSingleModel({
          apiKey,
          model,
          systemInstruction: opts.systemInstruction,
          contents: opts.contents,
          jsonMode: Boolean(opts.jsonMode),
          timeoutMs: opts.timeoutMs || 45000,
          outerSignal: opts.signal
        });
        return { text, modelUsed: model };
      } catch (err) {
        lastErr = err;
        if (err && err.isUserAbort) throw translateError(err, model);
        if (i + 1 < candidates.length && isFallbackableError(err)) {
          await new Promise((r) => setTimeout(r, 450));
          continue;
        }
        throw translateError(err, model);
      }
    }
    throw translateError(lastErr, candidates[candidates.length - 1]);
  }

  async function testApiKey(rawKey) {
    const apiKey = String(rawKey || "").trim();
    if (!apiKey) throw new Error("Vui lòng dán khóa API Google Gemini trước khi kiểm tra.");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;
      const resp = await fetch(url, { method: "GET", signal: controller.signal });
      if (!resp.ok) {
        let msg = `HTTP ${resp.status}`;
        try {
          const data = await resp.json();
          if (data && data.error && data.error.message) msg = data.error.message;
        } catch (_) {}
        const err = new Error(msg);
        err.status = resp.status;
        err.raw = msg;
        throw translateError(err, "Google Gemini");
      }
      const data = await resp.json();
      const names = ((data && data.models) || [])
        .map((m) => String(m.name || "").replace(/^models\//, ""))
        .filter((n) => n.startsWith("gemini-"));
      return { ok: true, count: names.length, has25: names.includes("gemini-2.5-flash"), has20: names.includes("gemini-2.0-flash") };
    } catch (e) {
      if (e && e.name === "AbortError") {
        throw new Error("Kiểm tra kết nối quá thời gian chờ. Vui lòng kiểm tra mạng 4G/5G hoặc Wi-Fi.");
      }
      if (e && e.name === "TypeError") {
        throw new Error("Không thể kết nối tới Google Gemini. Vui lòng kiểm tra Internet rồi thử lại.");
      }
      throw e;
    } finally {
      clearTimeout(timer);
    }
  }

  function strList(items, limit) {
    if (!Array.isArray(items)) return [];
    return items.map((x) => String(x || "").trim()).filter(Boolean).slice(0, limit || 10);
  }

  function validateDifferentialResult(raw, nSources) {
    const order = { high: 0, moderate: 1, low: 2 };
    const okSource = (n) => {
      const v = parseInt(n, 10);
      return Number.isInteger(v) && v >= 1 && v <= nSources ? v : null;
    };

    const diffs = [];
    const rawDiffs = Array.isArray(raw && raw.differentials) ? raw.differentials : [];
    rawDiffs.forEach((d) => {
      if (!d || typeof d !== "object" || !d.condition) return;
      let lk = String(d.likelihood || "low").toLowerCase();
      if (!(lk in order)) {
        if (lk.includes("mod") || lk.includes("trung")) lk = "moderate";
        else if (lk.includes("high") || lk.includes("cao")) lk = "high";
        else lk = "low";
      }
      const supporting = (Array.isArray(d.supporting) ? d.supporting : [])
        .filter((s) => s && s.finding)
        .map((s) => ({ finding: String(s.finding).trim(), source: okSource(s.source) }));
      const against = (Array.isArray(d.against) ? d.against : [])
        .filter((s) => s && s.finding)
        .map((s) => ({ finding: String(s.finding).trim(), source: okSource(s.source) }));
      diffs.push({
        condition: String(d.condition).trim(),
        icd10: String(d.icd10 || "").trim(),
        likelihood: lk,
        cant_miss: Boolean(d.cant_miss),
        reasoning: String(d.reasoning || "").trim(),
        supporting,
        against,
        next_steps: strList(d.next_steps, 6),
        evidence_strength: supporting.filter((s) => s.source !== null).length
      });
    });

    diffs.sort((a, b) => {
      if (order[a.likelihood] !== order[b.likelihood]) return order[a.likelihood] - order[b.likelihood];
      if (a.cant_miss !== b.cant_miss) return a.cant_miss ? -1 : 1;
      return b.evidence_strength - a.evidence_strength;
    });

    let workup = strList(raw && raw.recommended_workup, 10);
    if (!workup.length) {
      const seen = new Set();
      diffs.slice(0, 4).forEach((d) => {
        d.next_steps.slice(0, 2).forEach((s) => {
          const k = s.toLowerCase();
          if (!seen.has(k)) {
            seen.add(k);
            workup.push(s);
          }
        });
      });
    }

    let redFlags = strList(raw && raw.red_flags, 10);
    if (!redFlags.length) {
      redFlags = diffs.filter((d) => d.cant_miss).map((d) => `${d.condition}: cần đánh giá loại trừ khẩn cấp.`).slice(0, 6);
    }

    const rawTx = raw && typeof raw.treatment_guidance === "object" && raw.treatment_guidance ? raw.treatment_guidance : {};
    const meds = (Array.isArray(rawTx.medications) ? rawTx.medications : [])
      .filter((m) => m && (m.active_ingredient || m.name))
      .map((m) => ({
        active_ingredient: String(m.active_ingredient || m.name || "").trim(),
        indication: String(m.indication || "").trim(),
        cautions: String(m.cautions || "").trim()
      }))
      .slice(0, 10);

    const rawLf = raw && typeof raw.lifestyle_followup === "object" && raw.lifestyle_followup ? raw.lifestyle_followup : {};

    return {
      summary: String((raw && raw.summary) || "").trim(),
      differentials: diffs.slice(0, 8),
      red_flags: redFlags,
      recommended_workup: workup.slice(0, 10),
      treatment_guidance: {
        principles: strList(rawTx.principles, 8),
        medications: meds,
        contraindications_interactions: strList(rawTx.contraindications_interactions, 8)
      },
      lifestyle_followup: {
        nutrition: strList(rawLf.nutrition, 6),
        rest_activity: strList(rawLf.rest_activity, 6),
        warning_signs_followup: strList(rawLf.warning_signs_followup, 6)
      },
      information_gaps: strList(raw && raw.information_gaps, 8)
    };
  }

  function buildSourcesBlock(caseSummary, kbSources) {
    const sources = [];
    if (caseSummary) {
      sources.push({
        n: 1,
        kind: "record",
        title: "Hồ sơ ca bệnh đã nhập",
        text: caseSummary
      });
    }
    (kbSources || []).forEach((doc) => {
      sources.push({
        n: sources.length + 1,
        kind: "kb",
        title: doc.title,
        category: doc.category,
        text: `${doc.summary}\n${doc.content}`
      });
    });
    const textBlock = sources
      .map((s) => `[${s.n}] ${s.kind === "record" ? "Dữ liệu bệnh nhân" : "Tài liệu tham khảo y khoa"} — ${s.title}\n${s.text}`)
      .join("\n\n");
    return { sources, textBlock };
  }

  async function runClinicalAnalysis(caseData, caseSummary, safetyResult, kbSources, callbacks) {
    const cb = callbacks || {};
    const { sources, textBlock } = buildSourcesBlock(caseSummary, kbSources);
    const alertsText = (safetyResult && safetyResult.alerts && safetyResult.alerts.length)
      ? safetyResult.alerts.map((a) => `${a.severity === "critical" ? "NGUY KỊCH" : "CẢNH BÁO"}: ${a.title} (${a.detail})`).join("; ")
      : "Chưa phát hiện cảnh báo tự động";

    const prompt = `Bạn là "Trợ lý Hỗ trợ Chẩn đoán & Điều trị Lâm sàng - Dr Xuân Hạnh", chuyên gia hỗ trợ ra quyết định lâm sàng dành cho bác sĩ và nhân viên y tế.

CHỈ dựa vào dữ liệu bệnh cảnh dưới đây và các nguồn tham khảo được đánh số.

Bệnh cảnh lâm sàng:
${caseData.presentationText}

Cảnh báo an toàn tự động đã phát hiện:
${alertsText}

Danh sách nguồn dữ liệu:
${textBlock}

YÊU CẦU BẮT BUỘC:
- Xuất 100% bằng tiếng Việt chuẩn y khoa, súc tích, chính xác (chỉ giữ mã ICD-10, đơn vị đo quốc tế, viết tắt xét nghiệm chuẩn như HbA1c/eGFR/CRP/BNP/ECG/SpO₂ và tên hoạt chất gốc INN).
- Không tự bịa số liệu hoặc trích dẫn ngoài danh sách nguồn. Mọi trường "source" phải là số nguyên từ 1 đến ${sources.length} hoặc null.
- Tuân thủ đầy đủ cấu trúc 5 phần chuẩn bác sĩ lâm sàng:
  1. Chẩn đoán sơ bộ & Xếp hạng Chẩn đoán phân biệt (lý giải từ triệu chứng và xét nghiệm).
  2. Cảnh báo Cờ đỏ (bệnh lý nguy hiểm, cấp cứu không được bỏ sót).
  3. Đề xuất xét nghiệm cận lâm sàng cần làm thêm.
  4. Hướng dẫn điều trị tham khảo (hoạt chất gốc INN, nguyên tắc xử trí, lưu ý chống chỉ định/tương tác thuốc).
  5. Tư vấn dinh dưỡng, nghỉ ngơi và dấu hiệu cần tái khám.

Chỉ trả về JSON hợp lệ theo đúng cấu trúc:
{
  "summary": "<tổng hợp ngắn gọn chẩn đoán sơ bộ nổi bật nhất dựa trên triệu chứng và xét nghiệm>",
  "differentials": [
    {
      "condition": "<tên bệnh lý bằng tiếng Việt>",
      "icd10": "<mã ICD-10 hoặc để trống>",
      "likelihood": "high" | "moderate" | "low",
      "cant_miss": true | false,
      "reasoning": "<lý giải ngắn gọn dựa trên triệu chứng và xét nghiệm>",
      "supporting": [{"finding": "<bằng chứng ủng hộ>", "source": <số nguồn hoặc null>}],
      "against": [{"finding": "<bằng chứng chống lại>", "source": <số nguồn hoặc null>}],
      "next_steps": ["<bước thăm dò/xét nghiệm khẳng định hoặc loại trừ>"]
    }
  ],
  "red_flags": ["<cảnh báo cờ đỏ hoặc bệnh lý cấp cứu không được bỏ sót>"],
  "recommended_workup": ["<xét nghiệm cận lâm sàng/chẩn đoán hình ảnh cần làm thêm theo thứ tự ưu tiên>"],
  "treatment_guidance": {
    "principles": ["<nguyên tắc xử trí chính>"],
    "medications": [
      {
        "active_ingredient": "<tên hoạt chất gốc INN>",
        "indication": "<mục đích/nguyên tắc sử dụng tham khảo>",
        "cautions": "<lưu ý chống chỉ định, chỉnh liều gan/thận, tương tác thuốc>"
      }
    ],
    "contraindications_interactions": ["<cảnh báo chống chỉ định/tương tác thuốc trọng yếu>"]
  },
  "lifestyle_followup": {
    "nutrition": ["<chế độ dinh dưỡng phù hợp>"],
    "rest_activity": ["<chế độ nghỉ ngơi và sinh hoạt>"],
    "warning_signs_followup": ["<dấu hiệu cần tái khám sớm hoặc đi cấp cứu ngay>"]
  },
  "information_gaps": ["<thông tin bệnh sử/thăm khám/xét nghiệm còn thiếu>"]
}
Hãy đưa ra từ 3 đến 6 chẩn đoán sắp xếp theo khả năng giảm dần; luôn bao gồm các bệnh lý nguy hiểm không được bỏ sót (cant_miss = true) phù hợp với bệnh cảnh.`;

    const res = await generateWithFallback({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      jsonMode: true,
      timeoutMs: 50000,
      onStatus: cb.onStatus,
      signal: cb.signal
    });

    let parsed;
    try {
      parsed = parseJsonLoose(res.text);
    } catch (_) {
      if (cb.onStatus) cb.onStatus("Đang chuẩn hóa lại cấu trúc kết quả lâm sàng...");
      const retry = await generateWithFallback({
        contents: [
          { role: "user", parts: [{ text: prompt }] },
          { role: "model", parts: [{ text: res.text.slice(0, 4000) }] },
          { role: "user", parts: [{ text: "Phản hồi trên chưa đúng cú pháp JSON. Hãy chỉ trả về duy nhất đối tượng JSON hợp lệ đúng cấu trúc yêu cầu." }] }
        ],
        jsonMode: true,
        timeoutMs: 35000,
        onStatus: cb.onStatus,
        signal: cb.signal
      });
      parsed = parseJsonLoose(retry.text);
    }

    const result = validateDifferentialResult(parsed, sources.length);
    if (!result.differentials.length) {
      throw new Error("Mô hình chưa trả về danh sách chẩn đoán phân biệt hợp lệ. Vui lòng bổ sung thêm triệu chứng và thử lại.");
    }
    return {
      result,
      sources,
      modelUsed: res.modelUsed
    };
  }

  async function runClinicalChat(question, history, caseSummary, kbSources, callbacks) {
    const cb = callbacks || {};
    const { sources, textBlock } = buildSourcesBlock(caseSummary, kbSources);

    const systemInstruction = `Bạn là "Trợ lý Hỗ trợ Chẩn đoán & Điều trị Lâm sàng - Dr Xuân Hạnh", chuyên gia hỗ trợ ra quyết định lâm sàng dành cho bác sĩ và nhân viên y tế.

QUY TẮC BẮT BUỘC:
1. NGÔN NGỮ: Trả lời 100% bằng tiếng Việt chuẩn y khoa, rõ ràng, súc tích. Không chèn câu tiếng Anh thừa (chỉ giữ mã ICD-10, đơn vị đo quốc tế, viết tắt xét nghiệm quen thuộc như HbA1c/eGFR/CRP/BNP/ECG/SpO₂ và tên hoạt chất gốc INN).
2. TRÍCH DẪN NGUỒN: Khi sử dụng thông tin từ danh sách nguồn bên dưới, trích dẫn bằng ngoặc vuông như [1], [2]. Không bịa số liệu hoặc nguồn không có.
3. AN TOÀN LÂM SÀNG: Đặt cảnh báo chỉ số nguy kịch và dấu hiệu cấp cứu lên đầu khi liên quan. Nhắc rõ đây là công cụ tham khảo, không thay thế quyết định điều trị trực tiếp.
4. CẤU TRÚC 5 PHẦN CHUẨN BÁC SĨ LÂM SÀNG (áp dụng cho câu hỏi ca bệnh, triệu chứng, chẩn đoán hoặc điều trị):
### 1. Chẩn đoán sơ bộ & Xếp hạng Chẩn đoán phân biệt
### 2. Cảnh báo Cờ đỏ
### 3. Đề xuất xét nghiệm cận lâm sàng cần làm thêm
### 4. Hướng dẫn điều trị tham khảo
### 5. Tư vấn dinh dưỡng, nghỉ ngơi và dấu hiệu cần tái khám`;

    const contents = [];
    (history || []).slice(-6).forEach((m) => {
      contents.push({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.content || "").slice(0, 2500) }]
      });
    });

    const userContent = sources.length
      ? `Các nguồn dữ liệu tham khảo:\n\n${textBlock}\n\n---\nCâu hỏi của bác sĩ: ${question}`
      : `Câu hỏi của bác sĩ: ${question}`;

    contents.push({ role: "user", parts: [{ text: userContent }] });

    const res = await generateWithFallback({
      systemInstruction,
      contents,
      jsonMode: false,
      timeoutMs: 40000,
      onStatus: cb.onStatus,
      signal: cb.signal
    });

    return {
      text: res.text,
      sources,
      modelUsed: res.modelUsed
    };
  }

  window.CDSS_GEMINI = {
    AVAILABLE_MODELS,
    DEFAULT_PRIMARY,
    DEFAULT_FALLBACK,
    getConfig,
    saveConfig,
    clearApiKey,
    maskKey,
    testApiKey,
    parseJsonLoose,
    validateDifferentialResult,
    runClinicalAnalysis,
    runClinicalChat
  };
})();
