// ---------- Lộ trình có sẵn của các môn đại cương ----------
// Mỗi dòng là một bài học trong một buổi. Người dùng sửa được ở Môn học, nút Sửa.
const LOTRINH = [
  [/^dai so tuyen tinh/, ['Ma trận và các phép toán', 'Bài tập ma trận', 'Định thức', 'Bài tập định thức', 'Ma trận nghịch đảo và hạng', 'Hệ phương trình tuyến tính', 'Bài tập hệ phương trình', 'Ứng dụng ma trận (Markov, Leslie, mạch điện)', 'Không gian vectơ, độc lập tuyến tính', 'Cơ sở và số chiều', 'Không gian con, ma trận chuyển cơ sở', 'Số phức', 'Giải đề giữa kỳ, đề 1 và 2', 'Giải đề giữa kỳ, đề 3 và 4', 'Không gian Euclide, trực giao hóa', 'Bài tập không gian Euclide', 'Ánh xạ tuyến tính, nhân và ảnh', 'Ma trận của ánh xạ tuyến tính', 'Trị riêng và vectơ riêng', 'Chéo hóa ma trận', 'Giải đề cuối kỳ, đề 1 và 2', 'Giải đề cuối kỳ, đề 3 và 4']],
  [/^giai tich 2/, ['Hàm nhiều biến, miền xác định, đường mức', 'Mặt bậc hai', 'Đạo hàm riêng', 'Đạo hàm của hàm hợp', 'Hàm ẩn và vi phân', 'Đạo hàm theo hướng và gradient', 'Cực trị hàm nhiều biến', 'Cực trị có điều kiện (Lagrange)', 'Giá trị lớn nhất và nhỏ nhất', 'Tích phân kép', 'Tích phân kép trong tọa độ cực', 'Ứng dụng tích phân kép', 'Giải đề giữa kỳ, đề 1 và 2', 'Giải đề giữa kỳ, đề 3 và 4', 'Tích phân bội ba', 'Tích phân đường loại 1', 'Tích phân đường loại 2, định lý Green', 'Tích phân mặt', 'Định lý Gauss và Stokes', 'Chuỗi số', 'Chuỗi lũy thừa', 'Giải đề cuối kỳ, đề 1 và 2', 'Giải đề cuối kỳ, đề 3 và 4']],
  [/^giai tich 1/, ['Nguyên hàm và đổi biến', 'Tích phân từng phần, hữu tỉ, lượng giác', 'Tích phân xác định', 'Ứng dụng tích phân', 'Tích phân suy rộng', 'Làm lại bài sai phần tích phân', 'Đạo hàm và khai triển Taylor', 'Phương trình vi phân cấp 1', 'Phương trình vi phân tuyến tính cấp 2', 'Làm lại bài sai trong đề cũ']],
  [/^vat ly 1/, ['Động học chất điểm', 'Động lực học, lực ma sát', 'Công, năng lượng, động lượng', 'Chuyển động quay của vật rắn', 'Cân bằng lực và mômen', 'Dao động điều hòa', 'Dao động tắt dần và cưỡng bức', 'Làm lại câu sai đề giữa kỳ', 'Làm lại câu sai đề cuối kỳ']],
  [/^vat ly ky thuat bao tri/, ['Cấu tạo cơ cấu, khâu và khớp', 'Bậc tự do của cơ cấu', 'Động học vật rắn', 'Phân tích động học cơ cấu', 'Tĩnh học', 'Phân tích lực cơ cấu', 'Ma sát', 'Bài tập ma sát', 'Dao động tự do một bậc tự do', 'Dao động cưỡng bức một bậc tự do', 'Giải đề ôn cuối kỳ', 'Giải đề cuối kỳ năm trước']],
  [/^thi nghiem vat ly/, ['Sai số và cách ghi kết quả đo', 'Cách vẽ đồ thị và viết báo cáo', 'Đọc trước bài thí nghiệm buổi 1', 'Viết báo cáo buổi 1, đọc trước buổi 2', 'Viết báo cáo buổi 2, đọc trước buổi 3']],
  [/^triet hoc/, ['Triết học và vấn đề cơ bản của triết học', 'Vai trò của triết học Mác – Lênin', 'Vật chất và ý thức', 'Hai nguyên lý của phép biện chứng', 'Các cặp phạm trù', 'Ba quy luật cơ bản', 'Lý luận nhận thức', 'Hình thái kinh tế – xã hội', 'Giai cấp và dân tộc', 'Nhà nước và cách mạng xã hội', 'Ý thức xã hội', 'Triết học về con người', 'Trả lời câu hỏi ôn tập']],
  [/^phap luat dai cuong/, ['Nguồn gốc, bản chất nhà nước và pháp luật', 'Quy phạm và văn bản pháp luật', 'Quan hệ pháp luật, vi phạm và trách nhiệm pháp lý', 'Luật hiến pháp', 'Luật hành chính', 'Luật hình sự', 'Luật dân sự', 'Luật hôn nhân và gia đình', 'Luật lao động', 'Luật phòng, chống tham nhũng', 'Trả lời câu hỏi ôn tập']]
];
// Môn đang chỉ có vài bước chung chung và chưa tích bước nào thì thay bằng lộ trình đủ bài. Chỉ làm một lần cho mỗi môn (lt 1).
const themLoTrinh = () => {
  for (const [id, m] of ds('muc')) {
    if (m.gr !== 'mon' || m.lt || (m.x || []).length > 3 || (m.x || []).some(s => s.d)) continue;
    const L = LOTRINH.find(([r]) => r.test(kd(m.n).replace(/^on /, ''))); if (L) ghi(id, { ...m, lt: 1, bd: nayY(), x: L[1].map(n => ({ n, d: 0 })) });
  }
};
