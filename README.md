# Trợ lý Hỗ trợ Chẩn đoán & Điều trị Lâm sàng - Dr Xuân Hạnh

Phiên bản **Web tĩnh thuần** (HTML5, CSS3, JavaScript thuần) kế thừa logic lâm sàng từ hệ thống `TroLyLamSang_CDSS`, chạy trực tiếp trên **GitHub Pages** miễn phí vĩnh viễn mà không cần máy chủ Python hay Node.js.

## Tính năng chính
- **Phân tích ca bệnh 5 phần chuẩn bác sĩ lâm sàng** (100% tiếng Việt):
  1. Chẩn đoán sơ bộ & Xếp hạng Chẩn đoán phân biệt (kèm lý giải từ triệu chứng và xét nghiệm).
  2. Cảnh báo Cờ đỏ (bệnh lý nguy hiểm, cấp cứu không được bỏ sót).
  3. Đề xuất xét nghiệm cận lâm sàng cần làm thêm.
  4. Hướng dẫn điều trị tham khảo (hoạt chất gốc INN, nguyên tắc xử trí, lưu ý chống chỉ định/tương tác thuốc).
  5. Tư vấn dinh dưỡng, nghỉ ngơi và dấu hiệu cần tái khám.
- **Sàng lọc an toàn tất định chạy ngay trên trình duyệt** (không phụ thuộc AI): thang điểm cảnh báo sớm `NEWS2`, `qSOFA`, cờ đỏ triệu chứng, kiểm tra tương tác thuốc – xét nghiệm (`ƯCMC/ƯCTT` + kali máu, `Metformin` + `eGFR`, `NSAID`, thuốc chống đông, thuốc ức chế `SGLT2`).
- **Kết nối tự động qua Cloudflare Worker (`tro-ly-lam-sang-api`)**: mở link là sử dụng được ngay, không cần nhập API Key. Ưu tiên `gemini-3.5-flash`, tự động chuyển dự phòng sang `gemini-3.5-flash-lite` khi quá tải hoặc lỗi mạng di động 4G/5G.
- **Bảo mật khóa API trên máy chủ trung chuyển**: khóa `GEMINI_API_KEY` được lưu an toàn dưới dạng secret trên Cloudflare Workers, không xuất hiện trong mã nguồn giao diện.
- **Sao chép kết quả & In / Lưu PDF** trực tiếp trên máy tính, iPhone (Safari) và điện thoại Android (Chrome/Zalo).
- **Thư viện Y khoa tiếng Việt** gồm 16 tài liệu tóm tắt tham khảo hoạt động ngoại tuyến.

## Hướng dẫn bật GitHub Pages
1. Mở kho lưu trữ `NguyenXuanHanhDr/tro-ly-lam-sang-web` trên GitHub.
2. Vào **Settings** → **Pages**.
3. Tại mục **Source**, chọn **Deploy from a branch**, nhánh **`main`**, thư mục **`/ (root)`** rồi nhấn **Save**.
4. Truy cập ứng dụng tại: `https://nguyenxuanhanhdr.github.io/tro-ly-lam-sang-web/`

## Miễn trừ trách nhiệm y khoa
Đây là công cụ hỗ trợ ra quyết định lâm sàng (CDSS) mang tính chất tham khảo dành riêng cho bác sĩ và nhân viên y tế, không thay thế việc thăm khám, chẩn đoán xác định hoặc chỉ định điều trị trực tiếp của bác sĩ phụ trách.
