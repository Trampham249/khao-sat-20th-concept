# Khảo sát vị ưa thích · O'Star & Swing 20th Anniversary concept

Đây là web app khảo sát chạy trên điện thoại (mở bằng link hoặc mã QR) và không cần đăng nhập.
Câu trả lời được gửi về Google Sheets. Nếu điện thoại mất mạng, phiếu được lưu trên máy và tự gửi lại khi có mạng.

## Cấu trúc

| File | Dùng để |
|---|---|
| `config.js` | **Nội dung khảo sát**: tiêu đề, câu hỏi, danh sách vị, hình ảnh, link nhận dữ liệu. Chỉ cần sửa file này. |
| `images/` | Ảnh hương vị (`*-flavor.jpg`) và bao bì (`*-pack.jpg`) |
| `apps-script/Code.gs` | Code dán vào Google Sheets để nhận dữ liệu và tạo báo cáo |
| `index.html`, `app.js`, `style.css` | Giao diện, không cần sửa |

## 1. Nối Google Sheets (làm 1 lần, khoảng 5 phút)

1. Tạo một Google Sheet mới, ví dụ đặt tên "Data khảo sát 20th concept".
2. Vào menu **Tiện ích mở rộng → Apps Script**, xoá code mẫu và dán toàn bộ nội dung `apps-script/Code.gs`, rồi bấm Lưu.
3. Bấm **Triển khai → Tùy chọn triển khai mới**, loại **Ứng dụng web**:
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai** (để người làm khảo sát gửi được phiếu mà không cần đăng nhập; họ vẫn **không** xem được Sheet)
4. Cấp quyền khi được hỏi, sau đó copy **URL ứng dụng web** (dạng `https://script.google.com/macros/s/.../exec`).
5. Dán URL đó vào `submitUrl` trong `config.js`.

## 2. Chia sẻ báo cáo cho người xem

- Mở Google Sheet, chọn menu **Khảo sát → Cập nhật báo cáo**. Sheet "Báo cáo" sẽ có các cột: điểm thích trung bình, % thích (7–9), % chưa từng ăn, số lần vào Top 5 và số lần xếp hạng 1 của từng vị.
- Bấm **Chia sẻ** và thêm email của những người được xem với quyền **Người xem**. Chỉ những email này mới mở được dữ liệu và báo cáo.

## 3. Tạo khảo sát mới từ khung này

1. Copy repo này (hoặc tạo repo mới từ template).
2. Sửa `config.js`:
   - `id`: đặt mã mới cho khảo sát (không dấu, không khoảng trắng).
   - `title`, `subtitle`, `intro`: lời giới thiệu.
   - `respondent`: thông tin người trả lời. Mỗi câu có dạng `text` (gõ chữ) hoặc `single` (chọn 1).
   - `productQuestions`: các câu hỏi lặp lại cho mỗi sản phẩm. Dạng `scale` là thang điểm (đặt `min`, `max`), dạng `single` là chọn 1 đáp án.
   - `sections`: các phần khảo sát, mỗi phần có danh sách sản phẩm (`code`, `name`, `short`, ảnh) và câu xếp hạng (`rank.top`).
3. Thay ảnh trong `images/`.
4. Tạo Google Sheet mới theo mục 1 và cập nhật `FLAVOR_NAMES` trong `Code.gs` cho khớp trường `short`.

## Ghi chú về dữ liệu

Mỗi phiếu là một dòng trong sheet "Data". Tên cột: `O01_like` là điểm thích (1–9) của vị O01, `O01_tried` là câu "đã từng ăn chưa", `ostar_rank1..5` là Top 5 vị muốn mua thử. Cột `respondentId` giúp chặn gửi trùng.
