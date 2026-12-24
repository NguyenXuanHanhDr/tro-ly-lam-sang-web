/* Dữ liệu lâm sàng & thư viện kiến thức y khoa 100% tiếng Việt
 * Kế thừa từ E:\TroLyLamSang_CDSS\backend\app\clinical\catalog.py, synthetic.py
 * và E:\TroLyLamSang_CDSS\backend\knowledge\*.md
 */
(function () {
  "use strict";

  const OBS_CATALOG = {
    // Dấu hiệu sinh tồn
    "8867-4": { code: "8867-4", key: "hr", name: "Nhịp tim", unit: "lần/phút", category: "vital", refLow: 60, refHigh: 100, critLow: 40, critHigh: 130, step: "1", placeholder: "VD: 82" },
    "8480-6": { code: "8480-6", key: "sbp", name: "Huyết áp tâm thu", unit: "mmHg", category: "vital", refLow: 90, refHigh: 130, critLow: 80, critHigh: 180, step: "1", placeholder: "VD: 125" },
    "8462-4": { code: "8462-4", key: "dbp", name: "Huyết áp tâm trương", unit: "mmHg", category: "vital", refLow: 60, refHigh: 80, critLow: null, critHigh: 120, step: "1", placeholder: "VD: 78" },
    "9279-1": { code: "9279-1", key: "rr", name: "Nhịp thở", unit: "lần/phút", category: "vital", refLow: 12, refHigh: 20, critLow: 8, critHigh: 30, step: "1", placeholder: "VD: 18" },
    "59408-5": { code: "59408-5", key: "spo2", name: "SpO₂", unit: "%", category: "vital", refLow: 95, refHigh: 100, critLow: 90, critHigh: null, step: "1", placeholder: "VD: 97" },
    "8310-5": { code: "8310-5", key: "temp", name: "Nhiệt độ", unit: "°C", category: "vital", refLow: 36.1, refHigh: 37.5, critLow: 35.0, critHigh: 39.5, step: "0.1", placeholder: "VD: 36.8" },

    // Xét nghiệm cận lâm sàng
    "718-7": { code: "718-7", key: "hb", name: "Huyết sắc tố (Hb)", unit: "g/dL", category: "lab", refLow: 12.0, refHigh: 17.5, critLow: 7.0, critHigh: 20.0, step: "0.1", placeholder: "VD: 13.5" },
    "6690-2": { code: "6690-2", key: "wbc", name: "Bạch cầu (WBC)", unit: "10³/µL", category: "lab", refLow: 4.0, refHigh: 11.0, critLow: 2.0, critHigh: 30.0, step: "0.1", placeholder: "VD: 7.2" },
    "777-3": { code: "777-3", key: "plt", name: "Tiểu cầu", unit: "10³/µL", category: "lab", refLow: 150, refHigh: 400, critLow: 50, critHigh: 1000, step: "1", placeholder: "VD: 250" },
    "787-2": { code: "787-2", key: "mcv", name: "MCV", unit: "fL", category: "lab", refLow: 80, refHigh: 100, critLow: null, critHigh: null, step: "0.1", placeholder: "VD: 88" },
    "2160-0": { code: "2160-0", key: "creatinine", name: "Creatinin máu", unit: "mg/dL", category: "lab", refLow: 0.6, refHigh: 1.3, critLow: null, critHigh: null, step: "0.01", placeholder: "VD: 0.95" },
    "33914-3": { code: "33914-3", key: "egfr", name: "Mức lọc cầu thận (eGFR)", unit: "mL/phút/1,73m²", category: "lab", refLow: 60, refHigh: null, critLow: 15, critHigh: null, step: "1", placeholder: "VD: 75" },
    "2823-3": { code: "2823-3", key: "k", name: "Kali máu", unit: "mmol/L", category: "lab", refLow: 3.5, refHigh: 5.1, critLow: 2.8, critHigh: 6.0, step: "0.1", placeholder: "VD: 4.2" },
    "2951-2": { code: "2951-2", key: "na", name: "Natri máu", unit: "mmol/L", category: "lab", refLow: 135, refHigh: 145, critLow: 120, critHigh: 160, step: "1", placeholder: "VD: 140" },
    "2345-7": { code: "2345-7", key: "glucose", name: "Đường huyết", unit: "mg/dL", category: "lab", refLow: 70, refHigh: 99, critLow: 54, critHigh: 400, step: "1", placeholder: "VD: 92" },
    "4548-4": { code: "4548-4", key: "hba1c", name: "HbA1c", unit: "%", category: "lab", refLow: 4.0, refHigh: 5.6, critLow: null, critHigh: null, step: "0.1", placeholder: "VD: 5.5" },
    "10839-9": { code: "10839-9", key: "troponin", name: "Troponin I", unit: "ng/mL", category: "lab", refLow: null, refHigh: 0.04, critLow: null, critHigh: 0.4, step: "0.001", placeholder: "VD: 0.02" },
    "30934-4": { code: "30934-4", key: "bnp", name: "BNP", unit: "pg/mL", category: "lab", refLow: null, refHigh: 100, critLow: null, critHigh: null, step: "1", placeholder: "VD: 60" },
    "1988-5": { code: "1988-5", key: "crp", name: "CRP", unit: "mg/L", category: "lab", refLow: null, refHigh: 10, critLow: null, critHigh: null, step: "0.1", placeholder: "VD: 5.0" },
    "1742-6": { code: "1742-6", key: "alt", name: "ALT (GPT)", unit: "U/L", category: "lab", refLow: 7, refHigh: 56, critLow: null, critHigh: null, step: "1", placeholder: "VD: 25" },
    "1920-8": { code: "1920-8", key: "ast", name: "AST (GOT)", unit: "U/L", category: "lab", refLow: 10, refHigh: 40, critLow: null, critHigh: null, step: "1", placeholder: "VD: 24" },
    "3016-3": { code: "3016-3", key: "tsh", name: "TSH", unit: "mIU/L", category: "lab", refLow: 0.4, refHigh: 4.0, critLow: null, critHigh: null, step: "0.01", placeholder: "VD: 1.8" }
  };

  function interpretValue(obsDef, value) {
    if (!obsDef || value === null || value === undefined || Number.isNaN(value)) return "";
    if (obsDef.critLow !== null && value <= obsDef.critLow) return "LL";
    if (obsDef.critHigh !== null && value >= obsDef.critHigh) return "HH";
    if (obsDef.refLow !== null && value < obsDef.refLow) return "L";
    if (obsDef.refHigh !== null && value > obsDef.refHigh) return "H";
    return "N";
  }

  const COMMON_SYMPTOMS = [
    "đau ngực",
    "khó thở",
    "mệt mỏi",
    "sốt",
    "ho",
    "chóng mặt",
    "hồi hộp",
    "phù chân",
    "đau bụng",
    "buồn nôn",
    "đau đầu",
    "yếu cơ",
    "tiểu nhiều",
    "phân đen",
    "vã mồ hôi",
    "lú lẫn",
    "khò khè",
    "đau ngực kiểu màng phổi"
  ];

  const DEMO_CASES = [
    {
      id: "acs",
      label: "Đau ngực cấp (nghi mạch vành)",
      age: 62,
      sex: "Nam",
      conditions: "Tăng huyết áp (I10), Rối loạn lipid máu (E78.5), Đái tháo đường típ 2 (E11.9)",
      medications: "Metformin 1000 mg 2 lần/ngày, Lisinopril 10 mg/ngày, Atorvastatin 40 mg/ngày",
      allergies: "Chưa ghi nhận dị ứng thuốc",
      symptoms: ["đau ngực", "vã mồ hôi", "buồn nôn"],
      notes: "Đau tức ngực sau xương ức kiểu đè ép, lan lên tay trái kéo dài 2 giờ, kèm vã mồ hôi lạnh và buồn nôn. Đã được lấy máu xét nghiệm men tim ban đầu.",
      vitals: { hr: 104, sbp: 164, dbp: 96, rr: 20, spo2: 96, temp: 36.8 },
      labs: { troponin: 0.82, hba1c: 7.4, egfr: 68, k: 4.3, creatinine: 1.08 }
    },
    {
      id: "hf_exac",
      label: "Đợt cấp suy tim mất bù",
      age: 71,
      sex: "Nam",
      conditions: "Suy tim tâm thu mạn tính (I50.22), Rung nhĩ (I48.91), Tăng huyết áp (I10)",
      medications: "Carvedilol 12,5 mg 2 lần/ngày, Furosemide 40 mg/ngày, Apixaban 5 mg 2 lần/ngày",
      allergies: "Penicillin (mề đay)",
      symptoms: ["khó thở", "phù chân", "mệt mỏi"],
      notes: "Khó thở tăng dần trong 5 ngày, phải kê 3 gối khi ngủ, phù ấn lõm 2 chi dưới và tăng 4 kg cân nặng trong 1 tuần. Bỏ thuốc lợi tiểu 3 ngày gần đây.",
      vitals: { hr: 112, sbp: 142, dbp: 86, rr: 26, spo2: 89, temp: 36.7 },
      labs: { bnp: 1480, creatinine: 1.45, egfr: 48, k: 4.6, na: 134, hb: 12.1 }
    },
    {
      id: "pneumonia",
      label: "Viêm phổi cộng đồng",
      age: 68,
      sex: "Nữ",
      conditions: "Bệnh phổi tắc nghẽn mạn tính (J44.9)",
      medications: "Tiotropium hít 18 mcg/ngày, Salbutamol xịt khi cần",
      allergies: "Chưa ghi nhận",
      symptoms: ["sốt", "ho", "đau ngực kiểu màng phổi", "khó thở"],
      notes: "Sốt cao 3 ngày, ho khạc đờm màu rỉ sắt, đau nhói ngực phải khi hít sâu. Khám nghe ran nổ khu trú đáy phổi phải.",
      vitals: { hr: 108, sbp: 116, dbp: 72, rr: 24, spo2: 91, temp: 38.9 },
      labs: { wbc: 16.8, crp: 142, creatinine: 1.0, egfr: 58, na: 136 }
    },
    {
      id: "hyperglycemia",
      label: "Cơn tăng đường huyết cấp",
      age: 54,
      sex: "Nữ",
      conditions: "Đái tháo đường típ 2 (E11.9), Tăng huyết áp (I10)",
      medications: "Metformin 1000 mg 2 lần/ngày, Empagliflozin 10 mg/ngày",
      allergies: "Chưa ghi nhận",
      symptoms: ["tiểu nhiều", "mệt mỏi", "buồn nôn", "đau bụng"],
      notes: "Khát nước nhiều, tiểu nhiều, nhìn mờ, mệt lả 1 tuần nay; từ hôm qua buồn nôn và đau âm ỉ thượng vị.",
      vitals: { hr: 98, sbp: 118, dbp: 74, rr: 22, spo2: 98, temp: 37.0 },
      labs: { glucose: 418, hba1c: 10.6, na: 131, k: 4.9, egfr: 62, creatinine: 1.1 }
    },
    {
      id: "hyperkalemia",
      label: "Tăng kali máu & tương tác thuốc",
      age: 74,
      sex: "Nam",
      conditions: "Bệnh thận mạn giai đoạn 3b (N18.32), Tăng huyết áp (I10), Đái tháo đường típ 2 (E11.9)",
      medications: "Lisinopril 20 mg/ngày, Metformin 1000 mg 2 lần/ngày, Ibuprofen 400 mg (tự mua 5 ngày nay)",
      allergies: "Thuốc cản quang có iod (phản vệ)",
      symptoms: ["yếu cơ", "hồi hộp", "mệt mỏi"],
      notes: "Yếu cơ toàn thân, cảm giác nặng chân và hồi hộp đánh trống ngực 2 ngày nay. Mới tự mua ibuprofen giảm đau khớp gối.",
      vitals: { hr: 54, sbp: 128, dbp: 76, rr: 18, spo2: 97, temp: 36.6 },
      labs: { k: 6.4, egfr: 26, creatinine: 2.65, na: 137, glucose: 148 }
    },
    {
      id: "gi_bleed",
      label: "Xuất huyết tiêu hóa trên chống đông",
      age: 69,
      sex: "Nữ",
      conditions: "Rung nhĩ (I48.91), Trào ngược dạ dày - thực quản (K21.9), Thiếu máu thiếu sắt (D50.9)",
      medications: "Apixaban 5 mg 2 lần/ngày, Omeprazole 20 mg/ngày",
      allergies: "Sulfonamid (phát ban)",
      symptoms: ["phân đen", "chóng mặt", "mệt mỏi"],
      notes: "Đi ngoài phân đen sệt như hắc ín khoảng 1 tuần, mệt nhiều và hoa mắt chóng mặt khi đứng dậy.",
      vitals: { hr: 112, sbp: 102, dbp: 62, rr: 20, spo2: 97, temp: 36.7 },
      labs: { hb: 7.6, mcv: 71, plt: 245, creatinine: 1.15, egfr: 50, k: 4.1 }
    }
  ];

  const KNOWLEDGE_BASE = [
    {
      id: "acute-chest-pain-acs",
      title: "Đau ngực cấp và Hội chứng mạch vành cấp (ACS)",
      category: "Tim mạch - Cấp cứu",
      keywords: ["đau ngực", "tức ngực", "mạch vành", "nhồi máu cơ tim", "troponin", "ecg", "điện tâm đồ", "vã mồ hôi", "lan tay trái", "bóc tách động mạch chủ", "thuyên tắc phổi"],
      summary: "Nguyên tắc tiếp cận đau ngực cấp, loại trừ 6 nguyên nhân đe dọa tính mạng, chỉ định ECG trong 10 phút và động học Troponin.",
      content: "Các nguyên nhân đau ngực cấp tuyệt đối không được bỏ sót: hội chứng mạch vành cấp (STEMI, NSTEMI, đau thắt ngực không ổn định), bóc tách động mạch chủ, thuyên tắc phổi, tràn khí màng phổi áp lực, chèn ép tim cấp và vỡ thực quản.\nĐặc điểm gợi ý hội chứng mạch vành cấp: đau đè ép sau xương ức, lan tay trái/cả hai tay/hàm/cổ, tăng khi gắng sức, kèm vã mồ hôi, buồn nôn, khó thở ở bệnh nhân có yếu tố nguy cơ tim mạch (đái tháo đường, tăng huyết áp, rối loạn lipid máu, hút thuốc, bệnh thận mạn). Phụ nữ, người cao tuổi và người đái tháo đường dễ có triệu chứng không điển hình.\nThăm dò ban đầu: đo ECG 12 chuyển đạo trong vòng 10 phút đầu; xét nghiệm Troponin siêu nhạy theo phác đồ 0/1 giờ hoặc 0/2 giờ (lưu ý Troponin cũng tăng trong suy tim, thuyên tắc phổi, nhiễm khuẩn huyết, bệnh thận mạn); phân tầng nguy cơ bằng thang HEART/TIMI/GRACE; chụp X-quang ngực; cân nhắc chụp CT động mạch chủ nếu nghi bóc tách.\nNguyên tắc xử trí sớm: aspirin (nếu không chống chỉ định), thuốc kháng huyết khối theo phác đồ, nitrat giảm đau ngực thiếu máu (tránh khi tụt huyết áp hoặc mới dùng thuốc ức chế PDE-5), chỉ thở oxy khi SpO₂ < 90%, statin cường độ cao và hội chẩn tim mạch sớm."
    },
    {
      id: "acute-heart-failure",
      title: "Đợt cấp suy tim mất bù",
      category: "Tim mạch",
      keywords: ["suy tim", "khó thở", "phù chân", "bnp", "tăng cân", "khó thở khi nằm", "furosemide", "lợi tiểu", "ran ẩm", "phù phổi"],
      summary: "Chẩn đoán lâm sàng, giá trị BNP, các yếu tố thúc đẩy thường gặp và nguyên tắc xử trí lợi tiểu, kiểm soát sung huyết.",
      content: "Biểu hiện lâm sàng: khó thở khi gắng sức tăng dần, khó thở khi nằm phải kê cao gối, khó thở kịch phát về đêm, phù ngoại biên ấn lõm, tăng cân nhanh (ví dụ > 2 kg trong 3 ngày), tĩnh mạch cổ nổi, ran ẩm hai đáy phổi.\nYếu tố thúc đẩy thường gặp: không tuân thủ thuốc/ăn mặn/quá tải dịch, hội chứng mạch vành cấp, rối loạn nhịp (đặc biệt rung nhĩ đáp ứng thất nhanh), tăng huyết áp không kiểm soát, nhiễm trùng, suy thận nặng lên, dùng NSAID hoặc thuốc giữ nước.\nCận lâm sàng: BNP < 100 pg/mL (hoặc NT-proBNP < 300 pg/mL) giúp ít nghĩ đến suy tim cấp; lưu ý BNP tăng ở người lớn tuổi/suy thận và thấp hơn ở người béo phì. Làm ECG, X-quang ngực, Troponin, chức năng thận, điện giải đồ, công thức máu và siêu âm tim.\nNguyên tắc điều trị: lợi tiểu quai đường tĩnh mạch (furosemide) theo dõi lượng nước tiểu, cân nặng, creatinin và kali máu; thở oxy khi SpO₂ < 90%; thông khí không xâm lấn nếu suy hô hấp do phù phổi; điều trị yếu tố thúc đẩy; duy trì thuốc nền tảng (chẹn beta, ARNI/ƯCMC/ƯCTT, kháng aldosteron, ức chế SGLT2) điều chỉnh theo huyết áp, kali và chức năng thận."
    },
    {
      id: "anemia-and-gi-bleeding",
      title: "Thiếu máu, thiếu sắt và xuất huyết tiêu hóa",
      category: "Huyết học - Tiêu hóa",
      keywords: ["thiếu máu", "thiếu sắt", "xuất huyết tiêu hóa", "phân đen", "nôn ra máu", "mcv", "ferritin", "hb", "huyết sắc tố", "chống đông", "chóng mặt"],
      summary: "Phân loại thiếu máu theo MCV, phát hiện cờ đỏ xuất huyết tiêu hóa trên và nguyên tắc hồi sức, ngừng chống đông.",
      content: "Phân loại thiếu máu theo MCV: hồng cầu nhỏ (MCV < 80 fL: thiếu sắt, thalassemia, bệnh mạn tính); hồng cầu đẳng sắc đẳng bào (mất máu cấp, bệnh thận mạn, tan máu); hồng cầu to (MCV > 100 fL: thiếu vitamin B12/folate, suy giáp, bệnh gan, nghiện rượu).\nThiếu sắt: ferritin < 30 ng/mL giúp chẩn đoán ở đa số người lớn (lưu ý ferritin tăng giả trong viêm). Nam giới và phụ nữ sau mãn kinh thiếu máu thiếu sắt chưa rõ nguyên nhân cần tầm soát đường tiêu hóa (nội soi dạ dày - đại tràng).\nXuất huyết tiêu hóa trên: nôn máu, chất nôn màu bã cà phê hoặc đi ngoài phân đen sệt như hắc ín. Nguyên nhân hay gặp gồm loét dạ dày tá tràng (NSAID, aspirin, H. pylori), giãn vỡ tĩnh mạch, ung thư. Thuốc chống đông và kháng kết tập tiểu cầu làm tăng nguy cơ và mức độ nặng.\nNguyên tắc xử trí: đánh giá huyết động và hồi sức ngay; xét nghiệm công thức máu, đông máu, nhóm máu - phản ứng chéo, ure/creatinin; phân tầng theo thang Glasgow-Blatchford; truyền hồng cầu lắng hạn chế (ngưỡng Hb 7 g/dL, hoặc 8 g/dL nếu có bệnh tim mạch); xem xét tạm ngưng thuốc chống đông có hội chẩn chuyên khoa và nội soi trong vòng 24 giờ."
    },
    {
      id: "atrial-fibrillation",
      title: "Rung nhĩ",
      category: "Tim mạch",
      keywords: ["rung nhĩ", "hồi hộp", "đánh trống ngực", "chống đông", "apixaban", "chẹn beta", "đột quỵ", "nhịp không đều", "cha2ds2"],
      summary: "Dự phòng đột quỵ bằng kháng đông đường uống (DOAC), kiểm soát tần số thất và tìm yếu tố thúc đẩy.",
      content: "Biểu hiện: hồi hộp đánh trống ngực, khó thở, mệt mỏi, chóng mặt hoặc không triệu chứng; bắt mạch loạn nhịp hoàn toàn. Chẩn đoán xác định dựa trên điện tâm đồ (ECG).\nDự phòng đột quỵ: đánh giá nguy cơ bằng thang CHA₂DS₂-VASc. Thuốc chống đông đường uống thế hệ mới (như apixaban, rivaroxaban, dabigatran, edoxaban) được ưu tiên ở đa số bệnh nhân nguy cơ cao; cần hiệu chỉnh liều theo chức năng thận, tuổi, cân nặng và kiểm soát yếu tố nguy cơ chảy máu.\nKiểm soát tần số/nhịp: thuốc chẹn beta hoặc chẹn kênh canxi non-dihydropyridine (tránh nhóm non-DHP trong suy tim phân suất tống máu giảm); mục tiêu tần số nghỉ linh hoạt < 110 lần/phút có thể chấp nhận ở nhiều bệnh nhân. Cân nhắc kiểm soát nhịp sớm ở bệnh nhân có triệu chứng hoặc suy tim.\nCần tìm các yếu tố khởi phát: tăng huyết áp, suy tim, bệnh van tim, cường giáp, nhiễm khuẩn huyết, rượu bia, ngưng thở khi ngủ và thuyên tắc phổi."
    },
    {
      id: "chronic-kidney-disease",
      title: "Bệnh thận mạn (CKD)",
      category: "Thận - Tiết niệu",
      keywords: ["bệnh thận mạn", "suy thận", "egfr", "creatinin", "albumin niệu", "kali máu", "nsaid", "metformin", "chỉnh liều"],
      summary: "Phân giai đoạn theo eGFR và albumin niệu, bảo vệ thận, chỉnh liều thuốc và tránh độc thận.",
      content: "Định nghĩa: bất thường cấu trúc hoặc chức năng thận kéo dài > 3 tháng. Phân giai đoạn theo eGFR: G1 ≥ 90; G2 60–89; G3a 45–59; G3b 30–44; G4 15–29; G5 < 15 mL/phút/1,73m² và theo tỷ số albumin/creatinin niệu (A1 < 30; A2 30–300; A3 > 300 mg/g).\nTheo dõi: đánh giá eGFR và albumin/creatinin niệu tối thiểu hằng năm. Suy giảm eGFR bền vững > 5 mL/phút/1,73m²/năm hoặc giảm ≥ 25% kèm đổi giai đoạn là tiến triển nhanh.\nNguyên tắc xử trí: kiểm soát huyết áp (ưu tiên ƯCMC/ƯCTT khi có albumin niệu), cân nhắc ức chế SGLT2 nếu eGFR ≥ 20, dùng statin, kiểm soát đường huyết, tránh thuốc độc thận (đặc biệt NSAID và cản quang có iod không cần thiết). Chỉnh liều các thuốc thải qua thận (metformin, DOAC, kháng sinh, gabapentinoid). Chuyển chuyên khoa thận khi eGFR < 30, albumin/creatinin niệu > 300 mg/g hoặc tăng kali máu dai dẳng."
    },
    {
      id: "community-acquired-pneumonia",
      title: "Viêm phổi mắc phải cộng đồng",
      category: "Hô hấp - Nhiễm khuẩn",
      keywords: ["viêm phổi", "sốt", "ho", "đờm rỉ sắt", "đau ngực kiểu màng phổi", "curb-65", "crp", "kháng sinh", "bạch cầu"],
      summary: "Nhận diện lâm sàng, phân tầng nặng bằng CURB-65, chẩn đoán phân biệt và nguyên tắc kháng sinh kinh nghiệm.",
      content: "Đặc điểm lâm sàng: sốt, ho (thường có đờm, đờm màu rỉ sắt gợi ý phế cầu), đau ngực kiểu màng phổi, khó thở, thở nhanh; người cao tuổi có thể chỉ biểu hiện lú lẫn hoặc té ngã mà không sốt. Khám phổi có thể thấy ran nổ khu trú, hội chứng đông đặc.\nCận lâm sàng: X-quang ngực có thâm nhiễm mới; bạch cầu tăng, CRP tăng cao (thường > 100 mg/L trong viêm phổi vi khuẩn). Trường hợp nặng cần cấy máu và cấy đờm trước kháng sinh, cân nhắc xét nghiệm cúm và SARS-CoV-2 theo mùa.\nPhân tầng CURB-65 (1 điểm mỗi tiêu chí: lú lẫn, ure > 7 mmol/L, nhịp thở ≥ 30 lần/phút, huyết áp tâm thu < 90 hoặc tâm trương ≤ 60 mmHg, tuổi ≥ 65). Điểm 0–1 điều trị ngoại trú; 2 điểm nhập viện; ≥ 3 điểm viêm phổi nặng. Lưu ý giảm oxy máu (SpO₂ < 92%) cần nhập viện bất kể điểm.\nChẩn đoán phân biệt: đợt cấp COPD/hen, suy tim cấp phù phổi, thuyên tắc phổi, lao phổi, u phổi. Khởi trị kháng sinh kinh nghiệm sớm theo mức độ nặng, kháng thuốc tại địa phương và tiền sử dị ứng (đặc biệt penicillin); đánh giá lại sau 48–72 giờ."
    },
    {
      id: "copd",
      title: "Bệnh phổi tắc nghẽn mạn tính (COPD) & đợt cấp",
      category: "Hô hấp",
      keywords: ["copd", "phổi tắc nghẽn", "khó thở", "ho khạc đờm", "khò khè", "oxy mục tiêu", "88-92", "corticosteroid", "giãn phế quản"],
      summary: "Tiêu chuẩn đợt cấp COPD, mục tiêu SpO₂ 88–92% tránh tăng CO₂ máu và nguyên tắc điều trị giãn phế quản.",
      content: "Đợt cấp COPD: khó thở và/hoặc ho khạc đờm nặng lên trong vòng 14 ngày. Tác nhân thường gặp là nhiễm virus hoặc vi khuẩn hô hấp (đờm mủ tăng gợi ý vi khuẩn). Chẩn đoán phân biệt gồm viêm phổi, suy tim cấp, thuyên tắc phổi, tràn khí màng phổi và loạn nhịp tim.\nĐánh giá: đo SpO₂ và khí máu động mạch khi SpO₂ thấp hoặc nghi tăng CO₂ máu; X-quang ngực; công thức máu, CRP; ECG và Troponin/BNP nếu nghi nguyên nhân tim mạch. Mục tiêu SpO₂ an toàn là 88–92% ở bệnh nhân nguy cơ suy hô hấp tăng CO₂.\nNguyên tắc xử trí: thuốc giãn phế quản tác dụng ngắn, corticosteroid toàn thân ngắn ngày (ví dụ prednisolone/prednisone 40 mg/ngày trong 5 ngày), kháng sinh khi có tăng đờm mủ hoặc cần thông khí hỗ trợ, oxy kiểm soát và thông khí không xâm lấn khi toan hô hấp cấp. Dài hạn: thuốc giãn phế quản kéo dài (LAMA/LABA), cai thuốc lá, tiêm chủng và phục hồi chức năng hô hấp."
    },
    {
      id: "hyperglycemic-crises",
      title: "Cơn tăng đường huyết cấp (DKA và HHS)",
      category: "Nội tiết - Cấp cứu",
      keywords: ["tăng đường huyết", "đái tháo đường", "dka", "hhs", "nhiễm toan ceton", "áp lực thẩm thấu", "tiểu nhiều", "khát nhiều", "sglt2", "đau bụng", "buồn nôn"],
      summary: "Tiêu chuẩn phân biệt DKA (kể cả eDKA do SGLT2i) và HHS, xét nghiệm cấp cứu và nguyên tắc bù dịch - insulin - kali.",
      content: "Nhiễm toan ceton đái tháo đường (DKA): đường huyết ≥ 200 mg/dL (hoặc tiền sử đái tháo đường), tăng ceton máu (beta-hydroxybutyrate ≥ 3,0 mmol/L) hoặc ceton niệu nhiều, và toan chuyển hóa (pH < 7,3 và/hoặc bicarbonat < 18 mmol/L). Lưu ý DKA đường huyết bình thường (eDKA) có thể gặp khi dùng thuốc ức chế SGLT2 — luôn kiểm tra ceton ở bệnh nhân đang dùng SGLT2i bị bệnh cấp tính.\nTăng áp lực thẩm thấu (HHS): thường gặp ở đái tháo đường típ 2; đường huyết ≥ 600 mg/dL, áp lực thẩm thấu máu hiệu dụng > 300 mOsm/kg, mất nước nặng, không có toan ceton rõ.\nCận lâm sàng: đường huyết tĩnh mạch, ceton máu, khí máu tĩnh mạch, điện giải đồ (hiệu chỉnh natri theo đường huyết, kiểm tra kali trước khi truyền insulin), creatinin, áp lực thẩm thấu, công thức máu và tầm soát yếu tố thúc đẩy (nhiễm trùng, nhồi máu cơ tim, bỏ insulin, corticoid).\nNguyên tắc xử trí: hồi sức bù dịch, truyền insulin theo phác đồ khi kali máu ≥ 3,5 mmol/L, bù kali cẩn thận, theo dõi sát và điều trị yếu tố thúc đẩy."
    },
    {
      id: "hyperkalemia",
      title: "Tăng kali máu và xử trí cấp cứu",
      category: "Điện giải - Cấp cứu",
      keywords: ["tăng kali", "kali máu", "yếu cơ", "hồi hộp", "chậm nhịp", "sóng t cao nhọn", "ecg", "canxi", "nsaid", "ức chế men chuyển", "lisinopril"],
      summary: "Phân mức độ tăng kali máu, biến đổi ECG nguy hiểm, tương tác 'bộ ba nguy hại' và phác đồ ổn định màng cơ tim.",
      content: "Định nghĩa và mức độ: kali máu > 5,5 mmol/L (nhẹ 5,5–5,9; trung bình 6,0–6,4; nặng ≥ 6,5 mmol/L hoặc bất kỳ mức nào có biến đổi ECG). Loại trừ giả tăng kali máu do vỡ hồng cầu.\nNguyên nhân: giảm thải qua thận (tổn thương thận cấp, bệnh thận mạn), thuốc (ƯCMC, ƯCTT, ARNI, kháng aldosteron, lợi tiểu giữ kali, NSAID, trimethoprim, heparin), toan chuyển hóa, hủy cơ. Phối hợp NSAID + thuốc ức chế hệ RAAS (+ lợi tiểu) ở bệnh nhân bệnh thận mạn rất dễ gây tăng kali nguy kịch.\nLâm sàng và ECG: có thể không triệu chứng, yếu cơ, dị cảm, hồi hộp, nhịp chậm, rối loạn nhịp. Biến đổi ECG theo mức độ: sóng T cao nhọn, kéo dài khoảng PR, mất sóng P, giãn rộng phức bộ QRS, dạng hình sin, rung thất/vô tâm thu.\nXử trí cấp cứu: mắc monitor và đo ECG ngay; tiêm tĩnh mạch canxi để ổn định màng cơ tim nếu có biến đổi ECG hoặc kali ≥ 6,5 mmol/L; chuyển kali vào nội bào bằng insulin-glucose và salbutamol khí dung; đào thải kali bằng chất gắn kali, lợi tiểu quai hoặc lọc máu; ngưng ngay các thuốc gây tăng kali."
    },
    {
      id: "hypertension",
      title: "Tăng huyết áp & Cơn tăng huyết áp cấp cứu",
      category: "Tim mạch",
      keywords: ["tăng huyết áp", "huyết áp cao", "cơn tăng huyết áp", "tổn thương cơ quan đích", "đau đầu", "lisinopril", "amlodipine", "losartan"],
      summary: "Phân độ huyết áp, phân biệt tăng huyết áp khẩn trương và cấp cứu, lựa chọn thuốc đầu tay và mục tiêu kiểm soát.",
      content: "Tăng huyết áp nặng (≥ 180/120 mmHg) kèm tổn thương cơ quan đích cấp là tăng huyết áp cấp cứu (bệnh não tăng huyết áp, đột quỵ, hội chứng mạch vành cấp, phù phổi cấp, bóc tách động mạch chủ, tổn thương thận cấp, sản giật). Nếu chưa có tổn thương cơ quan đích, hạ huyết áp từ từ bằng thuốc uống.\nMục tiêu huyết áp: thường < 130/80 mmHg ở đa số người lớn. Nhóm thuốc đầu tay: ƯCMC/ƯCTT, chẹn kênh canxi nhóm dihydropyridine (amlodipine), lợi tiểu giống thiazide. Ưu tiên ƯCMC/ƯCTT ở bệnh nhân đái tháo đường hoặc bệnh thận mạn có albumin niệu; kiểm tra lại kali máu và creatinin sau 1–2 tuần khởi trị hoặc tăng liều.\nTăng huyết áp kháng trị (chưa đạt mục tiêu dù dùng 3 thuốc trong đó có lợi tiểu) cần tầm soát nguyên nhân thứ phát như cường aldosteron nguyên phát, hẹp động mạch thận, ngưng thở khi ngủ."
    },
    {
      id: "hypothyroidism",
      title: "Suy giáp",
      category: "Nội tiết",
      keywords: ["suy giáp", "tsh", "t4", "mệt mỏi", "sợ lạnh", "tăng cân", "levothyroxine", "táo bón", "chậm nhịp"],
      summary: "Chẩn đoán bằng TSH và FT4, nguyên tắc dùng levothyroxine và lịch theo dõi.",
      content: "Triệu chứng: mệt mỏi, sợ lạnh, tăng cân, táo bón, da khô, rụng tóc, rối loạn kinh nguyệt, khí sắc trầm, chậm nhịp tim. Là nguyên nhân có thể điều trị được của mệt mỏi kéo dài, tăng lipid máu và thiếu máu hồng cầu to.\nChẩn đoán: TSH tăng kèm FT4 giảm xác định suy giáp nguyên phát; TSH tăng kèm FT4 bình thường là suy giáp dưới lâm sàng.\nĐiều trị: levothyroxine uống lúc bụng đói trước bữa sáng 30–60 phút, cách xa sắt, canxi và thuốc ức chế bơm proton để tránh giảm hấp thu. Khởi liều thấp ở người cao tuổi hoặc có bệnh mạch vành. Kiểm tra lại TSH sau 6–8 tuần khi khởi trị hoặc chỉnh liều."
    },
    {
      id: "news2-early-warning",
      title: "Thang điểm cảnh báo sớm NEWS2",
      category: "Cấp cứu - Hồi sức",
      keywords: ["news2", "điểm cảnh báo", "sinh hiệu", "nhịp thở", "spo2", "huyết áp", "nhịp tim", "nhiệt độ", "nguy cơ cao", "cấp cứu"],
      summary: "Cách tính 6 thông số sinh tồn của NEWS2 và ngưỡng phản ứng lâm sàng (0–4 thấp, 5–6 trung bình, ≥ 7 cao).",
      content: "NEWS2 chấm điểm 6 dấu hiệu sinh tồn (nhịp thở, SpO₂ thang 1 hoặc 2, có hỗ trợ oxy hay không, huyết áp tâm thu, nhịp tim, tri giác ACVPU và nhiệt độ), mỗi thông số 0–3 điểm, tổng 0–20.\nPhân tầng nguy cơ và xử trí:\n- Tổng 0–4 điểm: nguy cơ thấp, theo dõi thường quy.\n- Có bất kỳ 1 thông số đạt 3 điểm: nguy cơ thấp–trung bình, cần bác sĩ đánh giá sớm.\n- Tổng 5–6 điểm: nguy cơ trung bình, cần bác sĩ thăm khám khẩn trương và cân nhắc sàng lọc nhiễm khuẩn huyết nếu nghi nhiễm trùng.\n- Tổng ≥ 7 điểm: nguy cơ cao, kích hoạt đáp ứng cấp cứu/hồi sức và theo dõi liên tục.\nLưu ý: thang điểm NEWS2 không áp dụng cho trẻ em hoặc phụ nữ mang thai."
    },
    {
      id: "pulmonary-embolism",
      title: "Thuyên tắc phổi",
      category: "Hô hấp - Tim mạch - Cấp cứu",
      keywords: ["thuyên tắc phổi", "khó thở đột ngột", "đau ngực kiểu màng phổi", "ho ra máu", "sưng chân", "bất động", "wells", "d-dimer", "ct phổi"],
      summary: "Nhận diện yếu tố nguy cơ huyết khối tĩnh mạch sâu, phân tầng theo Wells/PERC, D-dimer và chụp CT mạch phổi.",
      content: "Triệu chứng: khó thở (thường đột ngột), đau ngực kiểu màng phổi, ho, ho ra máu, ngất, nhịp tim nhanh, thở nhanh, giảm oxy máu. Sưng đau bắp chân một bên gợi ý huyết khối tĩnh mạch sâu kèm theo. Thuyên tắc phổi diện rộng có thể gây tụt huyết áp hoặc sốc.\nYếu tố nguy cơ: phẫu thuật/bất động gần đây, ung thư tiến triển, tiền sử huyết khối tĩnh mạch, thai kỳ/dùng estrogen, di chuyển xa dài giờ, suy tim.\nChẩn đoán: đánh giá xác suất tiền nghiệm theo thang Wells hoặc Geneva cải biên. Ở nhóm xác suất thấp có thể loại trừ bằng tiêu chí PERC. Nhóm thấp/trung bình làm D-dimer (ngưỡng điều chỉnh tuổi > 50: tuổi × 10 µg/L). Nhóm xác suất cao hoặc D-dimer dương tính cần chụp CT mạch phổi.\nNguyên tắc xử trí: kháng đông (DOAC ở đa số bệnh nhân huyết động ổn định không chống chỉ định); tiêu sợi huyết toàn thân nếu thuyên tắc phổi nguy cơ cao có rối loạn huyết động."
    },
    {
      id: "sepsis",
      title: "Nhận diện và xử trí ban đầu nhiễm khuẩn huyết",
      category: "Cấp cứu - Nhiễm khuẩn",
      keywords: ["nhiễm khuẩn huyết", "sepsis", "sốc nhiễm khuẩn", "qsofa", "sốt", "rét run", "lú lẫn", "tụt huyết áp", "lactate", "kháng sinh giờ đầu"],
      summary: "Định nghĩa Sepsis-3, sàng lọc qSOFA/NEWS2 và gói xử trí giờ đầu (lactate, cấy máu, kháng sinh, bù dịch).",
      content: "Nhiễm khuẩn huyết là rối loạn chức năng cơ quan đe dọa tính mạng do đáp ứng mất điều hòa của cơ thể với nhiễm trùng (tăng cấp điểm SOFA ≥ 2). Sốc nhiễm khuẩn khi cần vận mạch duy trì huyết áp trung bình ≥ 65 mmHg và lactate > 2 mmol/L dù đã bù dịch đủ.\nSàng lọc: qSOFA (nhịp thở ≥ 22 lần/phút, rối loạn ý thức, huyết áp tâm thu ≤ 100 mmHg) hoặc NEWS2 ≥ 5 giúp nhận diện sớm bệnh nhân nguy cơ diễn tiến nặng. Lưu ý người lớn tuổi và suy giảm miễn dịch có thể không sốt.\nGói xử trí giờ đầu: đo lactate máu, cấy máu trước kháng sinh (nhưng không trì hoãn kháng sinh), dùng kháng sinh phổ rộng tĩnh mạch sớm (trong 1 giờ đầu nếu sốc/nghi ngờ cao), bù dịch tinh thể 30 mL/kg nếu tụt huyết áp hoặc lactate ≥ 4 mmol/L, dùng vận mạch nếu còn tụt huyết áp và kiểm soát ổ nhiễm."
    },
    {
      id: "symptom-approach-dyspnea-fatigue",
      title: "Tiếp cận triệu chứng thường gặp: Khó thở, Mệt mỏi, Chóng mặt, Yếu cơ",
      category: "Tiếp cận lâm sàng",
      keywords: ["khó thở", "mệt mỏi", "chóng mặt", "yếu cơ", "hồi hộp", "ngất", "cờ đỏ", "tầm soát ban đầu"],
      summary: "Khung chẩn đoán phân biệt nhanh theo nhóm nguyên nhân tim mạch, hô hấp, chuyển hóa và các cờ đỏ cần cấp cứu.",
      content: "Khó thở cấp: tim mạch (suy tim cấp, hội chứng mạch vành cấp, loạn nhịp), hô hấp (viêm phổi, đợt cấp COPD/hen, thuyên tắc phổi, tràn khí màng phổi), nguyên nhân khác (thiếu máu, toan chuyển hóa/DKA, nhiễm khuẩn huyết, phản vệ). Cờ đỏ: SpO₂ < 92%, nhịp thở > 24/phút, không nói tròn câu, đau ngực, tụt huyết áp, rối loạn ý thức.\nMệt mỏi: thiếu máu, suy giáp, đái tháo đường không kiểm soát, bệnh thận mạn, suy tim, trầm cảm, tác dụng phụ thuốc, rối loạn điện giải, nhiễm trùng hoặc bệnh ác tính. Xét nghiệm ban đầu: công thức máu, ferritin, TSH, đường huyết/HbA1c, chức năng gan thận, điện giải.\nChóng mặt/choáng ngất: tụt huyết áp tư thế (mất nước, xuất huyết, thuốc hạ áp), loạn nhịp tim, thiếu máu, hoặc chóng mặt trung ương (đột quỵ tuần hoàn sau). Phân đen kèm chóng mặt và nhịp nhanh gợi ý xuất huyết tiêu hóa.\nHồi hộp kèm yếu cơ hoặc nhịp chậm cần đo ngay kali máu và ECG để loại trừ tăng kali máu nguy kịch, đặc biệt trên nền bệnh thận mạn hoặc đang dùng ƯCMC/ƯCTT/NSAID."
    },
    {
      id: "type-2-diabetes",
      title: "Đái tháo đường típ 2: Theo dõi và quản lý",
      category: "Nội tiết - Chuyển hóa",
      keywords: ["đái tháo đường", "tiểu đường", "hba1c", "metformin", "sglt2", "glp-1", "đường huyết", "egfr", "biến chứng"],
      summary: "Tiêu chuẩn chẩn đoán, mục tiêu HbA1c, chỉ định và chống chỉ định Metformin theo eGFR, thuốc bảo vệ tim-thận.",
      content: "Chẩn đoán: HbA1c ≥ 6,5%, đường huyết đói ≥ 126 mg/dL (7,0 mmol/L), đường huyết 2 giờ sau nghiệm pháp dung nạp ≥ 200 mg/dL, hoặc đường huyết bất kỳ ≥ 200 mg/dL kèm triệu chứng kinh điển.\nMục tiêu đường huyết: HbA1c < 7% cho đa số người trưởng thành không mang thai (nới lỏng < 8% ở người cao tuổi suy yếu/nguy cơ hạ đường huyết). Theo dõi mỗi 3 tháng khi chưa đạt mục tiêu, mỗi 6 tháng khi ổn định.\nĐiều trị bằng thuốc: metformin là lựa chọn đầu tay (chống chỉ định khi eGFR < 30 mL/phút/1,73m²; không khởi trị khi eGFR 30–44 và cân nhắc giảm liều nếu đang dùng). Bệnh nhân có bệnh tim mạch xơ vữa, suy tim hoặc bệnh thận mạn nên phối hợp thuốc ức chế SGLT2 và/hoặc đồng vận thụ thể GLP-1.\nTầm soát biến chứng định kỳ hằng năm: albumin/creatinin niệu, eGFR, khám đáy mắt, khám bàn chân, kiểm soát lipid máu (statin) và huyết áp (< 130/80 mmHg)."
    }
  ];

  const CHAT_SUGGESTIONS = [
    "Cách diễn giải thang điểm NEWS2 và mức độ xử trí tương ứng là gì?",
    "Tiêu chuẩn chẩn đoán phân biệt nhiễm toan ceton đái tháo đường (DKA) và tăng áp lực thẩm thấu (HHS)?",
    "Phác đồ xử trí cấp cứu tăng kali máu có biến đổi điện tâm đồ?",
    "Đặc điểm phân biệt hội chứng mạch vành cấp và thuyên tắc phổi khi đau ngực cấp?",
    "Khi nào cần ngưng hoặc giảm liều metformin ở bệnh nhân bệnh thận mạn?"
  ];

  const DISCLAIMER =
    "Miễn trừ trách nhiệm y khoa: Nội dung do hệ thống hỗ trợ quyết định lâm sàng (CDSS) tổng hợp bằng trí tuệ nhân tạo từ dữ liệu người dùng nhập và thư viện tài liệu tham khảo. Chỉ có giá trị tham khảo dành cho bác sĩ và nhân viên y tế, tuyệt đối không thay thế việc thăm khám, chẩn đoán xác định hoặc chỉ định điều trị trực tiếp của bác sĩ phụ trách.";

  window.CDSS_DATA = {
    APP_TITLE: "Trợ lý Hỗ trợ Chẩn đoán & Điều trị Lâm sàng - Dr Xuân Hạnh",
    OBS_CATALOG,
    interpretValue,
    COMMON_SYMPTOMS,
    DEMO_CASES,
    KNOWLEDGE_BASE,
    CHAT_SUGGESTIONS,
    DISCLAIMER
  };
})();
