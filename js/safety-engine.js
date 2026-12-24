/* Bộ máy sàng lọc an toàn lâm sàng tất định (không phụ thuộc AI)
 * và công cụ tìm kiếm RAG thuần JavaScript trên thư viện y khoa tiếng Việt.
 * Kế thừa 1:1 logic từ E:\TroLyLamSang_CDSS\backend\app\clinical\safety.py
 */
(function () {
  "use strict";

  const RISK_VI = {
    high: "nguy cơ cao",
    medium: "nguy cơ trung bình",
    "low-medium": "nguy cơ thấp–trung bình",
    low: "nguy cơ thấp"
  };

  function band(value, bands, defaultScore) {
    for (let i = 0; i < bands.length; i += 1) {
      if (value <= bands[i][0]) return bands[i][1];
    }
    return defaultScore;
  }

  function num(v) {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(String(v).replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }

  function normalizeVi(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9\s/-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function calcNEWS2(vitals) {
    const v = vitals || {};
    const parts = {};
    const rr = num(v.rr ?? v["9279-1"]);
    const spo2 = num(v.spo2 ?? v["59408-5"]);
    const sbp = num(v.sbp ?? v["8480-6"]);
    const hr = num(v.hr ?? v["8867-4"]);
    const temp = num(v.temp ?? v["8310-5"]);

    if (rr !== null) parts["Nhịp thở"] = band(rr, [[8, 3], [11, 1], [20, 0], [24, 2]], 3);
    if (spo2 !== null) parts["SpO₂"] = band(spo2, [[91, 3], [93, 2], [95, 1]], 0);
    if (sbp !== null) parts["Huyết áp tâm thu"] = band(sbp, [[90, 3], [100, 2], [110, 1], [219, 0]], 3);
    if (hr !== null) parts["Nhịp tim"] = band(hr, [[40, 3], [50, 1], [90, 0], [110, 1], [130, 2]], 3);
    if (temp !== null) parts["Nhiệt độ"] = band(temp, [[35.0, 3], [36.0, 1], [38.0, 0], [39.0, 1]], 2);

    const keys = Object.keys(parts);
    if (keys.length < 3) return null;

    const total = keys.reduce((acc, k) => acc + parts[k], 0);
    const hasThree = keys.some((k) => parts[k] === 3);
    const risk =
      total >= 7 ? "high" :
      total >= 5 ? "medium" :
      hasThree ? "low-medium" :
      "low";

    return {
      score: total,
      risk,
      riskLabel: RISK_VI[risk],
      components: parts,
      assumptions: [
        "Thở khí phòng (chưa ghi nhận oxy hỗ trợ)",
        "Ý thức giả định tỉnh táo (chưa có dữ liệu đánh giá tri giác)"
      ]
    };
  }

  const SYMPTOM_FLAGS = [
    [
      /chest (pain|pressure|tightness)|đau ngực|tức ngực|nặng ngực|đè ép ngực/i,
      /radiat|diaphores|sweat|exert|nausea|jaw|left arm|lan|vã mồ hôi|đổ mồ hôi|gắng sức|buồn nôn|hàm|tay trái|sau xương ức/i,
      "Nghi ngờ hội chứng mạch vành cấp — cần đo điện tâm đồ (ECG) trong 10 phút và làm Troponin động học"
    ],
    [
      /chest pain|pleuritic|short(ness)? of breath|dyspn|đau ngực|khó thở|kiểu màng phổi/i,
      /tachycard|leg swelling|calf|immobil|haemoptysis|hemoptysis|recent surgery|nhịp nhanh|sưng chân|phù chân|bất động|ho ra máu|phẫu thuật gần đây/i,
      "Cần loại trừ thuyên tắc phổi — đánh giá xác suất tiền nghiệm theo thang Wells / PERC"
    ],
    [
      /worst headache|thunderclap|sudden severe headache|đau đầu dữ dội|đau đầu đột ngột|đau đầu như sét đánh/i,
      null,
      "Nghi ngờ xuất huyết dưới nhện — cần chụp CT sọ não khẩn cấp"
    ],
    [
      /facial droop|slurred speech|unilateral weakness|arm weakness|aphasia|hemiparesis|méo miệng|nói đớ|nói ngọng|yếu nửa người|liệt nửa người|yếu tay|thất ngôn/i,
      null,
      "Nghi ngờ đột quỵ cấp — kích hoạt quy trình cấp cứu đột quỵ; ghi nhận thời điểm khởi phát cuối cùng bình thường"
    ],
    [
      /tarry|melena|melaena|hematemesis|haematemesis|vomiting blood|rectal bleeding|black stool|phân đen|nôn ra máu|ói ra máu|xuất huyết tiêu hóa|đi cầu ra máu|tiêu máu/i,
      null,
      "Nghi ngờ xuất huyết tiêu hóa — đánh giá huyết động, kiểm tra huyết sắc tố (Hb) và rà soát thuốc chống đông"
    ],
    [
      /suicid|self-harm|harm (my|him|her)self|tự tử|tự hại|ý định tự sát/i,
      null,
      "Nguy cơ tự sát/tự hại — cần đánh giá nguy cơ khẩn cấp và đảm bảo an toàn cho bệnh nhân"
    ],
    [
      /fever|rigors|chills|sốt|rét run|ớn lạnh/i,
      /confus|hypotens|tachypn|low blood pressure|mottled|lú lẫn|tụt huyết áp|thở nhanh|vân tím|rối loạn ý thức/i,
      "Nghi ngờ nhiễm khuẩn huyết — sàng lọc và kích hoạt quy trình xử trí cấp cứu"
    ],
    [
      /stiff neck|neck stiffness|cứng gáy|cổ cứng/i,
      /fever|headache|photophob|rash|sốt|đau đầu|sợ ánh sáng|phát ban/i,
      "Nghi ngờ viêm màng não — cần thăm khám và xử trí khẩn cấp"
    ],
    [
      /anaphyla|throat swelling|lip swelling|angioedema|phản vệ|sốc phản vệ|sưng họng|phù mạch|sưng môi/i,
      null,
      "Nghi ngờ phản vệ/phù mạch — ưu tiên kiểm soát đường thở ngay lập tức"
    ],
    [
      /syncope|faint|passed out|collapse|ngất|choáng ngất|bất tỉnh/i,
      /exert|palpit|chest|gắng sức|hồi hộp|đánh trống ngực|đau ngực/i,
      "Ngất có yếu tố tim mạch — cần đo ECG và đánh giá tim mạch khẩn"
    ]
  ];

  const ACE_ARB_RE = /lisinopril|enalapril|ramipril|losartan|valsartan|candesartan|sacubitril|irbesartan|perindopril|telmisartan|captopril|olmesartan/i;
  const ANTICOAG_RE = /apixaban|rivaroxaban|warfarin|dabigatran|edoxaban|heparin|enoxaparin|acenocoumarol/i;
  const NSAID_RE = /ibuprofen|naproxen|diclofenac|celecoxib|nsaid|ketorolac|meloxicam|piroxicam|etoricoxib|indomethacin/i;
  const SGLT2_RE = /empagliflozin|dapagliflozin|canagliflozin|ertugliflozin/i;

  function evaluateSafety(input) {
    const data = window.CDSS_DATA;
    const catalog = (data && data.OBS_CATALOG) || {};
    const interpret = (data && data.interpretValue) || (() => "");

    const vitals = input.vitals || {};
    const labs = input.labs || {};
    const combined = Object.assign({}, vitals, labs);
    const medText = String(input.medications || "").toLowerCase();
    const condText = String(input.conditions || "").toLowerCase();
    const presentation = String(input.presentation || "").toLowerCase();
    const medsAndText = medText + " " + presentation;

    const alerts = [];

    // 1. Cảnh báo chỉ số nguy kịch
    Object.keys(catalog).forEach((code) => {
      const def = catalog[code];
      const raw = combined[def.key] !== undefined ? combined[def.key] : combined[code];
      const val = num(raw);
      if (val === null) return;
      const flag = interpret(def, val);
      if (flag === "HH" || flag === "LL") {
        const direction = flag === "HH" ? "cao nguy kịch" : "thấp nguy kịch";
        alerts.push({
          severity: "critical",
          title: `Chỉ số ${def.name} ${direction}`,
          detail: `${def.name} đạt ${val} ${def.unit}, vượt ngưỡng cảnh báo nguy kịch.`,
          rule: "critical-value",
          evidence: [`${def.name}: ${val} ${def.unit}`]
        });
      }
    });

    // 2. Thang điểm NEWS2
    const news2 = calcNEWS2(vitals);
    if (news2 && (news2.risk === "high" || news2.risk === "medium" || news2.risk === "low-medium")) {
      const sev = news2.risk === "high" ? "critical" : "warning";
      const detailMap = {
        high: "Nguy cơ cao: cần đánh giá cấp cứu ngay bởi đội hồi sức cấp cứu.",
        medium: "Nguy cơ trung bình: cần bác sĩ đánh giá khẩn trương.",
        "low-medium": "Có ít nhất một thông số đạt 3 điểm: cần theo dõi sát và bác sĩ xem xét sớm."
      };
      const ev = Object.entries(news2.components)
        .filter(([, score]) => score > 0)
        .map(([k, score]) => `${k}: +${score}`);
      alerts.push({
        severity: sev,
        title: `Điểm NEWS2: ${news2.score} (${news2.riskLabel})`,
        detail: detailMap[news2.risk],
        rule: "news2",
        evidence: ev
      });
    }

    // 3. Sàng lọc qSOFA
    const rr = num(vitals.rr ?? vitals["9279-1"]);
    const sbp = num(vitals.sbp ?? vitals["8480-6"]);
    const qScore = (rr !== null && rr >= 22 ? 1 : 0) + (sbp !== null && sbp <= 100 ? 1 : 0);
    const alteredMentation = /confus|altered|drows|lú lẫn|lơ mơ|rối loạn ý thức/i.test(presentation);
    if (qScore >= 2 || (qScore === 1 && alteredMentation)) {
      const ev = [];
      if (rr !== null) ev.push(`Nhịp thở ${rr} lần/phút`);
      if (sbp !== null) ev.push(`HA tâm thu ${sbp} mmHg`);
      if (alteredMentation) ev.push("Có rối loạn ý thức");
      alerts.push({
        severity: "critical",
        title: "Sàng lọc qSOFA dương tính",
        detail: "Đạt ≥ 2 tiêu chí qSOFA: cần sàng lọc nhiễm khuẩn huyết và suy chức năng tạng ngay.",
        rule: "qsofa",
        evidence: ev
      });
    }

    // 4. Quét cờ đỏ triệu chứng
    SYMPTOM_FLAGS.forEach(([primary, support, msg]) => {
      if (primary.test(presentation) && (!support || support.test(presentation))) {
        const parts = msg.split(" — ");
        const title = parts[0];
        const action = parts[1] ? parts[1].charAt(0).toUpperCase() + parts[1].slice(1) : msg;
        const hits = [];
        const pMatch = presentation.match(primary);
        if (pMatch) hits.push(pMatch[0]);
        if (support) {
          const sMatch = presentation.match(support);
          if (sMatch && sMatch[0] !== (pMatch && pMatch[0])) hits.push(sMatch[0]);
        }
        alerts.push({
          severity: title.includes("Nghi ngờ") ? "critical" : "warning",
          title,
          detail: action,
          rule: "symptom-red-flag",
          evidence: hits
        });
      }
    });

    // 5. Kiểm tra an toàn thuốc – xét nghiệm
    const k = num(labs.k ?? labs["2823-3"]);
    const egfr = num(labs.egfr ?? labs["33914-3"]);
    const hb = num(labs.hb ?? labs["718-7"]);

    const aceMatch = medText.match(ACE_ARB_RE);
    if (k !== null && k >= 5.5 && aceMatch) {
      alerts.push({
        severity: k >= 6.0 ? "critical" : "warning",
        title: "Tăng kali máu khi đang dùng thuốc ức chế hệ RAAS",
        detail: `Kali máu ${k} mmol/L trong khi đang dùng ${aceMatch[0]} — cần xem xét tạm ngưng/giảm liều, kiểm tra lại kali máu và đo ECG ngay.`,
        rule: "med-lab",
        evidence: [`Kali ${k} mmol/L`, aceMatch[0]]
      });
    }

    if (egfr !== null && /metformin/i.test(medText)) {
      if (egfr < 30) {
        alerts.push({
          severity: "critical",
          title: "Chống chỉ định Metformin (eGFR < 30)",
          detail: `eGFR là ${egfr} mL/phút/1,73m² (< 30). Metformin chống chỉ định do nguy cơ toan chuyển hóa lactic.`,
          rule: "med-lab",
          evidence: [`eGFR ${egfr} mL/phút/1,73m²`, "metformin"]
        });
      } else if (egfr < 45) {
        alerts.push({
          severity: "warning",
          title: "Cần rà soát liều Metformin (eGFR 30–44)",
          detail: "Không khởi trị mới; nếu bệnh nhân đang dùng cần đánh giá lợi ích/nguy cơ và cân nhắc giảm liều.",
          rule: "med-lab",
          evidence: [`eGFR ${egfr} mL/phút/1,73m²`, "metformin"]
        });
      }
    }

    const nsaidMatch = medsAndText.match(NSAID_RE);
    const hasCkd = (egfr !== null && egfr < 60) || /n18|bệnh thận mạn|suy thận|ckd/i.test(condText);
    const hasHf = /i50|suy tim/i.test(condText);
    const acMatch = medText.match(ANTICOAG_RE);

    if (nsaidMatch && (hasCkd || hasHf || acMatch)) {
      const reasons = [];
      if (hasCkd) reasons.push("giảm chức năng thận/bệnh thận mạn");
      if (hasHf) reasons.push("suy tim");
      if (acMatch) reasons.push(`đang dùng chống đông (${acMatch[0]})`);
      alerts.push({
        severity: "warning",
        title: "Nguy cơ khi dùng NSAID trên bệnh nhân nguy cơ cao",
        detail: `Thuốc ${nsaidMatch[0]} có thể làm nặng suy thận, suy tim và tăng nguy cơ xuất huyết (${reasons.join(", ")}).`,
        rule: "med-lab",
        evidence: [nsaidMatch[0], ...reasons]
      });
    }

    const hasBleedSymptom = /tarry|melena|bleed|hematemesis|phân đen|xuất huyết|nôn ra máu|chảy máu/i.test(presentation);
    if (acMatch && ((hb !== null && hb < 10) || hasBleedSymptom)) {
      const ev = [acMatch[0]];
      if (hb !== null) ev.push(`Hb ${hb} g/dL`);
      if (hasBleedSymptom) ev.push("triệu chứng xuất huyết");
      alerts.push({
        severity: "critical",
        title: "Nguy cơ xuất huyết ở bệnh nhân đang dùng thuốc chống đông",
        detail: "Huyết sắc tố thấp hoặc có triệu chứng xuất huyết ở bệnh nhân đang dùng chống đông — cần đánh giá cầm máu và rà soát tạm ngưng thuốc khẩn.",
        rule: "med-lab",
        evidence: ev
      });
    }

    const sglt2Match = medText.match(SGLT2_RE);
    if (sglt2Match && /vomit|nausea|abdominal pain|unwell|dehydrat|nôn|buồn nôn|đau bụng|mất nước|mệt nhiều|mệt lả/i.test(presentation)) {
      alerts.push({
        severity: "warning",
        title: "Thận trọng thuốc ức chế SGLT2 khi mắc bệnh cấp tính",
        detail: `Đang dùng ${sglt2Match[0]} kèm triệu chứng cấp tính — nguy cơ nhiễm toan ceton đường huyết bình thường (eDKA), cần kiểm tra ceton máu/niệu và cân nhắc tạm ngưng.`,
        rule: "med-lab",
        evidence: [sglt2Match[0]]
      });
    }

    // 6. Phát hiện bất thường sinh hiệu/xét nghiệm mức độ cảnh báo (ngoài ngưỡng bình thường)
    const abnormalItems = [];
    Object.keys(catalog).forEach((code) => {
      const def = catalog[code];
      const raw = combined[def.key] !== undefined ? combined[def.key] : combined[code];
      const val = num(raw);
      if (val === null) return;
      const flag = interpret(def, val);
      if (flag && flag !== "N") {
        abnormalItems.push({ code, key: def.key, name: def.name, value: val, unit: def.unit, flag });
      }
    });

    const order = { critical: 0, warning: 1, info: 2 };
    alerts.sort((a, b) => order[a.severity] - order[b.severity]);

    return { alerts, news2, abnormalItems };
  }

  function retrieveKnowledge(queryText, topK) {
    const kb = (window.CDSS_DATA && window.CDSS_DATA.KNOWLEDGE_BASE) || [];
    const k = topK || 5;
    const rawQuery = String(queryText || "").trim();
    if (!rawQuery) return kb.slice(0, k);

    const qNorm = normalizeVi(rawQuery);
    const tokens = qNorm.split(" ").filter((w) => w.length >= 2);

    const scored = kb.map((doc) => {
      const titleNorm = normalizeVi(doc.title);
      const catNorm = normalizeVi(doc.category);
      const kwNorms = doc.keywords.map(normalizeVi);
      const contentNorm = normalizeVi(doc.summary + " " + doc.content);

      let score = 0;
      kwNorms.forEach((kw) => {
        if (kw && qNorm.includes(kw)) score += 10;
        else {
          const kwParts = kw.split(" ").filter((p) => p.length >= 2);
          if (kwParts.length > 0 && kwParts.every((p) => qNorm.includes(p))) score += 6;
        }
      });

      tokens.forEach((t) => {
        if (titleNorm.includes(t)) score += 3;
        if (catNorm.includes(t)) score += 1.5;
        if (contentNorm.includes(t)) score += 0.7;
      });

      return { doc, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const positive = scored.filter((x) => x.score > 0).slice(0, k).map((x) => x.doc);
    return positive.length > 0 ? positive : [];
  }

  window.CDSS_SAFETY = {
    normalizeVi,
    calcNEWS2,
    evaluateSafety,
    retrieveKnowledge
  };
})();
