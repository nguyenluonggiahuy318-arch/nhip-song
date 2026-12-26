# Nhịp sống

Lịch, việc cần làm, tập trung, điểm, mùa thi, tổng kết tuần, thẻ ôn, ghi chú và chi tiêu trong một trang.
Mở tại https://nguyenluonggiahuy318-arch.github.io/nhip-song/

Trang chạy hoàn toàn trên trình duyệt, dữ liệu nằm trên máy của người dùng. Mục Nhập thông tin đọc chữ dán vào, PDF, Word và Excel ngay trên máy. Trong kho này chỉ có mã, không có dữ liệu cá nhân.

## Sửa trang

1. Sửa trong `src/`, chạy `node ghep.mjs`. Kết quả nằm ở `docs/`.
2. Lưu vào nhánh `main`, rồi chạy `sh dang-web.sh`. Lệnh này chép `docs/` sang nhánh `gh-pages`, nhánh mà GitHub Pages đọc.

## Nối Google (không bắt buộc)

Trong trang, mở Cài đặt, Nối Google Calendar, làm theo 6 bước rồi dán Client ID. Hoặc điền Client ID của một ứng dụng Google vào `docs/cau-hinh.js`, trang sẽ có nút đăng nhập, dùng Google Calendar cho lịch và thư mục ẩn trên Google Drive cho phần còn lại. Client ID không phải mật khẩu. Không đưa Client secret vào đây.

Phông chữ Be Vietnam Pro dùng giấy phép SIL OFL, xem `docs/chu/OFL.txt`.

Phần đọc PDF dùng pdf.js 3.11.174 của Mozilla, giấy phép Apache 2.0, xem `docs/pdf-LICENSE.txt`.
