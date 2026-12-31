# 08 — Phase Plan & Task Ledger

## B2C-WEEKLY-SCHEDULE-PERMISSION-1 — Giáo viên sửa lịch tuần theo quyền

- [x] Nút và RPC theo `edit_schedule`.
- [x] Áp migration `20261231000005`, đẩy main.
- [ ] QA đăng nhập thật.

## B2C-TEACHER-PROFILE-2 — Hồ sơ giáo viên theo mẫu

- [x] Giao diện theo mẫu, ghi chú nội bộ.
- [x] Áp migration `20261231000004`, đẩy main.
- [ ] QA đăng nhập thật.

## B2C-TEACHER-PROFILE-1 — Popup hồ sơ giáo viên

- [x] Bấm dòng hoặc tên giáo viên mở hồ sơ.
- [ ] QA đăng nhập thật sau deploy.

## B2C-DELETE-UNUSED-1 — Xóa lớp, buổi học, ghi danh, bài kiểm tra

- [x] Nút xóa cho quản trị, bắt buộc lý do, chặn khi đã có dữ liệu, lưu bản chép.
- [x] Áp migration `20261231000003`, đẩy main.
- [ ] QA đăng nhập thật.

## B2C-WEEKLY-ATTENDANCE-1 — Điểm danh lớp theo lịch tuần

- [x] Lớp có lịch hôm nay hiện ở trang Điểm danh, bấm là tạo buổi và mở danh sách học viên.
- [x] Áp migration `20261231000002` lên cloud.
- [ ] QA đăng nhập thật.

## B2C-ADMIN-DELETE-STUDENT-1 — Xóa học viên ở trang quản trị

- [x] Nút xóa ở danh sách học viên, bắt buộc lý do, lưu trữ thay vì xóa hẳn.
- [ ] QA đăng nhập thật sau deploy.

## B2C-EDIT-ATTENDED-SESSIONS-1 — Chỉnh số buổi đã học ở form Sửa ghi danh

- [x] Ô "Số buổi đã học" ở nút cây bút; đổi số thì bắt buộc lý do, không đổi thì không ghi điều chỉnh.
- [x] Giữ nguyên số đăng ký, nghỉ phép, không phép; báo lỗi nếu số buổi vừa bị người khác đổi.
- [x] Số chỉnh tay là mốc, điểm danh sau đó cộng tiếp (`20261231000001`).
- [x] Áp migration lên cloud (2026-12-31).
- [ ] QA đăng nhập thật sau deploy.

## SYSTEM-HIDE-TEST-ACCOUNT-1 — Ẩn tài khoản kiểm thử khỏi giao diện

- [x] Ẩn tài khoản, lớp, buổi dạy và học viên chỉ thuộc tài khoản kiểm thử với mọi người khác; chính tài khoản vẫn dùng được.
- [x] Unit test danh bạ tài khoản; viết pgTAP; diễn tập có rollback trên cloud với ba vai trò.
- [x] Áp migration `20261229000003` lên cloud (scoped, history khớp SQL).
- [ ] Chạy pgTAP và xác minh deploy.

## B2C-PARENT-CARE-COLUMNS-1 — Tuổi học viên, ghi chú và ngày chăm phụ huynh

- [x] Thay cột email bằng Độ tuổi HV; thêm Ghi chú và Ngày chăm cuối cùng; gom thao tác vào một menu.
- [x] Unit test giao diện và kiểm tra dữ liệu nhập; viết pgTAP cho tuổi, lưu, giữ giá trị khi thiếu trường.
- [x] Áp migration `20261229000002` lên cloud (scoped, history khớp SQL).
- [ ] Chạy pgTAP, xác minh deploy và QA trên hồ sơ thật.

## B2C-STUDENT-SESSION-PROGRESS-1 — Số buổi dạng đã học/đăng ký

- [x] Danh sách học viên B2C hiện `7/24`; dùng cùng công thức và số chỉnh tay với tab Học viên của lớp. Excel thêm cột "Đã học".
- [x] Unit test cho cách hiển thị; viết pgTAP cho công thức, số chỉnh tay và quyền.
- [x] Áp migration `20261229000001` lên cloud (scoped, history khớp SQL).
- [ ] Chạy pgTAP, xác minh deploy và đối chiếu vài học viên thật.

## B2C-CHECKIN-IPHONE-HANG-1 — Chấm công trên iPhone xoay mãi sau khi chụp

- [x] Mọi bước chờ (định vị, đọc ảnh, tải ảnh, ghi nhận) có hạn; hết hạn thì báo lỗi rõ bước bị kẹt.
- [x] Dự phòng: định vị mạng khi GPS lỗi, thẻ `img` khi `createImageBitmap` lỗi/treo; Thử lại dùng ảnh đã chụp.
- [x] Test hồi quy cho định vị im lặng, GPS lỗi, bị từ chối quyền và đọc ảnh treo.
- [x] Một nút "Thêm ảnh" sổ ra Chụp ảnh / Tải ảnh lên cho cả check-in và check-out (user yêu cầu 2026-12-29).
- [ ] Phát hành và QA trên iPhone thật (Safari và mở từ Zalo).

## B2B-REPORT-QUEUE-ROW-LIMIT-1 — Hàng đợi báo cáo đếm thiếu điểm danh

- [x] Đọc điểm danh theo trang ở hàng đợi giáo viên và bảng giáo vụ, không còn bị cắt ở 1000 dòng.
- [x] Test hồi quy cho buổi có điểm danh nằm ở trang thứ hai.
- [ ] Phát hành và QA bằng tài khoản giáo viên thật.

## B2B-ATTENDANCE-REPORT-LINK-1 — Đi thẳng từ điểm danh sang báo cáo

- [x] Lưu điểm danh làm mới hàng đợi và trang báo cáo của buổi.
- [x] Nút "Làm báo cáo buổi này" chỉ hiện khi cả lớp đã lưu điểm danh, không còn trạng thái sửa dở, buổi đã tới giờ, không hủy/miễn và báo cáo chưa gửi.
- [ ] Phát hành và QA bằng tài khoản giáo viên thật.

## B2C-CLASS-TUITION-STRIPS-1 — Hiển thị học phí lớp theo từng dải ngang

- [x] Thay bảng học phí trong chi tiết lớp B2C bằng một khối cho mỗi học viên và dải ngang cho từng đợt; tên/mã học viên không lặp, nhãn đợt và ba số tiền đọc được ngay.
- [x] Số dư âm hiển thị là "Thu dư" với giá trị dương ở từng đợt và ô tổng; giữ nút sửa gói, phiếu thu và lọc/phân trang hiện có.
- [x] Typecheck, ESLint file sửa, 28 test liên quan và build Webpack đạt.
- [ ] Push theo yêu cầu user ngày 14/12; QA giao diện đăng nhập ở desktop/mobile sau phát hành.

## B2B-LOP01-TAUGHT-COUNT-1 — Khôi phục mốc số buổi đã dạy

- [x] Đọc cloud chỉ đọc: LOP-01 có 11 buổi `completed`; buổi 1–10 có điểm danh nhưng còn `scheduled`; buổi 27–28 báo nghỉ, các buổi 29–35 chưa điểm danh.
- [x] Trang chi tiết admin hiển thị mốc 19 theo yêu cầu; từ buổi 29 trở đi cộng một lần khi có học viên có mặt/đi muộn hoặc buổi đã hoàn tất, không tính buổi nghỉ.
- [x] Không sửa trạng thái, điểm danh hay báo cáo lịch sử; các lớp khác giữ phép đếm cũ. Có bài kiểm tra mốc, tăng sau điểm danh, không đếm trùng và phạm vi lớp.
- [x] Typecheck, ESLint phần sửa, 2 test tập trung và build Webpack đạt. Full lint 31 lỗi/2 warning nền; full test 1447/1453, 6 lỗi B2C ngoài scope.
- [ ] Push theo yêu cầu user ngày 14/12; QA trang LOP-01 sau deploy. Không có migration hoặc sửa dữ liệu cloud.

## B2B-VCB-SESSION-OFF-1 — Báo nghỉ lớp doanh nghiệp

- [x] Giáo viên chọn Lớp nghỉ / Off, nhập lý do và xác nhận; lưu nguyên tử qua RPC, lịch hiển thị Nghỉ, không buộc nhập nội dung dạy hoặc điểm danh giả.
- [x] Giữ báo cáo nghỉ trong lịch sử/xuất báo cáo; loại khỏi số buổi dạy, thiếu báo cáo và chuyên cần; kiểm quyền, retry, cạnh tranh với gửi báo cáo thường, chặn client cũ ghi lại đã dạy.
- [x] Migration/test và cloud scoped dry-run/push/history; điều chỉnh đúng năm buổi đã xác nhận với audit và đối chiếu nguyên vẹn báo cáo/điểm danh gốc.
- [x] Kiểm thử liên quan, typecheck/lint/build và cập nhật docs/QA; ghi rõ giới hạn kiểm thử/phát hành.

- **Kết quả:** code local + migration cloud + điều chỉnh đúng 5 buổi/15 điểm danh; 56/56 pgTAP và REST join đạt. User yêu cầu đẩy GitHub ngày 03/12: đang commit/push đúng phạm vi, kết quả remote SHA báo trong chat. Chờ xác minh deployment/QA độc lập; cổng toàn repo còn lỗi ngoài task, chi tiết QA board.

## B2B-VCB-SESSION-STATUS-DIAG-1 — Đối chiếu trạng thái buổi Vietcombank

- [x] Xác định nguồn nhãn lịch và thao tác chuyển sang đã dạy; đối chiếu READ ONLY dữ liệu/audit của ba lớp, đủ năm buổi user phản ánh và các buổi so sánh. Live submit_session_report gọi save_session_log(..., true); calendar hiển thị trạng thái lưu trong DB.
- [x] Nguyên nhân có bằng chứng: báo cáo nghỉ vẫn được gửi theo luồng hoàn tất buổi, trong khi buổi chưa gửi giữ scheduled. Chi tiết thật trả trong chat; không sửa lịch sử học/báo cáo/điểm danh hoặc code ứng dụng.
- [ ] Bước sửa riêng nếu user yêu cầu: báo nghỉ/hủy/dời phù hợp và điều chỉnh dữ liệu có audit; không suy từ từ khóa hoặc tự đổi quy tắc D-43 trong task chẩn đoán.

## B2C-STUDENT-TUITION-1 — Học viên xem học phí lớp trung tâm

- [x] `/student/tuition` nhận diện tài khoản học viên đã liên kết B2C và đọc đúng các đợt học phí của chính học viên đó; tài khoản thuộc lớp khác chỉ thấy lớp/gói/phiếu của mình. Luồng hóa đơn legacy giữ nguyên khi không có liên kết B2C.
- [x] Hiển thị tổng phải thu, đã thu, còn nợ, trạng thái; từng lớp/đợt có số buổi, đơn giá, chiết khấu, hạn đóng và lịch sử phiếu thu. Trường hợp Gia Hân/Let's Move Up thể hiện 2.613.000đ đã thu và 0đ còn nợ theo dữ liệu quản lý.
- [x] RPC security-definer không nhận `student_id`, tự suy ra hồ sơ từ `auth.uid()` và chỉ đọc ghi danh/gói/phiếu không lưu trữ của tài khoản hiện tại; revoke public/anon, chỉ grant authenticated.
- [x] 15/15 tests trang/domain/server/UI (gồm hồi quy học phí legacy), typecheck, ESLint phần sửa, `git diff --check` và build Webpack đạt.
- [ ] Áp migration `20261127000002_b2c_student_tuition.sql` lên Supabase sau khi user cho phép; sau đó QA bằng tài khoản Gia Hân và một học viên lớp khác. Hiện chưa có quyền kết nối/thay đổi remote nên trang local chưa nhận được RPC mới.

## B2C-HOMEWORK-PDF-1 — Bài tập PDF và hạn nộp cho lớp trung tâm

- [x] Giáo viên/quản trị giao PDF, tiêu đề/hướng dẫn và hạn nộp giờ VN trong tab Bài tập của lớp B2C; đọc/sửa theo quyền lớp hiện có.
- [x] Học viên đăng nhập xem đúng bài lớp mình, tải đề và nộp file PDF/ảnh; xem trạng thái/thời điểm nộp, nộp lại trước hạn giữ lịch sử; DB cưỡng chế deadline, quyền và idempotency.
- [x] Liên kết tài khoản B2C riêng, super_admin cấp mới hoặc chọn chính xác tài khoản student có sẵn; không suy đoán theo tên/email hoặc tạo học viên VCB giả; không tự cấp account thật trong task.
- [x] File private, signed upload/download qua user client, xác minh metadata/file thực, không đọc bài nộp người khác. Migration có224pgTAP trước/sau, đã áp cloud20261127000001/51statements và scoped dry-run up to date.
- [x]124/124 tests tập trung; typecheck/build Webpack đạt, lint phần mới sạch;90trường hợp responsive Chromium/WebKit với fixture component thật. Docs/QA ghi baseline toàn repo; ba file dirty ngoài scope giữ nguyên, chưa commit/push.
- [x] Trường hạn nộp hiển thị cố định `dd/MM/yyyy HH:mm`, nhãn gọn `Hạn nộp`; vẫn gửi wall-clock giờ Việt Nam như trước.
- [x] `/student/class` nhận diện ghi danh B2C và hiển thị đúng lớp trung tâm (ví dụ `Let's Move Up`) ngay trong “Lớp của tôi”; không chuyển nhầm học viên sang trang bài tập hoặc để nội dung trắng. Tài khoản có nhiều lớp thấy đầy đủ từng lớp, còn luồng lớp legacy giữ nguyên.
- [x] Portal bài tập học viên được thiết kế lại theo bố cục Classroom: đề/hướng dẫn/tệp ở cột nội dung, khối “Bài tập của bạn” ở cột thao tác; responsive một cột trên mobile, trạng thái luôn có màu kèm chữ/icon. Giữ nguyên quyền, upload, deadline, nộp lại và lịch sử. 21/21 test module, typecheck/lint phần sửa và build Webpack đạt.
- [ ] QA độc lập trên deployment với tài khoản được cấp rõ ràng: giao đề, xem/nộp/tải file thật và deadline; chưa chạy trên production hoặc điện thoại thật.

## B2C-TUITION-EDITABLE-TOTAL-1 — Sửa số liệu và tổng phải thu

- [x] Cả số buổi, đơn giá, chiết khấu, tổng phải thu là ô sửa được; giữ số điền sẵn/tự tính và cho dùng tổng nhập tay rõ ràng. Gói mới không sao chép phiếu thu.
- [x] Tổng nhập tay lưu/đọc lại đúng, không tự đổi ba thành phần còn lại; các tổng, phiếu, công nợ và correction dùng số phải thu đã lưu. Giữ quyền/stale/idempotency/audit, validation VNĐ nguyên không âm.
- [x] Migration có pgTAP/regression: 214/214 trước áp, 215/215 sau áp (thêm nhánh full-access); cloud history đúng 20261126000004 và scoped dry-run up to date. Không sửa số liệu học viên thật hoặc replay 20 gaps cũ.
- [x] 126/126 tests tập trung, typecheck/lint phần sửa/build Webpack exit0; full1307/1310 tests,3 lỗi mock cũ, full lint31 lỗi/2 warning cũ đã ghi. Docs đồng bộ, chưa commit/push.
- [x] User yêu cầu đẩy GitHub ngày27/11 sau khi được báo kết quả và lỗi baseline. Phát hành19file task, giữ ba file ngoài scope; source không đổi sau kiểm thử. Kết quả push/SHA xác minh trong chat; không chạy lại migration đã áp.
- [ ] QA browser/deployment độc lập sau khi giao diện được phát hành.

## B2C-TUITION-PERIODS-1 — Tách học phí các đợt học

- [x] Mỗi đợt có gói và phiếu thu riêng; thao tác Thêm đợt học phí mới không ghi đè đợt cũ. Sửa đợt hiện có yêu cầu lý do và đối chiếu số dư.
- [x] Admin/giáo viên xem các đợt, lịch sử và thu theo tháng đúng package; danh sách học viên/điểm danh không nhân đôi. Kiểm quyền, idempotency và stale ở DB.
- [x] Hai migration forward-fix đã kiểm 129/129 pgTAP trước/sau, áp cloud đúng release và scoped dry-run up to date; phục hồi đúng gói cũ từ audit, tách giá mới đã xác nhận thành đợt mới, không thay phiếu thu. Đọc lại dưới quyền giáo viên và kết nối mới khớp.
- [x] 134/134 tests tập trung, typecheck/lint phần mới/build Webpack exit0; full1240/1243,3 lỗi mock cũ, lint31 lỗi/2 warning cũ đã ghi. Giữ ba file dirty có trước.
- [x] User yêu cầu đẩy GitHub ngày26/11 sau khi được báo kết quả kiểm thử và lỗi baseline; phát hành cùng tháng thu giáo viên/check-in mobile đang chờ, giữ ba file ngoài phạm vi. Kết quả push/SHA báo trong chat; DB đã áp, không chạy lại migration.
- [ ] QA browser/deployment độc lập sau phát hành giao diện mới.

## B2C-TUITION-BALANCE-DIAG-1 — Đối chiếu số còn nợ âm

- [x] Đã đối chiếu đúng gói, phiếu và audit: giá đợt mới từng ghi đè gói đã thanh toán; không thiếu phiếu. User xác nhận “Học phí đợt mới”.
- [x] Trước xác nhận chỉ đọc; sau xác nhận chuyển B2C-TUITION-PERIODS-1 để phục hồi gói cũ theo audit và tạo riêng đợt mới, giữ phiếu thu nguyên vẹn.

## B2C-CHECKIN-MOBILE-1 — Chấm công trên điện thoại

- [x] Không tràn ngang ở 320/375/390/430/768/1024/1440px: 98/98 ca Chromium/WebKit với dữ liệu mẫu. Danh sách buổi dạng thẻ dưới 1024px có đủ giờ, ảnh, GPS và tiền công theo quyền; bảng desktop giữ chức năng. Khung cuộn relative giữ các phần tử absolute bên trong.
- [x] Bộ chọn tháng, ảnh xem trước và nút chụp/check-in/out co theo khung; useId cho từng input, test chọn ảnh đúng form khi cùng buổi xuất hiện hai lần. Không đổi DB/quyền/cửa sổ giờ hoặc chấm công thay user.
- [x] 20/20 tests liên quan, typecheck/lint file task/build Webpack đạt. Full lint còn 31 lỗi/2 warning ngoài task; kết quả full tests ghi WORKLOG/QA.
- [ ] QA độc lập trên iPhone thật/deployment. Đưa vào bản phát hành ngày26/11 theo yêu cầu user, kết quả push/SHA báo trong chat. Browser đã kiểm layout từ component thực/CSS, shell mô phỏng; chưa E2E đăng nhập/camera thật.

## B2C-TEST-CHECKIN-OPEN-1 — Mở lớp thử chấm công

- [x] Tạo lớp TEST riêng B2C-000276 cho test.giaovien.checkin, buổi26/11/2026 16:00–18:00 giờ VN, rate riêng0đ. Lớp TEST cũ có ghi danh giữ nguyên; không đổi quyền/rate mặc định/lịch sử và không chấm công thay user.
- [x] Xác minh sau commit qua quyền tài khoản thử: buổi hiện, cửa sổ mở, check-in/out null. Không thay code ứng dụng hoặc phát hành bộ lọc học phí đang chờ.
- [ ] User thử check-in trên /teacher/b2c-teaching; archive buổi TEST sau khi user xác nhận thử xong.

## B2C-TEACHER-TUITION-RECEIPT-MONTH-1 — Tháng thu tiền cho cô Lê/Cô Thy

- [x] DoD: /teacher/tuition có Tháng thu tiền/Tất cả tháng giống admin; bảng, tổng, popup và sắp xếp dùng thu ròng theo paid_date, giữ công nợ/phải thu toàn gói.
- [x] Dữ liệu qua session/RPC có kiểm quyền hiện có; không mở thêm quyền, không sửa tiền hoặc hồ sơ. Đọc đủ phiếu, kiểm tổng tháng và fail-closed khi thiếu/lỗi/thu hồi quyền. Đối chiếu cloud chỉ đọc dưới quyền đúng hai cô: guard/phiếu/tổng khớp.
- [x] 61/61 tests liên quan, typecheck/lint file task/build Webpack đạt; giữ ba file dirty có trước. Full 1204/1207 tests đạt, 3 lỗi mock điểm danh và 31 lỗi lint/2 warning ngoài task đã ghi WORKLOG/QA.
- [ ] QA browser/deployment sau phát hành ngày26/11 theo yêu cầu user; kết quả push/SHA báo trong chat. Bộ lọc tháng không thêm SQL/quyền.

## B2C-TUITION-RECEIPT-MONTH-1 — Lọc học phí theo tháng thu tiền

- [x] DoD: admin chọn tháng thu theo paid_date, thấy đúng các ghi danh có phiếu thu trong tháng và số thu ròng của tháng sau hủy/hoàn; không lấy tổng thu toàn gói làm số tháng. Có Tất cả tháng và trạng thái không có kết quả.
- [x] Giữ số phải thu/công nợ toàn gói có nhãn rõ; bảng, thẻ tổng, popup, tìm kiếm/bộ lọc/phân trang/selection nhất quán; không thay đổi dữ liệu, quyền hoặc màn giáo viên.
- [x] 41/41 tests domain/server/UI, typecheck/lint file task/build Webpack đạt; kiểm nhiều đợt thu khác tháng, hủy/hoàn, tháng rỗng, guard manager và đọc đủ/fail-closed. Full 1187/1191 tests, 4 lỗi test và 31 lỗi lint/2 warning ngoài task trùng lượt trước, đã ghi WORKLOG. Unit giả lập transport, chưa kiểm RLS trên DB thật.
- [x] User yêu cầu đẩy GitHub sau khi được báo lỗi kiểm tra ngoài task; phạm vi 13 file task, giữ ba file dirty có trước. Kết quả push/SHA báo trong chat.
- [ ] QA browser/deployment và user review. Không SQL.

## B2C-CLASS-STATUS-ORDER-1 — Lớp đã kết thúc ở cuối danh sách

- [x] DoD: cả năm trang chương trình B2C đưa lớp Đã hoàn thành/Đã hủy xuống sau các trạng thái còn lại, áp dụng cả khi tìm kiếm; giữ thứ tự ngày/mã lớp trong mỗi nhóm và không sửa dữ liệu.
- [x] Smoke thứ tự, 8 tests class-detail/class-end-date, lint file sửa, typecheck và build Webpack đạt. Full 1171/1175 tests đạt: 3 lỗi mock điểm danh và 1 lỗi ôn câu sai (chạy riêng vẫn lỗi); full lint 31 lỗi/2 warning ngoài task. Không thay đổi migration hoặc ba file dirty có trước.
- [ ] QA giao diện/deployment sau push. User yêu cầu đẩy GitHub ngày 26/11 sau khi được báo 4 lỗi test/31 lỗi lint ngoài task; chỉ phát hành 4 file task, giữ ba file dirty có trước. Kết quả kiểm thuộc workspace; source không đổi sau kiểm tra. Kết quả push/SHA báo trong chat; lỗi chi tiết đã ghi ở WORKLOG.

## B2C-ADMIN-CLASS-EDIT-1 — Admin mở và lưu form sửa lớp

- [x] Sửa guard ba action đọc lớp/chọn giáo viên/lưu lớp để nhận super_admin, giữ teacher/academic_manager và RPC hiện có; không đổi mặc định guard giáo viên hoặc role/DB.
- [x] 34 tests mới dùng guard thật: tái hiện4lỗi admin trước sửa, đạt34/34 sau sửa; tổng64/64tests liên quan và typecheck đạt. Kiểm role khác, chưa login, inactive, lỗi quyền/stale từ RPC; không giả lập kiểm quyền DB thật.
- [x] Đã chạy cổng toàn repo: typecheck/lint file task/build Webpack đạt; full1172/1175tests,3lỗi mock điểm danh có sẵn; full lint31lỗi/2warning ngoài task. Đã ghi blocker, cổng toàn repo chưa xanh; giữ ba file dirty có trước.
- [ ] QA giao diện/deployment online sau push. User đã yêu cầu đẩy GitHub ngày26/11 sau khi được báo3lỗi test/31lint ngoài task; phạm vi phát hành6file sửa lớp/test/docs, không SQL và giữ ba file dirty có trước. Kết quả push/SHA báo trong chat.

## B2C-TUITION-PACKAGE-OVERPAYMENT-1 — Cho sửa gói thấp hơn số đã thu

- [x] DoD: lưu gói học phí với phải thu thấp hơn thu ròng; giữ phiếu thu gốc, lý do/audit, quyền và stale check; không cho thu thêm khi không còn số dư phải thu. Giữ nội dung lý do khi form lưu lỗi. User làm rõ giá tùy từng đợt: popup không gắn nhãn “Đã thu dư”, cho nhập đơn giá linh hoạt và chỉ hiển thị tổng theo giá đang nhập.
- [x] Migration forward-fix đã áp cloud qua CLI release snapshot chỉ có SQL mới; history/trigger xác minh và scoped dry-run up to date. 80/80pgTAP hồi quy và38/38tests tập trung đạt; typecheck/lint file task/build --webpack đạt.
- [x] Sau giải thích giá tùy từng đợt: bỏ thông báo thu dư, cập nhật tests/docs; chạy lại38/38tests tập trung, typecheck/lint file sửa/build --webpack đạt. Không đổi DB thêm.
- [ ] QA browser và deployment online sau push. User đã yêu cầu đẩy GitHub ngày26/11 sau khi được báo cổng toàn repo còn3lỗi mock điểm danh (1138/1141tests đạt) và31lint/2warning có sẵn ngoài task. Phạm vi phát hành11file học phí/docs/tests; giữ ba file dirty có trước. Backend đã có hiệu lực, không cần chạy lại migration; kết quả push/SHA báo trong chat.

## B2C-TUITION-INACTIVE-VISIBILITY-1 — Học phí theo trạng thái hồ sơ

- [x] Mặc định ẩn học viên đã lưu trữ và ghi danh đã nghỉ/hoàn thành/chuyển lớp ở cả admin và giáo viên; giữ bảo lưu trong nhóm hiện hành, không suy diễn trạng thái ghi danh từ trạng thái lớp.
- [x] Cho tra cứu hồ sơ cũ và tất cả ghi danh, giữ nguyên gói/phiếu thu/số dư; không nhắc tái phí hồ sơ cũ. Tổng, popup, phân trang và số chưa có gói cùng phạm vi lọc.
- [x] Migration metadata đã dry-run/push bằng CLI trong release snapshot chỉ chứa lịch sử remote và SQL mới; history/projection xác minh, scoped dry-run báo up to date. 29/29 unit/UI/server tests, typecheck, lint file task và build Webpack đạt; DB test mới rollback đạt trước/sau migration, đọc thật dưới ba tài khoản cho cùng phạm vi hiện hành/lịch sử.
- [x] Đối chiếu lại ngày24/11 theo ảnh user: ba tài khoản cùng57ghi danh hiện hành/21lịch sử,1chưa có gói hiện hành; các trường hợp nghỉ/lưu trữ, gói hiện hành/chưa thanh toán và lịch học khớp. Commit sửa ae8b09a đã push GitHub main theo yêu cầu user sau khi được báo lỗi cổng ngoài task; phạm vi phát hành chỉ bản sửa học phí.
- [ ] QA giao diện online; full lint còn 31 lỗi ngoài task, full1134/1137tests với3lỗi mock điểm danh đã có từ trước. Hai DB regression cũ lỗi quyền fixture cả trước và sau thay đổi; không sửa test/quyền để che lỗi. Repo gốc có 20 migration thiếu history cũ, không replay/repair. Chưa xác minh deployment online.

## B2C-CLASS-JOURNAL-PREVIEW-1 — Bản thử báo bài theo lớp hiện có

- [x] Hai mục Điểm danh các lớp/Báo bài các lớp; nhóm môn và lớp lấy từ dữ liệu hiện có, không tạo lớp mẫu.
- [x] Mở đúng buổi thật, giữ quyền đọc hiện hành; nhánh điểm danh dẫn về màn điểm danh hiện có.
- [x] Cô Lê/Cô Thy thử soạn, đính kèm file, lưu nháp, gửi và xem thông báo trong bộ nhớ; ghi rõ là bản thử, không ghi DB hoặc gửi thật. Super admin được thử để review.
- [ ] Cổng toàn repo:7/7tests riêng, typecheck, lint file task và build Webpack đạt; full1125/1128tests còn3lỗi mock điểm danh, full lint31lỗi ngoài task. Chưa QA UI bằng tài khoản thật. User đã được báo các lỗi và yêu cầu đẩy bản thử lên GitHub ngày2026-11-23; hai route /teacher/bao-bai và /admin/b2c/bao-bai, chưa xác minh deployment online.

## B2C-TEACHER-ACCOUNT-CREATORS-1 — 2026-11-03

- [x] Cô Lê/Cô Thy có menu Giáo viên riêng và biểu mẫu một bước để tạo tài khoản vai trò Giáo viên.
- [x] Sau khi tạo, hệ thống tự tạo hồ sơ B2C và liên kết `source_teacher_id`; giáo viên mới xuất hiện trong lựa chọn Giáo viên đứng lớp. Server chặn tạo Giáo vụ và quyền được bảo vệ bằng allowlist DB riêng.
- [x] Targeted lint, typecheck, production build và 7/7 test quyền/action đạt. User báo đã chạy SQL production.
- [ ] Chưa xác minh migration history/DB integration qua CLI vì kết nối remote lỗi. Full lint còn 1 lỗi `Date.now()` và full Vitest còn 4 lỗi geolocation/chấm công ngoài phạm vi; chưa commit/push/deploy/QA tài khoản thật.

## B2C-FULL-ACCESS-CLASS-1 — 2026-11-03

- [x] Cô Lê/Cô Thy có đủ 22 quyền B2C và quyền thao tác toàn bộ lớp trung tâm.
- [x] Hiện nút Thêm học viên trong tab Học viên; cho phép chọn/đổi giáo viên đứng lớp trong form sửa lớp.
- [x] Migration production exact-history/rollback, 19 test liên quan, typecheck và production build đạt; user yêu cầu push GitHub.


## B2C-TEACHING-ADMIN-DELETE-PREVIEW-1 — 2026-10-26

- [x] Admin Giờ dạy & Lương có Xóa buổi dạy, xác nhận/lý do và loại khỏi tổng công; giữ ảnh/lịch/điểm danh và audit.
- [x] Ảnh check-in/out hiện thumbnail, popup xem lớn; giáo viên/giáo vụ không thấy nút xóa. 7tests UI/page đạt; typecheck/build đạt. SQL02 cloud/history/integration rollback đạt; không xóa buổi thật.
- [ ] Full test/lint và QA browser/deployment; hiện vẫn lỗi chấm công có sẵn đã ghi ở task trước.


## B2C-CENTER-DELETE-1 — 2026-10-26

- [x] Bổ sung xóa Phụ huynh/Học viên/Gói học phí, mở hủy/hoàn phiếu thu theo quyền riêng; dialog xác nhận/lý do, giữ dữ liệu lịch sử.
- [x] SQL20261026000001 áp cloud, exact-history/integration rollback đạt; cấp đúng hai cô bằng admin user xác nhận và kiểm tra dưới từng account. Không xóa dữ liệu thật.
- [ ] Hoàn tất cổng kiểm tra và QA browser trước phát hành giao diện; chưa commit/push/deploy.
- User yêu cầu phát hành GitHub ngày26/10 sau khi được báo4test lỗi/1lint có sẵn ở chấm công; cho phép commit/push bản xóa hiện tại, giữ nguyên kết quả kiểm tra. QA deployment/browser vẫn chờ sau phát hành.


## B2C-CENTER-STUDENT-NAME-1 — 2026-11-03

- [x] Cô Lê/cô Thy sửa được họ tên học viên tại Học viên toàn trung tâm qua allowlist DB riêng; tên dùng chung giữa các lớp, kiểm 2–200 ký tự và stale timestamp. Giáo viên khác không tự có quyền; SQL production exact-history/rollback đạt.
- User yêu cầu phát hành GitHub ngày03/11 sau khi được báo full test còn4 lỗi geolocation/chấm công ngoài scope; cho phép commit/push bản sửa tên hiện tại, giữ nguyên kết quả kiểm tra.

## RELEASE-20261023-B2C

- [x] Đồng bộ13commit GitHub bằng fast-forward, ghép local và giữ shared invalidation/SaleWork/chấm công. Lint/typecheck/build và1099tests đạt;59file staged/secret-scan0/diff-check đạt.
- [ ] Xác minh deployment sau push và QA browser production theo quyền thật; không tạo dữ liệu học viên/phiếu thu giả trên hồ sơ thật. Kết quả commit/remote báo trong chat.
## B2C-TEACHING-MONTHLY-VIEW-1 — 2026-12-16

- [x] Giáo viên xem lịch chấm công cá nhân theo tháng, chọn ngày xem buổi, giờ vào/ra và trạng thái; giữ luồng chấm công hiện tại.
- [x] Admin giữ màn chi tiết Giờ dạy & Lương, có thêm bảng tổng hợp theo giáo viên và tháng; chỉ số lấy từ bản ghi thực tế, không tự suy vắng/đi trễ.
- [x] Không đổi schema/quyền; TypeScript, ESLint file sửa, test tập trung và build Webpack đạt.
- [ ] QA bằng tài khoản thật trên desktop/mobile sau phát hành; full lint/test toàn repo còn lỗi nền ghi trong WORKLOG.


## B2C-CENTER-STUDENT-DATA-1

- [x] Quyền riêng hai cô manage_center_student_data, menu/trang Học viên, bổ sung nguồn/referrer/SĐT/người chốt/ngày nhập học/bắt đầu/hạn phí, tìm theo lớp/GV/bé,50ghi danh/trang/count động. Không buộc điền thông tin chưa biết; check stale/phone/date/referral ở server và DB. Không mở quyền này cho các GV khác.
- [x] SQL20261023000006 cloud exact-history/rollback tests; cấp hai cô data/create_classes giữ quyền cũ, audit admin xác nhận. Cả hai đủ admissions/data/tuition/parents/add_student/create_class,58HV60ghi danh thật. Lint/typecheck/build và1056tests đạt, không sửa dữ liệu học viên thật.
- [ ] QA thực tế hai cô sau F5 local; chưa commit/push/deploy online. Dry-run4remote-only20261021 cũ chưa xử lý ngoài scope.

## B2C-TEACHER-PARENTS-ALL-1

- [x] Mọi giáo viên B2C active có menu Phụ huynh, thêm/sửa SĐT/Zalo/email/liên kết con; danh sách/tổng động, không cố định33, tự áp dụng GV/hồ sơ mới. Server/RPC guard và projection an toàn, không mở raw-table/học phí.
- [x] SQL20261023000005 cloud exact-history/integration rollback;9tài khoản active allowed. Test55→56PH/phân trang50, lint/typecheck/build và1052tests đạt. Liên hệ thật giữ nguyên.
- [ ] QA thực tế sau F5 local; chưa commit/push/deploy online. Dry-run còn4remote-only20261021 như trước.

## B2C-TEACHER-ENROLLMENT-ALL-1

- [x] Mọi giáo viên liên kết B2C active được thêm học viên và ghi danh, gồm tài khoản mới; nút tại Lớp của tôi, chọn lớp mở/tạo mới/chọn hồ sơ cũ. Server guard/RPC giữ kiểm capacity/status/retry/actor, không mở quyền học phí hoặc B2B-only.
- [x] SQL20261023000004 cloud exact-history/integration rollback;9tài khoản thật allowed. Lint/typecheck/build và1047tests đạt. Không tạo học viên thật.
- [ ] QA thực tế trên local sau F5; chưa commit/push/deploy online. Dry-run còn4remote-only20261021 như trước.

## B2C-CENTER-TUITION-TEACHERS-1

- [x] Quyền riêng manage_center_tuition cho hai cô, phụ thuộc view_tuition/edit_tuition/collect_tuition; menu desktop/mobile và /teacher/tuition, projection riêng đủ60ghi danh, nhập gói/phiếu thu bằng forms cũ. Không cấp quyền hủy/hoàn hoặc quản lý lớp/học viên khác.
- [x] SQL20261023000003 cloud exact-history/integration rollback, cấp quyền/audit giữ quyền cũ; hai cô allowed=true,total60. Lint/typecheck/build và1044tests đạt. Không tạo dữ liệu tiền thật.
- [ ] QA browser hai tài khoản nhập số liệu thực tế sau F5 local; chưa commit/push/deploy online. Dry-run4remote-only20261021 cũ, không repair/replay.

## B2C-ADMISSIONS-DELETE-1

- [x] Nút X cho Pipeline/Danh sách, xác nhận tên khách; server/RPC/RLS bảo vệ, lưu trữ với actor thật và giữ nhật ký. SQL20261023000002 cloud exact-history/integration rollback đạt; lint/typecheck/build và1040tests đạt. Không xóa khách thật.
- [ ] QA thao tác thực tế sau F5 local; chưa commit/push/deploy online. Dry-run còn4remote-only migration20261021 như trước.

## B2C-ADMISSIONS-TEACHERS-1

- [x] Quyền Tuyển sinh riêng manage_admissions; menu desktop/mobile, trang giáo viên dùng chung pipeline Lead → Đã tư vấn → Học thử → Đặt cọc → Ghi danh. Guard server/RLS, mặc định tắt, thu hồi/khóa hiệu lực ngay.
- [x] SQL20261023000001 cloud exact-history/integration rollback; cấp đúng cô Lê/cô Thy, giữ quyền cũ, audit admin user xác nhận; cả hai đọc được 1 khách hiện có. Lint/typecheck/build và1037tests đạt.
- [ ] QA giao diện hai tài khoản sau khi phát hành code; chưa commit/push/deploy. Dry-run còn remote-only4migration20261021, không repair/replay.

## B2C-TEACHER-SAVE-VISIBILITY-1

- [x] Rà toàn bộ8tài khoản B2C và19lớp active trên cloud: account/profile active, liên kết đúng giáo viên, không lớp mồ côi; kiểm tra6nhóm dữ liệu dưới authenticated identity từng giáo viên, không ghi dữ liệu thật.
- [x] Chuẩn hóa invalidation cả admin/teacher sau lưu thành công: lớp/học viên, lịch/buổi học, điểm danh/nhận xét, nhận xét tháng/điểm, học phí/phiếu thu và chấm công. Không thêm gửi/duyệt, không đổi quyền thật, không realtime/polling.
- [x] 11ca DB rollback chứng minh admin đọc dữ liệu giáo viên đã lưu (cả draft tháng), giữ attribution/phân quyền.22unit kiểm tra11luồng lưu thành công/thất bại. Kiểm tra phát hành ghi tại WORKLOG.
- [ ] QA trên website sau phát hành; quyền nhập điểm kiểm tra của8GV hiện chưa được cấp, giữ nguyên cấu hình admin.

## B2C-WEEKLY-CHECKIN-2

- [x] Lịch tuần hôm nay có giờ hợp lệ tự hiện chấm công; buổi theo ngày ưu tiên, gồm hủy. Chỉ tạo buổi khi giáo viên mở check-in; giữ ảnh/quyền/giá null, khóa và unique chống trùng.
- [x] Check-in cùng ngày từ 15 phút trước giờ bắt đầu đến trước giờ kết thúc; UI tự mở/khóa và DB chặn ngoài giờ. Check-out sau giờ kết thúc đến hết ngày; giữ retry ảnh đã ghi nhận.
- [ ] Hoàn tất kiểm tra và phát hành; kết quả tại WORKLOG. Camera điện thoại thật chưa xác minh.
- User cho phép push ngày2026-10-21 sau khi đã được thông báo full suite còn11ca lỗi; ngoại lệ release này không thay kết quả test. Camera/deploy online vẫn cần xác minh riêng.

## B2C-UNPRICED-CHECKIN-1

- [x] Cho tạo/liên kết buổi chấm công khi đơn giá null; thẻ hôm nay trước bộ lọc tháng, nút mở/check-in/out, kiểm quyền/phân công/ngày/hủy/trùng và retry tại DB. Đủ ảnh tính giờ, tiền chờ đơn giá/cảnh báo tổng tháng; manager cập nhật riêng buổi còn thiếu có audit. SQL06 cloud exact-history; pgTAP28/28, Vitest950/950, lint/build đạt.
- [ ] B2C-UNPRICED-CHECKIN-1-QA: browser cole check-in/out với ảnh thực và quản lý nhập giá thực; chưa commit/push/deploy. Lint/typecheck/build đạt,950/950 unit tests,28/28 DB assertions.

## B2C-OCCUPANCY-PROGRESS-1

- [x] Giữ nguyên sĩ số7/15; thêm progress/%/chỗ còn ở Tổng quan,danh sách lớp,popup/trang lớp B2C. Tính từ chính số đang hiển thị, không đổi dữ liệu/logic sĩ số; xử lý0capacity/vượt,accessibility. Lint/typecheck/build đạt,947/947tests,manual math7/15/full/overflow đúng.
- [ ] B2C-OCCUPANCY-PROGRESS-1-QA: đối chiếu browser số/thanh trên desktop/mobile; chưa commit/push/deploy.

## B2C-TEACHER-ATTENDANCE-ENTRY-1

- [x] Menu Điểm danh hiện buổi B2C hôm nay theo quyền/phân công, loại hủy; link đúng class/meeting/tab attendance. Dashboard có lối vào trực tiếp; không đổi RPC/quyền/ghi điểm danh/B2B; không tự tạo buổi. Lint/typecheck/build đạt,947/947tests (6 mới); cloud read-only cole/workspace5HV đúng.
- [ ] B2C-TEACHER-ATTENDANCE-ENTRY-1-QA: browser cole mở và lưu điểm danh nghiệp vụ thực tế; chưa commit/push/deploy.

## B2C-PERMISSION-SUCCESS-1

- [x] Lưu phân quyền thành công hiện toast top-center4500ms, bỏ dòng chữ chìm cuối trang; không báo thành công khi save lỗi. Giữ quyền/luồng lưu và embedded/dialog; lint/typecheck/build đạt,941/941tests.
- [ ] B2C-PERMISSION-SUCCESS-1-QA: kiểm tra browser khi user lưu thay đổi quyền thực tế; chưa commit/push/deploy.

## TEACHER-CHECKIN-LABEL-1

- [x] Đổi nhãn giao diện giáo viên thành Chấm công, không B2C; giữ route/quyền/chức năng và nhãn quản lý. Lint/typecheck/build đạt,941/941tests; chưa QA browser/commit/push/deploy.

## B2C-TEACHER-TIMETABLE-1

- [x] Menu/trang Thời khóa biểu GV B2C, chọn GV/tất cả, lịch tuần dạng bảng giờ×T2–CN; giờ riêng theo thứ, link lớp, chỉ rõ thiếu lịch và trùng giờ, đọc manager/RLS có phân trang. Không ngày/DB/logo/B2B; lint/typecheck/build đạt,941/941tests (9 mới), route unauth307 đúng.
- [ ] B2C-TEACHER-TIMETABLE-1-QA: đối chiếu browser/mobile bằng manager thật; chưa commit/push/deploy.

## B2C-WEEKDAY-TIMES-1

- [x] Form giờ riêng từng thứ, prefill/roundtrip và grid đúng thứ; tương thích giờ chung cũ, không tự đoán giờ chưa rõ/không sinh ngày. Server validate, lưu atomically trong trường mô tả sẵn có với timestamp/RLS. Lint/typecheck/build đạt,932/932fulltests và17targeted bản cuối; không DB schema/logo/B2B.
- [ ] B2C-WEEKDAY-TIMES-1-QA: nhập giờ thực tế T4/T6 của Teen3 và đối chiếu browser; chưa commit/push/deploy.

## B2C-WEEKLY-GRID-1

- [x] Lưới T2–CN, thẻ giờ/GV đúng thứ từ Sheet, không gán ngày hoặc số buổi; cuộn ngang trên mobile, giữ nút sửa lịch tuần. Không DB/logo/B2B; lint/typecheck/build đạt,928/928tests (2UItests mới).
- [ ] B2C-WEEKLY-GRID-1-QA: đối chiếu trực quan bằng tài khoản thật/mobile; chưa commit/push/deploy.

## B2C-WEEKLY-FOCUS-1

- [x] Mặc định tab Lịch học tập trung lịch tuần; buổi theo ngày/nút sinh/sửa/phân trang nằm trong phần tùy chọn thu gọn. Không xóa dữ liệu; lint/typecheck/build đạt,926/926tests.
- [ ] B2C-WEEKLY-FOCUS-1-QA: kiểm tra mở/đóng bằng tài khoản thật; chưa commit/push/deploy.

## B2C-WEEKLY-EDIT-1

- [x] Manager mở tab Lịch học → Sửa lịch học hằng tuần, prefill Sheet; sửa GV/thứ/giờ không cần ngày. Server/RLS và optimistic timestamp, không tạo/đổi buổi theo ngày; lint/typecheck/build đạt,926/926tests (11 mới gồm schema/action/component). Không migration/B2B/logo/mã học viên.
- [ ] B2C-WEEKLY-EDIT-1-QA: manager kiểm tra lưu trên dữ liệu thật, popup/trang lớp; chưa commit/push/deploy.

## B2C-WEEKLY-INFO-1

- [x] Tab Lịch học luôn hiện giáo viên/thứ/giờ từ thông tin lớp dù chưa có ngày bắt đầu/kết thúc; tách phần buổi theo ngày, trạng thái rỗng không phủ nhận lịch tuần. Không DB hoặc sinh lịch; lint/typecheck/build đạt,915/915tests.
- [ ] B2C-WEEKLY-INFO-1-QA: đối chiếu popup/trang lớp bằng tài khoản thật; chưa commit/push/deploy.

## B2C-SCHEDULE-WEEKDAY-1

- [x] Hiển thị thứ tiếng Việt theo ngày/giờ VN của buổi học; lịch tuần và giáo viên hiện rõ trong thông tin lớp cả trang/popup. Không đổi dữ liệu/lịch/logo/B2B; lint/typecheck/build đạt,915/915tests và formatter/biên ngày VN đúng.
- [ ] B2C-SCHEDULE-WEEKDAY-1-QA: kiểm tra browser bằng tài khoản thật; chưa commit/push/deploy.

## B2C-TODAY-DESIGN-1

- [x] Thẻ thống kê màu/icon, bảng công việc/avatar chữ cái, bộ lọc/tìm kiếm/hạn xử lý theo ảnh; giữ logo gốc/mã học viên/B2B, không DB; lint/typecheck/build đạt,915/915tests. Dùng bảng chung cuộn ngang/ghim định danh, giờ cập nhật từ server.
- [ ] B2C-TODAY-DESIGN-1-QA: đối chiếu desktop/mobile với ảnh bằng tài khoản thật; chưa commit/push/deploy.

## TODAY-TASKS-1 — Danh sách việc cần xử lý hôm nay

- [x] DoD: manager-only/RLS; 4 nhóm B2C gọi lại, hạn học phí, lớp kết thúc trong 14 ngày, thiếu điểm danh; ngày VN, loại hủy/hoàn tất; liên kết xử lý, lọc nhóm/tìm kiếm, lỗi không giả rỗng; kiểm tra domain và lint/typecheck/test/build. Ghi rõ phạm vi chỉ B2C. Không migration hoặc gửi tin tự động. Lint/typecheck/build đạt, Vitest915/915; HTTP chưa đăng nhập redirect đúng.
- [ ] TODAY-TASKS-1-QA: đối chiếu dữ liệu thật bằng admin/giáo vụ và kiểm tra browser/mobile; chưa commit/push/deploy.

## B2C-STUDENT-SESSIONS-1

- [x] Tổng hợp đã học (có mặt/đi muộn/học bù), nghỉ, học bù và còn lại theo ghi danh; loại buổi hủy/tương lai, bảo toàn phân quyền, UI lớp admin/teacher và kiểm tra DB/unit/build. SQL05 cloud/history exact verify; 13DB/903unit tests đạt; lint/typecheck/build đạt. Chưa QA browser/commit/push/deploy.

## TEACHER-EMPLOYMENT-LABELS-1 — Nhãn Fulltime/Part-time

- [x] DoD: thống nhất nhãn form, bảng và xuất Excel giáo viên B2C/chung; giữ giá trị lưu và cách tính lương; chạy checks repo. Lint/typecheck/build đạt; 900/900 tests đạt. Chưa QA browser độc lập hoặc commit/push/deploy.

## B2C-CLASS-END-DATE-1 — Ngày kết thúc khóa học

- [x] DoD: nullable end_date của lớp, validation UI/server/DB; thêm/sửa và chi tiết manager/teacher theo quyền cũ; lớp cũ null, không suy từ tuition/schedule; test mới+hồi quy, áp cloud và lint/typecheck/test/build. SQL04 exact-history verify, 20 DB assertions và 900/900 tests đạt. Chưa QA browser/commit/push/deploy.

## B2C-REQUIRED-LABELS-1 — Dấu bắt buộc màu đỏ

- [x] Trường required trong form Thêm học viên có * đỏ; trường tùy chọn không ghi chú văn bản; giữ validation/quyền/dữ liệu. Không DB; lint/typecheck/build exit0, Vitest894/894. Chưa QA browser/commit/push/deploy.

## B2C-GUARDIAN-ZALO-1 — Số Zalo phụ huynh tùy chọn

- [x] Form thêm hồ sơ mới có Zalo không bắt buộc; rỗng null, không tự lấy SĐT liên hệ, validation server/DB, lưu atomic cùng hồ sơ; hiển thị/export. SQL20261016000003 cloud/history exact verify, pgTAP9 mới+32hồi quy, Vitest894/894, lint/typecheck/build exit0. Chưa QA browser/commit/push/deploy.

## B2C-STUDENT-ADD-ENTRY-1 — Thêm ngay trang Học viên tổng

- [x] Nút cạnh tiêu đề Danh sách học viên; chọn lớp trong cùng dialog, dùng luồng mới/có sẵn hiện có; giữ nút cũ; chọn lại lớp xóa lựa chọn hồ sơ cũ, không gửi thiếu lớp. Không DB; lint/typecheck/build exit0, Vitest892/892 (2UI mới). Chưa QA browser/commit/push/deploy.

## B2C-ADD-STUDENT-ENTRY-1 — Nút thêm ngay danh sách lớp

- [x] Nút có nhãn trên dòng lớp còn nhận ghi danh, cột thao tác cố định; click popup thêm không kích hoạt popup chi tiết lớp; dùng luồng/quyền cũ. Không DB; lint/typecheck/build exit0, Vitest890/890. Chưa QA browser/commit/push/deploy.

## B2C-ADD-STUDENT-1 — Thêm học viên/ghi danh trong lớp

- [x] Nút ở popup/trang lớp; tạo hồ sơ hoặc tìm/chọn hồ sơ có sẵn, ghi danh atomic; DB kiểm manager/class/student/date/seat, unique class/student và request/payload retry; audit actor; refresh học viên/lớp/học phí. SQL20261016000002 cloud/history exact verify, pgTAP32/32; Vitest890/890 (10 mới); lint/typecheck/build exit0.
- [ ] `B2C-ADD-STUDENT-1-QA`: QA độc lập browser/mobile và phát hành code; dry-run vẫn16 history gaps cũ ngoài scope.

## TEACHER-ACCOUNT-MANAGEMENT-1 — Admin quản lý tài khoản giáo viên

- [x] Admin xem đúng tài khoản liên kết giáo viên; đặt mật khẩu mới có xác nhận; server gác super_admin và resolve target qua RLS; chỉ đổi password, giữ username/role/is_active; báo hồ sơ B2C chưa liên kết; audit không chứa mật khẩu.14 test mới (server9/UI5), full Vitest880/880, lint/typecheck/build exit0; không migration.
- [x] `B2C-TEACHER-OPERATIONS-1`: Cô Lê/Cô Thy xem danh sách + username, đặt lại mật khẩu cho role teacher và xem toàn bộ lớp B2C; người khác fail-closed. Không lưu/hiện mật khẩu cũ.
- [ ] `TEACHER-ACCOUNT-MANAGEMENT-1-QA`: QA browser độc lập bằng tài khoản thử; phát hành code khi user yêu cầu.

## B2C-TUITION-CORRECTIONS-1 — Hủy thu, hoàn tiền, điều chỉnh

- [x] Manager-only; giữ chứng từ gốc; hoàn từng phần không vượt số thực nhận; lý do bắt buộc; điều chỉnh không thấp hơn thu ròng; khóa gói/retry/stale; số dư đồng nhất trang học phí/lớp/chỉ số GV; lịch sử actor/thời gian. SQL20261016000001 cloud/history khớp; pgTAP118/118 và integration phân quyền; Vitest866/866; lint/typecheck/build exit0.
- [ ] `B2C-TUITION-CORRECTIONS-1-QA`: QA độc lập browser/mobile và phát hành code. Dry-run vẫn16 history gaps cũ ngoài scope, không repair/replay.

## LISTENING-LESSON-4-1 — Bài4 phương hướng/địa điểm

- [x] Nhập9audio từ ZIP user, ghép đúng trang2/4/5/6/7/25/26/29/30 trong Word42trang; giữ chữ Hán/pinyin/hình, routesB4/root và audio whitelist chính xác, Bài3 giữ22. Lint/typecheck/build exit0, Vitest858/858; Edge phát thật9audio/speed/ảnh/nav/mobile390/0pageerror đạt. Chưa commit/push.

## LISTENING-LESSON-INDEX-1 — Danh sách bài nghe

- [x] /nghe hiện chọn Bài3–Thời gian; bấm mở22audio cũ tại /nghe/bai-3. Trang audio giữ URL/back về Bài3; shell tổng quát ở trang chọn bài. Chưa tạo bài khác. Lint/typecheck/build exit0, Vitest854/854; localhost3route200, root0audio-link/Bài3đủ22/backđúng. Chưa commit/push.

## B2C-PERMISSIONS-NAV-1 — Menu trái Phân quyền

- [x] Mục Phân quyền nằm sau Nhật ký thay đổi trong menu B2C desktop/mobile, mở trang /admin/b2c/permissions với bộ chọn quyền trực tiếp. Bỏ nút header cũ; giữ kiểm manager/server/DB. Lint/typecheck/build exit0, Vitest854/854. Chưa commit/push.

## B2C-TEACHER-PERMISSIONS-1 — Phân quyền giáo viên B2C

- [x] Phân quyền tại admin B2C/Giáo viên,15 checkbox/tài khoản cũ, tách xem/sửa/thu, dependency/version/audit; teacher UI+server/DB, chỉ lớp phân công, lớp mới tự phân công. Mặc định6 quyền cũ. Lint/typecheck/build exit0, Vitest854/854. User duyệt production; SQL20261015000001 đã áp/history, verify kết nối mới SQL khớp và2 bảng RLS; integration fixture rollback6 nhóm đạt. Chưa QA browser/commit/push code; dry-run còn16 history gaps ngoài scope, không replay/repair.

## B2C-CLASS-POPUP-TABS-1 — Các mục chi tiết trong popup

- [x] Năm mục Học viên/Lịch học/Điểm danh/Học phí/Nhận xét chuyển nội dung trong cùng popup; tìm kiếm/phân trang/chọn buổi không điều hướng trang. Dùng chung nội dung với trang riêng; server kiểm manager/RLS và bộ lọc, tải lại mục sau lưu; xử lý lỗi/tải chậm/đổi tab nhanh. Lint/typecheck/build exit0, full Vitest845/845 + popup6/6 bản cuối. Chưa QA trình duyệt.

## B2C-CLASS-ROW-CLICK-1 — Bấm dòng xem lớp

- [x] Bấm ô bất kỳ trong dòng danh sách lớp mở chi tiết giống nút mắt; giữ nút tên/mắt dùng bàn phím và tránh xử lý click hai lần. Hover/focus làm nổi dòng; lint/typecheck/build exit0, Vitest843/843. Chưa QA trình duyệt.

## B2C-SOURCE-TIKTOK-ICONS-1 — Bổ sung nguồn TikTok và icon nguồn khách

- [x] Tiêu đề "Nguồn khách" thêm icon con người (Users); các thẻ nguồn có icon sinh động: Facebook, Zalo, TikTok, Giới thiệu, Walk-in, Trường học, Khác, Chưa xác định. Bổ sung nguồn TikTok vào danh sách nguồn, nhãn, Zod schema, ràng buộc CSDL (migration 16) và đồng bộ bảng màu. Lint/typecheck/build exit 0, Vitest 843/843.

## RELEASE-20261014-B — Phát hành thay đổi đã hoàn thành

- [ ] Theo yêu cầu user ngày14/10: kiểm tra lint/typecheck/full test/build, rà secret, commit/push main B2C/teacher/XKLĐ đã hoàn thành; giữ riêng .env.example bị xóa nội dung ngoài scope. Xác minh HEAD trùng origin/main và báo SHA trong chat; không suy ra deployment thành công từ git push.

## CLASS-BACK-BUTTON-1 — Nút trở lại chi tiết lớp

- [x] BackLink dùng chung: ô44×44px bo góc12px, nền xanh50/viền xanh200/shadow, hover xanh đậm-trắng, keyboard focus rõ/dark variants; nhãn điểm đến và aria-label. Áp teacher B2C/B2B class detail và admin B2C class detail, giữ href. Lint/typecheck/build exit0, Vitest832/832, Edge3121 mobile44×44 và back đúng danh sách; không DB/quyền mới, chưa phát hành online.


## TEACHER-HOME-REDESIGN-1 — Dashboard theo ảnh, giữ logo cũ

- [x] Hôm nay: nền xanh nhẹ, greeting/ngày VN,4 KPI dữ liệu thật,4 thẻ lớp B2C ngang ở desktop, timeline và panel công việc/empty states theo mẫu. Giữ logo/file logopolymind.png, quyền và nguồn dữ liệu. Nêu scope B2B cho các chỉ số chưa có nguồn B2C; không bịa delta. Header search hoạt động theo mã/tên lớp được phân công. Lint/typecheck/build exit0, Vitest832/832, Edge3120 desktop1672/mobile390/360/search/logo/nav đạt,0pageerror, fixtures dọn sạch. Chưa commit/push/deploy; chờ QA độc lập.


## B2C-STRUCTURED-SCHEDULE-1 — Lịch có cấu trúc/sinh buổi

- [x] Form nhiều thứ/giờ/phòng tùy chọn/date-range/preview, lưu rule+generate nguyên tử, unique retries/no resurrect, chặn class/room overlap kể cả concurrent, actor/history, RLS/server guards. Manager list+edit phòng/hủy, teacher room+actual-today/fallback suppression. SQL15 cloud/history, pgTAP98/98 gồm35 mới, Vitest830/830 (137files), lint/typecheck/build exit0. Edge3117 form/create4/repeat0skip4/room rollback/concurrent1winner/teacherToday+cancel/deny/mobile đạt,0pageerror; fixtures dọn sạch. Chưa phát hành online, chờ QA độc lập.


## B2C-ICON-COLORS-1 — Màu icon B2C và giáo viên

- [x] Menu desktop/mobile B2C và giáo viên có nền pastel theo nhóm chức năng; mục active icon trắng trên xanh. Tổng quan có KPI nhiều màu, lớp giáo viên thêm ô icon sách, icon tìm/xem/sửa/lịch sử có màu thống nhất xuyên B2C. Giữ icon trắng trên nút màu, không đổi quyền/dữ liệu. Lint/typecheck/build exit0, Vitest818/818; chưa phát hành online, chờ QA độc lập.

## B2C-TEACHER-TODAY-1 — Lịch tuần trên Hôm nay

- [x] Lấy lớp B2C đã được phân công qua RPC hiện hữu; lọc đúng thứ/ngày Việt Nam, active và ngày khai giảng. Hiện giờ/tên/mã/sĩ số/link lịch lớp trong Lịch dạy hôm nay, cộng vào tổng; nhãn lịch tuần dự kiến, không sinh attendance/payroll. Mỗi lớp một dòng dù chuỗi lặp thứ. Unit regression thứ Tư, ranh UTC, CN, ngày khai giảng/trạng thái và dữ liệu sai. Lint/typecheck/build exit0, Vitest818/818; không đổi DB/quyền. Edge production3114: đăng nhập, lịch hôm nay đúng1lần/giờ, link/roster/lịch/nhận xét, IDOR/mobile đạt,0pageerror; fixtures dọn sạch. Chưa phát hành online, chờ QA độc lập.

## B2C-TEACHER-VISIBILITY-1 — Lớp B2C của giáo viên

- [x] Sửa lớp giáo viên chỉ đọc B2B: phân công B2C theo FK tài khoản, backfill khớp duy nhất; hiện trên /teacher và /teacher/classes, mở roster/lịch/nhận xét, tìm/page25. Fail closed lớp khác/khóa tài khoản/teacher inactive, không cấp học phí hoặc raw-table access. SQL14 cloud; pgTAP23/23, Vitest813/813, lint/typecheck/build exit0. Edge login/roster/search/lịch/nhận xét/IDOR/mobile0overflow/0pageerror; dữ liệu thử dọn sạch. Cô Lê thực tế4 lớp/15 ghi danh đọc được dưới quyền thật. Chưa commit/push/deploy; QA độc lập chưa làm.

## B2C-TUITION-1 — Học phí và phiếu thu

- [x] Gói theo ghi danh: số buổi, đơn giá, chiết khấu VNĐ/lý do, tổng phải thu. Phiếu thu nhiều đợt: ngày/tiền/TM-CK/người thu; công nợ, idempotency DB, chặn thu vượt và giảm tổng dưới số đã thu. Manager/RLS, tìm kiếm/phân trang, dùng lại validation và tiền tệ B2B. SQL 10/11 đã áp, pgTAP 17/17; lint/typecheck/build exit 0, Vitest 710/710. Chưa kiểm tra trực quan bằng manager/tải đồng thời.

## B2C-PARENTS-1 — Menu quản lý phụ huynh

- [x] Menu Phụ huynh riêng B2C, backfill tên/quan hệ với con từ dữ liệu cũ, tên/SĐT/Zalo/quan hệ, một phụ huynh nhiều con; thêm/sửa nguyên tử manager/RLS, tìm kiếm/phân trang server; học viên đọc phụ huynh từ liên kết mới. SQL đã áp (33 hồ sơ), pgTAP 7/7, API relation 200; lint/typecheck/build exit 0, Vitest 702/702. Chưa kiểm tra trực quan bằng manager. Không đổi VCB.

## B2C-SCALE-1 — Pipeline dữ liệu lớn

- [x] Phân trang DB 20/cột, chế độ danh sách 50/trang; lọc/tìm kiếm server; lịch hẹn latest cho trang hiện tại; RLS/manager; index. SQL đã áp, pgTAP 8/8; fixture rollback 5.000 lead/25.000 log đã đo 695 ms list/204 ms stage. Lint/typecheck/build exit 0, Vitest 699/699. Chỉ pipeline B2C, chưa đo giao diện/tải đồng thời.

## B2C-CARE-1 — Nhật ký chăm sóc tuyển sinh

- [x] Nút trên lead mở popup lịch sử và thêm gọi/nhắn, ngày liên hệ/người phụ trách/nội dung/ngày hẹn; phân trang 20; hẹn mới nhất trên thẻ; manager/RLS/actor thật, không ghi đè/xóa lịch sử. SQL đã áp, pgTAP 6/6; lint/typecheck/build exit 0, Vitest 699/699. Chưa kiểm tra trực quan bằng manager. Chỉ B2C.

## B2C-PIPELINE-1 — Pipeline tuyển sinh trung tâm

- [x] Menu Tuyển sinh; pipeline 6 giai đoạn, thêm/sửa khách, tìm kiếm/lọc chương trình, lý do thất bại bắt buộc; manager/RLS/attribution; chỉ B2C. SQL đã áp, pgTAP 7/7; lint/typecheck/build exit 0, Vitest 696/696. Chưa kiểm tra trực quan bằng manager. Đặt cọc/Ghi danh là trạng thái theo dõi, chưa tích hợp thu tiền/xếp lớp.

## B2C-GOAL-1 — Mục tiêu học

- [x] Mục tiêu học theo ghi danh B2C, chứng chỉ có tên/cấp độ bắt buộc; form cây bút, cột danh sách, server/DB validation. SQL đã áp; pgTAP 4/4 + 9/9; lint/typecheck/build exit 0, Vitest 688/688. Chưa kiểm tra giao diện bằng manager. Không đổi VCB.

## B2C-SOURCE-POPUP-1 — Danh sách theo nguồn

- [x] Thẻ nguồn khách mở popup danh sách học viên duy nhất theo nguồn; mã/tên/SĐT/tên giới thiệu; phân trang 50; xử lý tải/lỗi/trống; quyền manager và RLS. Không đổi SQL/VCB. Lint/typecheck/build exit 0, Vitest 687/687. Chưa kiểm tra trực quan bằng manager.

## B2C-SOURCE-OVERVIEW-1 — Tổng quan nguồn khách

- [x] Tổng quan B2C hiển thị số hồ sơ/tỷ lệ của sáu nguồn và Chưa xác định; mỗi học viên một lần, count exact trên hồ sơ. Không đổi SQL/VCB. Lint/typecheck/build exit 0, Vitest 687/687; API tổng 58. Chưa kiểm tra giao diện bằng manager.

## B2C-SOURCE-1 — Nguồn khách

- [x] Sáu nguồn khách trên hồ sơ B2C, tên giới thiệu bắt buộc khi chọn Giới thiệu; cột danh sách và form cây bút; server/DB validation; nguồn cũ chưa xác định; VCB không đổi. SQL đã áp, pgTAP 5/5 + 9/9, lint/typecheck/build exit 0, Vitest 687/687. Chưa kiểm tra giao diện bằng manager.

## B2C-VALIDATION-1 — Kiểm tra ghi danh admin/giáo vụ

- [x] Form cây bút sửa ghi danh yêu cầu SĐT 10 số, người chốt, ngày nhập học, chương trình; kiểm tra thứ tự ngày học phí; server + RPC manager/RLS, lưu nguyên tử. SQL đã áp, pgTAP 9/9; lint/typecheck/build exit 0, Vitest 686/686. Chưa kiểm tra giao diện bằng manager. Không đổi VCB.

> **Sổ cái công việc — nguồn sự thật về "còn phải làm gì".**
> File này **gần như bất biến**: task chỉ được thêm, không xóa. Trạng thái động (ai đang làm, làm tới đâu) nằm ở [`WORKLOG.md`](../WORKLOG.md).
>
> **Claude và Codex dùng chung file này.** Không chia cứng "Claude làm phase nào, Codex làm phase nào" — session nào hết token thì session sau đọc `WORKLOG.md` → thấy task ID tiếp theo → làm tiếp. Task được thiết kế đủ nhỏ để **một session làm xong một task**.

---

## Cách dùng (bắt buộc — cả Claude lẫn Codex)

1. Đọc `WORKLOG.md` → mục **VIỆC TIẾP THEO** → lấy task ID (vd `P2-T11`).
2. **Claim task**: ghi vào `WORKLOG.md` → `TRẠNG THÁI HIỆN TẠI`: `P2-T11 — đang làm — Claude — <ngày>`.
3. Làm **đúng phạm vi task đó**. Không đụng file ngoài scope. Không "tiện tay sửa luôn" thứ khác — sẽ giẫm chân agent kia.
4. Xong: chạy đủ **Definition of Done** của task → cập nhật `WORKLOG.md` (trạng thái, nhật ký, next action) → bàn giao thay đổi để **user tự review và commit**. Agent không tự chạy `git commit`.
5. Không xong: ghi **blocker thật** vào `WORKLOG.md`, để task ở trạng thái `đang dở`, mô tả chính xác đang dở ở đâu.

**Ba điều tuyệt đối không được làm:**

- ❌ Ghi "pass / done / verified / deployed" khi **chưa chạy thật**.
- ❌ Sửa test cho nó xanh thay vì sửa code.
- ❌ Ghi đè thay đổi của agent kia ở file ngoài scope task của mình.

**Ký hiệu trạng thái:** `☐` chưa làm · `◐` đang dở · `☑` xong (đã chạy DoD) · `⛔` blocked

## B2C-STUDENT-COUNT-1 — Số học viên trên trang nhóm chương trình

- [x] `B2C-STUDENT-DASHBOARD-1`: trang Học viên theo ảnh mẫu, bốn KPI/popup, biểu đồ tình trạng/nguồn theo năm, bảng gọn lọc/chọn/phân trang/Excel và xem chi tiết/sửa ghi danh cũ. Tổng học viên duy nhất, hồ sơ chưa ghi danh vẫn hiện, hạn học phí 30 ngày theo Việt Nam. Vitest 747/747, lint/typecheck/build exit 0; preview Edge dữ liệu mẫu desktop/mobile, bốn popup/Escape/focus và Excel 10 dòng đã chọn đạt. Chưa kiểm tra tích hợp bằng manager thật.

### B2C-IDENTITY-1 — Mã học viên và trạng thái theo ghi danh

- [x] Mã học viên B2C duy nhất, không đổi mã, hiện/tìm kiếm trên danh sách; trạng thái/lý do theo ghi danh, giữ thông tin cũ; không đổi VCB. SQL đã commit; pgTAP 7/7; lint/typecheck/build exit 0, Vitest 675/675. Chưa kiểm tra giao diện bằng manager.

- [x] Trang `/admin/b2c` hiển thị tổng số học viên từ `b2c_students` và số học viên duy nhất theo chương trình từ ghi danh; không đếm trùng nhiều lớp trong cùng chương trình; lint/typecheck/build exit 0, Vitest 666/666.

## B2C-STUDENT-STATUS-1 — Trạng thái học viên trung tâm

- [ ] ◐ Code và SQL sẵn sàng: bảng học viên B2C có 6 trạng thái và lý do nghỉ tùy chọn, sửa bởi manager qua RLS; đồng bộ các lớp của học viên. Lint/typecheck/build exit 0, Vitest 675/675. Chờ user chạy SQL và kiểm tra giao diện; pgTAP chưa chạy vì Docker không hoạt động. Không thay đổi VCB.

## B2C-REPORT-1 — Báo cáo hoạt động tháng trung tâm

- [x] `B2C-CHANGE-HISTORY-1`: nhật ký tạo/sửa/xóa ghi danh/gói học phí/phiếu thu từ trigger DB, actor thật và snapshot trước/sau/context, không log trùng no-op/retry; app không sửa/xóa/giả log. Super-admin-only theo D-2, menu/link học viên/học phí, lọc và phân trang 30. SQL06 áp/history xác minh, pgTAP24/24; lint/typecheck/build exit0, Vitest760/760. Chưa kiểm tra trực quan bằng manager thật.

- [x] `B2C-FINANCE-2`: tách lương GV/NV văn phòng, giữ tổng cũ không tự phân loại; Marketing nhập rõ; hòa vốn ước tính báo cáo tháng trên Tổng quan với lý do khi thiếu dữ liệu. Migration 05 áp cloud/history xác minh, pgTAP 14/14, lint/typecheck/build exit 0, Vitest 754/754.
- [x] `B2C-CERTIFICATE-RESULTS-1`: loại/cấp độ/điểm/ngàythi theo hồ sơHV, chọnmarketing/lọc/exportExcel6cột, history/archive. DoD: manager-only/RLS, duplicate/stale/retry/atomic history, scoretext đúngthang, ngày thực tế; export ép approvedactive/limit/projection; SQLcloud exact-history, lint/typecheck/test/build đạt.
- [x] `B2C-MONTHLY-COMMENTS-1`: mẫu nhận xét6mục/HV-lớp-tháng, nháp/hoàn tất/lịch sử; chọn phụ huynh/copyZalo/mailto/xác nhận gửi thủ công, snapshot và redaction quyền. DoD: đủmẫu/stale/retry/atomic history; copy/mailto không tính đãgửi, parent đúng liên kết/email riêng; RLS/permission tests, migrationcloud exact-history, lint/typecheck/test/build đạt.
- [x] `B2C-ASSESSMENTS-1`: tab Kiểm tra ở popup/trang lớp admin/teacher, giữa kỳ/cuối kỳ/ngày/thang điểm, điểm/nhận xét/lịch sử. DoD: phân quyền opt-in và đúng lớp; null khác0, giới hạn điểm/ngày, sửa có lý do/stale/retry/atomic history; phân trang bài/HV/history; SQL áp cloud exact-history, lint/typecheck/test/build đạt.
- [x] `B2C-LOW-ENROLLMENT-1`: thẻ số lớp active dưới 5 HV ở hàng KPI Tổng quan; bấm mở popup danh sách, giáo viên, sĩ số, số thiếu và liên kết lớp. DoD: 0/4 HV được tính, 5 trở lên và lớp ngoài active không tính; popup mở/đóng và trạng thái trống hoạt động; bỏ cảnh báo từng hàng; không tự gộp/đóng hoặc ghi DB.
- [x] `B2C-ENROLLMENT-LIFECYCLE-1`: manager chuyển lớp/bảo lưu/học lại có lịch sử riêng. DoD: ngày/lý do/actor thật; bảo toàn ghi danh/điểm danh/học phí cũ, học phí quản lý xử lý riêng; kiểm sức chứa/stale/retry/quyền/atomic rollback; lịch sử phân trang; migration áp cloud và history exact, lint/typecheck/test/build đạt.
- [ ] `B2C-CAC-1`: chờ user chốt cách gộp Marketing/quảng cáo và mẫu số HV mới; chưa tính CAC. Chưa kiểm tra trực quan báo cáo/hòa vốn bằng manager.

| ID | Task | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| B2C-REPORT-1 | Tích hợp báo cáo Excel vào module B2C | Trang admin xem/nhập học viên, số tiết, doanh thu, đủ 8 nhóm chi phí và lợi nhuận theo tháng; RLS; dữ liệu tách khỏi doanh nghiệp; có test và build xanh | ☑ |

---

## Phase 0 — Khảo sát & đặc tả

**Gate:** docs không mâu thuẫn; phân biệt đúng Course / Class / Session.

| ID    | Task                           | Definition of Done                                                                      | Trạng thái |
| ----- | ------------------------------ | --------------------------------------------------------------------------------------- | ---------- |
| P0-T1 | Khảo sát repo XKLĐ (read-only) | Đã đọc source, QA board, docs, WORKLOG cũ. Repo cũ **không bị sửa** (`git status` sạch) | ☑          |
| P0-T2 | Tạo repo mới + git init        | `Documents\Polymind Chinese`, branch `main`, `.gitignore`                               | ☑          |
| P0-T3 | docs 01–04                     | BA, DB design (ERD + RLS matrix), workflow, architecture                                | ☑          |
| P0-T4 | docs 05–07 + QA board          | testing strategy, deployment, backlog, `docs/testing/MODULE_QA_BOARD.md`                | ☑          |
| P0-T5 | Bộ phối hợp AI                 | `WORKLOG.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `.env.example`, file này           | ☑          |
| P0-T6 | Commit Phase 0                 | Commit đầu tiên trên `main`                                                             | ☑          |

---

## Phase 1 — Scaffold & nền tảng

**Gate:** 3 role login → redirect đúng khu vực; anonymous bị chặn; CI xanh.

| ID    | Task              | Definition of Done                                                                                                                                                          | Trạng thái |
| ----- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| P1-T1 | Scaffold Next.js  | App Router, TS `strict`, npm, ESLint + Prettier. `npm run build` xanh                                                                                                       | ☑          |
| P1-T2 | UI stack          | Tailwind + shadcn/ui + Lucide + font Be Vietnam Pro (fallback CJK). Theme POLYMIND (primary xanh, đỏ chỉ là accent)                                                         | ☑          |
| P1-T3 | Test stack        | Vitest + RTL + Playwright config. 1 smoke test mỗi loại chạy được                                                                                                           | ☑          |
| P1-T4 | Supabase local    | `supabase init` + `config.toml` + `npx supabase start` chạy được trên Docker                                                                                                | ☑          |
| P1-T5 | 3 Supabase client | `lib/supabase/{client,server,admin}.ts`. `admin.ts` có `import 'server-only'`                                                                                               | ☑          |
| P1-T6 | Auth SSR          | login / forgot-password / reset-password / accept-invite + `middleware.ts` (ES256 `getClaims()`, **không** `getSession()`; role/active vẫn từ `profiles`) + guard theo role | ☑          |
| P1-T7 | App shell 3 role  | Sidebar desktop + bottom nav mobile (4–5 mục), menu đúng đặc tả §16                                                                                                         | ☑          |
| P1-T8 | CI                | GitHub Actions: lint + typecheck + unit test + build                                                                                                                        | ☑          |

---

## Phase 2 — Schema, RLS & seed

**Gate:** `supabase db reset` sạch · seed idempotent (chạy 2 lần không nhân đôi) · **pgTAP RLS tests pass**.

| ID     | Task                           | Definition of Done                                                                                                                                                | Trạng thái |
| ------ | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| P2-T1  | Migration: enum + danh tính    | Toàn bộ enum type; `profiles`, `teachers`, `students`; trigger `set_updated_at()`                                                                                 | ☑          |
| P2-T2  | Migration: chương trình        | `levels`, `courses`, `course_modules`, `lessons`, `course_materials`                                                                                              | ☑          |
| P2-T3  | Migration: lớp & lịch          | `classes`, `class_teachers` (+ partial unique 1 primary), `class_schedules`, `class_sessions`                                                                     | ☑          |
| P2-T4  | Migration: ghi danh            | `enrollments` (UNIQUE `student_id,class_id`), `enrollment_status_history` (append-only)                                                                           | ☑          |
| P2-T5  | Migration: điểm danh & tiến độ | `attendance_records` (UNIQUE `session_id,enrollment_id`) + trigger class-match; `lesson_progress`                                                                 | ☑          |
| P2-T6  | Migration: bài tập             | `assignments`, `assignment_attachments`, `submissions`, `submission_files` + trigger `score ≤ max_score`                                                          | ☑          |
| P2-T7  | Migration: kiểm tra & đánh giá | `assessments`, `assessment_results`, `grading_scale_rules` (EXCLUDE chống chồng ngưỡng), `learning_evaluations`, `student_notes`                                  | ☑          |
| P2-T8  | Migration: học phí             | `tuition_invoices`, `tuition_invoice_items`, `tuition_payments`, `tuition_receipts` (**UNIQUE `payment_id`**)                                                     | ☑          |
| P2-T9  | Migration: thông báo & audit   | `announcements`, `notifications` (partial unique dedupe), `notification_preferences`, `audit_logs`                                                                | ☑          |
| P2-T10 | Helper functions schema `app`  | 9 hàm RLS, `SECURITY DEFINER`, `SET search_path=''`, **fail-closed** (không nhánh `return true`)                                                                  | ☑          |
| P2-T11 | RLS policies                   | **Mọi bảng** `ENABLE RLS`. Đúng ma trận docs/02 §6. `anon` deny toàn bộ                                                                                           | ☑          |
| P2-T12 | Views                          | 5 view, `security_invoker = true`                                                                                                                                 | ☑          |
| P2-T13 | RPC                            | 8 RPC transaction (docs/02 §8), kiểm quyền ở dòng đầu, revoke `PUBLIC`/`anon`                                                                                     | ☑          |
| P2-T14 | Storage                        | 5 private bucket + policy soi đúng class/student                                                                                                                  | ☑          |
| P2-T15 | Seed                           | `seed.sql`: HSK 1–6, grading scale, catalog cốt lõi, 2 chương trình VCB, `LOP-01/02/03` (LOP-01 **không** có lịch lặp). `seed.dev.sql`: user demo (danh tính giả) | ☑          |
| P2-T16 | pgTAP RLS/IDOR tests           | Anonymous deny · Student A ≠ Student B · teacher ngoài lớp · teacher đọc tuition/audit · student sửa điểm                                                         | ☑          |
| P2-T17 | Generate types                 | `types/database.ts` từ `supabase gen types`                                                                                                                       | ☑          |

---

## Phase 3 — Academic admin core

**Gate:** super admin đi trọn Course → Class → Schedule → sinh buổi → gán GV → Enrollment.

| ID     | Task                                  | Definition of Done                                                             | Trạng thái |
| ------ | ------------------------------------- | ------------------------------------------------------------------------------ | ---------- |
| P3-T1  | Layout admin + dashboard skeleton     | 10 mục menu §16                                                                | ☑          |
| P3-T2  | CRUD Level + Course + Module + Lesson | List/detail/form, validate Zod                                                 | ☑          |
| P3-T3  | Course materials                      | Upload private bucket, signed URL, `visibility`                                | ☑          |
| P3-T4  | CRUD Teacher + invite                 | Hồ sơ + gửi invite (admin client, server-only)                                 | ☑          |
| P3-T5  | CRUD Student + invite                 | Hồ sơ (tạo trước, invite sau), guardian là **field**, không phải role          | ☑          |
| P3-T6  | CRUD Class + phân công GV             | Sĩ số, hình thức, địa điểm tự do, một giáo viên phụ trách mỗi lớp              | ☑          |
| P3-T7  | Schedule + sinh buổi học              | UI lịch lặp + nút sinh buổi (idempotent) + hỗ trợ **lớp linh hoạt không lịch** | ☑          |
| P3-T8  | Enrollment lifecycle                  | Ghi danh / tạm dừng / chuyển lớp / rút / hoàn thành — qua RPC, giữ history     | ☑          |
| P3-T9  | Admin dashboard                       | KPI thật từ view (§15)                                                         | ☑          |
| P3-T10 | Unit test domain                      | Recurrence 35 buổi · capacity · enrollment transitions                         | ☑          |

---

## Phase 4 — Teacher operations ✅ **XONG (2026-07-14)**

**Gate:** teacher **không** truy cập được lớp ngoài scope qua UI, direct URL, server action **và** Supabase client trực tiếp.

> **Gate ĐÃ KIỂM CHỨNG THẬT, cả 4 đường:**
>
> - **UI** — GV A không thấy LOP-03 ở dashboard, danh sách lớp, class picker của bài tập / bài KT / đánh giá / báo cáo.
> - **Direct URL** — đoán URL buổi học, assignment, bài KT, hồ sơ đánh giá của lớp GV B đều trả **404**, không lộ một dòng dữ liệu. URL không phải uuid cũng **404** (không phải 500 kèm stack).
> - **Server action / RPC** — GV A gọi thẳng `bulk_mark_attendance`, `save_session_log`, `save_assessment_result`, `publish_assessment_results`, `publish_evaluation` cho lớp ngoài scope → bị **từ chối**, dữ liệu không đổi.
> - **Supabase client trực tiếp** — dùng chính JWT của GV A/học viên quét thẳng bảng: teacher lớp khác nhận **0 dòng**; học viên **không** đọc được ghi chú `staff_only`, kết quả/đánh giá chưa công bố.
>
> Bằng chứng: pgTAP **151/151** (`assessment_integrity`, `evaluation_notes`, `session_log`, `assignment_integrity`, `submission_grading`) · Playwright gate **3/3** + route-param regression **1/1** · Vitest **43/43**.

| ID     | Task                  | Definition of Done                                                                             | Trạng thái |
| ------ | --------------------- | ---------------------------------------------------------------------------------------------- | ---------- |
| P4-T1  | Dashboard "Hôm nay"   | Lịch dạy, buổi chưa điểm danh, bài chờ chấm, HV cần chú ý. Vào lớp/buổi trong **1–2 thao tác** | ☑          |
| P4-T2  | Class detail (tabs)   | Tổng quan · Lịch/Buổi · Học viên · Điểm danh · Bài tập · Kiểm tra · Tiến độ · Tài liệu         | ☑          |
| P4-T3  | Session log           | Mở/hoàn tất buổi, nội dung thực dạy, lesson progress                                           | ☑          |
| P4-T4  | **Attendance roster** | Một màn hình, nút lớn, chọn hàng loạt, nút Lưu **sticky**. Bấm 2 lần không sinh trùng          | ☑          |
| P4-T5  | Assignment            | CRUD + attachment + publish (draft ≠ publish)                                                  | ☑          |
| P4-T6  | Chấm bài              | Xem bài nộp (text/file) + điểm + feedback                                                      | ☑          |
| P4-T7  | Assessment            | Tạo bài KT, nhập điểm tổng + 6 kỹ năng, draft → publish (RPC)                                  | ☑          |
| P4-T8  | Đánh giá & ghi chú    | `learning_evaluations` + `student_notes` (`staff_only` HV **không đọc được**)                  | ☑          |
| P4-T9  | Teacher reports       | Chỉ lớp mình dạy                                                                               | ☑          |
| P4-T10 | Tests                 | Component + RLS negative (teacher lớp khác)                                                    | ☑          |

---

## Phase 5 — Student portal ✅ **XONG (2026-07-14)**

**Gate:** student **không** thấy bất kỳ dữ liệu học viên khác; submission end-to-end pass.

> **Gate ĐÃ KIỂM CHỨNG THẬT:**
>
> - **Không thấy dữ liệu HV khác** — pgTAP `student_isolation.test.sql` dựng **HV-A và HV-B CÙNG MỘT LỚP** (ca khó nhất: mọi điều kiện theo `class_id` đều đúng cho cả hai) rồi quét thẳng bảng bằng **JWT của A**: `students` 1 dòng (của A) · `enrollments` 1 dòng · `submissions` **0** (không đọc được bài của B) · `assessment_results` **0** (không đọc được điểm của B dù đã công bố cho B) · `attendance_records` chỉ của A. A cũng **không** nộp bài được dưới danh nghĩa ghi danh của B, **không** tự sửa điểm, **không** tự nâng `role`.
> - **Submission end-to-end** — Playwright: HV1 nộp text → DB `enrollment_id` đúng, `status=submitted`, `submitted_at` do DB đặt, điểm tự khai bị **xóa sạch** → upload file private (path đúng `{class_id}/{submission_id}/…`) → GV chấm bằng RPC → HV thấy **88,5** + nhận xét, và bài **bị khóa sửa**.
> - **Direct URL** — bài tập lớp khác → **404**; URL không phải uuid → **404** (không phải 500).
>
> Bằng chứng: pgTAP **167/167** · Playwright **5/5** · Vitest **43/43**.

| ID    | Task                             | Definition of Done                                            | Trạng thái |
| ----- | -------------------------------- | ------------------------------------------------------------- | ---------- |
| P5-T1 | Dashboard                        | Buổi kế tiếp, deadline, chuyên cần, điểm mới, học phí sắp hạn | ☑          |
| P5-T2 | Lịch học + tài liệu              | Buổi học + tài liệu đã publish                                | ☑          |
| P5-T3 | Chuyên cần cá nhân               | Chỉ của mình                                                  | ☑          |
| P5-T4 | Nộp bài                          | Text + file upload, trạng thái đúng hạn/muộn                  | ☑          |
| P5-T5 | Kết quả & tiến độ                | Chỉ bản **đã publish** + đánh giá `visible_to_student`        | ☑          |
| P5-T6 | Hồ sơ + đổi mật khẩu + thông báo | Không sửa được `role`/`is_active`                             | ☑          |
| P5-T7 | Tests                            | E2E nộp bài; negative: xem lớp/HV khác                        | ☑          |

---

## Phase 6 — Tuition, notifications & reports

**Gate:** finance self-scope đúng · **teacher không đọc được tuition** · export giữ đúng filter.

| ID    | Task                   | Definition of Done                                       | Trạng thái |
| ----- | ---------------------- | -------------------------------------------------------- | ---------- |
| P6-T1 | Invoice                | CRUD + items + phát hành                                 | ☑          |
| P6-T2 | Payment + Receipt      | Qua RPC `record_tuition_payment` → **đúng 1 receipt**    | ☑          |
| P6-T3 | Học phí (student view) | Chỉ của mình; **không** tự ghi nhận thanh toán           | ☑          |
| P6-T4 | Notifications in-app   | Chuông + danh sách + preferences + link có authorization | ☑          |
| P6-T5 | Announcements          | Toàn hệ thống / theo lớp, một chiều                      | ☑          |
| P6-T6 | Cron                   | 3 route + `CRON_SECRET` + `dedupe_key`                   | ☑          |
| P6-T7 | Reports + Export       | CSV/XLSX **giữ đúng filter/date range đang chọn**        | ☑          |
| P6-T8 | Audit log viewer       | Chỉ super admin                                          | ☑          |
| P6-T9 | Tests                  | Integration: payment → 1 receipt (kể cả gọi đồng thời)   | ☑          |

---

## Phase 7 — Hardening & deploy

**Gate:** đạt toàn bộ Definition of Done ở đặc tả §21.

| ID     | Task                            | Definition of Done                                                                                                                                                                                                                                                                                                                                                                                                              | Trạng thái |
| ------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| P7-T1  | Security review                 | IDOR, upload abuse, rate limit, path traversal                                                                                                                                                                                                                                                                                                                                                                                  | ☑          |
| P7-T2  | pgTAP full matrix               | Đủ SELECT/INSERT/UPDATE/DELETE + RPC + Storage cho 3 role                                                                                                                                                                                                                                                                                                                                                                       | ☑          |
| P7-T3  | E2E 3 role                      | 6 kịch bản ở `05-testing-strategy.md`                                                                                                                                                                                                                                                                                                                                                                                           | ☑          |
| P7-T4  | A11y + responsive               | WCAG AA, touch target 44px, keyboard nav                                                                                                                                                                                                                                                                                                                                                                                        | ☑          |
| P7-T5  | Production build                | `npm run build` với env hợp lệ                                                                                                                                                                                                                                                                                                                                                                                                  | ☑          |
| P7-T6  | Deploy docs                     | Backup/restore + rollback + migration rehearsal                                                                                                                                                                                                                                                                                                                                                                                 | ☑          |
| P7-T7  | Deploy cloud                    | Supabase migration trước app; cấu hình Auth/Storage/env; smoke test URL thật                                                                                                                                                                                                                                                                                                                                                    | ☑          |
| P7-T8  | Admin cấp tài khoản trực tiếp   | Super Admin tạo tên đăng nhập + mật khẩu cho giáo viên/học viên tại trang quản trị; không bắt buộc email; đăng nhập và đặt lại mật khẩu vẫn fail-closed. **P7-T8b (2026-07-17):** `/admin/system` thành 2 tab Quản trị \| Nhật ký audit; tab Quản trị liệt kê MỌI tài khoản theo role kèm tên đăng nhập, đổi username/mật khẩu và khóa/mở tại chỗ (chặn tự khóa mình; mật khẩu cũ không hiển thị lại được). Chưa smoke runtime. | ☑          |
| P7-T9  | Bỏ vai trò trợ giảng            | Một giáo viên được làm giáo viên chính của nhiều lớp; mỗi lớp chỉ có một giáo viên phụ trách; loại `assistant` khỏi schema/enum, dữ liệu phân công, UI, RLS, seed, types và docs bằng forward migration có test; xử lý dữ liệu trợ giảng hiện hữu mà không làm mất lịch sử âm thầm                                                                                                                                              | ☑          |
| P7-T10 | Tối ưu độ trễ + loading UX      | Loại request xác thực/hồ sơ trùng trong một lần render, tránh chuỗi chờ không cần thiết mà không nới quyền/cache dữ liệu user; có loading overlay giữa màn hình, hỗ trợ reduced motion và screen reader; lint/typecheck/unit/build xanh                                                                                                                                                                                         | ☑          |
| P7-T11 | Phân dòng khóa học + tự sinh mã | Course có dropdown Chương trình `core/business`; Loại chỉ xuất hiện và bắt buộc với `core`, `business` lưu Loại rỗng; bỏ mọi ô nhập mã nghiệp vụ trên web và tự sinh mã ở server/DB với UNIQUE + test; cập nhật docs/types/UI                                                                                                                                                                                                   | ☑          |
| P7-T12 | Thời khóa biểu tuần/tháng       | Card Buổi học ở lịch admin mặc định là thời khóa biểu tuần, có lùi/tiến và mốc hôm nay; chuyển được giữa Tối giản/Tuần/Tháng, giữ mutation hủy/xóa đúng quyền, responsive và có unit/component test; lint/typecheck/unit/build xanh                                                                                                                                                                                             | ☑          |

---

## Phase 8 — Chốt đặc tả assessment engine

**Gate:** quyết định EX-01…EX-20, schema, RLS và impact map đồng bộ trước khi thêm schema mới.

| ID    | Task                | Definition of Done                                            | Trạng thái |
| ----- | ------------------- | ------------------------------------------------------------- | ---------- |
| P8-T1 | Đồng bộ quyết định  | Thêm EX-01…EX-20 vào docs/WORKLOG; không code                 | ☑          |
| P8-T2 | Schema design final | ERD + enum + table + FK + state machine được review           | ☑          |
| P8-T3 | RLS matrix final    | Ma trận 3 role + giáo viên phụ trách + answer key             | ☑          |
| P8-T4 | Migration inventory | Count thật bảng/bucket cũ; backup; báo cáo không có data thật | ☑          |
| P8-T5 | Source impact map   | Liệt kê route/component/query/RPC/test cũ cần thay            | ☑          |

---

## Phase 9 — Question Bank & Builder

**Gate:** giáo viên dựng, version, chia sẻ, preview và import được bộ có đủ 11 dạng câu; answer key fail-closed.

| ID     | Task                       | Definition of Done                                           | Trạng thái |
| ------ | -------------------------- | ------------------------------------------------------------ | ---------- |
| P9-T1  | Migration question core    | questions, versions, options, answer_keys, tags, collections | ☑          |
| P9-T2  | Migration sharing/review   | shares + global review + RLS                                 | ☑          |
| P9-T3  | Migration set core         | sets, versions, sections, items + immutable rule             | ☑          |
| P9-T4  | Storage question-media     | Bucket private + policy/path/upload validation               | ☑          |
| P9-T5  | Domain schemas             | Zod schema 11 question type                                  | ☑          |
| P9-T6  | Question Bank list         | Search/filter/pagination/scope                               | ☑          |
| P9-T7  | Question CRUD              | Create/edit/version/archive/clone                            | ☑          |
| P9-T8  | Sharing flow               | Share teacher + submit/approve/reject global                 | ☑          |
| P9-T9  | Builder shell              | Section/item reorder + score summary                         | ☑          |
| P9-T10 | Editor objective types     | Q1–Q7                                                        | ☑          |
| P9-T11 | Editor passage/audio types | Q8–Q10 + media                                               | ☑          |
| P9-T12 | Editor essay               | Q11 + rubric                                                 | ☑          |
| P9-T13 | Preview/render registry    | Cùng renderer với student                                    | ☑          |
| P9-T14 | Excel template/import      | Dry-run + error report + transaction                         | ☑          |
| P9-T15 | Tests gate                 | pgTAP/RLS/unit/component xanh                                | ☑          |

---

## Phase 10 — Module Bài tập mới

**Gate:** teacher giao đúng lớp; student autosave/resume/submit; auto + manual grade và release đúng rule.

| ID      | Task                         | Definition of Done                                | Trạng thái |
| ------- | ---------------------------- | ------------------------------------------------- | ---------- |
| P10-T1  | Migration exercise           | deliveries, attempts, answers, enum/index         | ☑          |
| P10-T2  | Exercise RPC/RLS             | publish/start/save/submit/grade/release           | ☑          |
| P10-T3  | Teacher sidebar/routes       | Module riêng, không quản lý chính trong class tab | ☑          |
| P10-T4  | Set list/create              | Bộ bài tập                                        | ☑          |
| P10-T5  | Assign to managed classes    | Multi-class creates separate deliveries           | ☑          |
| P10-T6  | Teacher delivery list/detail | KPI/filter/progress                               | ☑          |
| P10-T7  | Student exercise list        | 5 tab + dashboard counts                          | ☑          |
| P10-T8  | Student attempt renderer     | 11 type + autosave                                | ☑          |
| P10-T9  | Submit/multiple attempts     | limit + grading method + late                     | ☑          |
| P10-T10 | Teacher grading              | theo student/theo question/rubric                 | ☑          |
| P10-T11 | Result/answer release        | đúng mode, notification dedupe                    | ☑          |
| P10-T12 | Progress/report update       | view/dashboard/export dùng schema mới             | ☑          |
| P10-T13 | Tests gate                   | E2E exercise + RLS + scoring pass                 | ☑          |

---

## Phase 11 — Module Kiểm tra/Thi mới

**Gate:** same-day window, timer DB, autosave/finalizer, clipboard/IME, chấm/khóa/công bố và IDOR đều pass.

| ID      | Task                           | Definition of Done                                | Trạng thái |
| ------- | ------------------------------ | ------------------------------------------------- | ---------- |
| P11-T1  | Migration exam                 | deliveries, attempts, answers, integrity, regrade | ☑          |
| P11-T2  | Same-day time rules            | Trigger/domain test Asia/Ho_Chi_Minh              | ☑          |
| P11-T3  | Exam RPC/RLS                   | start/save/submit/finalize/grade/publish          | ☑          |
| P11-T4  | Teacher sidebar/routes         | Module riêng                                      | ☑          |
| P11-T5  | Exam set workflow              | Fixed order, no shuffle/random/access code        | ☑          |
| P11-T6  | Schedule exam                  | Window same day + duration + validation           | ☑          |
| P11-T7  | Student exam list/waiting room | Eligibility + audio check                         | ☑          |
| P11-T8  | Student exam attempt UI        | Timer/autosave/warnings                           | ☑          |
| P11-T9  | Clipboard protection           | Copy/cut/paste/drop block, IME safe               | ☑          |
| P11-T10 | Integrity events               | Log allowlist, no automatic accusation            | ☑          |
| P11-T11 | Auto-submit/finalizer          | Browser close vẫn finalize                        | ☑          |
| P11-T12 | Grading/lock/publish           | 0–100 + classification                            | ☑          |
| P11-T13 | Regrade                        | audit before/after                                | ☑          |
| P11-T14 | Monitor/analytics/export       | Scope lớp giáo viên phụ trách                     | ☑          |
| P11-T15 | Tests gate                     | E2E exam/time/clipboard/IDOR pass                 | ☑          |

---

## Phase 12 — Cutover & cleanup module cũ

**Gate:** app không còn query/schema/source cũ; sáu bảng và bucket cũ chỉ bị xóa sau backup/smoke.

| ID     | Task                           | Definition of Done                   | Trạng thái |
| ------ | ------------------------------ | ------------------------------------ | ---------- |
| P12-T1 | Verify new app no old query    | grep + runtime smoke                 | ☑          |
| P12-T2 | Drop old RPC/policies/views    | Migration forward-only               | ☑          |
| P12-T3 | Drop old tables                | 6 bảng cũ removed                    | ☑          |
| P12-T4 | Cleanup old buckets            | Object count 0, delete policy/bucket | ☑          |
| P12-T5 | Remove old source/routes/tests | Không còn UI luồng cũ                | ☑          |
| P12-T6 | Regenerate types/docs          | build/typecheck xanh                 | ☑          |

---

## Phase 13 — QA, rehearsal & production

**Gate:** có số kiểm thử thật, rehearsal additive → app → cleanup, production smoke và monitoring.

| ID     | Task                   | Definition of Done                                 | Trạng thái |
| ------ | ---------------------- | -------------------------------------------------- | ---------- |
| P13-T1 | Full pgTAP matrix      | Mọi bảng/RPC/Storage mới                           | ☐          |
| P13-T2 | Full Playwright 3 role | Exercise + exam + negative                         | ☐          |
| P13-T3 | A11y/mobile/IME        | 44px, keyboard, Chinese input real devices         | ◐          |
| P13-T4 | Performance test       | Có số thật, không đoán                             | ◐          |
| P13-T5 | Security review        | Answer key/XSS/IDOR/rate limit/import              | ☐          |
| P13-T6 | Staging rehearsal      | Migration A → app → cleanup                        | ☐          |
| P13-T7 | Production deploy      | DB additive trước app, smoke, cleanup sau sign-off | ☐          |
| P13-T8 | Post-deploy monitoring | Error/query/storage/job/notification               | ☐          |

> `PERF-M20-001` (2026-07-20): production và local đều dùng ES256; thay các lần `getUser()` trên critical path bằng helper `getClaims()` fail-closed, vẫn query role/`is_active` từ `profiles`, giữ RLS và giữ `getUser()` cho thao tác Auth nhạy cảm. Có unit test token lỗi/claims sai/tài khoản khóa/role giả và middleware không gọi `getUser()`.
>
> `BUG-M11-M12-005/006/007/008` (2026-07-20): đã sửa luồng persist MP3 khi tạo/chỉnh sửa câu hỏi, direct upload bản ghi Nói, RLS nhận audio đề đúng lượt/kết quả, và đồng bộ audio đề + bản ghi Nói ở màn giáo viên chấm/kết quả học viên cho cả Bài tập/Thi; `P13-T3` giữ `◐` cho tới khi smoke file/micro thật sau redeploy trên trình duyệt/thiết bị.
>
> `UX-M11-M12-005` (2026-07-20): nút bắt đầu Bài tập/Thi hiện spinner + nhãn đang mở và tự khóa trong lúc Server Action tạo attempt/redirect; có component test chống tái phát cho cả hai luồng.

---

## Phase 14 — Cổng lớp học & ôn tập học viên

**Gate:** học viên xem lớp hiện tại ở một nơi duy nhất; Super Admin quản trị flashcard theo khóa/buổi; học viên học flashcard và làm lại câu máy chấm từng sai mà không đọc được answer key ngoài RPC; RLS/Storage/IDOR, animation bàn phím/mobile và migration cloud đều được kiểm chứng.

| ID      | Task                                           | Definition of Done                                                                                                                                                                                                                                                                                                                                                                                     | Trạng thái |
| ------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| P14-T1  | Chốt đặc tả & impact map                       | Docs 01–04 có business rule, schema/RLS/Storage, workflow + failure path, kiến trúc; chốt rõ loại câu được ôn, vòng đời mastery, cấu trúc trang/mặt flashcard và source impact                                                                                                                                                                                                                         | ☑          |
| P14-T2  | Học viên — Lớp của tôi                         | `/student/class` gộp lịch/tài liệu/chuyên cần và bổ sung tổng quan, bài tập, kiểm tra, tiến độ ở chế độ chỉ đọc; `/student/schedule` redirect tương thích; không lộ roster; typecheck + component/server test xanh                                                                                                                                                                                     | ☑          |
| P14-T3  | Migration Flashcard                            | Deck theo course; section theo số buổi; page mở đầu/thẻ từ vựng có thứ tự, 2 ảnh + audio; bucket private, RLS fail-closed, constraint/index/idempotency + pgTAP; dry-run → push cloud → remote up-to-date                                                                                                                                                                                              | ☑          |
| P14-T4  | Super Admin — Flashcard CRUD                   | Chọn khóa/buổi, tạo/sắp xếp/archive trang; signed direct upload 2 ảnh + audio; server xác minh path/MIME/size và ghi audit; responsive + validation/test                                                                                                                                                                                                                                               | ☑          |
| P14-T5  | Học viên — Flashcard                           | Chỉ thấy deck khóa đang học; trang mở đầu + bookmark buổi không dùng dropdown; lật trang phải↔trái và lật mặt dưới↔trên độc lập; audio, phím/touch, focus/ARIA, reduced-motion + test                                                                                                                                                                                                                  | ☑          |
| P14-T6  | Migration Ôn câu sai                           | Snapshot sai từ exercise/exam đã nộp, chỉ dạng `manual_required = false`; bảng tiến độ theo student + question version; RPC lấy câu đến hạn và chấm lại atomic, đúng thì rời danh sách; RLS/answer-key fail-closed + pgTAP; áp cloud                                                                                                                                                                   | ☑          |
| P14-T7  | Học viên — Ôn câu sai                          | Tab thứ hai của `/student/review`; renderer objective dùng chung, submit/loading/error rõ ràng, lưu lịch sử; đúng rời hàng đợi, sai lên lịch lại; empty state + component/server test                                                                                                                                                                                                                  | ☑          |
| P14-T8  | Quality gate & docs                            | Generate types; cập nhật nav/docs/QA/WORKLOG; lint + typecheck + Vitest + pgTAP + build xanh; smoke 3 role/IDOR/signed URL ở local, ghi rõ phần production còn chờ redeploy                                                                                                                                                                                                                            | ☑          |
| P14-T9  | Hiệu chỉnh chuyển động Flashcard               | Chuyển trang là cú lật toàn bộ flashcard quanh tâm theo phải→trái/trái→phải, không phải hiệu ứng trang sách; click lật mặt dưới↔trên độc lập, giữ mặt riêng theo từng trang; reduced-motion + component test xanh                                                                                                                                                                                      | ☑          |
| P14-T10 | Rút gọn form trang & trải nghiệm đọc Flashcard | Form theo loại trang: trang mở đầu chỉ 2 ảnh, trang từ vựng chỉ từ/cụm từ + audio + 2 ảnh, bỏ ô mô tả ảnh (server sinh alt); reader bỏ overlay nhãn/từ trên thẻ, desktop hiện trọn ảnh còn mobile giữ nguyên, rời trang là reset trang đó về mặt trước, audio thành một nút mang tiêu đề trang; migration `audio_path` nullable + check theo `kind`; lint/typecheck/test/build + pgTAP flashcards xanh | ☑          |
| P14-T11 | Xóa được trang mở đầu Flashcard                | Trang mở đầu có nút lưu trữ như trang từ vựng; bỏ cover không dồn `order_index` của trang từ vựng; reorder vẫn chạy khi buổi tạm thiếu cover; publish vẫn bị chặn tới khi thêm lại cover; pgTAP + unit test + lint/typecheck/test/build xanh                                                                                                                                                           | ☑          |
| P14-T12 | Tốc độ audio cho học viên                      | Tạo player học viên dùng chung cho mọi audio do giáo viên/Super Admin upload trong Bài tập, Kiểm tra/Thi và Ôn tập (Flashcard + câu sai), gồm lượt làm và kết quả; mặc định `1×`, chỉ có `0.5× · 0.75× · 1×`, giữ cao độ nếu browser hỗ trợ, không xử lý lại file/server và không áp dụng cho bản ghi Nói của học viên; keyboard/touch/ARIA + component test, lint/typecheck/test/build xanh           | ☑          |

---

## Phase 15 — Student Experience Redesign

> **Phạm vi đã chốt:** chỉ thiết kế lại khu vực Học viên theo `uiux-redesign` M20→M27. Đây là ID audit UI/UX, không phải M20 Security trong bảng QA kỹ thuật. Phong cách `Learning Journey Bento`: hiện đại, tạo động lực, mobile-first, không trẻ con; xanh `#1A5FA8` và cam/đỏ thương hiệu vẫn chủ đạo, được bổ sung họ sky/cyan và amber/coral gần màu gốc qua semantic token đạt WCAG. Giữ Be Vietnam Pro; gamification nhẹ chỉ dùng dữ liệu thật, không tự sinh streak/huy hiệu/tính năng mới.

| ID     | Task                                             | Definition of Done                                                                                                                                                                                                                                            | Trạng thái |
| ------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| P15-T1 | Nền tảng giao diện học viên + UIUX-M20 Tổng quan | Audit/proposal theo governance; chốt semantic token hỗ trợ gần màu thương hiệu; thiết kế lại `/student` theo Learning Journey Bento với ưu tiên học tiếp, lịch gần nhất và tiến độ thật; không đổi query/nghiệp vụ/phân quyền; responsive/a11y/test/gate xanh | ☑          |
| P15-T2 | UIUX-M21 Lớp của tôi                             | Thiết kế lại 7 tab của `/student/class` để dễ định hướng và khuyến khích học tiếp; giữ read-only, route tương thích, dữ liệu và phân quyền; responsive/a11y/test/gate xanh                                                                                    | ☑          |
| P15-T3 | UIUX-M22 Bài tập                                 | Thiết kế lại danh sách, lượt làm và kết quả Bài tập; tích hợp player P14-T12 nhất quán; giữ scoring/submission/anti-leak; responsive/a11y/test/gate xanh                                                                                                      | ☑          |
| P15-T4 | UIUX-M23 Kiểm tra / Thi                          | Thiết kế lại danh sách, phòng chờ/lượt thi và kết quả; giữ chế độ tập trung, timer, fullscreen, chống lộ đáp án và player P14-T12; responsive/a11y/test/gate xanh                                                                                             | ☑          |
| P15-T5a | UIUX-M24 Ôn tập — nửa Ôn câu sai                | Thiết kế lại tab Ôn câu sai của `/student/review` thành hành trình ôn tập rõ ràng; giữ mastery/RPC/renderer và player P14-T12; responsive/a11y/test/gate xanh                                                                                                 | ☑          |
| P15-T5b | UIUX-M24 Ôn tập — nửa Flashcard                 | ⏸ **VẪN HOÃN (`DS-028` + `DS-029`).** `Q1`–`Q6` đã có trả lời nhưng lý do hoãn không mất: Phase 16 sẽ viết lại chính `student-flashcard-reader.tsx` theo mô hình dữ liệu mới, redesign bây giờ vẫn phải làm lại lần hai cả UI, test lẫn E2E. **Nay đã có chỗ đóng cụ thể: `P16-T8`** (chia task 2026-07-23 đợt 10)                                        | ⏸ → `P16-T8` |
| P15-T6 | UIUX-M25 Kết quả                                 | Thiết kế lại tổng hợp điểm/tiến độ để dễ hiểu, tích cực nhưng trung thực với dữ liệu; không đổi công thức hay quyền xem; responsive/a11y/test/gate xanh                                                                                                       | ☑          |
| P15-T7 | UIUX-M26 Học phí                                 | Thiết kế lại hóa đơn cá nhân rõ số tiền, hạn và trạng thái; giữ dữ liệu tài chính/RLS, không biến thành module công nợ; responsive/a11y/test/gate xanh                                                                                                        | ☑          |
| P15-T8 | UIUX-M27 Hồ sơ                                   | Thiết kế lại hồ sơ cá nhân dễ đọc/sửa; giữ validation, mutation và phân quyền; responsive/a11y/test/gate xanh                                                                                                                                                 | ☑          |
| P15-T9 | Quality gate liên module học viên                | Soát nhất quán M20–M27, responsive 360/390/430/768/1024/1280+, keyboard/focus/reduced-motion/contrast; cập nhật report/board/changelog/QA; lint/typecheck/test/build xanh                                                                                     | ☑          |

---

## Phase 17 — Teacher Workspace Redesign (M16 → M19)

> **Phạm vi mở lại theo `DS-031`** (user chốt 2026-07-22 đợt 3, đảo phần "tạm dừng M16–M19" của `D-27`/`DS-026`). Bốn module giáo viên còn lại, đúng thứ tự board: M16 → M17 → M18 → M19.
>
> ⚠️ **`D-28`/`DS-027` KHÔNG áp cho phase này.** Learning Journey Bento và palette `student-sky/cyan/amber/coral` là **student-only**. Màn giáo viên là công cụ làm việc dùng hằng ngày: giữ token dùng chung hiện có, ưu tiên mật độ thông tin, quét nhanh và thao tác bàn phím — không "tạo động lực", không hero trang trí.
>
> Ràng buộc chung như Phase 15: **không đổi** query · server action · RPC · RLS · Storage · route · phân quyền · validation · công thức · nhãn nghiệp vụ. Phát hiện lỗi nghiệp vụ thì ghi vào `07_UIUX_ISSUES_LOG.md` và hỏi user, không tự sửa (`DS-003`).

| ID     | Task                                | Definition of Done                                                                                                                                                                                                                                             | Trạng thái |
| ------ | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| P17-T1 | UIUX-M16 Bài tập (Teacher)          | Audit + thiết kế lại `/teacher/exercises` (giao cho lớp), `/teacher/exercises/sets`, `/teacher/exercises/question-bank` và màn chấm; giữ scoring/publish/anti-leak và `AssessmentTabs` dùng chung; responsive 360/390/430/768/1024/1280 + a11y/test/gate xanh | ☑          |
| P17-T2 | UIUX-M17 Kiểm tra / Thi (Teacher)   | Thiết kế lại `/teacher/exams` + `sets` + `question-bank` + màn chấm thi; giữ khung mở/đóng nhiều ngày (`EX-12`), deadline `EX-13`, integrity và chống lộ đáp án; responsive/a11y/test/gate xanh. **Bắt buộc:** sửa `exam-dashboard.tsx:245` — chỗ múi giờ `D-12` **cuối cùng** còn lại trong `src/`; và chạy lại `teacher-exercises-responsive.spec.ts` vì `question-bank-page.tsx` dùng chung với M16                                                               | ☑          |
| P17-T3 | UIUX-M18 Đánh giá & Ghi chú         | Thiết kế lại màn đánh giá học viên và ghi chú; giữ `grading_scale_rules`, `learning_evaluations`, `student_notes` và quyền xem của học viên; responsive/a11y/test/gate xanh                                                                                   | ☑ DONE — chờ xác minh độc lập (2026-07-22 đợt 6, Claude). 7 lỗi có bằng chứng; E2E mới **16/16**, `evaluation.smoke` **2/2** (trước đó hỏng sẵn), Vitest **220/220**, lint/typecheck/build xanh. Báo cáo: `uiux-redesign/module-reports/M18_teacher-evaluations.md` |
| P17-T4 | UIUX-M19 Báo cáo lớp                | Thiết kế lại báo cáo/tiến độ lớp cho giáo viên; giữ công thức, filter và export đúng date range đang chọn (bài học `BUG_M16_01`); responsive/a11y/test/gate xanh                                                                                              | ☑ DONE — chờ xác minh độc lập (2026-07-22 đợt 6, Claude). ⚠️ Vế **export + date range là N/A có bằng chứng**: màn này chưa từng có export lẫn bộ lọc thời gian (`reports/export.ts` chỉ phục vụ học phí Admin); user chốt không thêm (`DS-037`). Thêm 1 biểu đồ từ dữ liệu đã truy vấn sẵn. E2E **16/16** (32/32 với `--repeat-each=2`), lint/typecheck/build xanh; Vitest **218–220/220** flaky do timeout ở file không liên quan (`UX-UIUX-M19-008`). Báo cáo: `uiux-redesign/module-reports/M19_teacher-progress.md` |
| P17-T5 | Quality gate liên module giáo viên  | Soát nhất quán M13–M19, responsive đủ bậc thang, keyboard/focus/contrast; cập nhật report/board/changelog/QA; lint/typecheck/test/build xanh. **Đã đo cả M14** (đóng nợ `IMPLEMENTED — chờ đo`) theo quyết định user 2026-07-23. Tìm 5 lỗi thật, xem `uiux-redesign/module-reports/P17-T5_teacher-quality-gate.md` | ☑          |

---

## Phase 18 — Auth & Admin Redesign (M28 → M01…M12)

> **Phạm vi mở theo `DS-043`** (user chốt 2026-07-23, đảo nốt phần "tạm dừng Auth và Admin" của `D-27`/`DS-026`). Yêu cầu nguyên văn: làm M28 trước, xong thì **chạy tiếp Admin không dừng hỏi giữa chừng**.
>
> ⚠️ **`D-28`/`DS-027` KHÔNG áp cho phase này.** Learning Journey Bento và palette `student-*` là **student-only**. Màn quản trị là công cụ vận hành hằng ngày: ưu tiên mật độ thông tin, quét nhanh, thao tác bàn phím — không hero trang trí.
>
> Ràng buộc chung như Phase 15/17: **không đổi** query · server action · RPC · RLS · Storage · route · phân quyền · validation · công thức · nhãn nghiệp vụ. Phát hiện lỗi nghiệp vụ thì ghi `07_UIUX_ISSUES_LOG.md` và hỏi user (`DS-003`).

| ID | Task | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| P18-T1 | UIUX-M28 Xác thực & trang gốc | Audit + thiết kế lại `/login`, `/forgot-password`, `/reset-password`, `/accept-invite`, `/`; giữ nguyên `GENERIC_LOGIN_ERROR` và luồng không lộ tài khoản; responsive 6 bề rộng + a11y/test/gate xanh | ☑ DONE — chờ xác minh độc lập (2026-07-23 đợt 8, Claude). 7 lỗi có bằng chứng; E2E **32/32**; `/` là **N/A có bằng chứng** (chỉ `redirect`, 11 dòng). Báo cáo: `uiux-redesign/module-reports/M28_auth.md` |
| P18-T2 | UIUX-M01 Tổng quan (Admin) | Thiết kế lại `/admin` (KPI + cảnh báo); giữ công thức và quyền xem; responsive/a11y/test/gate xanh | ☑ |
| P18-T3 | UIUX-M02 Học viên | `/admin/students` — danh sách + form/dialog; giữ validation và mã tự sinh (`D-23`); responsive/a11y/test/gate xanh | ☑ |
| P18-T4 | UIUX-M03 Giáo viên | `/admin/teachers`; giữ `D-22` (một giáo viên chính mỗi lớp, không trợ giảng) | ☑ |
| P18-T5 | UIUX-M04 Khóa học | `/admin/courses`; giữ `D-8`/`D-23` (hai dòng chương trình, mã tự sinh) | ☑ |
| P18-T6 | UIUX-M05 Lớp học | `/admin/classes`; giữ `D-9` (Course ≠ Class ≠ Session), `D-11`, `D-18`/`D-19` | ☑ |
| P18-T7 | UIUX-M06 Flashcard (Admin) | ⏸ **HOÃN tới sau Phase 16** — Phase 16 sẽ viết lại mô hình dữ liệu flashcard, redesign bây giờ là làm hai lần (cùng lý do `DS-028` hoãn `P15-T5b`). **Nay đã có chỗ đóng cụ thể: `P16-T8`** (chia task 2026-07-23 đợt 10) | ⏸ → `P16-T8` |
| P18-T8 | UIUX-M07 Lịch học | `/admin/schedule`; giữ `D-24` (thời khóa biểu tuần mặc định) và `D-12` (múi giờ) | ☑ |
| P18-T9 | UIUX-M08 Học phí (Admin) | `/admin/tuition`; giữ `D-6` (không phải module công nợ) và `DS-030` | ☑ |
| P18-T10 | UIUX-M09 Báo cáo | `/admin/reports`; **giữ export đúng filter/date range đang chọn** (bài học `BUG_M16_01`) — khác M19, màn này export THẬT (`reports/export.ts`) | ☑ |
| P18-T11 | UIUX-M10 Duyệt câu hỏi | `/admin/question-bank-review`; giữ `EX-04`/`EX-05` | ☑ |
| P18-T12 | UIUX-M11 Thông báo | `/admin/notifications`; giữ `D-5` (một chiều, không chat) | ☑ |
| P18-T13 | UIUX-M12 Quản trị & Audit | `/admin/system`; giữ `D-21` (admin cấp tài khoản trực tiếp) và không đụng audit log | ☑ |
| P18-T14 | Quality gate liên module Admin | Soát nhất quán M01–M12 + M28, responsive đủ bậc thang, keyboard/focus/contrast; cập nhật report/board/changelog/QA; lint/typecheck/test/build xanh | ☑ |

---

## Phase 16 — Flashcard dạng văn bản có cấu trúc (✅ YÊU CẦU ĐÃ RÕ, ✅ ĐÃ CHIA TASK 2026-07-23 đợt 10)

> **`Q1`–`Q6` đã có câu trả lời của user (2026-07-22 đợt 2) → hết chặn.** Toàn văn câu trả lời + đặc tả thẻ mẫu tại [`docs/10-yeu-cau-flashcard-quizlet.md`](10-yeu-cau-flashcard-quizlet.md) §7bis và §7ter; quyết định `DS-029`.
>
> Đây là **phần duy nhất còn lại của `uiux-redesign`**: nó gom cả `P15-T5b` (M24 nửa Flashcard) và `P18-T7` (M06 Flashcard Admin) — hai task ⏸ duy nhất trên board.
>
> **Xác minh độc lập Codex 2026-07-24:** catalog/RLS/RPC, media IDOR, ★, import, wrapping/shuffle và spec hai project đều khớp; nhưng phát hiện `BUG-P16-001` ở `T9` (seed/E2E ghim UUID Course sinh động). Codex đã sửa nên **không tự ghi Verified**; Phase 16 chờ agent khác xác minh bản sửa. Cloud dry-run còn bị 403/thiếu `SUPABASE_DB_PASSWORD`.

**Phạm vi đã chốt:**

| Hạng mục | Chốt |
| --- | --- |
| Quyền tạo | **Chỉ Super Admin** — giữ nguyên. ⛔ Không đổi RLS, không mở nav cho giáo viên |
| Trang `session_cover` | **Giữ nguyên 2 file ảnh**, không nhập chữ, không mp3 |
| Trang `vocabulary` | Chuyển sang **bản ghi có cấu trúc**: Hán tự · Pinyin (trường riêng, dạng tách âm tiết) · Nghĩa tiếng Việt · Ảnh (tuỳ chọn) · Audio người thật, **cộng 3 danh sách con**: Tách nghĩa · Câu ví dụ · Cụm từ thường dùng |
| Dữ liệu cũ | Xoá làm lại — **bắt buộc đếm dữ liệu thật trước**; có bộ thẻ người soạn thì **dừng và báo** |
| Tính năng mới | ★ đánh dấu thẻ khó · nhập hàng loạt · xáo trộn (chỉ buổi đang chọn, **không bền qua đăng xuất**) · phát tự động |
| **Không** làm | Theo dõi tiến độ biết/chưa biết · đảo mặt trước-sau · TTS · gợi ý tự động · sơ đồ · AI |

**Ràng buộc kỹ thuật rút ra, phải tôn trọng khi chia task:**

- Hai loại trang có **hai mô hình dữ liệu khác nhau** → `NOT NULL` của `front_image_path`/`back_image_path` phải thành **CHECK theo `kind`**, tuyệt đối không drop vô điều kiện.
- Pinyin lưu **dạng tách âm tiết** (`"hú luó bo"`); mặt sau bỏ dấu cách để ra `húluóbo`. Chiều ngược lại không tự động hoá được.
- Ba danh sách con: ✅ **user chốt 3 cột `jsonb` + Zod** (2026-07-23, `DS-050`). Kèm theo đó là một trách nhiệm: `jsonb` **không có FK và không có CHECK ở tầng DB**, nên **Zod là chỗ DUY NHẤT** cưỡng chế hình dạng — mọi đường ghi phải đi qua nó (`BUG_M10_01`: một hành động, một đường ghi).
- Giữ nguyên: audio người thật (`DS-019`), cấp "buổi", luồng `draft→published→archived`, RLS + signed URL.
- ✅ **Dấu thanh ở ảnh mẫu — user chốt KHÔNG xét (2026-07-23, `DS-050`):** hai ảnh `胡萝卜` chỉ là **mẫu bố cục**, dùng thật sẽ thay ảnh khác, nên không xử lý chuyện `bǔ` vs `bo`. ⛔ Hệ quả: ảnh mẫu là chuẩn cho **cách dựng thẻ**, **không** phải chuẩn cho **nội dung thẻ** — không được nhân bản nội dung của nó vào `seed.dev.sql` ở `P16-T9`.

### Ba ràng buộc MỚI, đọc từ source ngày 2026-07-23 — chưa từng ghi ở đâu

Ba thứ dưới đây là **chặn cứng ở tầng dữ liệu/bảo mật**, không phải chi tiết UI. Nếu chia task mà bỏ qua thì đến lúc code sẽ vỡ giữa chừng.

1. 🔴 **Ảnh nằm trong danh sách con sẽ bị RLS chặn — chính sách hiện tại không thấy chúng.**
   `app.can_student_read_flashcard_media()` cho phép đọc bằng một phép so sánh **liệt kê cứng đúng 3 cột**:

   ```sql
   and p_object_path in (p.front_image_path, p.back_image_path, p.audio_path)
   ```

   §7ter khối 4 (Câu ví dụ) có **ảnh kèm mỗi câu**. Ảnh đó nằm trong `jsonb` → **không** khớp bất kỳ cột nào ở trên → học viên tải ảnh sẽ nhận **403**, trong khi admin xem vẫn thấy bình thường (policy admin đi nhánh khác). Đây đúng dạng lỗi "mỗi bên đều đúng theo tiêu chí của chính nó" nên **không spec nào báo đỏ**.
   → **Đề xuất chốt ở `P16-T0`:** thêm cột `media_paths text[]` trên `flashcard_pages`, do **trigger** tổng hợp từ *mọi* nguồn (front/back/illustration/audio + mọi ảnh trong 3 `jsonb`), có index GIN, và policy dùng `p.media_paths @> array[p_object_path]`. Phép này cùng nghĩa với `p_object_path = any(p.media_paths)` cho một path nhưng dùng được GIN. Một cơ chế duy nhất, một đường ghi duy nhất — đúng luật `BUG_M10_01` trong `CLAUDE.md`, và thêm ảnh mới về sau không phải sửa lại policy lần nữa.

2. 🔴 **Quy ước đường dẫn file chỉ chấp nhận đúng 3 khe.**
   `isOwnedFlashcardMediaPath()` khoá cứng bằng regex `^(front|back|audio)-<uuid>\.(jpg|png|webp|mp3|m4a)$`, và `FLASHCARD_MEDIA_SLOTS = ["front","back","audio"]`. Ảnh minh hoạ của thẻ từ vựng + ảnh của từng câu ví dụ là **khe mới** → phải mở rộng cả hằng số, regex, `flashcardUploadRequestSchema` (đang `.max(3)` file/lượt) và policy Storage. Ảnh câu ví dụ còn cần **chỉ số** trong tên (`example-<n>-<uuid>`) vì một trang có nhiều câu.

3. ✅ **ĐÃ CHỐT 2026-07-23 (đợt 11, `DS-050`): GIỮ 2 cột `front_image_path`/`back_image_path`.**
   Đề xuất ban đầu là `illustration_path` (1 ảnh, tuỳ chọn) cho `vocabulary`; **user chọn giữ 2 cột**, đã biết đánh đổi. Hệ quả phải xử lý ở `P16-T1`, **không được lặng lẽ bỏ qua**: CHECK `flashcard_pages_distinct_media_check` ép hai mặt **phải khác file nhau**, trong khi §7ter của [`docs/10-yeu-cau-flashcard-quizlet.md`](10-yeu-cau-flashcard-quizlet.md) mô tả mặt sau **dùng lại chính ảnh mặt trước**. Hai điều này **không thể cùng đúng**. → `P16-T1` phải hỏi user chọn một trong hai: (a) mặt sau dùng **ảnh khác** và sửa §7ter cho khớp, hay (b) **nới CHECK** cho `vocabulary` để hai mặt được trỏ cùng một file. Trước khi có câu trả lời thì **chưa dựng được template `P16-T5`**.

**Bảng task**

> ⚠️ `P16-T0` là **cổng chặn**: không viết một dòng migration nào trước khi nó xong. Lý do là điều kiện chính user đã chấp nhận khi chốt `Q2` ("xoá làm lại") — phải **đếm dữ liệu thật trước**, và **đếm ở CLOUD**, vì local bị `db reset` liên tục nên số 0 ở local **không chứng minh được gì** (đã đếm local 2026-07-23: `decks=0 · sections=0 · pages=0`).

| ID | Task | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| P16-T0 | **Cổng chặn — đếm dữ liệu thật + chốt 4 điểm mô hình** | Đếm `flashcard_decks/_sections/_pages` **trên cloud** (local đã đếm = 0, chưa đủ kết luận); có bộ thẻ do người thật soạn → **dừng và báo user**, không tự xoá. Chốt bằng văn bản: (1) 3 danh sách con lưu `jsonb` hay bảng con; (2) cơ chế cho học viên đọc ảnh trong danh sách con (đề xuất `media_paths text[]` + trigger + GIN); (3) `vocabulary` dùng `illustration_path` 1 ảnh hay giữ 2 cột; (4) user xác nhận lỗi dấu thanh `bǔ`→`bo` ở ảnh mẫu. **Không sửa code, không viết migration.** | 🟡 **4/5 XONG** — user chốt 2026-07-23 (đợt 11, `DS-050`): (1) **3 cột `jsonb` + Zod**; (2) **`media_paths text[]` + trigger + GIN**, policy thực thi bằng `@>` tương đương `= any(...)` nhưng ăn GIN; (3) **GIỮ 2 cột `front_image_path`/`back_image_path`** (không dùng `illustration_path`) → `flashcard_pages_distinct_media_check` **giữ nguyên**, tức mỗi thẻ từ vựng vẫn cần **2 file ảnh KHÁC NHAU`**; (4) ảnh thẻ mẫu **chỉ là mẫu** — không xét đúng/sai nội dung, dùng thật sẽ thay ảnh khác, nên **không có việc sửa `bǔ`→`bo`**. ✅ **CỔNG ĐÃ MỞ 2026-07-23 (đợt 12): user chạy 2 câu SQL trên CLOUD, kết quả `decks/sections/pages = 0` ở mọi cột, câu liệt kê không ra dòng nào** → không có bộ thẻ do người thật soạn, điều kiện "xoá làm lại" của `Q2` được thoả. Đồng thời user chốt vế `P16-T1`: **giữ nguyên `flashcard_pages_distinct_media_check`, sửa §7ter** — thẻ từ vựng có ảnh thì hai mặt là hai file KHÁC nhau. ☑ **DONE** |
| P16-T1 | Migration mô hình thẻ từ vựng | Cột mới cho `vocabulary`: `hanzi`, `pinyin_syllables` (dạng tách âm tiết), `meaning_vi` + 3 cột danh sách con theo chốt `P16-T0`; `term` được thay hoàn toàn bằng `hanzi`. **Giữ** `front_image_path`/`back_image_path`, ảnh vocabulary tuỳ chọn nhưng hai file phải khác nhau khi cùng có mặt; `session_cover` vẫn bắt buộc hai ảnh. `audio_path` được thiếu ở draft để import, nhưng publish gate bắt buộc. Cơ chế `media_paths` + trigger + GIN và policy Storage dùng `@>`; xoá dữ liệu cũ **chỉ khi `P16-T0` cho phép**. **pgTAP bắt buộc**, gồm bài kiểm ngược: học viên đọc được ảnh câu ví dụ, và **không** đọc được khi buổi chưa `published`. Không đổi RLS của deck/section (`Q1` — chỉ Super Admin) | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-23 (đợt 12). `20260723000070_flashcard_structured_vocabulary.sql`. pgTAP mới **28/28** + pgTAP cũ **33/33**. **Đã kiểm ngược:** khôi phục hàm cũ (liệt kê 3 cột) → đỏ đúng 2 bài (24, 26), hai bài chiều phủ định vẫn xanh |
| P16-T2 | Schema + action + query theo mô hình mới | `schema.ts` tách hai nhánh theo `kind` (`session_cover` giữ nguyên 2 ảnh/không chữ/không mp3 — `Q5`); Zod cho 3 danh sách con; mở rộng `FLASHCARD_MEDIA_SLOTS` + `isOwnedFlashcardMediaPath` + `flashcardUploadRequestSchema` (`.max(3)` không còn đủ); `flashcardAltText` sinh alt từ `hanzi`/`meaning_vi` thay vì `term`. Unit test cho **cắt pinyin tách → viết liền** (`"hú luó bo"` → `húluóbo`) và cho từng nhánh `kind`. `npm run gen:types` chạy lại | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-23 (đợt 12). Thêm `domain/pinyin.ts`, `domain/sublists.ts`; `media.ts` mở khe `example-<n>`; unit **21/21** ở 3 file |
| P16-T3 | Màn soạn thẻ (Admin) — nhập dạng bảng | Viết lại `flashcard-admin-manager.tsx` (919 dòng): form **theo `kind`**, nhiều thẻ trên một màn kiểu Quizlet, 3 trình soạn danh sách con thêm/xoá/sắp xếp được. Giữ `draft→published→archived`, giữ `reorder_flashcard_pages`, giữ quy tắc "buổi phải có trang mở đầu mới publish được" (`P14-T11`). Component test + E2E soạn một thẻ thật rồi **đọc DB** xác nhận | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-24 (đợt 12). Component test xanh + E2E "soạn một thẻ thật đọc DB" xanh. 🔴 **E2E bắt được lỗi sản phẩm:** thẻ chữ thuần không sinh `pageId` → đã sửa |
| P16-T4 | Nhập hàng loạt ("+ Nhập") | Dán nhiều dòng → xem trước → tạo hàng loạt (`Q6`). Phải **idempotent ở tầng DB** (`BUG_M09_01`: unique index + `ON CONFLICT`, không chỉ chặn ở app). Báo lỗi theo **từng dòng**, không nuốt lỗi cả lô. Không nhập được ảnh/audio qua đường này — nêu rõ trên giao diện | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-24 (đợt 12). `…072`: unique `(section_id, hanzi, pinyin_syllables)` + `ON CONFLICT DO NOTHING`; parser `bulk-import.ts` báo từng dòng; pgTAP **15/15** (gồm ghi thẳng bảng vẫn bị chặn) + parser unit **6/6** + E2E. **Chuyển luật audio hàng→công bố** vì đường này không nhập audio |
| P16-T5 | Template thẻ học viên — mặt trước + mặt sau 5 khối | Dựng thẻ **bằng chữ**, đúng §7ter tại thời điểm 2026-07-23: mặt trước từng căn pinyin **trên từng chữ Hán**; mặt sau 5 khối có màu viền. **⚠️ Phần bố cục mặt trước đã bị yêu cầu mới `REVIEW-FRAME-7` (2026-07-27) thay thế** bằng ba dòng độc lập Hán tự → pinyin → nghĩa, rồi ảnh; phần “dựng bằng chữ, không `object-cover`” vẫn hiệu lực. Đo thật ở 360/390/430/768/1024/1280 theo `DS-038`; giữ hoạt ảnh lật `P14-T9` + `prefers-reduced-motion`; giữ player `P14-T12` (`0.5×/0.75×/1×`) | ◐ **CODE XONG, chờ xác minh độc lập** — Claude 2026-07-23 (đợt 12). Thẻ dựng bằng CHỮ; chiều cao do khối sizer grid quyết định nên chữ tự xuống dòng, không `object-cover` cắt. ✅ **Nợ đo đã đóng qua `T8`**: `flashcard-responsive` đo **6 bề rộng × 2 project 16/16**, nay nằm trong full suite `314/314` xanh (đợt 13) |
| ~~P16-T6~~ | ⛔ **HẾT HIỆU LỰC 2026-07-25** — xáo trộn + phát tự động đã BỎ HẲN (user chốt, xem §Khung một-màn-hình đợt 26). Giữ dòng này để lịch sử không hụt. ~~Xáo trộn + phát tự động~~ | Xáo trộn **chỉ buổi đang chọn**, **giữ trong bộ nhớ phiên**, đăng xuất → đăng nhập lại **trở về thứ tự gốc** (`Q6`); ⛔ không `localStorage`, không ghi DB. Phát tự động dừng được, tôn trọng `prefers-reduced-motion`. E2E **dựng lại đúng kịch bản đăng xuất/đăng nhập** để chứng minh thứ tự trở về gốc — không chỉ kiểm "có nút" | ◐ **CODE XONG, chờ xác minh độc lập** — Claude 2026-07-23 (đợt 12). Thứ tự xáo trộn giữ trong **state React**, cố ý KHÔNG dùng `sessionStorage` (nó sống qua đăng xuất/đăng nhập trong cùng tab → vi phạm đúng điều `Q6` đòi). Phát tự động luôn do người dùng bấm, luôn dừng được (WCAG 2.2.2). ✅ **Nợ E2E đã đóng qua `T8`**: kịch bản đăng xuất → đăng nhập lại bằng CONTEXT MỚI chứng minh thứ tự về gốc, nay trong full suite `314/314` xanh (đợt 13) |
| P16-T7 | ★ Đánh dấu thẻ khó | Bảng mới `(student_id, page_id)` + RLS: học viên chỉ đọc/ghi của chính mình, kiểm cả chiều **IDOR**. Unique index chống bấm hai lần (`BUG_M09_01`). ⛔ **Không** đụng mastery của Ôn câu sai (tránh hai nguồn sự thật); ⛔ **không** làm theo dõi biết/chưa biết (`Q4` hoãn). pgTAP + E2E | ◐ **CODE XONG, chờ xác minh độc lập** — Claude 2026-07-23 (đợt 12). `20260723000071_flashcard_starred_pages.sql`: khoá chính GHÉP `(student_id, page_id)` + `on conflict do nothing`, RPC `set_flashcard_star(page_id, starred)` nhận trạng thái **mong muốn** chứ không phải toggle (toggle không idempotent). pgTAP **18/18** gồm IDOR **cả hai chiều**. ✅ **Nợ E2E đã đóng qua `T8`**: ★ ghi DB rồi đọc lại, nay trong full suite `314/314` xanh (đợt 13) |
| P16-T8 | **Đóng `P15-T5b` + `P18-T7`** — pass `uiux-redesign` | Chạy đúng governance `uiux-redesign`: **baseline đo bằng trình duyệt trước khi sửa** (13 màn không áp dụng — ở đây là `/student/review` tab Flashcard + `/admin/flashcards`), 6 bề rộng × 2 project, axe. Nửa học viên theo Learning Journey Bento + palette `student-*` (`D-28`); nửa Admin theo hướng **mật độ cao** như Phase 18, **không** Bento (`DS-044`). Ràng buộc `DS-003` áp lại từ task này: **không** đổi query/action/RPC/RLS/validation/nhãn — mọi thay đổi đó phải đã xong ở `P16-T1`…`T7`. Báo cáo `uiux-redesign/module-reports/`, cập nhật QA board. Đóng `P15-T5b` và `P18-T7` | ◐ **CODE + ĐO XONG, chờ xác minh độc lập** — Claude 2026-07-24 (đợt 12). Báo cáo `module-reports/P16_flashcard.md`, changelog, QA board cập nhật. E2E `flashcard-responsive.spec.ts` đo 6 bề rộng × 2 project: **chromium 16/16 + mobile 16/16**. `DS-003` tôn trọng (đổi DB/API đã xong ở `T1`…`T7`). Khép `P15-T5b` + `P18-T7` |
| P16-T9 | Quality gate + seed + docs | `seed.dev.sql` có **một bộ thẻ mẫu đủ 5 khối** để mọi màn không rỗng (bài học `P18-T10`: `/admin/reports` giấu lỗi ISO suốt nhiều tháng vì **seed rỗng nên bảng luôn trống**). Cập nhật `docs/10`, QA board, changelog. `npm run lint && npm run typecheck && npm test && npm run build` xanh + **full E2E một lượt trên máy rảnh** | ◐ **FIXED, chờ xác minh độc lập** — Claude đã chạy full E2E `314/314`; Codex tái dựng DB sạch và phát hiện `BUG-P16-001`: seed/E2E ghim UUID cũ của Course nên `db:reset → db:seed:dev` đỏ FK. Đã sửa bằng khóa nghiệp vụ `VCB-BANK` + test khóa; sau sửa reset→seed exit 0, Chromium `16/16`, Pixel 7 `16/16`, lint/typecheck/build exit 0, Vitest `256/256`. Vì Codex là người sửa bug mới nên **không tự ghi Verified**. Cloud dry-run còn 403/thiếu credential |

### `P16-T10` — 4 yêu cầu Admin flashcard sau nghiệm thu (user chốt 2026-07-24, `D-35`)

| Task | Nội dung | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| P16-T10a | **Xoá hẳn cột `sense_breakdown`** | Khối "Tách nghĩa" đã bỏ khỏi code ở đợt 16; nay xoá cột khỏi DB sau khi user đếm CLOUD ra `tong_the_tu_vung = 206 · co_tach_nghia = 0`. Phải sửa **cả hai** CHECK còn tham chiếu (`…_kind_order_check`, `…_sublists_array_check`) và trigger `app.sync_flashcard_media_paths()` — để `drop column` tự dọn sẽ mất luôn những vế còn cần. pgTAP + seed + `db:types` theo sau | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-24 (đợt 17). `…074`. pgTAP `flashcard_structured_vocabulary` **29/29**. **Kiểm ngược:** dựng lại cột → đỏ **đúng 2 bài** (4 và 17) |
| P16-T10b | **Nhập hàng loạt kèm câu ví dụ + cụm từ** | Định dạng `hanzi \| pinyin \| nghĩa \| <câu ví dụ> \| <cụm từ>`; cột 4–5 **tuỳ chọn** để dòng 3 cột chạy y hệt cũ. Mục ngăn bằng `;;`, trường ngăn bằng `~`. **Lỗi phải chỉ đúng MỤC CON nào hỏng** (điều kiện Claude cam kết khi user chọn định dạng "một dòng chứa tất cả" thay vì đề xuất dòng phụ). RPC phải GHI hai cột `jsonb`. Thẻ đã tồn tại → **bỏ qua cả khối**, bảng xem trước ghi rõ | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-24 (đợt 17). `…075`. Unit **15/15** (6 case cũ giữ nguyên trừ 1 vế tự mâu thuẫn, xem ghi chú), pgTAP `flashcard_bulk_import` **19/19**. **Kiểm ngược:** tắt bộ đọc danh sách con → **6 bài mới đỏ, 9 bài cũ vẫn xanh**; khôi phục RPC `…072` → đỏ **đúng 2 bài** ghi DB |
| P16-T10c | **Admin xem trước ĐÚNG mặt học viên thấy** | Bỏ hai ô ảnh thô + chữ "Không có ảnh". `VocabularyFront`/`VocabularyBack`/`FlashcardFaceContent` **tách ra file dùng chung** `components/flashcard-face.tsx`, **cả hai màn cùng gọi** — vẽ bản thứ hai cho Admin là tạo hai nguồn sự thật (`BUG_M10_01`). Ô thu nhỏ dùng `transform: scale` trong khung `overflow-hidden`, đặt `aria-hidden`, **bấm để phóng to** trong dialog. Khung cắt phải nằm TRONG nút, không bọc ngoài (kẻo cắt vòng focus 3px) | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-24 (đợt 17). Thêm bài kiểm **TĨNH** `tests/unit/flashcard-face-single-source.test.ts` khoá "một nguồn sự thật". **Kiểm ngược:** rỗng hoá ô xem trước + chép lại `VocabularyBack` sang màn Admin → đỏ **đúng 2 bài** |
| P16-T10d | **Tạo nhiều buổi + xoá hàng loạt** | Tạo dải "từ buổi X đến buổi Y"; xoá tất cả buổi của bộ thẻ; xoá tất cả trang trong một buổi. **RPC kiểm `super_admin` + chỉ buổi `draft`.** "Xoá" là **xoá MỀM** — `AGENTS.md` cấm hard delete và `…066` đã cài trigger chặn xoá cứng; buổi vì thế cần cột `archived_at` và khoá số buổi phải thành **partial index**, nếu không xoá xong sẽ không tạo lại được "Buổi 1". Nút xoá đặt ở **"Vùng nguy hiểm"** tách khỏi cụm nút thường; hộp thoại xác nhận thường, không bắt gõ lại tên (`D-35` điểm 4) | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-24 (đợt 17). `…076` + pgTAP mới `flashcard_section_bulk_ops` **22/22** (phủ 3 vế fail-closed + "buổi đã công bố không xoá được" + "số buổi được giải phóng"). Bố cục nút theo skill `ui-ux-pro-max` (`destructive-nav-separation`, `primary-action`). **Kiểm ngược:** đưa nút xoá về cụm nút thường → đỏ **đúng 2 bài** |

### `P16-T11` — Gắn ảnh mặt trước + audio HÀNG LOẠT cho cả buổi (user yêu cầu 2026-07-24)

Lời than gốc: *"thêm ghi âm cho tất cả trang trong buổi phải vào sửa từng trang, bấm lưu, đợi thoát ra, rồi vào tiếp"* — buổi 20 thẻ tốn ≈100 cú bấm. Thiết kế đầy đủ ở [`docs/11-thiet-ke-gan-media-hang-loat.md`](11-thiet-ke-gan-media-hang-loat.md) (dùng skill `ui-ux-pro-max`). **User chốt:** đặt ở tab thứ 2 của dialog "Nhập hàng loạt" (không thêm nút thứ 5) · **không làm ảnh mặt sau**.

| Task | Nội dung | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| P16-T11a | **Ghép file ↔ thẻ, fail-closed** | `domain/bulk-media.ts` thuần: 3 tầng khoá (Hán tự → pinyin bỏ dấu → **số đang hiện trên màn hình**). 🔴 Trùng khoá (行 xíng/háng, 是/事 cùng ra `shi`) → **`unmatched`, không đoán** — gắn nhầm audio là lỗi im lặng không ai thấy. 🔴 Số lấy đúng số đang hiện, **không dồn lại** cho thẻ từ vựng: dồn thì lệch một bậc trên cả buổi. Gán tay thắng ghép tự động | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-24 (đợt 18). Unit **24/24**. **Kiểm ngược:** phá guard trùng khoá → đỏ **đúng 2 bài**, 22 bài kia vẫn xanh |
| P16-T11b | **Một lượt xin vé cho cả buổi** | 🔴 `consumeRateLimit("material_upload")` tiêu 1 đơn vị **mỗi lượt gọi**, trần **20/giờ** → gọi lặp từng thẻ thì buổi ≥21 thẻ không chạy xong và khoá admin cả tiếng. `createFlashcardBulkUploadTicketsAction` nhận cả lô, kiểm mọi `pageId` thuộc đúng buổi + `kind='vocabulary'`, giữ nguyên quy ước đường dẫn nên `isOwnedFlashcardMediaPath` và policy Storage không phải sửa | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-24 (đợt 18). E2E đọc log máy chủ xác nhận **1 lượt gọi cho 3 file** |
| P16-T11c | **Ghi qua RPC `…077`** | `attach_flashcard_section_media` — fail-closed trong DB (super_admin + draft + trang thuộc buổi + không phải trang mở đầu, vi phạm thì **huỷ cả lượt**). ⛔ **Không** đi qua `flashcardPageSchema`: payload cả trang sẽ ghi rỗng đè `example_sentences`/`common_phrases`. `front_alt` do tầng app tính rồi truyền xuống (một chỗ sinh alt duy nhất); DB giữ vế `alt_pairing_check`. Trả `removed_paths` để dọn bucket | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-24 (đợt 18). pgTAP mới **23/23**; catalog guard bump `70→71` sau khi **đo thật** trên DB sạch. **Kiểm ngược:** bỏ vế bắt buộc `front_alt` → đỏ **đúng bài 10** |
| P16-T11d | **Giao diện tab thứ 2** | Bảng đối chiếu từng thẻ trước khi chạy (dùng lại mô hình của tab "Danh sách chữ"). 5 trạng thái đều có **chữ**, không chỉ màu. 🔴 Ô "Ghi đè" **mặc định TẮT** vì thay = xoá hẳn file cũ, không undo được. Nguyên tử **theo từng thẻ**, không theo cả lô. Kéo–thả chỉ là bổ trợ, luôn có `<input type=file>` thật. `Progress` mới có `role="progressbar"` + số "14/38" | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-24 (đợt 18). E2E `34/34` cả hai project (32 → +2), phủ cả 3 tầng khoá trong một bài và khép vòng **"hết Thiếu audio → công bố được"** |

### `P16-T12` — Bỏ ảnh mặt sau khỏi thẻ từ vựng (user chốt 2026-07-25)

User đổi cơ chế mặt sau: nay dựng bằng CHỮ (4 khối §7ter) nên ô ảnh mặt sau thẻ từ vựng là thứ thừa — *"không cần ảnh nữa, để thì thừa"*. Thay thế hẳn quyết định `P16-T1` (2026-07-23, khi đó mặt sau còn mang được ảnh riêng).

| Task | Nội dung | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| P16-T12 | **Thẻ từ vựng không còn `back_image_path`** | ⛔ KHÔNG drop cột (dùng chung với trang mở đầu — vẫn hai ảnh). Thêm vế `kind='vocabulary' ⇒ back null` vào `flashcard_pages_image_kind_check` (`…078`). Đo cloud trước khi siết (`co_anh_mat_sau=0`). Bỏ khỏi Zod nhánh vocabulary, `pageValues`/`declaredMedia`, ô UI (giữ cho cover), `VocabularyBack`, seed. `distinct_media_check` giữ nguyên cho cover | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 19). `…078`. pgTAP `flashcard_structured_vocabulary` cập nhật (bài mới "thẻ từ vựng KHÔNG được mang ảnh mặt sau"); Vitest `299/299`, pgTAP `516/516`, E2E `34/34`. **Kiểm ngược:** làm yếu constraint → đỏ đúng bài 11. ⛔ CHƯA push cloud |

### `P16-T13` — Bộ dữ liệu 35 buổi từ “Mẫu câu tác chiến” (user yêu cầu 2026-08-04)

| ID | Task | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| P16-T13 | **Chuẩn hoá dữ liệu nhập Flashcard từ 3 module VCB** | Đọc đúng `PHẦN 2 - MẪU CÂU TÁC CHIẾN` của từng buổi trong 3 file TXT; tạo một file Markdown chia Module/Buổi; bỏ buổi kiểm tra/thi và không nhân đôi phần nguồn trùng; tách mọi câu lựa chọn dùng `/` thành các thẻ độc lập; mỗi thẻ đúng một dòng 5 cột, cột 4 đúng một mục có nhãn hợp lệ, cột 5 đúng ba mục với mục đầu là khung câu; không có Tab hoặc ký tự phân cách lọt vào nội dung; toàn bộ dòng chạy xanh qua parser nhập hàng loạt thật và nằm trong giới hạn Zod hiện hành. | ☑ **DONE — Codex 2026-08-04.** `docs/data/VCB_35_BUOI_MAU_CAU_TAC_CHIEN_IMPORT.md`: 162 thẻ; bỏ 14/28/35; khử lặp Buổi 30; tách lựa chọn `/` ở Buổi 1 và 5. Parser thật 2/2; lint 0; typecheck 0; Vitest 521/521; build 0. |

### `BUG-P16-002` — Nhập hàng loạt báo "N file tải lên không hợp lệ hoặc đã mất" (user báo 2026-07-25)

User thả 34 file (17 ảnh + 17 mp3) vào tab "Ảnh & Audio", chờ rất lâu rồi nhận `31 file tải lên không hợp lệ hoặc đã mất` và **mất sạch** công tải lên. Kèm yêu cầu thứ hai: *"load 34 ảnh và mp3 lên cùng lúc rất chậm"*.

| Task | Nội dung | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| BUG-P16-002a | **Không xoá dữ liệu vì một lỗi chưa rõ** | Bước xác minh cũ coi **mọi** lỗi (kể cả trục trặc đường truyền) là "file hỏng" rồi `removeFlashcardObjects` — client thấy lỗi lại dọn nốt phần còn lại. Nay tách hai vế: soi được mà sai → xoá; **không soi được → giữ nguyên, không ghi gì**, trả `keepUploads` để client đừng dọn. Một khe hỏng chỉ loại **khe đó**, 33 file lành vẫn được gắn | ☑ **FIXED, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 20) |
| BUG-P16-002b | **MIME lúc tải lên phải khớp bucket** | 🔴 `uploadToSignedUrl` **bỏ qua** tuỳ chọn `contentType` khi thân request là Blob/File — nó gói FormData và để trình duyệt khai theo `File.type`, mà `File.type` lấy từ registry Windows. Đo trên máy user: `.webp` **không có** mục Content Type → rỗng → bucket từ chối `mime type application/octet-stream is not supported`, dù `matchFlashcardMediaFiles` đã bảo "hợp lệ". Nay `file.slice(0, size, ticket.contentType)` ép đúng kiểu server suy từ đuôi file (không sao chép byte) | ☑ **FIXED, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 20). Dựng lại thật: cũ HỎNG, mới OK và bucket lưu `image/webp` |
| BUG-P16-002c | **Bớt round-trip** | Soi file: 34 lượt `storage.info()` → **1 lượt** RPC `flashcard_media_objects_info` (`…079`, `security invoker` nên RLS `storage.objects` vẫn áp dụng). Ký vé: nối đuôi → theo lô 8. Tải lên: 4 → 6 song song | ☑ **FIXED, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 20). Đo 5 vòng, trung vị **761 ms → 244 ms (3,1×)** cho bước soi; ký vé 616 → 496 ms trên localhost (chênh lệch lớn hơn nhiều trên cloud vì RTT chiếm phần chính) |
| BUG-P16-002d | **Lỗi phải đọc được** | Bản cũ nói "31 file hỏng" mà không nói **file nào** — chính vì vậy không truy được nguyên nhân từ ảnh chụp màn hình. Nay server trả `rejectedPaths`, client đổi ngược về tên file người soạn đã thả; nhánh lỗi không còn vứt `failedFiles` | ☑ **FIXED, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 20) |

### `BUG-P17-002` / `BUG-P17-003` — Trang QR `/t/<mã>`: mất nút ▶ và trang mở đầu TRẮNG trên điện thoại (user báo 2026-07-25)

User quét mã trên máy thật (1080px, Chrome Android) và gửi hai ảnh chụp: thẻ từ vựng **không còn nút mũi tên phải**, thẻ 1 (trang mở đầu) **trắng tinh chỉ còn một đường kẻ mảnh**. ⚠️ `BUG-P17-001` đã dùng cho lỗi chấm điểm `result_published_at` (đợt 16) — hai bug này lấy `002`/`003`.

| Task | Nội dung | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| BUG-P17-002 | **Nút ▶ phải nằm trọn trong màn 320→430px** | `StudentAudioPlayer` không phải một nút mà là khối `flex-wrap` rộng tối thiểu ~390px và **không co được** (nút phát `min-w-32` + chữ "Tốc độ" + 3 nút `min-w-16`); đặt cùng MỘT hàng `flex` với `[◀] [Lật thẻ] [▶]` thì hàng cần ~500px trong 328px có thật → phần dư bị `overflow-hidden` **cắt đứt nút ▶**. Nay **hai hàng**: audio ở trên (`density="compact"` mới — bỏ `min-w` nút phát, 3 nút tốc độ về 44px, ẩn chữ "Tốc độ" nhưng `role="group"` vẫn giữ `aria-label`), điều hướng ở dưới với CTA chính sát đáy. Mũi tên `size-12` (48px) trên điện thoại, `sm:size-14` như cũ. **Mặc định `comfortable` nên màn học viên không đổi một pixel** | ☑ **FIXED, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 24). E2E đo **toạ độ nút** ở đủ 6 bề rộng. **Kiểm ngược:** bản cũ đỏ với `x + width = 488.1875` trong màn 360px |
| BUG-P17-003 | **Trang mở đầu phải có chiều cao thật** | Trang mở đầu là mặt thẻ duy nhất còn dựng bằng ẢNH, mà `next/image fill` là `position:absolute` nên **không đẩy được chiều cao nào**; chiều cao vốn đến từ `--fc-face-min-h`, mà trang công khai **cố ý** đặt `0px` (sàn cứng 360px làm vỡ máy màn ngắn — quyết định của `P17-T1`, giữ nguyên). Nay khung ảnh mang `data-fc-image-face` và `.fc-public` cấp lại chiều cao bằng `aspect-ratio: 4/5` + trần `55dvh` (giữ chỗ sẵn ⇒ CLS = 0; trần là vế chống vỡ nằm ngang), kèm `object-contain` **chỉ trong `.fc-public`** để không cắt chữ trên trang dạy học | ☑ **FIXED, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 24). E2E đo **chiều cao mặt thẻ 1** (> 200px) và vẫn nằm trong màn. **Kiểm ngược:** bản cũ đỏ với `Received: 2` — đúng hai đường viền, đúng đường kẻ trong ảnh user gửi |

🔴 **Bài học về BÀI KIỂM, không phải về code:** bộ E2E cũ đã có bài "không tràn ngang" ở đủ 6 bề rộng và **vẫn xanh suốt** trong khi nút ▶ mất hẳn — vì khung ngoài có `overflow-hidden` nên phần tràn bị **cắt** chứ không sinh cuộn ngang, `scrollWidth == clientWidth`. Tương tự, bài "media được ký" soi `src` của `<img>` nên không thấy ảnh nằm trong một cái hộp `0px`. **Đo bố cục phải đo toạ độ/kích thước của chính phần tử** (`boundingBox()`), không đo `scrollWidth`.

📌 **Đọc kèm:** hai bug này sửa trong `.fc-public`; đợt 25 khối CSS đó đổi tên thành **`.fc-frame`** và chuyển về `globals.css` để màn Ôn tập dùng chung (xem mục ngay dưới). Nội dung luật không đổi, chỉ đổi tên và chỗ ở.

---

### Khung đọc thẻ MỘT MÀN HÌNH cho màn Ôn tập của học viên (user chốt 2026-07-25)

User: *"tôi rất thích giao diện flashcard công khai từ mã QR này, áp dụng giao diện này cho giao diện flashcard trong module ôn tập. Trang flashcard trong module ôn tập hiện tại nó không nằm trong 1 khung hình, phải lướt lên lướt xuống nhiều để tương tác — tôi muốn trong 1 khung hình phải có 3 nút xáo trộn, thứ tự gốc, phát tự động, flashcard, mũi tên trái và phải, nút lật thẻ, nút phát video, 0.5x, 0.75x, 1x."*

Đo trên bản cũ ở 360×800: trang cao **1795px** trong khung nhìn 800px — hơn hai màn hình phải lướt.

⚠️ **Không đặt ID `P17-Tx`:** repo này đang dùng `P17-T1` cho **hai** việc khác nhau (Teacher Workspace Redesign ở §Phase 17, và trang flashcard công khai ở `WORKLOG`). Thêm một cái thứ ba là làm cho ID vô nghĩa, nên ba việc dưới đây mang tiền tố riêng.

| Task | Nội dung | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| REVIEW-FRAME-1 | **Khung ba vùng dùng chung** | Trích hình học của trang QR ra `flashcard-reader-frame.tsx` (`FlashcardReaderFrame` · `FlashcardFrameHeader` · `FlashcardFrameStage` · `FlashcardFrameControls` · `FlashcardTapArea`), **cả hai** trình đọc cùng gọi. Chép JSX sang màn Ôn tập là đúng hình dạng `BUG_M10_01` — mà khối đó vừa tốn một đợt sửa (`min-h-0`, `min-h-full`, safe-area, thanh điều khiển hai hàng). CSS `.fc-public` → **`.fc-frame`** chuyển về `globals.css` (file trong `(public)/` không nạp cho `(dashboard)/`), xoá `public-flashcard.css` | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 25). Trang QR giữ nguyên hành vi: `public-flashcard` E2E vẫn `16/16` mỗi project |
| REVIEW-FRAME-2 | **Màn Ôn tập vào khung, mặc định TOÀN MÀN HÌNH** | `fixed inset-0` (che chrome ngay từ lần vẽ đầu, không nháy) + `html[data-flashcard-focus]` ẩn `[data-dashboard-chrome]`/`[data-review-chrome]` và khoá cuộn nền — cùng lối `data-exam-active` đã có. ✕ chuyển sang dạng `inline` (**không có trạng thái chết**), ⛶ vào lại. Cờ dọn ở cleanup nên đổi tab/rời trang là chrome trở lại. Giữ NGUYÊN mọi tính năng học viên: ★, mục lục buổi, xáo trộn/thứ tự gốc, phát tự động, hoạt ảnh chuyển trang, `autoPlayToken` | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 25) |
| REVIEW-FRAME-3 | **Vừa MỘT khung hình ở 360×800** | ★ thu về nút 44px ở đầu khung (giữ `aria-label` cả câu); mục lục buổi chỉ dựng khi có ≥2 buổi; `density="compact"` cho trình phát; hàng nút điều hướng `[◀][Lật thẻ][▶]` sát đáy. E2E đo **trang không cuộn dọc** + **toạ độ 12 nút** nằm trong khung nhìn + ngưỡng touch target theo đúng loại con trỏ | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 25). **Kiểm ngược:** bản cũ đỏ với `scrollHeight = 1795` trong khung nhìn 800px |

✅ **Món "còn nợ" ở trên đã XONG ở đợt 26** — user báo đúng nó là lỗi: *"phần nội dung flashcard thì phải lướt lên lướt xuống thì mới thấy đầy đủ nội dung"*. Xem mục ngay dưới.

---

### Vòng 2 của khung một-màn-hình — user phân tích tiếp 2026-07-25 (đợt 26)

User chỉ ra ba điểm còn sai trên ảnh chụp máy thật, kèm hướng đi: *"flashcard không cần cuộn lên xuống vẫn phải thấy đầy đủ nội dung. Bỏ luôn 3 nút xáo trộn, thứ tự gốc và phát tự động (bỏ hẳn 3 chức năng này). Chữ buổi 1 buổi 1 và mục lục buổi có thể đẩy lên cao nhất… chỗ mục lục buổi có thể cho nút nó lùn lại hơn xíu… bạn làm mọi cách để chừa khoảng trống cho flashcard."*

| Task | Nội dung | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| REVIEW-FRAME-4 | **Không mặt nào phải cuộn** | Gốc rễ là `FlashcardSizer`: nó đo chiều cao thẻ bằng mặt CAO HƠN, nên thẻ có mặt sau 4 khối cao gấp đôi màn và mặt trước bị đẩy lệch khỏi vùng nhìn (user: *"chỉ thấy hình ảnh và dịch tiếng Việt, phải lướt lên mới thấy pinyin và hán tự"*). Nay khung dùng `FlashcardSurface fill` — thẻ cao ĐÚNG vùng thẻ — và việc "vừa nội dung" chuyển vào từng mặt: mặt trước cho **ảnh co** (`flex-1 min-h-0`), mặt sau **thu cỡ chữ** (`FitText`, thu bằng `font-size` chứ không `transform` để chiều cao layout co theo thật). Vùng thẻ đổi sang `overflow-hidden` để không còn cửa nào lặng lẽ thành cuộn | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 26). Đo thật 360×800: `fit-scale = 0.780` (chạm sàn), hộp mặt sau `clientHeight = scrollHeight = 522` ⇒ vừa khít, cả 4 khối thấy hết. **Kiểm ngược:** đặt `MIN_SCALE = 1` (tắt thu chữ) → đỏ đúng "mặt back còn phải cuộn mới đọc hết" |
| REVIEW-FRAME-5 | **Bỏ hẳn 3 chức năng + bóp đầu khung** | Xoá xáo trộn / thứ tự gốc / phát tự động (code + state + effect + test + docs; `Q6`/`P16-T6` hết hiệu lực). Bỏ `pt-[env(safe-area-inset-top)]` cho khung trong dashboard — vỏ dashboard **không** khai `viewportFit: cover` nên chuẩn nói inset = 0, nhưng trình duyệt trong Zalo vẫn báo ~30px, thành dải trống user thấy. Padding dọc đầu khung 8→6/4px, ngang 16→12px, nút mục lục buổi `h-11`→`h-9` (36px cho chuột; cảm ứng vẫn 44px do `globals.css`) | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 26). Bài kiểm ghim chiều phủ định: "KHÔNG còn xáo trộn / thứ tự gốc / phát tự động" |
| REVIEW-FRAME-6 | **Vào module không nhảy thẳng vào flashcard** | Hai lo ngại ngược nhau của user: vào thẳng thì *"người kém công nghệ sẽ không biết sự tồn tại của Ôn Tập Câu Sai"*; không vào thẳng thì *"sợ người ta không biết cách làm rồi complain web dỏm"*. Chốt: tab Flashcard mở ra **trang mở đầu module** (tên bộ thẻ · N thẻ · M buổi + một CTA `Bắt đầu ôn thẻ` cao 56px) — hai tab vẫn thấy được — **kèm `FlashcardStartHint`**: mũi tên ↓ động chỉ vào CTA, có ✕ (tắt lượt này) và "Không nhắc lại" (ghi `localStorage`). Tôn trọng `prefers-reduced-motion`; đọc storage bằng `useSyncExternalStore` nên không nháy và không lệch hydrate | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-25 (đợt 26) |
| REVIEW-FRAME-7 | **Dựng lại bố cục mặt trước dùng chung** | Áp cho **cả** trang QR `/t/<mã>` và Flashcard trong module Ôn tập qua đúng một `FlashcardFaceContent`: thứ tự dọc **Hán tự → pinyin → nghĩa tiếng Việt → ảnh**; pinyin lớn nhất, nghĩa lớn hơn Hán tự nhưng nhỏ hơn pinyin; Hán tự là **một chuỗi liền**, không chia cột theo âm tiết nên khoảng cách glyph không phụ thuộc độ dài pinyin; ba dòng chữ nằm ngay trên ảnh (khoảng hở ≤ 24px) và cụm chữ + ảnh ở gần tâm thẻ; vẫn vừa một màn hình, không làm mặt trước cuộn. Unit ghim chuỗi Hán tự liền; E2E đo thứ tự, cỡ chữ và hình học thật trên cả hai trình đọc; cập nhật §7ter vì quyết định cũ “pinyin căn trên từng chữ Hán” hết hiệu lực; lint/typecheck/test/build xanh | ☑ **CODE + ĐO XONG, chờ user smoke — Codex 2026-07-27.** Lint/typecheck/build xanh; Vitest 346/346; Playwright Chromium 35/35 + Mobile 35/35; đã kiểm tra ảnh chụp 360×800. |
| REVIEW-FRAME-8 | **Cỡ chữ mặt trước tự thích nghi theo độ dài nội dung** | Dùng dữ liệu thật 35 buổi trong `tuvung.md` để chọn biên; từ/cụm ngắn phải tự phóng lớn, câu dài phải tự co theo kích thước render thực tế thay vì ngưỡng ký tự cứng; ba dòng co cùng tỷ lệ để giữ **pinyin > nghĩa > Hán tự**. Áp qua component dùng chung nên cả `/student/review`, `/t/<mã>` và preview Admin nhận cùng hành vi. Không cắt chữ, không tràn ngang, không làm mặt trước cuộn; giữ thứ tự và khoảng cách sát ảnh của `REVIEW-FRAME-7`. Có unit test cho cấu hình co chữ và E2E đo đối chứng thẻ ngắn lớn hơn thẻ dài ở mobile lẫn desktop; lint/typecheck/test/build xanh. | ☑ **CODE + ĐO XONG, chờ user smoke — Codex 2026-07-27.** Đã phân tích 564 thẻ (559 từ/cụm + 5 câu); từ/cụm tăng đúng 5px; câu co theo tải ba dòng + overflow thật. Lint/typecheck/build xanh; Vitest 74 file / 349 test; Playwright Chromium 37/37 + Mobile 37/37; đã xem ảnh 360×800 của từ ngắn và câu dài. |

**Thứ tự bắt buộc:** `T0` → `T1` → `T2` → (`T3` ∥ `T5`) → (`T4` ∥ `T6` ∥ `T7`) → `T8` → `T9` → `T10` → `T11` → `T12`.
`T3` và `T5` chạy song song được vì một bên soạn, một bên đọc — nhưng **cả hai đều phải đợi `T2`**, nếu không sẽ có hai cách hiểu khác nhau về cùng một bản ghi, đúng mẫu hỏng `UX-UIUX-M25-010`.

---

### Mã QR CỐ ĐỊNH cho 35 buổi — `QRLINK-1` (user chốt 2026-07-27, `D-39`)

User: *"trang flashcard qr công khai hiện tại cần phải công bố mới có được, nhưng bây giờ sếp tôi muốn có ngay link của 35 buổi… không cần link random nữa, hãy cho tôi link cố định luôn của 35."*

Yêu cầu này va vào **hai** vế của `D-36` cùng lúc, và cả hai đều cố ý chứ không phải sơ suất — nên đây là đổi **quyết định**, không phải sửa lỗi:

| Vế của `D-36` | Vì sao nó chặn | Xử lý ở `D-39` |
| --- | --- | --- |
| Mã **ngẫu nhiên 60 bit** (`app.new_flashcard_link_token`) | Chỉ biết mã sau khi bấm tạo → không đưa trước cho bên dàn trang được | Mã sinh theo công thức `slug(mã khoá)-<số buổi 2 chữ số>`. Hàm cũ **giữ nguyên**, không xoá |
| `create_flashcard_public_link` **từ chối buổi chưa công bố** | `VCB-BANK` mới công bố 1/35 buổi (đo cloud 2026-07-25) → 34 buổi không có mã để in | Bỏ vế `published` ở đường **TẠO**; đường **ĐỌC** giữ nguyên, thêm trạng thái `coming_soon` |

| Task | Nội dung | Definition of Done | Trạng thái |
| --- | --- | --- | --- |
| QRLINK-1a | **Mã cố định, đoán trước được** | `app.flashcard_fixed_link_token(section_id)` (`stable`) + nới `flashcard_public_links_token_shape_check` sang slug `^[a-z0-9]+(-[a-z0-9]+)*$` dài 3–48. 🔴 **Mã ngẫu nhiên đã in PHẢI lọt hình dạng mới** — có bài kiểm riêng, vì nới sai chiều là giết hàng loạt QR đã nằm trên giấy. Bản sao công thức ở TS (`flashcardFixedPublicToken`) chỉ để **hiện trước** địa chỉ, có bài ghim cùng cặp vào/ra với bản SQL | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-27. pgTAP ghim **chuỗi cụ thể** `kh-qr-01`, không ghim hình dạng: bài `matches(...)` vẫn xanh kể cả khi mã quay về ngẫu nhiên |
| QRLINK-1b | **"Có link" tách khỏi "đã công bố"** | Đường TẠO chỉ còn chặn buổi đã xoá mềm. Đường ĐỌC trả `state = coming_soon` **không kèm một chữ nội dung nào** (không tiêu đề, không Hán tự, không đường dẫn media) → trang "Buổi N sắp mở" thay cho 404. ⛔ `share.can_read_public_flashcard_media` **giữ nguyên** vế `published`: nới theo là rò media chưa duyệt trong khi giao diện vẫn nói "sắp mở" | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-27. **Kiểm ngược:** bỏ vế `published` khỏi helper media → đỏ đúng bài 29 *"buổi NHÁP tuy đã có liên kết nhưng media vẫn KÍN"* |
| QRLINK-1c | **Một lượt cho cả bộ thẻ + danh sách chép được** | `create_flashcard_public_links_for_deck(deck_id, replace_legacy)` chạy trọn trong MỘT transaction (đứt mạng giữa chừng không để lại trạng thái nửa vời), idempotent theo `BUG_M09_01`. Cả RPC lẻ lẫn RPC hàng loạt đi qua **một** đường ghi `app.upsert_flashcard_public_link` (`BUG_M10_01`). Màn Admin hiện trước đủ 35 địa chỉ kể cả buổi chưa có mã + nút chép cả danh sách dạng `Buổi N⇥URL` | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-27. Buổi đang mang mã ngẫu nhiên cũ **không bị thay lặng lẽ**: RPC ném lỗi trừ khi `replace_legacy`, UI bắt xác nhận trước |

**Hệ quả bắt buộc của mã cố định:** thu hồi rồi tạo lại là **bật lại chính hàng cũ** (`row_status = 'reactivated'`), vì công thức chỉ cho ra đúng một chuỗi mà unique index trên `token` phủ cả hàng đã thu hồi. Câu cảnh báo cũ trong hộp thoại thu hồi (*"tạo mới sẽ ra mã khác"*) đã sai từ `D-39` và đã được sửa.

⚠️ **Giới hạn của mô hình:** mã đoán được, nên chỉ dùng cho nội dung mà **cả bộ mã được in trong cùng một ấn phẩm**. Khoá bán lẻ theo từng buổi phải quay về mã ngẫu nhiên.

---

### Tốc độ tải ảnh flashcard — `PERF-IMG-1` (user báo 2026-07-27)

User: *"tốc độ load hình của flashcard quá chậm (cả flashcard QR và flashcard trong module ôn tập của tài khoản học viên). bấm qua trang mới rồi mà hình vẫn chưa load và phải đợi rất lâu"*.

**Bốn nguyên nhân cộng dồn, đọc từ source:**

1. **Ảnh phục vụ nguyên bản gốc.** Không có một bước nén/resize nào trong cả repo — admin upload thẳng file gốc (trần 8MB), rồi mọi `<Image>` đều gắn `unoptimized` nên Next cũng bị tắt khâu tối ưu. Máy học viên tải ảnh 3000px về để vẽ vào ô rộng 320px.
2. **Không tải trước thẻ nào.** Chỉ thẻ đang xem nằm trong DOM, nên request ảnh N+1 chỉ bắt đầu **sau khi** bấm sang. URL của cả buổi thì đã nằm sẵn ở client từ lượt tải trang — tức chữa được mà không tốn thêm request server nào.
3. **Chữ ký đổi mỗi lượt render** ⇒ URL khác ⇒ cache trình duyệt vô hiệu; mở lại trang là tải lại 100%.
4. **`cacheControl` mặc định 1 giờ.**

**Phạm vi đã chốt (user chọn `A1+A3+B1+C2`; Supabase gói Free nên KHÔNG dùng Image Transformation):**

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| PERF-IMG-1a | **Nén ở trình duyệt trước khi tải lên** | Luật thuần ở `domain/image-compression.ts` (cạnh dài ≤1280, WebP q82) có unit test; phần chạm DOM ở `client/compress-image.ts` **fail-open** về file gốc khi giải mã/mã hoá hỏng — nén là việc tăng tốc, không được chặn đường đăng bài của admin. Giữ cờ xoay EXIF (`imageOrientation: "from-image"`), nếu không ảnh chụp dọc sẽ **nằm ngang** trên thẻ. Đọc `blob.type` THẬT thay vì tin định dạng mình xin (`toBlob` lặng lẽ trả PNG khi trình duyệt không hỗ trợ WebP). Nén **trước khi xin vé tải lên**, vì server dựng đường dẫn từ `fileName`/`mimeType` và bước soi sau đó đối chiếu đuôi file với `contentType` thật | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-28. Đo trong Chromium: ảnh camera 5,00MB → **302KB WebP (−94%)** |
| PERF-IMG-1b | **Tải trước thẻ lân cận** | Cửa sổ tiến 3 / lùi 1, dùng CHUNG cho cả hai trình đọc (chép hai bản là đúng hình dạng `BUG_M10_01`). **Không** tải trước file audio. 🔴 **Phải nhường đường truyền cho thẻ đang xem**: chờ ảnh thẻ hiện tại xong rồi mới bắt đầu, và tải **tuần tự** | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-28. Đo ở 4G giả lập: chờ sau mỗi lần bấm **19.712ms → 163ms** |
| PERF-IMG-1c | **Backfill ảnh cũ** | `scripts/compress-flashcard-media.mjs`, **mặc định chạy khô** (chỉ đo, không ghi). Ghi đè tại chỗ và **giữ nguyên định dạng** nên `flashcard_pages` không phải sửa dòng nào. Nén ra to hơn thì giữ bản gốc | ☑ Script xong + chạy thật trên bucket local (**11,49MB → 3,01MB, −74%**) — 🔴 **chưa chạy trên cloud** (Claude không có credential production) |
| PERF-IMG-1d | **`cache-control` 1 năm** | `FLASHCARD_MEDIA_CACHE_CONTROL` áp cho mọi đường tải lên. An toàn vì đổi ảnh là đổi đường dẫn (`slot-<uuid>.<ext>`) | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-28 |

🔴 **Bài học từ chính đợt này — tải trước mà làm ẩu thì phản tác dụng.** Bản đầu bắn 3–4 ảnh cùng lúc ngay khi đổi thẻ. Đo ở 4G (1,6 Mbps) với ảnh chưa nén: thẻ **đang xem** quá 30 giây vẫn chưa hiện, vì mấy ảnh tải trước chia nhau đúng cái băng thông nó đang cần. `fetchPriority: "low"` **không cứu được** — nó chỉ xếp hạng trong một kết nối, không ngăn việc chia băng thông. Trần chờ 5s cũng sai nốt: nó biến "nhường đường" thành "chen ngang sau 5 giây". Đây là lý do thứ tự `A trước, B sau` là bắt buộc chứ không phải sở thích.

⚠️ **Còn nợ, chưa làm (chờ số đo cloud):** ảnh cũ dạng **PNG** chỉ giảm ~74% (còn ~1MB/ảnh) vì PNG vốn dở với ảnh chụp — muốn sâu hơn phải đổi PNG→WebP kèm sửa đường dẫn ở DB, **task riêng**. Tầng **C1** (ổn định hoá chữ ký để cache trình duyệt dùng lại được giữa các lượt mở trang) và **B2** (màn hình chờ tải cả buổi kèm thanh tiến độ) chưa làm.

> ✅ **Cái "task riêng" ở trên đã thành `PERF-IMG-2` ngay bên dưới** — user báo lại rằng `PERF-IMG-1` "nhanh hơn nhưng không đáng kể", và số đo production giải thích vì sao.

---

### Ảnh flashcard sang WebP — `PERF-IMG-2` (user báo lại 2026-07-28)

User: *"hình load vẫn chậm, có nhanh hơn nhưng ko đáng kể… tốc độ load hình phải bằng tốc độ load chữ, người dùng vuốt tới đâu hình theo tới đó"*.

**Số đo trên ảnh production thật** (lấy về từ trang QR công khai, không cần đăng nhập):

| | Kích thước | |
|---|---|---|
| PNG gốc trong bucket | 3.770 KB | 1728×2496 |
| Giữ PNG, thu về 1280px (`PERF-IMG-1`) | 748 KB | −80% |
| **WebP 1280px q82** | **27 KB** | **−99,3%** |

Ảnh của khoá này là **đồ hoạ phẳng**, không phải ảnh chụp — PNG lưu loại nội dung đó cực kỳ lãng phí, còn WebP thì cực kỳ hiệu quả. Quyết định "giữ nguyên định dạng để khỏi đụng DB" của `PERF-IMG-1` vì thế chỉ lấy được **1/28** phần thắng. Đó chính xác là khoảng cách giữa "đỡ chậm" và "hiện ra ngay".

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| PERF-IMG-2a | **RPC đổi đuôi đường dẫn** (`…082`) | `trg_flashcard_pages_guard_history` chặn mọi sửa đổi trang của buổi đã công bố, kể cả `service_role`. RPC tự hạ buổi về nháp → sửa → công bố lại **đúng mốc `published_at` cũ**, trọn trong MỘT transaction (đứt giữa chừng không để lại buổi ở trạng thái nháp — mã QR in trong sách sẽ hiện "Buổi N sắp mở"). Khoá cứng phạm vi: **chỉ đổi được phần đuôi**, bỏ đuôi ra thì đường dẫn cũ/mới phải trùng khít. Chỉ `service_role`. pgTAP ghim cả chiều thuận lẫn chiều phủ định | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-28. pgTAP **580/580** (+15) |
| PERF-IMG-2b | **Script chuyển đổi** (`npm run media:webp`) | Mặc định chạy khô. Thứ tự an toàn: nén → **tải file mới lên** → gọi RPC → **chỉ xoá file cũ mà RPC xác nhận đã đổi**. Idempotent | ☑ **DONE** — chạy thật trên bucket local: **11,49MB → 0,07MB**. 🔴 Chưa chạy cloud |
| PERF-IMG-2c | **Tải trước cả buổi** | Bỏ trần 3 thẻ (con số của thời ảnh 3,8MB). Phanh chuyển sang **ngân sách thời gian 8 giây** | ☑ **DONE** — Claude 2026-07-28 |

🔴 **Hai bài học, cả hai đều do phép đo ép ra chứ không phải chọn trước:**

1. **Đừng suy `section_id` từ đường dẫn.** Bản đầu của RPC nhận `section_id` và bắt script tự cắt từ `actor/deck/section/page/file`. Quy ước đó đúng với ảnh do app tạo nhưng **sai với mọi đường dẫn có sẵn từ trước hoặc nhập tay** — và khi sai thì hàm báo "không tìm thấy buổi" trong khi ảnh vẫn nằm đó, vẫn đang được một trang dùng. Nay DB tự tra ngược từ `media_paths`: không còn giả định nào để mà sai.
2. **Ngân sách phanh phải tính bằng THỜI GIAN, không phải BYTE.** Ảnh nằm ở tên miền Supabase, khác tên miền trang. Thiếu `Timing-Allow-Origin` thì `transferSize`/`encodedBodySize` **luôn trả 0** cho tài nguyên khác tên miền — một ngân sách tính bằng byte sẽ không bao giờ giảm, tức không bao giờ phanh.

**Đo thật ở 4G giả lập (1,6 Mbps · RTT 150ms), ảnh 3,83MB → WebP:**

| | Bản gốc | Sau `PERF-IMG-1` | Sau `PERF-IMG-2` |
|---|---|---|---|
| Chờ ảnh sau khi bấm sang thẻ | 19.712 ms | 163 ms | **207 ms** |
| Thẻ 1 (mở trang → thấy ảnh) | 44,5 s | 15,7 s | **2,3 s** |
| Tổng byte ảnh của buổi | 11,49 MB | 3,01 MB | **0,07 MB** |

---

### Một khoá — NHIỀU bộ flashcard + dựng lại màn Admin — `MULTIDECK-1` (user chốt 2026-07-29)

User: *"mỗi khóa chỉ tạo được 1 bộ flash card, tôi muốn mỗi khóa có thể tạo nhìu bộ flashcard… thiết kế lại trang thiết kế flashcard này của admin nhìn cho gọn vì Địa chỉ QR của cả bộ thẻ đang chiếm hết màn hình… phải kéo qua khỏi qr thứ 35 mới thấy được bộ flashcard này"*.

**Hai ràng buộc cứng đọc từ source, không phải suy đoán:**

1. [`20260721000066_flashcards.sql:8`](../supabase/migrations/20260721000066_flashcards.sql#L8) — `course_id uuid not null **unique**` là chỗ chặn "mỗi khoá một bộ". Không phải luật nghiệp vụ ghi ở đâu cả, chỉ là ràng buộc DB.
2. `app.flashcard_fixed_link_token()` ([`…081`](../supabase/migrations/20260727000081_flashcard_fixed_public_links.sql)) sinh mã từ **mã KHOÁ** + số buổi. Một khoá hai bộ ⇒ buổi 1 của cả hai bộ cùng đòi `vcb-bank-01` ⇒ RPC ném lỗi *"Mã cố định … đã thuộc một buổi khác"*. **Đây là vế bắt buộc phải đổi, không né được.**

**4 điểm user đã chốt (`AskUserQuestion` 2026-07-29):**

| # | Chốt | Hệ quả |
|---|---|---|
| 1 | **Mã bộ thay chỗ mã khoá** trong công thức: `<mã bộ>-<số buổi>` | Bộ đang có được backfill mã bộ = slug mã khoá ⇒ **35 địa chỉ đã in không đổi một ký tự**. Bộ mới đặt mã khác ⇒ dải địa chỉ riêng, không va nhau |
| 2 | **KHÔNG làm link cấp cả bộ thẻ** (user bỏ yêu cầu ban đầu) | ✅ Bề mặt `anon` của `D-36` giữ **nguyên vẹn**: vẫn đúng 1 RPC + 1 policy Storage, `rls_catalog_matrix` không phải nới danh sách trắng |
| 3 | **Admin: cột trái điều hướng + ngăn kéo QR** | Khu soạn thẻ lên đầu màn; QR là việc của kỳ in, không phải việc mỗi ngày |
| 4 | **Học viên chọn bộ trước rồi vào buổi** | `getStudentFlashcardDeck` (`.maybeSingle()`) sẽ **vỡ** khi khoá có 2 bộ — phải sửa cùng đợt, không hoãn được |

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| MULTIDECK-1a | **Bỏ `unique(course_id)` + thêm `flashcard_decks.code`** (`…083`) | Mã bộ là slug `^[a-z0-9]+(-[a-z0-9]+)*$`, **unique toàn bảng**, dài 2–40 (trần 40 vì mã liên kết = `mã bộ` + `-NN` phải lọt CHECK 48 ký tự của `…081`). Backfill = slug mã khoá cho mọi bộ đang có. `not null` ngay trong cùng migration, không để cột nullable làm đường ghi thứ hai | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-29. Backfill có **3 cửa chặn riêng** (slug rỗng / trùng slug / quá dài), mỗi cửa một thông báo nêu đúng mã khoá phải đi sửa. ✅ **ĐÃ PUSH CLOUD 2026-07-29** — xác minh bằng `psql`: đỉnh `20260729000083`, `unique(course_id)` = 0, backfill ra `vcb-bank`/`vcb-exec`, và **0/70** mã đã phát hành bị lệch |
| MULTIDECK-1b | **`app.flashcard_fixed_link_token()` đọc `d.code` thay `c.code`** | pgTAP ghim **chuỗi cụ thể**: bộ có mã `vcb-bank` ⇒ buổi 35 ra đúng `vcb-bank-35` (bằng chứng mã đã in vẫn sống), và hai bộ khác mã trong **cùng một khoá** ra hai mã khác nhau. Bản sao TS `flashcardFixedPublicToken` đổi tham số theo, có bài ghim cùng cặp vào/ra | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-29. pgTAP ghim `md-bank-35` (chuỗi) **và** một bài phát biểu thẳng tính chất: bộ có `code = slug(mã khoá)` cho ra Y HỆT công thức cũ của `…081` |
| MULTIDECK-1c | **Khoá đổi mã bộ khi đã phát hành liên kết** | Đổi `code` của bộ đang có liên kết **chưa thu hồi** ⇒ **từ chối ở DB** (trigger), không chỉ ở app. Lý do: đổi mã bộ làm mọi mã tương lai lệch khỏi mã đã in, mà `…081` thì không bao giờ trỏ một mã đã in sang buổi khác — im lặng cho qua là đúng hình dạng `BUG_M10_01` | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-29. `trg_flashcard_decks_guard_code`. **Kiểm ngược có sẵn:** bài 22/23 chứng minh bộ chưa phát hành thì đổi mã tự do, và thu hồi hết liên kết là mở lại cửa |
| MULTIDECK-1d | **Tầng server đọc/ghi theo bộ** | `getAdminFlashcardDecks(courseId)` trả danh sách; trang chọn bộ **qua URL** (`?course=&deck=&session=`) để chia sẻ link và nút Back hoạt động. `saveFlashcardDeckAction` làm cả tạo lẫn sửa | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-29. `?course=&deck=&session=`; đổi **buổi** cố ý KHÔNG điều hướng (dữ liệu đã ở client — `PERF-NAV-1` đo ~443ms/lượt), chỉ `history.replaceState` |
| MULTIDECK-1e | **Dựng lại bố cục Admin** | Cột trái: danh sách Bộ thẻ + mục lục buổi **DỌC** có ô nhảy nhanh và chấm trạng thái. Bảng địa chỉ QR vào **ngăn kéo** (`Sheet`). Điện thoại: cột trái thành ngăn kéo. Không còn dải 35 nút kéo ngang | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-29. E2E `19/19` cả hai project, axe sạch ở 1280, `horizontalOverflow = 0` ở 360/768/1280 |
| MULTIDECK-1f | **Học viên chọn bộ** | Khoá nhiều bộ ⇒ hiện thẻ chọn bộ; khoá **một** bộ ⇒ vào thẳng như cũ (không bắt bấm thừa một bước cho ca phổ biến nhất) | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-29. 4 bài Vitest mới ghim: một bộ → vào thẳng; nhiều bộ chưa chọn → **không tải bộ nào**; mã bộ lạ trong URL → không kéo được bộ của khoá khác |

---

### Trang mở đầu MỘT ảnh + nhập hàng loạt ảnh mở đầu cấp bộ — `COVER-1` (user chốt 2026-07-29 → `D-41`)

Hai yêu cầu đi cùng một lượt: *"ở mỗi bộ flashcard thêm chức năng nhập hàng loạt hình … của trang mở đầu cho tất cả các buổi"* và *"đổi lại cơ chế upload ảnh của trang mở đầu, vẫn có mặt trước mặt sau nhưng chỉ dùng đúng 1 ảnh được up lên để làm cả mặt trước và sau"*.

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| COVER-1a | **Trang mở đầu chỉ còn MỘT ảnh** (`…084`) | `back_image_path` của `session_cover` về null, `flashcard_pages_image_kind_check` siết thành *"session_cover ⇒ có front, back null"*. Zod bỏ hẳn khe `back` khỏi nhánh cover (payload cũ bị strip, không lặng lẽ ghi). Renderer vẽ `frontUrl` cho **cả hai** mặt và **không** đọc `backUrl` — kể cả để dự phòng. Cột giữ lại, KHÔNG drop: RPC công khai và helper media của `anon` còn đọc nó (drop = đụng bề mặt `D-36`) | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-29. **Kiểm ngược:** đổi renderer sang `backUrl ?? frontUrl` → đỏ đúng bài *"mặt sau vẽ ĐÚNG ảnh đó"* (fixture cố ý mang `backUrl` khác, vì trên DB đã migrate thì hai nhánh cho kết quả y hệt) |
| COVER-1b | **Dữ liệu cũ bị ÉP về một ảnh** | User chốt sau khi Claude nêu rủi ro. Migration null hoá tham chiếu cho **mọi** trang mở đầu và `raise notice` số hàng. ⛔ **KHÔNG xoá file** — object nằm lại bucket, đó là cửa khôi phục duy nhất; dọn bằng `npm run media:prune-cover-back` (mặc định chạy khô, in danh sách + dung lượng) | ☑ **DONE (local), chờ chạy trên cloud** — Claude 2026-07-29. Script nhận diện mồ côi bằng **ba vế** (tên `back-…` · `pageId` là cover đang sống · không nằm trong `media_paths`) chứ không phải "mọi object không được tham chiếu" — bộ dọn rộng như vậy sẽ xoá đúng file người soạn đang chờ tải xong |
| COVER-1c | **RPC `attach_flashcard_deck_covers`** | Gắn ảnh mở đầu cho nhiều buổi trong MỘT transaction; tạo trang mới ở `order_index = 0` nếu buổi chưa có bìa. Buổi **đã công bố** trả `row_status = skipped_published`, **không ném lỗi**; buổi thuộc **bộ khác** thì huỷ CẢ LƯỢT (vế an ninh). `front_alt` do tầng app tính, RPC không dựng bản SQL thứ hai | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-29. pgTAP `flashcard_deck_covers.test.sql` **23 bài**. **Kiểm ngược:** đổi nhánh `skipped_published` thành `raise exception` → file chết ở **bài 9**, 14 bài sau không chạy — đúng hệ quả "một buổi đã công bố kéo sập cả lượt 35 buổi" |
| COVER-1d | **Bộ ghép file ↔ buổi** | Thuần, unit test phủ. Tên file phải chứa **đúng MỘT dãy số** = số buổi; 0 dãy hoặc ≥2 dãy thì **từ chối, không đoán**. Gán tay thắng ghép tự động và được xử trước. Hai file tranh một buổi → bỏ file sau ra bằng chữ | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-29. 20 bài Vitest. Luật "đúng một dãy số" là để chặn **lệch im lặng**: `05-2026-bia.png` mà lấy dãy đầu sẽ ra buổi 5 rất thuyết phục và SAI |
| COVER-1f | **Forward-fix `…085`: `media_paths` phải tính lại** | `…084` dùng `disable trigger user` để đi vòng qua trigger actor/guard, nhưng nó tắt **MỌI** trigger — kể cả `trg_flashcard_pages_media_paths`. Hệ quả: `back_image_path` về null mà `media_paths` vẫn ôm đường dẫn cũ, mà `share.can_read_public_flashcard_media` xét bằng `media_paths @> array[path]` ⇒ **ảnh mặt sau vẫn đọc được công khai**. `…085` tắt **đích danh** hai trigger cản đường, giữ trigger tổng hợp bật, chạm hàng cho nó tự tính lại, kèm cổng fail-closed đếm đường dẫn không thuộc trang nào | ☑ **DONE + ĐÃ ÁP CLOUD** — Claude 2026-07-29. Đo cloud: 15 → **0** đường dẫn mồ côi; HTML production từ 3 → **0** tham chiếu `back-…`. **Kiểm ngược:** nhét 3 đường dẫn rác vào chỗ bước `update` không chạm ⇒ migration đỏ đúng câu *"còn 3 đường dẫn … không thuộc trang nào"* |
| COVER-1e | **Giao diện cấp bộ** | Nút *Ảnh mở đầu hàng loạt* ở **hàng nút cấp bộ** (cạnh `Thêm buổi`), không nhét vào thanh chọn khoá (trộn hai tầng) và không nhét vào cột trái (vùng điều hướng thuần). Bảng đối chiếu **một hàng mỗi buổi**, nói trước cả kết cục "Đã công bố"; ô Ghi đè mặc định TẮT; xác nhận trước khi xoá ảnh cũ | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-07-29. E2E `20/20` **cả hai project** (19 → +1), axe sạch ở 1280. Ô soạn một trang cũng còn **một** ô ảnh, kèm câu giải thích bền dưới ô |

---

### Role thứ 4 "Giáo vụ" (`academic_manager`) — `GIAOVU-1` (user chốt 2026-08-03 → `D-2`)

User: *"tôi muốn có thêm 1 role là giáo vụ, role này có thể quản lí/phân bổ các giáo viên về các lớp (kể cả bản thân)… có mọi quyền của admin và giáo viên cộng lại chỉ là không có các quyền quản trị như tạo/quản lí tài khoản hay đọc audit"*.

⚠️ **Đổi tên:** ý này từng được ghi ngày 2026-07-18 dưới tên `head_teacher` / "Giáo viên trưởng" và **chưa từng viết một dòng code nào**. Tên đó nay **bỏ hẳn** — dùng `academic_manager`, hiển thị **"Giáo vụ"**. Không để hai tên cùng tồn tại.

**Ba chỗ kiến trúc sẽ vướng, đọc từ source chứ không phải suy đoán:**

1. [`routes.ts:5`](../src/lib/permissions/routes.ts#L5) — *"Mỗi role có đúng một cây route. Không chồng lấn."* Giáo vụ cần **cả hai** cây. `isRoleAllowedOnPath` hiện suy ra quyền từ đúng một prefix, không diễn đạt nổi role này.
2. [`navigation.ts:36`](../src/lib/permissions/navigation.ts#L36) — `Record<UserRole, NavItem[]>` là **danh sách phẳng**, không có khái niệm nhóm. Menu 2 nhánh đòi đổi kiểu dữ liệu, kéo theo `sidebar-nav` + `mobile-nav`.
3. [`app_helpers.sql:70`](../supabase/migrations/20260713000010_app_helpers.sql#L70) — `app.my_teacher_id()` đòi `p.role = 'teacher'`. Không nới thì giáo vụ được phân lớp vẫn bị **mọi** policy giáo viên chặn: menu nhánh 2 hiện ra nhưng trang nào cũng rỗng.

**Bốn điểm user chốt** — xem `D-2` trong [`WORKLOG.md`](../WORKLOG.md) để có cả phần đánh đổi.

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| GIAOVU-1a | **Enum + hai helper** | `alter type public.user_role add value 'academic_manager'` (⚠️ Postgres cấm dùng giá trị enum mới trong **cùng** transaction tạo ra nó ⇒ **migration riêng**, không gộp với 1b). `app.is_manager()` = role ∈ {`super_admin`, `academic_manager`} — `security definer`, `set search_path=''`, **không có nhánh `return true`**. `app.my_teacher_id()` nới thành `p.role in ('teacher','academic_manager')`. `app.is_super_admin()` **giữ nguyên nghĩa cũ**, không đổi thành "quản lý" — nó là thứ duy nhất còn canh `audit_logs` và đường ghi `profiles` |☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. `…086` (enum) + `…087` (helper). Enum tách file riêng vì Postgres cấm dùng giá trị enum mới trong cùng transaction tạo ra nó.  ✅ **ĐÃ ÁP CLOUD 2026-08-03** — xác minh bằng `psql`: đỉnh `20260803000088`, `db push --dry-run` = "Remote database is up to date". |
| GIAOVU-1b | **Viết lại RLS quản lý** | Mọi policy `"admin toàn quyền <bảng>"` trong [`…011_rls_policies.sql`](../supabase/migrations/20260713000011_rls_policies.sql) đổi `is_super_admin()` → `is_manager()`, **trừ 2 ngoại lệ giữ nguyên**: `audit_logs` (`:610`) và `profiles` (`:56`). `profiles` được thêm policy **SELECT** riêng cho manager (giáo vụ phải đọc được tên người để dựng danh sách) nhưng **không** có đường ghi nào. `teachers`: manager được SELECT + UPDATE, **INSERT/DELETE vẫn `is_super_admin()`** — đó là chỗ cưỡng chế điểm (4) ở tầng DB chứ không chỉ ẩn nút |☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. Danh sách **đo từ `pg_policies`, không grep**: grep ra danh sách SAI vì đếm cả policy trên `assignments`/`submissions`/`assessments` đã bị Phase 12 xoá. Kết quả: **73 policy** → 42 sang `is_manager()` + 3 policy mới, **31 giữ**. Cổng fail-closed trong migration đối chiếu TRÙNG KHÍT danh sách giữ lại, lệch chiều nào cũng ném lỗi.  ✅ **ĐÃ ÁP CLOUD 2026-08-03** — xác minh bằng `psql`: đỉnh `20260803000088`, `db push --dry-run` = "Remote database is up to date". |
| GIAOVU-1c | **Quét hết 37 file migration còn lại** | `is_super_admin()` nằm rải ở **37 file** (RPC, trigger, storage, các đợt flashcard/assessment/tuition). Mỗi chỗ phải tự quyết định "quản lý" hay "quản trị" — **không** `sed` thay hàng loạt. Kết thúc task phải trả lời được bằng con số: còn bao nhiêu chỗ `is_super_admin()`, và **từng chỗ** vì sao giữ |☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. `…088`, **26/49 hàm** đổi cổng, 23 hàm flashcard/câu hỏi giữ nguyên. Thân hàm là bản **sinh từ `pg_get_functiondef()`** rồi thay đúng một chuỗi — chứng minh được không có thay đổi nào khác lọt vào, điều bản gõ tay 1.530 dòng không chứng minh nổi. Kèm sửa 4 câu lỗi đang nói "Chỉ super admin…".  ✅ **ĐÃ ÁP CLOUD 2026-08-03** — xác minh bằng `psql`: đỉnh `20260803000088`, `db push --dry-run` = "Remote database is up to date". |
| GIAOVU-1d | **Storage policies** | [`…014_storage.sql`](../supabase/migrations/20260713000014_storage.sql) có 16 chỗ. Giáo vụ phải tải lên/xuống được tài liệu khóa–lớp; bucket flashcard thì **không** (điểm 3). ⛔ Không đụng `flashcard_media_public_link_read` — bề mặt `anon` của `D-36` phải giữ nguyên, `rls_catalog_matrix` không được nới |☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03 (làm trong `…087`). 7 policy storage sang `is_manager()` (tài liệu khoá · hồ sơ HV · bài nói), 9 giữ (avatar · flashcard_media · question_media). ⚠️ Bản viết tay đầu tiên **sai bucket và sai tên cột** (`student-docs` vs `student-documents`, `storage_path` vs `object_path`) — phải chép lại từ `pg_policies` đang chạy. `rls_catalog_matrix` vẫn xanh: bề mặt `anon` của `D-36` không bị nới.  ✅ **ĐÃ ÁP CLOUD 2026-08-03** — xác minh bằng `psql`: đỉnh `20260803000088`, `db push --dry-run` = "Remote database is up to date". |
| GIAOVU-1e | **Tầng route** | `types/roles.ts` thêm role + nhãn "Giáo vụ" (xóa luôn comment *"Ba role cố định"* đang sai). `routes.ts` đổi từ **một prefix** sang **nhiều prefix + danh sách chặn**, vẫn fail-closed: path không thuộc prefix nào → từ chối; path thuộc danh sách chặn → từ chối. `homePathForRole('academic_manager')` = `/admin`. Có bài kiểm ghim: giáo vụ vào `/admin/system`, `/admin/flashcards`, `/admin/question-bank-review`, `/student` đều **bị chặn** |☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. `routes.ts` thành nhiều prefix + danh sách chặn, xét CẤM trước CHO PHÉP sau. Thêm `requireManager()` — chốt chặn thật là hàm này ở đầu từng page/action, không phải `isRoleAllowedOnPath` (hàm đó trước nay **chỉ có test gọi**). |
| GIAOVU-1f | **Menu 2 nhánh** | `NavItem[]` thành nhóm có nhãn; `sidebar-nav` + `mobile-nav` render được nhóm. Nhánh *Quản lý* đúng **9 mục** (không Flashcard, không Duyệt câu hỏi, không Quản trị & Audit). Nhánh *Lớp được phân công* **chỉ render khi giáo vụ thật sự có hàng trong `class_teachers`** — đếm từ DB, không suy từ role. Ba role cũ giữ nguyên menu phẳng, không đổi một pixel |☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. `NavGroup` + `getNavigationGroups()`; ba role cũ trả **một nhóm không tiêu đề** nên giao diện không đổi. `hasAssignedClasses` đếm từ `class_teachers`, chỉ tốn round-trip với giáo vụ. |
| GIAOVU-1g | **Server action** | Mọi action quản lý (students/classes/courses/schedules/enrollments/tuition/announcements/reports) nhận thêm giáo vụ. Bốn action tài khoản **chặn thẳng**: `provisionStudentAccountAction`, `createTeacherAction`, `resetTeacherPasswordAction`, `toggleTeacherActiveAction` + cả `accounts/server/actions.ts`. Chặn ở **server action**, không chỉ ẩn nút — RLS là lưới thứ hai, không phải lưới duy nhất |☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. 60 lời gọi `requireRole("super_admin")`: 32 sang `requireManager()`, 28 giữ (accounts · flashcards · public-link · question-bank · invite · 3 action tài khoản của teacher/student). 4 action tài liệu khoá học `("super_admin","teacher")` thêm `academic_manager`. |
| GIAOVU-1h | **Tạo tài khoản giáo vụ** | Trang Quản trị (super admin) tạo được tài khoản role Giáo vụ, và **cùng lúc tạo hàng `teachers`** trong **một** transaction/RPC — điểm (2). Nửa chừng lỗi thì không được để lại profile không có hàng teachers (giáo vụ không tự phân công được cho mình mà không ai hiểu vì sao). Trang Giáo viên phân biệt rõ hàng nào là giáo vụ |☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. Chọn vai trò ngay trên form Giáo viên ⇒ hàng `teachers` được tạo trong CÙNG luồng, điểm (2) đúng theo cấu trúc chứ không nhờ ai nhớ làm thêm bước. 🔴 **Tìm ra và sửa một bug thật cùng lúc:** `resetTeacherPasswordAction` đóng cứng `role:"teacher"` khi gọi `provisionPasswordAccount` (hàm này upsert thẳng cột `role`) ⇒ đổi mật khẩu cho giáo vụ sẽ **hạ họ xuống giáo viên, im lặng**. Có 4 bài Vitest ghim, đã kiểm ngược. |
| GIAOVU-1i | **Bộ kiểm** | pgTAP file mới: giáo vụ **đọc được** dữ liệu quản lý · **KHÔNG** đọc được `audit_logs` · **KHÔNG** ghi được `profiles` · **KHÔNG** insert được `teachers` · tự thêm mình vào `class_teachers` thì được, và sau đó đọc được lớp đó như giáo viên. `rls_catalog_matrix` chạy lại **phải vẫn xanh** (không nới bề mặt `anon`). Cập nhật `seed.dev.sql` thêm 1 giáo vụ demo. Sửa `docs/01` §5, `docs/02` §6, `docs/04` — đang ghi 3 role |☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. pgTAP `academic_manager_role.test.sql` **24 bài**; Vitest +14 (`routes` 10, `navigation` 11, parity 4, teacher-account-role 4). Seed dev thêm `gv.vu@polymind.test` (đăng nhập thật: đúng mk **200**, sai **400**, admin không bị giẫm). Docs 01 §2, 02 §2 + §helper, 04 §cây route đã sửa. |

#### Kết quả xác minh độc lập — Codex 2026-08-03

| ID | Verification | Bằng chứng tự dựng lại |
| --- | --- | --- |
| GIAOVU-1a | **Partially Verified** | Local sạch: enum/helper đúng; `my_teacher_id()` trả `GV000`, `teaches_class()` thành `true`. Kiểm ngược thu helper về role teacher làm đỏ đúng 2/24. Production chưa đo lại do thiếu credential psql hiện hành. |
| GIAOVU-1b | **Failed** | Catalog local đúng 45 policy manager / 31 super admin và các đường audit/profile/teacher cấm đúng; nhưng giáo vụ vẫn đọc câu hỏi `global` và tự tạo `question_sets` qua policy teacher permissive (`GIAOVU-RLS-001`). |
| GIAOVU-1c | **Partially Verified** | 26 thân hàm sinh lại khớp migration tuyệt đối 1.555 dòng/cùng SHA-256; 0 hàm nghiệp vụ còn `is_super_admin`, 23 hàm flashcard/câu hỏi giữ. Header đếm sai 48/22 và 7 lỗi quyền còn nói “Chỉ quản trị viên” (`GIAOVU-MIG-005`). |
| GIAOVU-1d | **Partially Verified** | Catalog local đo đúng storage 7 policy manager / 9 super admin; full pgTAP sạch 651/651. Production chưa đo lại. |
| GIAOVU-1e | **Failed** | Chromium xác nhận ba URL admin bị chặn; nhưng prefix `/teacher` được route layer cho qua trong khi page thật redirect manager về `/admin` (`GIAOVU-ROUTE-002`). |
| GIAOVU-1f | **Failed** | Menu đúng 9 mục quản lý và chỉ hiện nhánh 2 sau assignment, nhưng toàn bộ page trong nhánh 2 không render được cho manager. |
| GIAOVU-1g | **Failed** | Action quản lý chính khớp và JWT ghi được học viên/giáo viên-update/khóa/lớp/lịch/học phí/thông báo; action teacher vẫn chặn manager, report export route trả 403 dù UI bày nút. |
| GIAOVU-1h | **Partially Verified** | Seed tạo giáo vụ có hàng `teachers`, tự phân công được; UI phân biệt và account controls đã xác minh/fault-inject. Chưa tự chạy lại transaction tạo tài khoản mới từ đầu. |
| GIAOVU-1i | **Failed** | Suite sạch đúng 651/651 và app gate 498/498, nhưng test câu hỏi là false negative: chỉ dựng private question và không thử ghi `question_sets`. |

🔴 **Thứ tự release (`D-37`):** đây là thay đổi **mở rộng** quyền ⇒ `db push` **TRƯỚC**, `git push` code sau. Đảo lại thì code mới gọi `app.is_manager()` chưa tồn tại trên cloud ⇒ mọi trang quản lý ném lỗi hàm-không-tồn-tại cho **cả super admin đang dùng thật**.

⚠️ **Việc này chạm RLS của gần như mọi bảng.** `AGENTS.md` cấm ghi "pass" khi chưa chạy — riêng task này, "chạy" nghĩa là chạy đủ bộ pgTAP cũ chứ không chỉ file mới: nới một helper dùng ở 37 chỗ mà chỉ kiểm chỗ mới là bỏ sót đúng phần nguy hiểm.

---

### Thẻ học viên ở trang chi tiết lớp phải gọn lại — `UX-ENROLL-1` (user báo 2026-08-03, kèm 2 ảnh)

**Nguyên văn:** *"ở trang chi tiết lớp học, phần card học viên quá dài, phải roll rất nhìu xuống mới thấy"*.

**Đo được trước khi sửa** (`/admin/classes/12f6221e-…`, lớp 31 học viên đang học): mỗi hàng dựng sẵn 3–4 nút đổi trạng thái + *Chuyển lớp* + nút lịch sử **thẳng trong hàng**. Cột phải rộng `minmax(21rem, .8fr)` không đủ chỗ ⇒ nhóm nút luôn xuống 2–3 dòng ⇒ **~130px/hàng**, cả thẻ **hơn 4.000px** trong khi cột trái đã hết nội dung từ khoảng 900px. Đây là hình dạng lỗi họ hàng với `UX-UIUX-M16-002` (nhóm nút `shrink-0` rộng 516px trong khung 360px), lần này không tràn ngang nhưng tràn **dọc**.

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| UX-ENROLL-1a | **Hàng gọn + thao tác vào menu** | Hàng còn 2 dòng (~52px): tên · badge trạng thái đứng đầu dòng 2 để mọi hàng thẳng một cột · mã + ngày. Toàn bộ thao tác vào **một** menu `⋯`; *Rút học* tách sau `Separator` và mang `variant="destructive"`. Hộp thoại dựng **theo yêu cầu** — bản cũ mount ~5 `Dialog`/hàng, mỗi `TransferDialog` còn kèm `Select` liệt kê toàn bộ lớp đích | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03 |
| UX-ENROLL-1b | **Chặn chiều dài, không dùng vùng cuộn lồng** | Hiện sẵn tối đa **8 hàng**, phần còn lại sau nút *Xem thêm N học viên*, mở rồi **thu lại được**. ⛔ Không dùng `max-h` + `overflow-y-auto`: trên điện thoại vùng cuộn lồng nuốt cú vuốt của trang. Đổi bộ lọc / gõ tìm kiếm thì tự thu gọn lại | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03 |
| UX-ENROLL-1c | **Lọc + tìm để khỏi cuộn tay** | Chip *Đang học* / *Đã đóng* (kèm số, `aria-pressed` chứ không chỉ đổi màu nền), mặc định *Đang học* ⇒ ghi danh đã đóng không chen vào danh sách nữa. Ô tìm hiện khi lớp > 8 học viên, **bỏ dấu** để gõ "ngoc dung" ra "Phạm Thị Ngọc Dũng". Thanh sức chứa `aria-hidden` vì con số `31/40` ngay trên đã mang thông tin | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. 3 bài Vitest, **kiểm ngược**: bỏ chặn 8 hàng ⇒ đỏ đúng 2 bài, bài menu vẫn xanh |

⚠️ **Không đụng nghiệp vụ:** `allowedEnrollmentTransitions` · `canTransferEnrollment` · 3 server action giữ nguyên. Đây thuần là đổi chỗ đặt nút và chặn số hàng hiện sẵn.

📏 **Đo thật ở phiên 92** (Chromium, lớp 26 học viên): trang **5.078px → 1.237px** ở 1280×900 (5,6 → **1,4 màn**), thẻ học viên **639px**; ở 375×800 **6.350px → 2.509px** (7,9 → **3,1 màn**). `horizontalOverflow = 0` cả bốn phép đo. Con số "hơn 4.000px" ghi lúc chưa đo là **ước lượng thấp**.

---

### Trang Học viên gom theo lớp + ô tìm — `UX-STUDENTS-1` (user báo 2026-08-03, kèm ảnh)

**Nguyên văn:** *"học viên mà quá nhiều sẽ bị loạn, chia ra thành thành nhiều lớp (mục) để dễ xem, có thanh tìm kiếm, nói chung thiết kế lại cho đẹp, và tiện xem hơn"*.

**Đo được trước khi sửa** (`/admin/students`, 57 học viên): 57 hàng đổ thẳng vào **một** bảng phẳng — **3.802px** ở 1280×900 (4,2 màn) và **3.838px** ở 375×800 (4,8 màn). Không có ô tìm; muốn biết ai thuộc lớp nào phải dò từng dòng cột *Lớp đang học*; hồ sơ đã lưu trữ bị lọc thẳng ở page nên **không có đường nào xem lại**.

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| UX-STUDENTS-1a | **Gom theo lớp, thu gọn sẵn** | Mỗi lớp một mục có tiêu đề bấm được (`aria-expanded` + `aria-controls`), hiện mã lớp · tên lớp · số học viên · số người chưa có tài khoản. Mục cuối *Cần xếp lớp* gom người không có ghi danh `active` — **phải hiện ra**, đó chính là việc còn tồn. Nút *Mở rộng / Thu gọn tất cả* | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. Đo thật: **3.802px → 900px** ở 1280 (4,2 → **1,0 màn**) |
| UX-STUDENTS-1b | **Ô tìm bỏ dấu, lọc tại chỗ** | Gõ tới đâu lọc tới đó, **tự mở** mục có kết quả (giấu kết quả sau mục thu gọn là bắt tìm hai lần). Khớp mã · họ tên · SĐT · email · **tên và SĐT người giám hộ** · tên đăng nhập. Không khớp gì thì nói rõ + nút xoá từ khoá. `aria-live` báo số kết quả cho trình đọc màn hình | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. ⚠️ Lọc ở **trình duyệt** vì `getStudents()` không phân trang; lên hàng nghìn học viên thì chuyển sang `getStudents({ search })` — hàm đó đã nhận sẵn tham số |
| UX-STUDENTS-1c | **Ba ô số liệu + chip lưu trữ** | Đang hoạt động (kèm số lớp) · Chưa xếp lớp · Chưa có tài khoản. Số lớp đếm trên **toàn bộ** phạm vi chứ không trên kết quả tìm — hai con số cạnh nhau phải cùng một phạm vi. Chip *Đã lưu trữ* mở lại đường xem hồ sơ đã ẩn | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. 5 bài Vitest, **kiểm ngược 2/2**: `isOpen` luôn `true` ⇒ đỏ 2 bài; bỏ `fold()` ⇒ đỏ bài tìm không dấu |
| UX-STUDENTS-1d | **Sửa hai lỗi bố cục chỉ trình duyệt mới thấy** | (1) Ba ô số liệu xếp dọc dưới 640px chiếm ~340px, đẩy ô tìm xuống dưới mép màn ⇒ `grid-cols-3` từ 0px, ẩn dòng gợi ý. (2) Ở 375px chuỗi "25 học viên · 23 chưa có tài khoản" là `shrink-0` nên **tên lớp bị cắt còn 0 ký tự** ⇒ đưa con số xuống dòng dưới tên khi hẹp | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. Đo lại sau khi sửa: 375px **1.078px → 896px**. 🔴 Lỗi (2) là lần **thứ ba** cùng một hình dạng (`UX-UIUX-M16-002`, `UX-ENROLL-1`): `shrink-0` cạnh `min-w-0 flex-1` thì khối co được sẽ co tới 0 |

⚠️ **Không đụng nghiệp vụ:** `getStudents()` · `StudentRowActions` · cờ `canManageAccounts` giữ nguyên. Page rút còn 34 dòng: lấy dữ liệu + gác quyền, không tự dựng bảng.

---

### Nút Hủy/Xóa buổi tràn ra ngoài thẻ ở lưới tuần — `UX-SCHED-1` (user báo 2026-08-03, kèm 3 ảnh)

**Nguyên văn:** *"ở trang lịch học của tài khoản admin, càng zoom web nút hủy buổi và xóa buổi càng lệch… dao diện laptop đến điện thoại đều bị lỗi này, nhưng giao diện pc không sao"*.

**Đo được trước khi sửa** (`/admin/schedule`, kiểu xem *Tuần*): không phải "lệch" mà là **tràn**. Chân thẻ `WeekSessionCard` là một hàng cứng `flex items-end justify-between` mà **cả hai con đều không co được** — badge trạng thái `w-fit shrink-0 whitespace-nowrap` (~101px) và cụm nút `shrink-0` (84px chuột / 96px cảm ứng). Cần ~189px, trong khi lòng thẻ chỉ có `cột − 34px` ⇒ **chỉ vừa khi cột ≥223px ⇔ lưới ≥1561px**, đúng một mình màn PC rộng. Tràn phải đo bằng Chromium: **1440px `-9` · 1280px `+10` · 1024px `+46` · 768/430/360px `+68` · Pixel 7 `+76`** — khớp chính xác ảnh user gửi (nút xóa nằm hẳn sang cột bên cạnh).

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| UX-SCHED-1a | **Chân thẻ cho xuống hàng** | `flex-wrap` + `justify-end` + `mr-auto` trên badge: cột rộng thì badge trái / nút phải như cũ, cột hẹp thì cụm nút **xuống hàng dưới** và vẫn canh phải. ⛔ Không dùng `justify-between` — nó chỉ chia chỗ thừa, không cứu được khi thiếu chỗ | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. Tràn phải **`-9px` ở cả 6 bề rộng + Pixel 7** (`-9` = đúng mép padding của thẻ) |
| UX-SCHED-1b | **Cột tuần đủ rộng cho một thẻ** | `min-w-[840px]` → `min-w-[1050px]` (120px/cột → **150px/cột** ⇒ lòng thẻ 116px). Con số lấy từ phần rộng nhất của thẻ chứ không làm tròn cho đẹp: badge 101px và cụm nút 96px (cảm ứng) đều phải nằm lọt | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. Ở 840px cũ lòng thẻ chỉ 86px ⇒ **badge cũng tràn** (`-20px` mới là vừa, đo được `+68`) |
| UX-SCHED-1c | **Giãn hai nút phá hủy** | `gap-1` → `gap-2`: *Hủy buổi* và *Xóa buổi* nằm sát nhau, 4px là khoảng cách bấm nhầm — WCAG/HIG đòi ≥8px giữa hai touch target | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-03. Pixel 7: nút **44×44**, cách nhau **8px** |

⚠️ **Không đụng nghiệp vụ:** `cancelSessionAction` · `deleteSessionAction` · điều kiện `canDelete`/`canCancel` giữ nguyên — chỉ đổi class CSS. `SessionCalendar` dùng chung cho cả ba mode `admin|teacher|student` nên thay đổi có mặt ở cả trang giáo viên và học viên.

⚠️ **Cách đo, ghi cho đúng:** không đăng nhập được vào app local (**`auth.users` rỗng**) và `next dev` chết vì máy hết paging file, nên số đo lấy trên **trang tĩnh dựng từ chính `src/app/globals.css` đã biên dịch** + đúng chuỗi class của component, chạy Chromium/Playwright ở 1440/1280/1024/768/430/360 và Pixel 7. Đây là bằng chứng về **bố cục CSS**, chưa phải ảnh chụp trên app thật — người xác minh nên seed lại DB local rồi chụp trên `/admin/schedule`.

---

### Nghỉ học / xếp lịch bù không sinh Buổi 36 — `BUG-SCHED-MAKEUP-1` (user báo 2026-08-12)

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| BUG-SCHED-MAKEUP-1a | **RPC đổi lịch nguyên tử** | Chọn một buổi `scheduled`, bỏ mốc nghỉ và thêm mốc bù; giữ nguyên tổng số row/ID/số buổi 1…N, dời các mốc thời gian từ buổi bị nghỉ tới cuối khóa trong một transaction; fail-closed với buổi đã dạy/có điểm danh, lịch bù trùng, actor không có quyền và request lặp | ☑ **DONE — Codex 2026-08-12** |
| BUG-SCHED-MAKEUP-1b | **Lịch sử + UI** | Lưu actor/lý do/mốc cũ-mới; card có hành động “Nghỉ học / xếp lịch bù” với bản xem trước nói rõ số buổi vẫn giữ nguyên; “Xóa buổi sinh nhầm” tách rõ khỏi luồng học bù | ☑ **DONE — chờ xác minh độc lập** |
| BUG-SCHED-MAKEUP-1c | **Sửa hai lớp hiện tại** | Xác minh đúng LOP-02/LOP-03 có lỗ số và Buổi 36; sửa trong transaction có guard theo dữ liệu hiện tại; sau sửa mỗi lớp đúng 35 row, số 1…35 liên tục, ngày cuối 03/12 và 02/12 tương ứng, điểm danh/nội dung còn nguyên | ☑ **DONE trên cloud — 35/35, điểm danh 156/156** |
| BUG-SCHED-MAKEUP-1d | **Cổng + cloud** | pgTAP phủ success/failure/idempotency/RLS; unit/component test luồng UI; lint/typecheck/test/build xanh; migration dry-run → push cloud → migration history + dry-run lần hai “Remote database is up to date” | ☑ **DONE — pgTAP 708/708, Vitest 585/585, cloud up-to-date** |

---

### Thiết kế lại module Báo cáo: học phí → tiến độ học tập + điểm danh — `REPORT-REDESIGN-1` (user chốt 2026-08-04)

**Nguyên văn:** *"hiện tại đang là báo cáo học phí, nhưng cái tôi muốn là báo cáo về tiến độ học tập điểm danh của các lớp, các học sinh… đưa được đủ thông tin cần thiết cho người dùng nhất"*. 12 quyết định đã hỏi–chốt với user trong phiên — bảng D1–D12 tại [`docs/12-report-redesign-spec.md`](12-report-redesign-spec.md) (nguồn sự thật về yêu cầu của đợt này).

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| REPORT-REDESIGN-1a | **Lib thuần + schema kỳ lọc** | `features/reports/learning.ts`: kỳ lọc (preset Tuần/Tháng/Toàn khóa, `range=all` tường minh), mốc VN→UTC exclusive, tuần ISO-8601, công thức chuyên cần **(có mặt+muộn)/tổng buổi** đúng view DB; có unit test ghim từng công thức | ☑ **DONE** — Claude 2026-08-04, Vitest 521/521 |
| REPORT-REDESIGN-1b | **Query theo kỳ qua RLS** | `server/learning-queries.ts`: 4 hàm (overview / lớp / học viên / export rows), **không một dòng `where teacher_id`** — RLS khoanh vùng; điểm danh phân trang tường minh (PostgREST cắt 1000 dòng); KHÔNG migration mới | ☑ **DONE** — Claude 2026-08-04 |
| REPORT-REDESIGN-1c | **Tầng 1 `/admin/reports`** | Tab **Học tập** mặc định (KPI → thẻ lớp → xu hướng tuần SVG server-render → danh sách cần chú ý toàn trung tâm); tab **Học phí** giữ nguyên màn cũ + export cũ không gãy link | ☑ **DONE** — Claude 2026-08-04, build xanh |
| REPORT-REDESIGN-1d | **Tầng 2+3 + dùng chung với giáo viên** | `/admin/reports/[classId]` và `/admin/reports/[classId]/[enrollmentId]`; `ClassReportDetail` + `StudentReportDetail` dùng chung cho `/teacher/progress` (+ trang mới `/teacher/progress/[enrollmentId]`); **lưới điểm danh buổi×HV** ký hiệu chữ+màu; GV mặc định Toàn khóa để số liệu lũy kế không đổi | ☑ **DONE** — Claude 2026-08-04 |
| REPORT-REDESIGN-1e | **Export + In** | `/api/export/reports?report=learning` (mặc định `tuition` — link cũ sống) giữ đúng kỳ lọc (bài học `BUG_M16_01`); XLSX 2 sheet Theo lớp/Theo học viên; print stylesheet (`[data-noprint]`/`[data-printonly]`, khung dashboard ẩn qua `data-dashboard-chrome`) | ☑ **DONE** — Claude 2026-08-04 |
| REPORT-REDESIGN-1f | **Đo thật trên trình duyệt + xác minh độc lập** | Chạy app local với DB seed, đăng nhập 3 vai (giáo vụ/GV/học viên bị chặn), đo 375px+1280px không tràn ngang, chạy lại 2 e2e spec đã cập nhật selector (`report.smoke`, `teacher-progress-responsive`), bấm In thật ra PDF | ☐ **CHƯA — chờ phiên có Docker/Playwright**; 4 cổng lint/typecheck/test/build đã xanh |

⚠️ **Không đụng nghiệp vụ:** ngưỡng "cần chú ý" vẫn là `v_at_risk_assessment_students` theo cấu hình từng khóa (D5) — app không tự đặt ngưỡng; tuition queries/export giữ nguyên; không sửa view/migration nào.

---

### Video bài giảng qua liên kết YouTube — `VIDEO-1` (user chốt 2026-08-05)

**Nguyên văn:** *"ở trang thiết kế flashcard của admin tôi muốn có 1 nơi import video, mỗi buổi 1 video, có thể nhập hàng loạt"* → sau khi Claude đo dung lượng, user đổi hướng: *"tôi quyết định đăng youtube tất cả những vid này rồi dán link youtube từng vid này lên web"*. Thiết kế đầy đủ + bản mẫu giao diện user đã duyệt: [`docs/13-thiet-ke-video-bai-giang.md`](13-thiet-ke-video-bai-giang.md).

🔴 **Vì sao KHÔNG tự lưu trữ (đo thật, xem `WORKLOG`):** `VIDEO_GIAOTRINH/` 15 file = **2,03 GB**, suy ra 35 buổi ≈ **4,73 GB**. Supabase Free chặn ba tầng: file **50 MB** · tổng **1 GB** · **egress 5 GB/tháng** (cần **260 GB**). Nén không cứu được egress. User chọn YouTube vì R2 free trần 10 GB vẫn có ngày vỡ.

⚠️ **Đánh đổi đã ghi nhận, KHÔNG phải sơ suất:** hướng này **bỏ** yêu cầu *"chỉ học viên khoá đó mới xem được"*. RLS chỉ giấu **danh sách link**; ai cầm link thì xem được vì video nằm trên YouTube. Bù lại bằng chế độ **Không công khai** (Unlisted) — việc của user trên YouTube, không phải code.

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| VIDEO-1a | **Migration + RLS + RPC** | `video_collections` + `video_items`; `unique (collection_id, session_number)` **ở DB** (bài học `BUG_M09_01`); `created_by` mặc định `auth.uid()` + trigger ép actor (bài học `BUG_M06_01`); RPC `save_lesson_videos` `security definer` + `set search_path = ''`; RLS student read = published + enrollment, **fail-closed** | ☑ **DONE** — `…090`, áp local, đỉnh `20260805000090`. ⛔ chưa push cloud |
| VIDEO-1b | **Domain thuần** | `domain/youtube-url.ts`: bóc ID từ **8 dạng URL** (`youtu.be`, `watch?v=`, `m.`, `/embed/`, `/shorts/`, `?si=`, ID trần, link lạ → `null`); ép `^[A-Za-z0-9_-]{11}$`; parse text nhập hàng loạt + phát hiện **trùng số buổi → không đoán**. Không import React/Supabase | ☑ **DONE** — kèm `stripSessionPrefix` (§5.2.1) |
| VIDEO-1c | **Server** | `queries.ts` + `actions.ts`; kiểm ID **lại ở server** (client không đáng tin); lấy tiêu đề qua **oEmbed fail-open** (hỏng → `"Buổi N"`, không chặn nhập); `logAudit` mỗi buổi | ☑ **DONE** — 5 action + `youtube-oembed.ts` |
| VIDEO-1d | **UI admin** | Tab *Video bài giảng* cạnh *Bộ thẻ* ở `/admin/flashcards`; dialog dán hàng loạt → **bảng xem trước** → mới lưu (đúng mô hình `flashcard-import-dialog`); số bị thay in **trên nút** | ☑ **DONE** — bảng admin hiện `displayTitle`, tức đúng chuỗi HV thấy |
| VIDEO-1e | **UI học viên** | Tab thứ ba ở `/student/review`; hàng 56px, `<a target="_blank" rel="noopener noreferrer">`; 🔴 **`min-w-0` + `truncate`** (lỗi đã lặp 3 lần: `UX-UIUX-M16-002`, `UX-STUDENTS-1`); buổi chưa công bố **mờ + ổ khoá, KHÔNG ẩn** | ☑ **DONE** — tab chỉ hiện khi bộ có buổi thật |
| VIDEO-1f | **Test + cổng** | Unit: đủ 8 dạng URL + trùng số + ngoài phạm vi. pgTAP: fail-closed 3 vai · HV ngoài lớp **0 hàng** · `draft` **0 hàng** · `on conflict` chạy 2 lần ra **1 hàng**. **Kiểm ngược**: bỏ điều kiện enrollment ⇒ pgTAP phải **đỏ**. Đo 375px `horizontalOverflow = 0` | ◐ **Cổng xanh, CHƯA đo trình duyệt.** Vitest **553/553** · pgTAP **24/24** · lint/typecheck/build 0. **2 kiểm ngược đều đỏ đúng chỗ.** ☐ chưa đo 375px thật |

**Kiểm ngược đã chạy thật, cả hai đều đỏ đúng một bài:**

1. Bỏ điều kiện enrollment khỏi `video_items_student_read` ⇒ pgTAP bài 21 *"Học viên KHÁC khóa thấy 0 buổi"* **đỏ**.
2. Bỏ điều kiện `items.length > 0` khỏi điều kiện hiện tab ⇒ Vitest bài *"bộ video rỗng cũng KHÔNG hiện tab"* **đỏ**.

🔴 **Phát hiện trong lúc viết test, ghi lại vì nó chặt hơn thiết kế:** bài anon ban đầu viết `is(count(*), 0)` và **đỏ** — vì `revoke all … from anon` khiến câu select **ném lỗi `42501`** chứ không trả 0 hàng. Sai ở bài test, không phải ở code. Đã sửa bài test thành `throws_ok` để ghim đúng hành vi thật, thay vì nới bài test cho nó xanh.

📌 **User chốt:** video đánh số **liên tục 1→35**; flashcard bỏ buổi thi **14/28/35** ⇒ số buổi hai bên vẫn khớp, 3 buổi đó đơn giản là không có flashcard. Không cần bảng tra.

⚠️ **Chưa kiểm được:** oEmbed trên video chế độ *Không công khai* (không có mẫu để thử). Đã thiết kế fail-open nên không chặn đường; cần đo lại khi user đăng xong video đầu tiên.

---

### Bỏ cuộn ngang khỏi giao diện điện thoại — `UX-MOBILE-1` (user chốt 2026-08-05, kèm 2 ảnh)

**Nguyên văn:** *"khi vào 1 module nào có nhiều tab ví dụ như lớp của tôi hay bài tập cần phải cuộn ngang các tab đó để thấy toàn bộ tab nhưng tôi không thích giao diện điện thoại mà phải cuộn ngang và việc cuộn ngang này có thể khiến người ta không biết là 'phải cuộn ngang hả'"* · *"1 cái đặc biệt cần thay đổi kĩ đó là tab lịch/buổi trong trang lớp của tôi… nhìn cực kì mất thẩm mỹ và không có gu và thiếu chuyên nghiệp"*.

Bản thiết kế + mockup 375px user đã duyệt: <https://claude.ai/code/artifact/309b9694-a647-47ed-bedd-886e07e76d17>

**Bốn quyết định user chốt trên bản thiết kế:**

1. Dải tab dùng **nút chọn mục + bảng trượt** (phương án B), **không** dùng lưới 2 cột.
2. **Giữ nguyên 7 tab** ở `/student/class` — không gộp *Bài tập*+*Kiểm tra*, không nhập *Chuyên cần* vào *Tiến độ*.
3. Ngày không có buổi trong lịch tuần **vẫn hiện**, dạng dòng rút gọn.
4. Làm luôn mục lục 35 buổi flashcard, **và mở rộng phạm vi ra mọi vai trò**: *"triển khai với tất cả giao diện điện thoại không chỉ với tài khoản học viên mà với cả admin giáo viên giáo vụ"*.

⚠️ **Ràng buộc user thêm giữa lúc làm:** *"giao diện pc và laptop đang rất đẹp đừng thay đổi gì nhé"* → làm rõ lại: *"có thay đổi mà vẫn đẹp là được chứ đừng thay đổi làm xấu đi"*. Vì vậy mọi mốc chuyển bố cục đều **giữ nguyên bề mặt cũ ở phía màn rộng**: tab đổi ở `sm` (640px), lịch đổi ở `xl` (1280px).

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| UX-MOBILE-1a | **Component dải tab dùng chung** | `components/shared/responsive-tabs.tsx`: dưới `sm` là nút chọn (`data-slot="tab-picker"`, có `n/N`) + `Sheet` từ dưới lên; từ `sm` là `TabsList` cũ, `min-w-max` → `flex-wrap`. ⛔ **Chỉ MỘT `TabsList`** — hai list sẽ cho id trigger trùng vì Radix sinh id theo `(baseId, value)`. Nhận cả dải lái bằng state lẫn lái bằng URL | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-05 |
| UX-MOBILE-1b | **Áp cho cả 7 dải tab, mọi vai trò** | Học viên: `/student/class` (7 tab) · `/student/exercises` (5) · `/student/results` (3) · `/student/review` (2–3). Giáo viên + **giáo vụ**: `/teacher/classes/[id]` (8 tab, lái bằng `?tab=`). Quản trị: `/admin/courses/[id]` (4) · `/admin/notifications` (2). `data-review-chrome` của màn Ôn tập giữ nguyên qua `navProps` | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-05 |
| UX-MOBILE-1c | **Lịch tuần dạng danh sách dọc** | Dưới `xl`: 7 ngày xếp dọc, ngày có buổi = thẻ rộng hết ngang, **ngày trống = một dòng ~32px** (không ẩn). Hôm nay có vạch trái + **chữ** "Hôm nay", không chỉ dựa vào màu. Hàm `getWeekDaySlots` nằm ở `calendar.ts` để test được | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-05 |
| UX-MOBILE-1d | **Lịch tháng cỡ điện thoại** | Dưới `xl`: giữ lưới 7 cột nhưng ô chỉ còn **số ngày + chấm** (7×44px vừa 343px), chạm ngày → panel chi tiết ngay dưới, **dùng chung `DaySessionCard`** với chế độ Tuần. `pickMonthFocusDateKey` chọn ngày mặc định: hôm nay → buổi sắp tới → buổi cuối → ngày 1 | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-05 |
| UX-MOBILE-1e | **Mục lục 35 buổi flashcard** | `flashcard-section-picker.tsx`: dưới `sm` nút *Buổi N* + **lưới số 5 cột** (35 buổi trong 7 hàng, một chạm tới bất kỳ buổi nào); từ `sm` là dải nút `flex-wrap`. Nút mở giữ `h-9` theo yêu cầu user 2026-07-25 | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-05 |
| UX-MOBILE-1f | **Test + cổng + đo trình duyệt** | Vitest cho hàm thuần lịch và cho chính component; **kiểm ngược** phải đỏ đúng chỗ. E2E: helper `selectTab`/`expectTabCount` vì dưới 640px `getByRole("tab")` **không** còn khớp gì (phần tử `display:none` không nằm trong cây trợ năng). Đo Chromium: **0 khung cuộn ngang** ở mọi màn × mọi bề rộng | ☑ **DONE, chờ xác minh độc lập** — lint 0 · typecheck 0 · Vitest **580/580** · build 0 · đo **11 màn × 7 bề rộng = 0** |

**Kiểm ngược đã chạy thật, cả ba đều đỏ đúng chỗ:**

1. Cho `getWeekDaySlots` lọc bỏ ngày trống ⇒ **5 bài đỏ**, trong đó có đúng bài *"GIỮ ngày không có buổi thay vì lọc bỏ"*.
2. Bọc lưới tháng điện thoại vào `overflow-x-auto` ⇒ đỏ đúng bài *"chế độ Tháng cho màn hẹp KHÔNG nằm trong khung cuộn ngang"*.
3. Trả `ResponsiveTabs` về `overflow-x-auto` + `min-w-max` ⇒ đỏ đúng bài *"KHÔNG đặt dải tab trong khung cuộn ngang"*.

🔴 **Phép đo đầu tiên ĐO SAI CHỖ — ghi lại vì nó làm hỏng cả một họ bài kiểm.** `documentElement.scrollWidth - innerWidth` (chỉ số các đợt UX trước vẫn dùng) **vẫn ra 0** ngay cả khi khôi phục lưới tuần 1050px cũ: `overflow-x-auto` giữ cuộn ngang **bên trong khung con**, trang không tràn pixel nào. Chỉ số đúng cho vấn đề này là **đếm phần tử con có `scrollWidth > clientWidth` và `overflow-x: auto|scroll`**.

📏 **Số đo thật bằng Chromium (2026-08-05), mốc 360 · 375 · 390 · 414 · 768 · 1280 · 1440px:**

| | Trước (khôi phục lưới cũ để đo) | Sau |
|---|---|---|
| Lịch Tuần | cần **1050px** / có **326 · 341 · 356 · 380 · 462 · 974 · 1050+** ⇒ @360 phải kéo **724px ≈ 3,2 màn** | **0** ở mọi mốc |
| 10 màn còn lại (3 vai trò) | — | **0** ở mọi mốc |

🔴 **Phép đo đúng bắt được lỗi trong chính bản sửa này:** mốc `xl` (1280px) **sai** — @1280 vùng nội dung chỉ **974px** mà lưới cần **1050px**, vẫn vuốt ngang **76px**. Vùng nội dung ≈ bề rộng màn − **306px** ⇒ ranh giới thật **1356px**, đổi sang `min-[1360px]`. Xác nhận bề mặt: @360/768/1280 = danh sách dọc · @1360/1440 = **đúng lưới 7 cột cũ**, laptop 1440 không đổi gì.

🟡 **Bug KHÁC lộ ra khi chạy `teacher-cross-module`, đã mở task riêng `UX-REPORT-360`:** `/teacher/progress` (Báo cáo lớp) tràn **59px @360 · 29px @390**. Thuộc `REPORT-REDESIGN-1`, **không** liên quan đợt này — đã truy: trang đó không import file nào trong diff.

⛔ **Không đụng trong đợt này:** nghiệp vụ, RLS, truy vấn, migration, và **bảng dữ liệu nhiều cột** (`DataTable`, lưới điểm danh, nhật ký audit) — cuộn ngang là bố cục ĐÚNG cho dữ liệu dạng bảng và repo đã có luật riêng cho nó (`DS-038`).

---

### Màn "Chọn bộ thẻ" vỡ bố cục ở điện thoại — `UX-MOBILE-2` (user báo 2026-08-05, kèm 3 ảnh)

**Nguyên văn:** *"lỗi giao diện khi bấm vào dropdown tab flashcard từ vựng trong chức năng ôn tập tài khoản học viên. cả giao diện ngay chức năng ôn tập cũng bị lỗi hiển thị 2 bộ thẻ"*.

**Một nguyên nhân gốc, hai triệu chứng.** `<li>` chứa thẻ chọn bộ là **grid item** ⇒ `min-width: auto` ⇒ bề rộng tối thiểu bằng min-content của nội dung; `truncate` mang `white-space: nowrap` ⇒ min-content = **cả dòng chữ**. Trang tràn phải **559px @360 · 544px @375 · 529px @390 · 505px @414** (đo Chromium). Bảng trượt chọn mục **không hỏng riêng**: Radix khoá cuộn bằng `overflow:hidden` lên `body`, áp lên trang vốn đã tràn thì bố cục bị bóp lại — đúng ảnh thứ hai.

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| UX-MOBILE-2a | **Sửa tận gốc, không vá** | Tên bộ `truncate` → **`line-clamp-2` + `break-words`** (bỏ `nowrap` thì min-content tụt về **một từ**); mô tả `line-clamp-2`; `min-w-0` trên `<li>` làm lớp chặn thứ hai; icon canh `items-start` cho khớp tiêu đề 2 dòng | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-05. Đo lại **0** ở 360/375/390/414, **cả khi bảng trượt đang mở** |
| UX-MOBILE-2b | **Vá lỗ hổng FIXTURE đã để lọt lỗi** | `student-review-responsive.spec.ts` tự dựng **bộ thẻ thứ hai tên dài** trong `setupFixture`, dọn ở `purgeFixture`; bài kiểm đo **hình học thật** ở 3 bề rộng, cả trạng thái đóng lẫn mở bảng trượt | ☑ **DONE** — **kiểm ngược:** trả `truncate` về ⇒ đỏ đúng chỗ, **257px** |

🔴 **Vì sao cổng của `UX-MOBILE-1` không bắt được — lỗi ở FIXTURE, không ở phép đo.** Màn *"Chọn bộ thẻ"* chỉ dựng khi khoá có **từ hai bộ trở lên**, mà seed local chỉ có **một** ⇒ màn đó **chưa từng được dựng ra** trong bất kỳ lần chạy e2e nào. 📌 Luật rút ra: **màn nào chỉ hiện khi dữ liệu đủ một hình dạng nhất định thì fixture phải dựng đúng hình dạng ấy — nếu không, cổng xanh chỉ chứng minh được là màn đó không tồn tại.**

⚠️ **Bẫy CSS gặp ngay trong lúc sửa, ghi để khỏi mất công lần nữa:** `line-clamp-*` **im lặng mất tác dụng** khi đứng cạnh `block` — `line-clamp` đặt `display: -webkit-box` còn `block` ghi đè đúng thuộc tính đó. Đo ra **5 dòng** thay vì 2, và **con số tràn ngang vẫn 0** nên chỉ phát hiện được bằng cách **nhìn ảnh chụp**.

📌 **Lần THỨ TƯ repo dính cùng một hình dạng lỗi** (`UX-UIUX-M16-002` · `UX-ENROLL-1` · `UX-STUDENTS-1` · nay `UX-MOBILE-2`): khối co được đặt cạnh nội dung không co được, thiếu `min-w-0` ở đúng tầng bị tính `min-width: auto`. Ba lần trước tầng đó là **flex item**; lần này là **grid item** — nên mẹo cũ *"thêm `min-w-0` cạnh `flex-1`"* **không đủ**, phải nhìn xem tầng nào mới thật sự là item của layout.

---

### Thiếu báo hiệu chờ + ngõ cụt không có đường ra — `UX-MOBILE-3` (user báo 2026-08-05, kèm 2 ảnh)

**Nguyên văn:** *"khi bấm vào 1 trong 2 bộ chưa có hiệu ứng loading"* · *"đã vào 1 trong 2 bộ thẻ nhưng không có nút back ra"* · *"rà soát lại những module mới khắp nơi trong hệ thống coi có cái nào chưa có hiệu ứng loading không"*.

🔴 **Mấu chốt của cả nhóm lỗi này: `router.push` trần KHÔNG phát `navstart`.** Hạ tầng đã có sẵn `NavProgress` (thanh tiến trình đỉnh màn) bắt được mọi `<a>`, nhưng điều hướng bằng code thì phải tự phát sự kiện. Thiếu nó thì **không có tín hiệu nào** — không phải "thiếu spinner cho đẹp".

**Kết quả rà soát 6 chỗ điều hướng bằng code:**

| Chỗ | Trước | Sau |
|---|---|---|
| `class-picker.tsx` (lọc lớp) | ✅ đã có `useNavProgress` | giữ nguyên |
| `student-flashcard-deck-picker` (chọn bộ thẻ) | ❌ `router.push` trần | ✅ spinner tại thẻ + khoá thẻ còn lại |
| `student-flashcard-reader` (quay ra) | ❌ `router.push` trần | ✅ spinner trên nút quay ra |
| `flashcard-admin-manager` (chọn khoá) | ❌ `router.push` trần | ✅ `useNavProgress` + khoá `Select` |
| `flashcard-admin-manager` (chọn bộ) | ❌ `router.push` trần | ✅ `useNavProgress` |
| `video-admin-panel` (chọn khoá) | ❌ `router.push` trần | ✅ `useNavProgress` + khoá `Select` |
| `exam-attempt` · `exercise-attempt` | ✅ đã tự phát `navstart` | không đụng |

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| UX-MOBILE-3a | **Mọi điều hướng bằng code đi qua `useNavProgress`** | Không còn `router.push`/`replace` trần ở đường người dùng bấm; thẻ/ô chọn vừa bấm tự khoá + hiện spinner tại chỗ | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-05 |
| UX-MOBILE-3b | **Đường quay ra đọc được là "quay ra"** | Nút lên **trên-trái, trên cả tiêu đề**, mũi tên ←, nhãn *"Chọn bộ thẻ khác"*. Bản cũ nằm bên phải tiêu đề với nhãn *"Đổi bộ thẻ"* + icon `Layers`, màn hẹp thì bị đẩy xuống dưới mô tả | ☑ **DONE, chờ xác minh độc lập** |
| UX-MOBILE-3c | **Trạng thái rỗng cũng phải có đường ra** | Bộ chưa công bố buổi nào ⇒ *"Chưa có flashcard để ôn"* — trước đây **không nút, không link**. Nay dùng CHUNG `BackToDecksButton` với màn có nội dung | ☑ **DONE** — ngõ cụt do chính bài kiểm phát hiện, user chưa gặp |
| UX-MOBILE-3d | **Bài kiểm thấy được trạng thái chờ** | Làm chậm chính request điều hướng **1,2s** rồi mới đo — không có bước này thì máy local trả quá nhanh, bài chớp mắt là qua và **vẫn xanh kể cả khi báo hiệu bị gỡ** | ☑ **DONE** — **kiểm ngược:** gỡ `aria-busy`/`disabled` ⇒ đỏ đúng chỗ |

⚠️ **Bẫy Playwright ghi để khỏi mất công lần nữa:** `page.unroute` **cắt ngang** handler đang ngủ; nó tỉnh dậy và gọi `route.continue()` trên route đã xử lý xong ⇒ *"Route is already handled!"* làm đỏ bài ở **tận cuối**, chẳng liên quan gì tới chỗ đang kiểm. Dùng `page.route(..., { times: 1 })`.

---

### Báo cáo sau buổi dạy + công bố flashcard hàng loạt — `TEACHER-REPORT-1` / `FLASHCARD-BULKPUB-1` (user chốt 2026-08-13 → `D-43`)

**Nguyên văn user:** *"tài khoản admin ở trang thiết kế flashcard cho thêm 2 nút công bố hàng loạt và bỏ công bố hàng loạt… 2 nút này để kế nút ảnh mở đầu hàng loạt"* · *"tạo 1 module báo cáo dành cho giáo viên (cả giáo vụ nếu như người này có đứng lớp) đang đứng lớp… giáo viên phải điểm danh rồi mới được làm báo cáo vì nội dung báo cáo có lấy dữ liệu của điểm danh qua"* · *"ở module báo cáo của admin cho thêm 1 tab tên là báo cáo của giáo viên kế hai tab hiện tại"*.

Bản thiết kế user duyệt: <https://claude.ai/code/artifact/ef31d801-b47f-4b15-8814-11f529673202>. Bốn quyết định chốt qua `AskUserQuestion` → `D-43`.

📌 **Không có "module báo cáo của admin" riêng để clone.** `/admin/reports` là MỘT trang, gác bằng `requireManager()` = `super_admin` ∪ `academic_manager`, và cả hai role đều trỏ `href: "/admin/reports"` trong `navigation.ts`. Thêm tab một lần là cả admin lẫn giáo vụ cùng thấy — đúng chủ ý của `D-2` khi chọn dùng lại `/admin` thay vì dựng cây `/staff/*`.

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| FLASHCARD-BULKPUB-1 | **Công bố / bỏ công bố hàng loạt cả bộ thẻ** | RPC `bulk_set_flashcard_section_status` chạy **mỗi buổi một subtransaction** nên buổi hỏng không kéo đổ cả lô; trả `changed/skipped/failed` kèm lý do **lấy từ chính trigger** `validate_flashcard_section_publish` (app không nhân bản luật hợp lệ); chạy lại **không đổi `published_at`**. Hai nút đứng cạnh *Ảnh mở đầu hàng loạt* ở màn rộng, gom vào bảng trượt ở < 640px | ☑ **DONE, chờ xác minh độc lập** — Claude 2026-08-13 |
| TEACHER-REPORT-1a | **Schema + hàng rào** | 3 bảng (`session_reports` + 2 bảng con), RLS bật đủ, **`anon` bị revoke tường minh** (bẫy `BLK-6` — bảng mới vẫn được `pg_default_acl` cấp lại), `authenticated` được grant tường minh (grant ở migration 15 chỉ chạy một lần). Unique index trên `session_id` chặn ở DB | ☑ **DONE** |
| TEACHER-REPORT-1b | **Cổng điểm danh — vế sống còn** | Kiểm ở **ba tầng**: danh sách hiện nút *Điểm danh trước* · trang biểu mẫu chặn khi gõ thẳng URL · RPC `submit_session_report` kiểm lần cuối. **Chỉ tầng ba là chốt chặn thật** — pgTAP gọi thẳng RPC bỏ qua UI vẫn phải bị từ chối | ☑ **DONE** — kiểm ngược (a) gỡ vế kiểm ⇒ **đỏ đúng bài 8 và 10** |
| TEACHER-REPORT-1c | **Mục 2 không gõ tay + chụp lại lúc gửi** | Không có cột nào cho sĩ số/có mặt/vắng do người dùng nhập; lúc gửi ghi `attendance_snapshot`. Sửa điểm danh **sau khi gửi** không làm đổi báo cáo đã ký | ☑ **DONE** — pgTAP bài 19 canh đúng chuyện này |
| TEACHER-REPORT-1d | **Gộp nhật ký buổi học** | Ba ô `lesson_id`/`lesson_log`/`teacher_note` vẫn sống ở `class_sessions` và đi qua `save_session_log()`; gửi báo cáo gọi lại chính RPC đó với `p_complete => true` ⇒ **một hành động, một đường ghi** | ☑ **DONE** — pgTAP bài 18 |
| TEACHER-REPORT-1e | **Luật "xong" của 9 mục** | `domain/completion.ts` — tính từ **nội dung đã lưu**, không có tham số nào về "đã ghé qua mục"; `isComplete` CHÍNH LÀ điều kiện nút Gửi dùng; bỏ trống mục 5/6 **không** tính là xong | ☑ **DONE** — 23 unit test, có bài ghim "mục lục và nút Gửi dùng chung một luật" |
| TEACHER-REPORT-1f | **Biểu mẫu 9 mục, laptop + 360px** | Cột mục lục dính ở ≥1024px, nút nhảy mục + bảng trượt ở màn hẹp (khuôn `TabPicker` của `UX-MOBILE-1`); ba trạng thái phân biệt **bằng hình** (tích / chấm / vòng nét đứt), mục đang dở nói rõ thiếu gì; nháp tự lưu 1,5s | ☑ **DONE** |
| TEACHER-REPORT-1g | **Tab thứ ba + badge đếm nợ** | Badge đếm **toàn bộ** nợ, KHÔNG theo kỳ đang lọc (chạy theo lọc thì đổi tháng là nợ biến mất); hai khối cảnh báo đứng **trước** các ô số; bảng 11 cột cuộn trong khung riêng, < 768px thành thẻ | ☑ **DONE** |
| TEACHER-REPORT-1h | **Xuất PDF + DOCX** | PDF = bản in trình duyệt (không thêm thư viện); DOCX qua `docx` với `import "server-only"`. Cả hai đọc từ **cùng** `buildReportSections()`. Nội dung đủ 9 mục + XÁC NHẬN, ô trống in `—`, thang điểm in đúng dòng được chọn | ☑ **DONE** |
| TEACHER-REPORT-1i | **Đo bằng trình duyệt thật** | 360/375/390/414px trên 3 màn mới, **đếm phần tử con có `overflow-x` cuộn được** chứ không dùng `documentElement.scrollWidth` (bài học đắt nhất của `UX-MOBILE-1`) | ☑ **DONE** (phiên 104) — `tests/e2e/session-reports.spec.ts` **3/3**; kiểm ngược cho bảng 11 cột hiện ở màn hẹp ⇒ bắt được `div[overflow-x-auto] 1126>326` @360px trong khi `documentElement.scrollWidth` **vẫn là 0** |
| TEACHER-REPORT-1j | **Cổng pgTAP đầy đủ sau khi thêm bảng/RPC/bucket** | Chạy **CẢ BỘ** `supabase test db`, không chỉ file test của tính năng: `rls_catalog_matrix` là bài đếm catalog, mỗi object mới phải được review và bump mốc | ☑ **DONE** (phiên 104) — bộ đầy đủ từng **đỏ 5 bài** mà phiên 103 không thấy vì chỉ chạy hai file mới. Nay **748/748** |
| TEACHER-REPORT-2 | **Mục 3 "Bài học đã dạy" — giáo viên tự nhập** | Bỏ dropdown tra giáo trình; lưu vào `session_reports.lesson_title`. Gỡ **ba tầng** khoá cứng nút Gửi: (a) mục 3 tính theo chữ gõ tay chứ không theo `lesson_id`; (b) `save_session_log` bỏ cổng "phải chọn bài học mới hoàn tất" ở DB (luồng nhật ký riêng vẫn tự đòi ở tầng app); (c) chỉ ghi `lesson_progress` khi thật sự có bài học — cột `lesson_id` là NOT NULL | ☑ **DONE** (phiên 105) — `…093` **đã áp cloud**, xác minh bằng `psql` trong `BEGIN READ ONLY` |

| TEACHER-REPORT-3a | **Mục 8 — bản in/DOCX phải mang theo CHÍNH các tệp** | `ReportForRender` đổi `evidenceCount: number` → `evidence: RenderEvidence[]`, gắn vào `section.images` nên **cả ba bề mặt** cùng có ảnh. Bản xem/in nhúng URL ký hạn **10 phút**; DOCX nhúng nhị phân. `<img>` trần + `loading="eager"` chứ KHÔNG `next/image` — tải lười thì bấm Ctrl+P lúc ảnh chưa vào khung nhìn là in ra ô trắng | ☑ **DONE** (phiên 106) |
| TEACHER-REPORT-3b | **WebP → định dạng Word nhận được** | `docx` chỉ nhận `jpg\|png\|gif\|bmp`, mà bộ nén ở trình duyệt ra **WebP** — đây mới là gốc của "không hiển thị 3 tệp đính kèm". `server/evidence-images.ts` đọc kiểu THẬT của tệp rồi chuyển: **PNG nếu có kênh trong suốt** (ép JPEG là nền tách đổ đen), **JPEG cho ảnh chụp** (ép PNG là file Word phình gấp nhiều lần). Trần cạnh dài 1200px, **fail-open**: ảnh hỏng in một dòng nêu tên tệp, không đánh sập cả lượt xuất | ☑ **DONE** (phiên 106) — kiểm ngược (c) trả nguyên WebP vào `ImageRun` ⇒ e2e đỏ *"đang là webp"* |
| TEACHER-REPORT-3c | **Mục 2 — lý do vắng là TUỲ CHỌN** | Gỡ hẳn cổng "mỗi người vắng phải có một dòng lý do". `CompletionInput` **không còn khoá `attendance`** nên nối lại là typecheck đỏ; nhãn ghi rõ *"(không bắt buộc)"*. Cùng hình dạng sai với `TEACHER-REPORT-2`: **fail-closed chỉ đúng khi nó chặn thứ NGƯỜI DÙNG kiểm soát được** — giáo viên không biết vì sao học viên vắng | ☑ **DONE** (phiên 106) — kiểm ngược (b) trả về `partial` ⇒ đỏ đúng hai bài ghim |
| TEACHER-REPORT-3d | **Danh sách ảnh đọc thẳng từ máy chủ** | Lỗi thứ ba, bắt được lúc đo bằng trình duyệt: `useState(data.report.evidence)` + `router.refresh()` (**cố ý giữ state Client Component**) ⇒ tải ảnh xong màn hình vẫn *"0/4 ảnh"*, và mục 8 kẹt "chưa xong" nếu đã tick loại ảnh ⇒ nút Gửi bị chặn. Bỏ state, đọc thẳng prop | ☑ **DONE** (phiên 106) |
| TEACHER-REPORT-3e | **Đo bằng trình duyệt thật, trọn đường** | E2E đi đúng đường production: tải lên PNG **1400px** (vượt `FLASHCARD_IMAGE_MAX_EDGE` nên bộ nén buộc chạy) → ghim `storage_path` phải kết thúc `.webp` → bản in đo bằng `emulateMedia({media:"print"})` → tải DOCX rồi **mở zip đọc ngược header bằng `sharp`** | ☑ **DONE** (phiên 106) — Playwright `session-reports` **5/5** trên Chromium |

| TEACHER-REPORT-4a | **Bề ngang bảng DOCX tính bằng twip, không bằng phần trăm** | `<w:tblGrid>` là thứ Word DỰNG BẢNG THEO; không truyền `columnWidths` thì `docx` khai mỗi cột **100 twip ≈ 0,18 cm** ⇒ cả bảng co thành dải hẹp ở mép trái. Khai tuyệt đối: bảng `9639` twip (= 170mm lòng trang A4), cột `3663`/`5976`, kèm `layout: FIXED`. Vế `w:tblW w:type="pct" w:w="100%"` cũng sai kiểu — `ST_TblWidth` đòi số nguyên phần-năm-mươi-của-một-phần-trăm | ☑ **DONE** (phiên 107) — bài kiểm đọc THẲNG `word/document.xml`; kiểm ngược lùi về phần trăm ⇒ đỏ với đúng con số lỗi gốc *"tổng bề ngang cột = 200 twip"* |
| TEACHER-REPORT-4b | **Dòng "Thời gian" của mục 1** | In `10/08/2026 – 09:30` vì `session.startsAt` là chuỗi đã định dạng thành NGÀY mà dòng giờ lại dùng chính nó làm mốc bắt đầu. Thêm `session.startTime` riêng. Sai một chỗ thì sai **cả ba bề mặt** — đúng cái giá phải trả của "một nguồn cho ba bề mặt", và cũng là lý do chỉ cần sửa một chỗ | ☑ **DONE** (phiên 107) |
| TEACHER-REPORT-4c | **Cỡ chữ bản in** | 🔴 **Đo trước khi sửa:** ở đúng bề ngang A4 (794px CSS) bản in **không tràn** và chữ là **14px = 10,5pt** — cỡ tài liệu bình thường, KHÔNG phải bug; nhỏ vì đọc nguyên trang A4 trên màn điện thoại. Phần sửa được là khoảng trắng: giá trị **11,5pt**, nhãn **10pt**, thu lề dọc thẻ, cột nhãn 16rem → 13rem, neo bằng `[data-report-print]` để hai bản in kia không đổi | ☑ **DONE** (phiên 107) — đo lại: chữ **+9,5%** (14 → 15,33px) mà tổng chiều cao trang **−9,5%** (2549 → 2306px) |

**Cổng đã chạy thật (phiên 107):** lint **0** · typecheck **0** · Vitest **626/626** (621 → +5) · build **exit 0** · Playwright `session-reports` **5/5** trên Chromium. `TEACHER-REPORT-4` **KHÔNG có migration**. ⚠️ Đã đo bằng cách mở zip đọc `word/document.xml`, **chưa mở bằng Word thật** — vẫn cần một lượt xác nhận bằng mắt.

### Bốn việc user báo kèm ảnh — `TEACHER-REPORT-5` (user chốt 2026-08-17 qua `AskUserQuestion`)

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| TEACHER-REPORT-5a | **Số đề mục 1–9 chìm trên bản in** | Số là chữ trắng trên nền xanh, mà **trình duyệt bỏ màu nền khi in** ⇒ chữ trắng trên giấy trắng. ⛔ KHÔNG chữa bằng `print-color-adjust: exact` — cờ đó trình duyệt được phép bỏ qua, và bỏ qua thì con số **mất hẳn**, hỏng nặng hơn. Đảo thành **chữ mực đậm + viền**: viền và màu chữ luôn được in. Neo bằng `[data-report-number]` trong khối `@media print`, và bài kiểm phải ghim **cả vế ngược** (trên màn hình vẫn phải là chữ sáng trên nền đậm) | ☑ **DONE** (phiên 109) — kiểm ngược gỡ khối CSS ⇒ đỏ đúng con số *"nền phải trong suốt: expected 0, received 1"* |
| TEACHER-REPORT-5b | **Nút "Không cần báo cáo" cho giáo vụ** | Cờ đặt trên **`class_sessions`** (migration `…094`), không thêm `status='waived'` vào `session_reports` — buổi cần miễn thường **chưa có hàng báo cáo nào**. RPC `set_session_report_waiver` fail-closed theo `app.is_manager()` (**giáo viên của chính lớp đó gọi thẳng RPC cũng bị chặn**), chặn miễn buổi đã có báo cáo đã gửi, `report_waived_by = auth.uid()`, **idempotent** (bấm hai lần không ghi lại mốc, không thêm audit). ⚠️ Cổng ở DB **không** kiểm "đã điểm danh chưa" — buổi không cần báo cáo thường chính là buổi không ai điểm danh, và giáo vụ không kiểm soát việc điểm danh (bài học `TEACHER-REPORT-2`/`3c` lần thứ ba); điều kiện `attendanceDone` chỉ nằm ở **nút trên màn hình**, đúng yêu cầu user. Có **đường lùi** tại chỗ | ☑ **DONE** (phiên 109) — pgTAP `session_report_waiver` **15/15** |
| TEACHER-REPORT-5c | **Cờ miễn phải tới ĐƯỢC hàng đợi giáo viên** | Nút chỉ ở trang giáo vụ, nhưng buổi đã miễn phải rời khỏi nhóm việc-cần-làm của giáo viên, khỏi `getMissingReportCount()` và khỏi `isOverdue()` — không thì cái nút không làm được đúng việc nó nói. Nhưng **không xoá khỏi màn hình**: xuống nhóm riêng *"Không cần báo cáo"* kèm lý do, vì giáo viên không phải người bấm nút | ☑ **DONE** (phiên 109) — 🔴 kiểm ngược lần đầu **KHÔNG đỏ**; phải thêm phép đếm hàng + phép đo ô số mới bắt được hàng bị **nhân đôi** |
| TEACHER-REPORT-5d | **Nút "Xuất báo cáo" của giáo viên + tên file PDF** | Bản in của giáo viên là **trang riêng** `/teacher/reports/[sessionId]/ban-in` (in nguyên biểu mẫu 9 mục là in một cái form: 35 ô `<input>` ra khung rỗng, chữ bị cắt ở đáy ô), chỉ nhận báo cáo **đã gửi**. Hai trang dùng **chung** `SessionReportPrintable`. Tên file qua `document.title` — Chrome/Edge/Firefox lấy chuỗi đó làm tên gợi ý **rồi tự thêm `.pdf`**, nên `sessionReportFileBase()` cố tình không có đuôi. Ngày đọc từ **mốc ISO thật** (`startsAtISO`), không bóc ngược chuỗi đã định dạng (`TEACHER-REPORT-4b`) | ☑ **DONE** (phiên 109) — 🔴 kiểm ngược lần đầu **KHÔNG đỏ** vì Storage local trả ảnh quá nhanh; phải `page.route(..., { times: 1 })` làm chậm chính request ảnh 1,5s |
| TEACHER-REPORT-5e | **Lỗ cũ bắt được khi gom hai bản in** | Bản in **thiếu khối XÁC NHẬN** trong khi DOCX có nó — `buildConfirmationLine()` tồn tại mà không bề mặt nào gọi. Bài e2e đếm tiêu đề mục **9 → 10** ghim lại | ☑ **DONE** (phiên 109) |

**Cổng đã chạy thật (phiên 109):** lint **0** · typecheck **0** · Vitest **632/632** (626 → +6) · build **exit 0** · pgTAP **763/763** (748 → +15) trên DB sạch · Playwright `session-reports` **8/8** trên Chromium (5/5 → +3).

🔴 **Thứ tự release (`D-37`):** `…094` **thêm cột** ⇒ `db push` **TRƯỚC**, `git push` sau. Đảo lại thì `getTeacherReportQueue()`/`getAdminTeacherReports()` hỏi PostgREST một cột chưa tồn tại ⇒ trang *Báo cáo buổi dạy* của giáo viên và tab *Báo cáo của giáo viên* của giáo vụ **cùng ném lỗi trên production**. ✅ **ĐÃ ÁP CLOUD 2026-08-17** rồi mới push code, xác minh bằng `psql` trong `BEGIN READ ONLY` (`đỉnh schema_migrations = 20260817000094` · 3 cột mới · RPC = 1 · `anon` EXECUTE = 0). ⚠️ Output của `db push` **không in dòng "Applying migration" nào** — đừng tin CLI, đo bằng `psql`.

📌 **Luật rút ra, dán cạnh bài học `UX-MOBILE-3`: một assertion bất đồng bộ chạy trên máy local nhanh thì KHÔNG đo gì cả.** Viết xong phải gỡ thử phần sửa; không đỏ thì bài kiểm sai, không phải code đúng. Phiên này hai trong ba kiểm ngược rơi vào đúng bẫy đó.

**Cổng đã chạy thật (phiên 106):** lint **0** · typecheck **0** · Vitest **621/621** (608 → +13) · build **exit 0** · pgTAP **748/748** trên DB sạch · Playwright `session-reports` **5/5** trên Chromium. `TEACHER-REPORT-3` **KHÔNG có migration** — ảnh vốn nằm sẵn trong bucket và bảng, lỗi hoàn toàn ở tầng đọc/dựng nội dung. Migration `…092` và `…093` của các phiên trước **đều đã áp cloud**; `db push --dry-run` lần hai = *"Remote database is up to date."*

⚠️ **pgTAP chạy trên DB sạch, e2e chạy trên DB đã seed — hai lượt, không chung một trạng thái DB.** Chạy `supabase test db` sau `npm run db:seed:dev` thì đỏ 5 bài ở `announcement_workflow`/`flashcard_*` vì dữ liệu seed phá fixture, không phải lỗi sản phẩm.

### Dời khai giảng `LOP-01` + nút "Xóa tất cả" chết cả mẻ — `DATA-SCHED-LOP01-2` (user chốt 2026-08-20 qua `AskUserQuestion` → `D-46`)

**Nguyên văn user:** *"tôi ko thể xóa tất cả buổi học của lớp 1 - đàm phán tài chính (ban giám đốc) … lớp giám đốc bị dời học trễ hơn, dự kiến khai giảng 7/9 … giúp tôi xóa hết và sinh lại buổi học y chang … chỉ khác cái là khai giảng 7/9"*.

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| DATA-SCHED-LOP01-2a | **Nút "Xóa tất cả" không chết cả mẻ vì một buổi vướng** | `deleteAllSessionsAction` lọc trước **cả hai** lý do giữ lại: buổi đã có điểm danh (trigger `prevent_session_delete_with_history`) **và** buổi là `source_session_id` của `class_session_schedule_changes` (FK `on delete restrict`, migration `…091`). Thông báo **đếm riêng hai lý do**, không gộp một con số; buổi dính cả hai chỉ đếm một lần | ☑ **DONE** (phiên 111) — kiểm ngược gỡ vế lịch bù ⇒ **đỏ 3/5 bài**, cả 5 bài vẫn chạy hết |
| DATA-SCHED-LOP01-2b | **Script sửa dữ liệu production, dời tại chỗ** | `scripts/data-fixes/2026-08-20-doi-khai-giang-lop-01-07-09.sql`: cổng an toàn fail-closed (đúng 35 buổi, không buổi `completed`, 0 điểm danh, 0 báo cáo, lịch lặp đúng T2+T4 14:00–15:30) · nới `effective_to`/`expected_end_date` → 04/01/2027 · `start_date` → 07/09/2026 · nắn 35 buổi theo **đúng logic của `generate_class_sessions`** · kiểm chứng trong giao dịch (buổi đầu 07/09/2026, buổi cuối 04/01/2027, không trùng mốc, không buổi nào mất `schedule_id`) · audit `class.schedule.data_fix` với `actor_id` NULL có chủ ý (`BUG_M06_01`) · `-v apply=false` tự `rollback` | ☑ **DONE** (phiên 111) — đã `COMMIT` trên production 2026-08-20, xác minh bằng kết nối read-only mới |
| DATA-SCHED-LOP01-2c | **Xác nhận nguyên nhân trên dữ liệu thật** | Phần xem trước in bảng vết "Nghỉ học / xếp lịch bù" của `LOP-01`. **Có dòng** ⇒ đúng là FK lịch bù chặn nút Xóa tất cả. **Rỗng** ⇒ giả thuyết sai, dừng lại truy tiếp chứ không chạy `apply=true` | ☑ **DONE** (phiên 111) — đúng **1** dòng: *"GĐ có Lịch đột xuất"*, nghỉ 17/08, bù 16/12, buổi gốc = **Buổi 1**. Giả thuyết đúng |

🔴 **Con số phải tính tay, đừng tin cảm giác.** Từ T2 07/09/2026, hai buổi/tuần (T2+T4), tới 23/12/2026 chỉ được **32** buổi; buổi 33 = T2 28/12, 34 = T4 30/12, 35 = T2 04/01/2027. Giữ nguyên `effective_to = 23/12` thì `generate_class_sessions` **dừng ở 32 buổi và trả về bình thường** — không lỗi, không cảnh báo, lớp thiếu 3 buổi mà không ai thấy.

🔴 **Vì sao dời tại chỗ chứ không xoá-sinh-lại, dù user hỏi nguyên văn là "xóa hết và sinh lại".** Kết quả trên màn hình giống hệt nhau. Khác nhau ở chỗ không thấy: giữ `class_sessions.id` ⇒ không phải xoá vết lịch sử đổi lịch chỉ để dời được ngày; giữ `session_number` ⇒ giữ nguyên ánh xạ `video_items` và liên kết QR flashcard, vốn bám **số buổi** chứ không bám ngày. Cùng cách đã dùng cho `LOP-02`/`LOP-03` ở `DATA-SCHED-1`.

**Cổng đã chạy thật (phiên 111):** lint **0** · typecheck **0** · Vitest **652/652** (647 → +5) · build **exit 0**. ⚠️ **Không** chạy pgTAP/Playwright — Docker Desktop không chạy trên máy phiên này. **Không có migration.**

🔴 **Không có DB local hoá ra không phải rào cản.** Chế độ `-v apply=false` **chạy trọn script trên chính production rồi `ROLLBACK`** — kiểm cú pháp, cổng an toàn và dữ liệu thật cùng một lượt, mạnh hơn hẳn một lượt thử trên bản sao local. 📌 Mọi script sửa dữ liệu về sau nên có sẵn chế độ này.

### Tab thứ tư "Điểm danh" ở `/admin/reports` — `ADMIN-ATTENDANCE-1` (user chốt 2026-08-19 qua `AskUserQuestion` → `D-45`)

**Nguyên văn user:** *"module báo cáo của trang admin … thêm 1 tab điểm danh. tab này dùng để admin coi lại các điểm danh của tất cả các lớp của tất cả các buổi (chia theo từng lớp cho dễ nhìn). ở đây admin có thể chỉnh sửa điểm danh của giáo viên khi họ đã điểm danh xong"*.

Bốn quyết định chốt qua `AskUserQuestion` → `D-45`: (1) lưới buổi×học viên, sửa thẳng trong ô · (2) **cập nhật luôn bản chụp trong báo cáo đã gửi** · (3) ghi vết bằng `audit_logs`, không thêm cột · (4) **chỉ `super_admin` sửa, giáo vụ chỉ xem**.

| ID | Việc | Definition of Done | Trạng thái |
|---|---|---|---|
| ADMIN-ATTENDANCE-1a | **Hai cổng quyền, MỘT đường ghi** | Phần ghi vào bảng tách ra `app.upsert_attendance_records()`; `bulk_mark_attendance` (giáo viên/giáo vụ, **cổng cũ không đổi**) và `admin_override_attendance` (**chỉ `app.is_super_admin()`**) đều gọi đúng hàm đó. ⛔ KHÔNG siết `bulk_mark_attendance` (chặn luôn giáo viên) và KHÔNG thêm cờ `p_as_admin` (cổng quyền phụ thuộc giá trị client gửi = hết fail-closed) | ☑ **DONE** (phiên 110) — kiểm ngược (a) nới cổng về `is_manager()` ⇒ **đỏ đúng bài 2** |
| ADMIN-ATTENDANCE-1b | **Bản chụp báo cáo đã ký được dựng lại** (`D-45` vế 2, **đảo `D-43` (c)**) | `app.build_attendance_snapshot()` tách ra để `submit_session_report` và đường sửa của admin dùng **chung một cách dựng**. Bản chụp mới mang `revised_at/by/reason` + `revised_from` giữ **con số LÚC KÝ** (không trôi theo lần sửa liền trước). Báo cáo còn **nháp** thì không đụng tới | ☑ **DONE** (phiên 110) — kiểm ngược (d) gỡ `coalesce` ⇒ **đỏ đúng bài 22** |
| ADMIN-ATTENDANCE-1c | **Idempotent + dấu vết đủ** | So `before = after` **SAU khi ghi** (vì `marked_by`/`marked_at` bị ghi đè mỗi lượt upsert) ⇒ gửi lại y nguyên: 0 buổi bị chạm, **không** dòng audit thứ hai, **không** đóng thêm dấu "đã sửa" lên báo cáo (`BUG_M09_01`). `audit_logs.before` là chỗ **duy nhất** còn giữ được giáo viên điểm danh gốc sau khi `marked_by` bị ghi đè | ☑ **DONE** (phiên 110) — kiểm ngược (c) gỡ phép so ⇒ **đỏ đúng bài 14 và 15** |
| ADMIN-ATTENDANCE-1d | **Cả lô cùng sống cùng chết** | RPC nhận **nhiều buổi** trong một lượt ⇒ một transaction. ⛔ Cố ý KHÔNG dùng khuôn "bỏ qua buổi hỏng, báo rõ buổi nào" của `D-43` điểm 4: ở đó mỗi buổi có điều kiện hợp lệ riêng, còn ở đây mọi phép kiểm đều tất định cho cả lô — lưu nửa vời một bảng điểm danh tệ hơn không lưu | ☑ **DONE** (phiên 110) — kiểm ngược (e) bọc mỗi vòng lặp trong `begin/exception` riêng ⇒ **đỏ đúng bài 26 và 27** |
| ADMIN-ATTENDANCE-1e | **Lưới sửa được, gom theo lớp** | Mỗi lớp một mục **thu gọn sẵn**; ô là nút 44×44px mở popover 4 trạng thái + ghi chú; sửa **không ghi ngay** mà gom lại, thanh lưu **dính đáy** hiện khi có thay đổi; ô chưa lưu mang **viền** (không phải màu thứ năm); cột buổi có báo cáo đã ký mang biểu tượng riêng và popover cảnh báo **trước khi bấm**. Bảng ký hiệu ✓/M/V/P gom về `status-display.ts` dùng chung với lưới chỉ-đọc của tab Học tập | ☑ **DONE** (phiên 110) |
| ADMIN-ATTENDANCE-1f | **Bàn phím: một điểm dừng Tab cho cả lưới** | 26 HV × 35 buổi = 910 ô; mỗi ô một điểm dừng Tab là "có hỗ trợ bàn phím" trên giấy tờ nhưng là cái bẫy trên thực tế. Roving tabindex + phím mũi tên/Home/End, tìm nút theo `data-cell` toạ độ chứ không giữ mảng ref (bảng dựng lại mỗi lần đổi kỳ) | ☑ **DONE** (phiên 110) |
| ADMIN-ATTENDANCE-1g | **Kỳ mặc định = Toàn khóa** | Khác ba tab kia (tháng này) vì nguyên văn user là *"tất cả các buổi"*. Link của tab mang sẵn `range=all` — không thì bấm sang từ tab Học tập sẽ tha theo `from`/`to` của tháng | ☑ **DONE** (phiên 110) |

**Cổng đã chạy thật (phiên 110):** lint **0** · typecheck **0** · Vitest **662/662** (632 → +30) · build **exit 0** · pgTAP **790/790** (763 → +27) trên DB sạch · Playwright `admin-attendance` **5/5** trên Chromium **và 5/5** trên project `mobile` (Pixel 7).

🔴 **HAI KHẲNG ĐỊNH CỦA CHÍNH TÔI BỊ KIỂM NGƯỢC BÁC BỎ — ghi lại vì đây là phần đáng giá nhất của phiên:**

1. **"`attendance_records` không ràng buộc ghi danh phải thuộc lớp của buổi"** — SAI. `trg_attendance_class_match` (migration `…005`) đã chặn ở **từng hàng, mọi đường ghi**. Phép kiểm tôi thêm vào RPC là **thừa** (đúng hình dạng `BUG_M10_01`), đã gỡ; bài kiểm nay ghim câu lỗi của **trigger thật**. Phát hiện được vì kiểm ngược gỡ phép kiểm ra mà bài vẫn đỏ — **bằng một câu lỗi khác**.
2. **"27/27 xanh nghĩa là bộ kiểm tốt"** — SAI. Dưới một đột biến, cả lượt chạy **chết ở bài 11** (subquery một-hàng nổ *"more than one row"* ⇒ transaction hỏng) và **20 bài sau im lặng không chạy**, trong đó có toàn bộ phần nguyên tử. `Result: FAIL` vẫn hiện nên nhìn qua tưởng ổn. Đã thêm `order by created_at limit 1` cho ba subquery đọc audit. 📌 **Luật: kiểm ngược phải đếm SỐ BÀI ĐÃ CHẠY, không chỉ đọc PASS/FAIL.**

⚠️ **Thứ tự release (`D-37`):** `…095` **thuần mở rộng** (3 hàm mới, 2 hàm `create or replace` giữ nguyên chữ ký) ⇒ vẫn đẩy **DB trước, code sau**: `admin_override_attendance` chưa tồn tại trên cloud thì nút Lưu của tab mới ném lỗi *"hàm không tồn tại"*.

---

## Bản đồ module ↔ phase (dùng cho QA board)

| Module | Tên                                | Sinh ra ở phase |
| ------ | ---------------------------------- | --------------- |
| M01    | Authentication & Session           | P1              |
| M02    | Authorization & RLS                | P2              |
| M03    | User & Account Management (invite) | P1, P3          |
| M04    | Students                           | P3              |
| M05    | Teachers                           | P3              |
| M06    | Courses & Curriculum               | P3              |
| M07    | Classes                            | P3              |
| M08    | Schedules & Sessions               | P3, P4          |
| M09    | Enrollments                        | P3              |
| M10    | Attendance                         | P4              |
| M11    | Assignments & Submissions          | P4, P5          |
| M12    | Assessments & Evaluations          | P4              |
| M13    | Progress & Completion              | P4, P5          |
| M14    | Tuition                            | P6              |
| M15    | Notifications & Announcements      | P6              |
| M16    | Reports & Export                   | P6              |
| M17    | Dashboards                         | P3, P4, P5      |
| M18    | Storage & Files                    | P2, P4, P5      |
| M19    | Audit Log                          | P6              |
| M20    | Security & Deployment              | P7              |
| M21    | Student Class Portal               | P14             |
| M22    | Flashcards & Wrong-answer Review   | P14             |
## B2C-ATTENDANCE-MOBILE-1 — Điểm danh theo buổi trên điện thoại

- [x] Bổ sung Học bù; Vắng đổi thành Vắng không phép; giữ Đi muộn/dữ liệu cũ.
- [x] Thẻ học viên trên mobile, vùng chạm 44px; lưu/sửa qua cùng quyền/RPC/audit.
- [x] Migration20261015000002 áp cloud, exact SQL/history verify, integration rollback save/read/stats/retry/stale/invalid/actor + quyền cũ đạt.
- [x] Lint/typecheck/build exit0, Vitest862/862, gồm4 kiểm thử thẻ và chặn tương lai/hủy/thu hồi quyền.
- [ ] QA độc lập trên điện thoại thật. Không khẳng định đã kiểm Safari/camera hoặc deploy website.

# TEACHER-PROFILE-1 — Hồ sơ giáo viên

## AUTH-MOBILE-LAN-1 — Đăng nhập trên điện thoại cùng Wi-Fi

- [x] Checkbox giữ vuông 20px, nhãn có vùng chạm 44px, không bị CSS touch kéo thành 16×44px.
- [x] Dev origin cho IP Wi-Fi 192.168.1.56 để hydrate/tương tác được, nút mắt hiện/ẩn và checkbox hoạt động.
- [x] Playwright touch viewport iPhone bằng Edge qua LAN 1/1.
- [x] Lint/typecheck/build exit 0, Vitest 736/736; smoke chạm LAN sau build đạt.

## B2C-TEACHING-TIME-1 — Chấm công ảnh và tiền công

- [x] User chốt tính giờ theo lịch, đủ check-in/out tự tính không cần duyệt.
- [x] Màn quản lý Giờ dạy & Lương B2C tạo buổi và tổng tháng.
- [x] Màn giảng viên Chấm công B2C, ảnh vào/ra và tổng tiền của mình.
- [x] RLS/RPC bảo vệ phân công, thời gian server, bucket private, lưu snapshot đơn giá, retry không tính trùng.
- [x] Migration 04 áp cloud, history xác minh, pgTAP rollback 20/20; tests schema/upload/retry 10/10.
- [x] Lint/typecheck/build exit 0, Vitest 736/736; actual signed upload ảnh/check-in/out/tiền công bằng tài khoản thử đã kiểm tra và dọn dữ liệu.
- [ ] Kiểm tra camera và giao diện trên điện thoại thật.

## B2C-TEACHERS-1 — Hồ sơ riêng trong B2C

- [x] `B2C-TEACHER-CARD-POPUPS-1`: bấm cả bốn thẻ mở popup nhóm giáo viên hoặc lớp phụ trách, giữ tháng/chuyên môn, tìm kiếm và phân trang riêng, trả focus về thẻ. Lint/typecheck/build exit 0, Vitest 743/743.

- [x] `B2C-TEACHER-DASHBOARD-1`: dashboard theo ảnh mẫu, bốn KPI, biểu đồ vòng/cột, lọc tháng lịch dạy/chuyên môn/tình trạng/tìm kiếm; bảng gọn 20 dòng/trang, Excel thật và in/lưu PDF, giữ thêm/sửa hồ sơ. Kiểm tra Edge bằng dữ liệu mẫu desktop/mobile và tải Excel; chưa kiểm tra tích hợp với tài khoản manager thật.

- [x] `B2C-TEACHER-METRICS-1`: hiển thị chỉ số theo GV; tính số lớp/sĩ số TB, hai tỷ lệ tái phí theo lựa chọn user và tiền công đã xác nhận trên học phí thực thu lũy kế bằng dữ liệu B2C qua RLS, đọc phân trang đầy đủ. Tái phí theo hạn đang lưu, đóng từ 2 lần bao gồm đóng nhiều đợt; có giải thích tại trang.
- [ ] `B2C-TEACHER-METRICS-2`: bổ sung điểm danh học viên B2C để tính chuyên cần (hiện —), lịch sử đổi hạn để phân tích gia hạn lịch sử; kiểm tra giao diện bằng manager.

- [x] `B2C-TEACHERS-IMPORT-1`: bổ sung 8 hồ sơ đã tạo khớp duy nhất với tên giáo viên lớp B2C; liên kết nguồn unique, không tạo trùng khi chạy lại; giữ null cho thông tin chưa biết. Migration 03 và data-fix đã áp, pgTAP 5/5 rollback và đối chiếu nguồn 0 sai lệch.

- [x] Menu Giáo viên B2C trên desktop/mobile và route `/admin/b2c/teachers`.
- [x] Thêm/sửa liên hệ, chuyên môn, cơ hữu/part-time, đơn giá/giờ, không tạo tài khoản.
- [x] Bảng riêng RLS manager-only; không hard delete/đổi actor, tìm tên và phân trang 50.
- [x] Migration 20261014000002 áp cloud, history xác minh, pgTAP rollback 11/11.
- [x] Lint/typecheck/build exit 0, Vitest 726/726.
- [ ] Kiểm tra giao diện bằng manager.

- [x] Màn Giáo viên hiển thị liên hệ, chuyên môn, hình thức cơ hữu/part-time, đơn giá VNĐ/giờ.
- [x] Tạo/sửa/lưu hai trường mới; dữ liệu cũ không tự gán giá trị.
- [x] Validation đơn giá nguyên không âm; RPC invoker giữ RLS và giao dịch nguyên tử.
- [x] Migration áp cloud và pgTAP 9/9 rollback; kiểm thử schema 7/7.
- [x] Lint/typecheck/build exit 0; Vitest 717/717.
- [ ] Kiểm tra giao diện bằng manager.

# MARKETING-HOME-1 — Website giới thiệu công khai

- [x] Trang chủ responsive với header, hero, định hướng chương trình, phương pháp và CTA.
- [x] Trang Giới thiệu, Tuyển dụng và Hệ thống cơ sở dùng chung khung marketing.
- [x] Trang chờ Chương trình học và Blog để điều hướng không trả về 404.
- [x] Giữ cổng đào tạo hiện có tại `/login`; không thay đổi nghiệp vụ hoặc cơ sở dữ liệu.
- [x] Các trang marketing công khai không khởi tạo Supabase client ở middleware.
- [x] Metadata, robots và sitemap cho các trang đã có nội dung.

# PUBLIC-AUDIO-B3-1 — Bộ nghe Bài 3 công khai

- [x] Đối chiếu PDF và đổi tên đủ 22 file audio theo bảng được giao, giữ nguyên đuôi gốc.
- [x] Dữ liệu audio tập trung theo trang, tiêu đề và đường dẫn.
- [x] `/nghe` và `/nghe/trang-[số]` công khai, mobile-first, đồng bộ phong cách website.
- [x] Trình phát có tốc độ 0.75x / 1x / 1.25x và tự dừng audio khác.
- [x] Trang không có audio hiện thông báo và liên kết quay lại `/nghe`.
- [x] Kiểm tra lint, typecheck, unit test, build và danh sách URL dùng tạo QR.


## HYDRATION-PERF-1 — Hydration và tải dashboard

- [x] Báo cáo B2C: hiển thị thời gian Asia/Ho_Chi_Minh; tháng/năm mặc định là snapshot từ server; regression SSR/hydrate qua giao năm.
- [x] Dashboard: truy vấn số thông báo nằm trong Suspense riêng, không chặn khung và nội dung trang; giữ requireUser và RLS.
- [ ] Tái hiện #418 đúng URL người dùng và đo nội dung thật dưới 2 giây trên production bằng phiên đăng nhập. Chưa có URL/phiên đo; không dùng TTFB/login thay số đo dashboard.


## MODULE-XKLD-BUTTON-1 — Thẻ chọn module

- [x] Thêm thẻ Xuất khẩu lao động bên cạnh B2B/B2C, responsive 1/2/3 cột; bấm báo Sắp triển khai, chờ yêu cầu chi tiết. Không đổi dữ liệu/phân quyền.


## XKLD-FOUNDATION-1 — Yêu cầu xây mới từ ảnh 14/10/2026

- [x] Chuẩn hóa sáu nhóm dữ liệu, mười giai đoạn và năm dashboard theo vai trò tại docs/09-xkld-requirements.md.
- [ ] Chốt mapping vai trò/phạm vi ứng viên và tài chính (đã hỏi user).
- [ ] Thiết kế schema/RLS, pgTAP; CRUD ứng viên/đơn hàng/pipeline; checklist private; tài chính; hậu xuất cảnh; dashboard theo nguồn dữ liệu thật. Chưa triển khai quyền khi chưa có mapping.


## XKLD-ACCOUNTS-1 — Cấp tài khoản theo vai trò

- [x] Bốn enum/label/home/menu mới, tài khoản riêng; không mở rộng app.is_manager/is_super_admin.
- [x] Một tài khoản mỗi vai trò, mật khẩu khởi tạo 6 ký tự theo yêu cầu; schema mật khẩu chung giữ 8. Script chỉ tạo thiếu, không reset tài khoản có sẵn.
- [x] SQL07 đã áp/history xác minh, pgTAP7/7; Vitest766/766, lint/typecheck/build exit0; Edge production local4/4 login/home/admin-denied/notifications, 0 pageerror; API xác minh cô lập dữ liệu4/4.
- [ ] Phát hành code để website online nhận role mới; chưa commit/push.
- [ ] XKLD-FOUNDATION-2: bảng/RLS ứng viên, đơn hàng, pipeline, hồ sơ private, công nợ read-only cho xkld_staff và dashboard dữ liệu thật. Hiện workspace là trang chờ có ghi rõ.


## XKLD-CANDIDATES-1 — Hồ sơ ứng viên

- [x] Đủ trường trong bảng user; thêm/sửa popup, mã UV DB, validation, tìm/lọc/phân trang server25, không xóa hoặc tự gộp người.
- [x] Nút module dẫn trang thật, sidebar/mobile riêng; workspace có link. Super admin/staff sửa, executive đọc; role khác chặn server/RLS.
- [x] SQL08 áp/history xác minh; pgTAP24/24; Vitest774/774, lint/typecheck/build exit0. Edge production local tạo/tìm/sửa/actor/stale-write/retry/mobile/read-only/deny đạt; dọn1 fixture mỗi lượt.
- [ ] Phát hành code online (chưa commit/push). Tiếp: XKLD-ORDERS-1 — thị trường/đơn hàng; pipeline, giấy tờ, tài chính và hậu xuất cảnh vẫn chưa triển khai.


## XKLD-ORDERS-1 — Thị trường & đơn hàng

- [x] Thêm/sửa thị trường/quốc gia và đơn hàng đủ trường; lương có tiền tệ/kỳ, mã DH DB tự sinh, trạng thái/ngừng thị trường không xóa.
- [x] Menu/sidebar/mobile/workspace; tìm/lọc/phân trang25; server/RLS cùng phạm vi ứng viên; actor thật/UUID retry/updated_at chống ghi đè.
- [x] SQL09 áp/history xác minh, pgTAP31/31; Vitest785/785, lint/typecheck/build exit0. Edge production local tạo/sửa/ngừng thị trường, tạo/sửa/tìm đơn, lương/actor/stale-write/mobile/read-only/deny đạt,0pageerror; fixture dọn sạch.
- [ ] Phát hành code online (chưa commit/push). Tiếp: XKLD-PIPELINE-1 — liên kết ứng viên/đơn hàng và quy trình theo docs/09.


## XKLD-PIPELINE-1 — Pipeline10 bước

- [x] Board10 cột theo user,20 thẻ/cột, chọn stage phân trang, tìm/lọc owner; popup chuyển bước và lịch sử, nav/workspace và link từ danh sách ứng viên.
- [x] Tiến tuần tự, quay lại có lý do, gắn đơn/lớp đúng giai đoạn; lookup phân trang/metadata tối thiểu; không tự thu tiền hoặc ghi danh B2C.
- [x] SQL10 áp/history xác minh; pgTAP43/43; Vitest794/794, lint/typecheck/build exit0. End-to-end production local bản cuối sau bỏ refresh trùng: đi10 bước, rollback/lịch sử11event, retry/stale/metadata B2C/mobile/quyền đạt; fixture dọn sạch.
- [ ] Phát hành online: chưa commit/push/deploy. Tiếp XKLD-DOCUMENTS-1 — checklist giấy tờ private theo thị trường.


## XKLD-DOCUMENTS-1 — Hồ sơ giấy tờ

- [x] Checklist cấu hình theo thị trường; hồ sơ ứng viên có ngày nộp/hết hạn/ghi chú, cảnh báo30 ngày, giữ thị trường/checklist cũ, phân trang25.
- [x] Upload PDF/PNG/JPG10 MB riêng tư, claim UUID/path DB, kiểm signature/object, append-only ready; download qua session không public URL; files20/trang.
- [x] Server/RPC/RLS/Storage: staff/admin sửa, executive đọc, role khác deny; actor thật, chống stale-write/retry. SQL11 áp cloud/history xác minh, pgTAP28/28, Vitest798/798, lint/typecheck/build exit0.
- [x] Edge production local: cấu hình/lưu hồ sơ/upload/download, invalid signature, private URL, overwrite/delete deny, executive read-only, consultant/anonymous deny, mobile/no pageerror; fixture dọn sạch.
- [ ] Phát hành code online — chưa commit/push/deploy. Tiếp XKLD-FINANCE-1 theo yêu cầu tiếp theo của user.


## MODULE-SWITCHER-CLOSE-1 — Đóng bảng chọn module

- [x] Bọc cả ba liên kết B2B/B2C/XKLĐ bằng DialogClose asChild để đóng popup khi chọn, kể cả module hiện tại; giữ Next Link và điều hướng hiện hữu.
- [x] Lint/typecheck/build exit0; Vitest801/801 gồm3 regression chọn từng module/đang sử dụng và mở lại popup.


## XKLD-FINANCE-1 — Tài chính XKLĐ

- [x] Phí ứng viên theo đợt, đã thu/còn nợ/hoàn phí; hoa hồng CTV phải chi/đã chi; phí đối tác/chủ sử dụng phải thu/đã thu. Chỉ VNĐ.
- [x] Super admin/executive ghi; staff chỉ công nợ ứng viên. RPC/RLS, UUID, khóa chống thu/hoàn/chi vượt, chống stale update, lịch sử/hủy lý do.
- [x] UI tìm kiếm/phân trang, SQL12 cloud/history, pgTAP43/43, lint/typecheck/build exit0, Vitest805/805. Edge production bản cuối3107 thu/hoàn/hủy/hoa hồng/đối tác/lịch sử/concurrency/quyền/mobile đạt,0pageerror, fixtures dọn sạch.
- [ ] Phát hành code online — chưa commit/push/deploy.


## B2C-CLASS-DETAIL-1 — Popup chi tiết lớp

- [x] Tên lớp/con mắt mở chi tiết, thông tin lớp và roster đúng lớp, tìm kiếm/phân trang20; giữ requireManager/RLS, không schema/mutation mới.
- [x] Lint/typecheck/build exit0; Vitest807/807 gồm2 regression.
- [ ] QA độc lập/phiên manager thật; chưa commit/push/deploy.


## B2C-CLASS-WORKSPACE-1 — Chi tiết lớp5 mục

- [x] Trang riêng HV/lịch buổi/điểm danh/học phí/nhận xét, link từ popup, query/page25 và nguồn dữ liệu đúng lớp.
- [x] Lịch học CRUD trạng thái/không xóa, liên kết lịch dạy; roll-call explicit/stale/actor/history/UUID; nhận xét chung hoặc theo buổi. Dùng gói/phiếu thu cũ, không tự trừ học phí hoặc đổi lương.
- [x] SQL13 cloud/history, pgTAP40/40, Vitest811/811, lint/typecheck/build exit0. Edge production cuối3112 lịch/điểm danh save-edit/nhận xét/học phí1m-thu400k-còn600k/mirror1 nguồn/anonymous deny/mobile đạt,0pageerror; fixture và tài khoản thử dọn sạch.
- [ ] QA độc lập/phiên manager thật; chưa commit/push/deploy.


## B2C-PARENT-NPS-1 — Khảo sát phụ huynh mỗi khóa

### B2C-PARENT-NPS-ERROR-1 — 2026-11-03

- [x] Tái hiện lỗi cloud 42803; forward migration `20261103000001` nhóm đủ các cột phụ huynh, không đổi quyền/dữ liệu.
- [x] Áp riêng migration và xác minh exact-history; request mặc định dưới role authenticated đọc thành công; 59/59 pgTAP rollback đạt.
- [ ] QA giao diện độc lập. Dry-run còn 16 gap lịch sử cũ; không replay/repair.

- [x] Manager tạo/đóng/gia hạn khảo sát theo lớp; phụ huynh liên kết nhận link riêng, một phản hồi/khóa, dedup nhiều con.
- [x] Public form 0–10/góp ý không đăng nhập, NPS đúng nhóm/denominator/null, dữ liệu manager-only, phân trang.
- [x] Tokenhash/RLS/RPC/stale/retry/immutable responses; SQL test, dry-run/apply cloud/exact-history.
- [x] Lint/typecheck/build exit0;177files998/998tests;59/59 DB cloud exact-history. HTTP admin307/publicinvalid200/noindex, dev restart.
- [ ] QA browser độc lập/commit/push/deploy; dry-run còn16gaps cũ ngoài scope.


## B2C-PRONUNCIATION-LESSON-1 — Tích hợp bài phát âm Hán ngữ Pinyin

### 2026-11-10

- [x] Trích xuất 13 slide từ PDF sang WebP chất lượng cao đặt tại `public/phat-am/`, 8 file audio MP3 đặt tại `public/audio/phat-am/`.
- [x] Tạo `phat-am-data.ts`, routes `/nghe/phat-am` và `/nghe/phat-am/[page]` với `ListeningAudioPlayer` và thanh chuyển trang.
- [x] Thêm thẻ bài phát âm vào `/nghe/hoc-vien-lanh-dao`, cập nhật route media công khai trong `src/lib/supabase/middleware.ts`.
- [x] Tối ưu trải nghiệm mobile: co giãn header, nút chọn tốc độ cảm ứng, chạm phóng to ảnh, thanh nhảy nhanh 13 slide ngón cái.
- [x] Sửa lỗi lint `react-hooks/purity` ở `teacher-today-classes.tsx` và mock geolocation/canvas trong `b2c-teaching-checkpoint.test.tsx`.
- [x] Toàn bộ 198 test files (1.115 tests) pass, typecheck và lint đạt 100%.


## B2C-OVERVIEW-COLOR-1 — Màu sắc Tổng quan

- [x] KPI xanh ngọc/xanh dương/tím/xanh lá, giữ thẻ dưới ngưỡng đỏ; nền màu nhẹ cho khu vực và nguồn khách, có dark mode.
- [x] Chỉ giao diện Tổng quan B2C; giữ dữ liệu và hành vi; lint/typecheck/test/build.
- [ ] QA browser độc lập/light-dark/mobile; chưa commit/push/deploy.


## B2C-OVERVIEW-NEUTRAL-PROGRAM-1

- [x] Bỏ viền/nền tím khung Tổng hợp theo chương trình; giữ Card trung tính sáng/tối. Lint/typecheck/build đạt,998/998tests; không DB.


## B2C-PROGRAM-COLOR-1

- [x] Chấm màu theo chương trình và thanh tỷ lệ lấp đầy như ảnh, tỷ lệ theo dữ liệu thật; khung trung tính.
- [x] Lint/typecheck/test/build.


## B2C-OVERVIEW-BORDER-3

- [x] Bỏ đúng ba viền khoanh đỏ, giữ nền và màu khác.
- [x] Lint/typecheck/build đạt,998/998tests; dev restart.


## B2C-OVERVIEW-NO-TOP-BORDERS

- [x] Gỡ viền trên dày còn lại KPI/kết quả tháng, giữ nền màu.
- [x] Lint/typecheck/build đạt,998/998tests; dev restart.


## B2C-DISPLAY-LABELS-1

- [x] Bỏ chữ B2C khỏi nội dung hiển thị nội bộ module trung tâm/admin/teacher; giữ kỹ thuật và mã dữ liệu.
- [x] Lint/typecheck/build đạt,177files998/998tests; dev restart.
- [ ] QA browser độc lập; chưa commit/push/deploy.


## B2C-TUITION-DESIGN-1

- [x] Giao diện học phí theo ảnh,4thẻ/popup cần xử lý/lọc trạng thái-lớp-kỳ ghi danh/sort/chọn dòng/tổng nợ chọn/trang25; không số mẫu.
- [x] Tái dùng RPC số dư hiệu lực, RLS/manager; giữ tạo gói/phiếu thu/điều chỉnh/history. Không làm giả nhắc2buổi/kỳ học chưa có.
- [x] Tests nghiệp vụ/UI/loader, lint/typecheck/test/build.
- [ ] QA browser độc lập; chưa commit/push/deploy.


## B2C-PARENT-DESIGN-1

- [x] Trang Phụ huynh theo ảnh4KPI/tìm-lọc trạng thái-quan hệ-lớp/avatar/contact missing/chi tiết/sửa/menu/chọn dòng/phân trang10-25-50.
- [x] Dữ liệu thực/đủ trang/quyền manager-RLS, không fake stats hoặc thêm tự gửi; giữ liên kết nhiều con.
- [x] Unit/component/loader tests, lint/typecheck/fulltest/build.
- [ ] QA browser độc lập; chưa commit/push/deploy.


## B2C-PARENT-CARD-POPUPS

- [x] Bốn KPI mở danh sách popup đúng nhóm/tìm/page20/empty/Xem-Sửa, giữ bộ lọc bảng.
- [x] Lint/typecheck/build đạt,1024/1024tests; dev restart.


## B2C-TEACHER-DESIGN-2

- [x] Trang Giáo viên theo ảnh:KPI4màu/nềncong, header timetable-tháng-chuyên môn-thêm, chart/lối tắt, avatar/bảng gọn. Giữ thao tác và dữ liệu thật.
- [x] Lint/typecheck/test/build.
- [ ] QA browser độc lập; chưa commit/push/deploy bản này.


## B2C-TUITION-CARD-POPUPS

- [x] Cả4thẻ mở popup đúng nhóm, tìm/page20/empty, giữ bộ lọc và thao tác phí.
- [x] Lint/typecheck/build đạt,1030/1030tests; dev restart.


## B2C-REPORT-DESIGN-1

- [x] Báo cáo theo ảnh:KPI4màu/selector tháng/bảng chương trình avatar-sort/costicons/editbar, không số liệu giả/không viền trên dày.
- [x] Giữ cách tính/nhập/lưu tháng, null chi phí lương và notes; lint/typecheck/test/build.
- [ ] QA browser độc lập; chưa commit/push/deploy bản này.


## LISTENING-BANK-1

- [x] Theo ảnh mới: banner xanh/tai nghe và hai thẻ minh họa xanh/tím; giữ logo hiện có, bỏ toàn bộ badge thống kê số bài/tài liệu/chủ đề. Thẻ chỉ có tên lớp và minh họa, giữ liên kết cũ.

- [x] Theo ảnh/user: ô chọn lớp chỉ có tựa đề; bỏ chú thích/icon/mũi tên/Vào lớp học và câu hướng dẫn dưới tiêu đề trang. Giữ hai liên kết lớp.

- [x] Bổ sung bốn nút điều hướng Từ vựng/Ngữ pháp/Bài khóa 1/Bài khóa 2 theo user; browser mobile 16 anchor đúng cho bài 7–10. Audio hai bài khóa chờ user cung cấp.

- [x] /nghe có hai lối vào Tiếng Trung ngân hàng/Học viện lãnh đạo; giữ bài 3–4 và toàn bộ route/audio cũ. Nhập đầy đủ bài 7–10 gồm bảng từ vựng, ngữ pháp, hội thoại từ MSUTONG SC Q1.docx. Đối chiếu 959 đoạn nguồn không thiếu; browser 10 route200/mobile390, lint/typecheck/build và 1031/1031 tests đạt.

## B2C-ATTENDANCE-CLARITY-1

- [x] Chọn/tạo buổi rõ trong tab Điểm danh; buổi theo ngày hiện trước lịch tuần, không thu gọn; không hiện roster khi chưa chọn buổi.
- [x] Lint/typecheck/build đạt; 1033/1033 tests đạt.
- [ ] QA trình duyệt/điện thoại thật; chưa commit/push/deploy.

## BIKEFORCE-SALEWORK-SYNC-1

## SALEWORK-DAILY-REPORT-1

### SALEWORK-NOTES-6

- [x] Ô ghi chú500ký tự theo người/ngày, admin chỉ xem; ảnh hiển thị ghi chú nhập thật.
- [x] Bỏ tai nghe khỏi ảnh, giữ tỷ lệ9:16 và trạng thái lưu riêng.
- [x] SQL04 production/history; RLS/roundtrip rollback; lint/typecheck/build/1074tests và Edge local đạt.
- [ ] Phát hành ghi chú và ảnh bỏ tai nghe (user đã yêu cầu push).

### SALEWORK-LIVE-CARDS-5

- [x] Bỏ canvas preview; hiển thị thẻ HTML từ snapshot theo người/ngày và ba ô nhập kết quả.
- [x] Chỉ copy/export mới tạo PNG theo mẫu9:16; giữ popup.
- [x] Lint/typecheck/build/1074tests; Edge local thẻ HTML/3ô nhập/copy9:16/popup/mobile đạt.
- [ ] Phát hành và kiểm production bản thẻ HTML.

### SALEWORK-REPORT-DESIGN-4

- [x] Mẫu theo ảnh: nền xanh nhạt, tai nghe vector, thẻ hai cột màu, ghi chú, tiêu đề BÁO CÁO.
- [x] Preview và PNG9:16 chung renderer; giữ số liệu thật và popup sao chép.
- [x] Edge local ảnh/copy/popup/mobile390 đạt; lint/typecheck/build và1074tests đạt.
- [ ] Phát hành mẫu+popup và kiểm production (chờ xác nhận sau auto-review từ chối lần phát hành popup trước).

### SALEWORK-COPY-POPUP-3

- [x] Sao chép ảnh thành công/lỗi dùng toast nổi của dashboard.
- [x] Lint/typecheck/build/1074tests và Edge local popup trong viewport, clipboard9:16 đạt.
- [ ] Phát hành popup và kiểm production.

### SALEWORK-REPORT-IMAGE-2

- [x] Nhãn Báo cáo; bỏ dòng BikeForce đồng bộ trong báo cáo và ảnh.
- [x] Sao chép ảnh PNG và tải PNG dùng chung bản 1080×1920 (9:16); giữ dữ liệu/ngày/người và trạng thái nháp.
- [x] Edge local đọc lại clipboard PNG1080×1920, tải ảnh/mobile390; lint/typecheck/build và1074tests đạt.
- [x] Release977aa7f; Edge production cothy xác minh clipboard PNG1080×1920, tải ảnh, nhãn Báo cáo, không dòng đồng bộ, mobile390/0pageerror.

- [x] Báo cáo theo ngày cho cole/cothy: khách chốt, tiền thực thu, khóa chốt, đọc snapshot cùng ngày, sao chép và xuất PNG.
- [x] SQL03 người dùng chạy production, mapping UUID và RLS identity kiểm thử bằng rollback; admin chỉ đọc, cấm sửa chéo.
- [x] Typecheck/lint/build; unit báo cáo; Edge local copy/PNG và mobile390.
- [x] Release e5d1088 và xác minh Edge production: cothy đăng nhập, snapshot đúng ngày, copy/PNG/mobile390 đạt.

- [x] API nhận snapshot SaleWork cho `co-le` và `co-thy`, API key trong header, upsert theo người + ngày và không cộng dồn.
- [x] RLS, RPC service-role-only, pgTAP và unit test.
- [ ] Áp migration cloud và cấu hình secret production (blocked: linked Supabase tenant/user not found ngày 2026-10-21).

## B2C-WORK-SHIFTS-1 — 2026-12-16

- [x] Giáo viên tự đăng ký ca B2C, không duyệt, chấm ảnh/GPS theo ca và tính giờ thực tế.
- [x] Admin xem tổng hợp ca tháng, chi tiết ảnh/GPS và bổ sung đơn giá; lịch sử buổi dạy cũ vẫn xem được.
- [x] Thu hồi quyền RPC chấm công buổi học cũ; B2B và điểm danh học viên giữ độc lập.
- [x] Áp migration production `20261216000002` cùng migration tài khoản B2C `20261216000001`; history 160/latest `20261216000002`, scoped dry-run lại báo up-to-date.
- [ ] Chạy pgTAP khi có DB local, QA tài khoản giáo viên/admin và xác minh giao diện sau phát hành.
- [x] Khôi phục lịch Công của tôi cho giáo viên, cho phép đổi tháng và quay về Đăng ký ca.
- [x] Gom tổng quan, lịch và các buổi của ngày đang chọn vào màn Công của tôi. Mở chi tiết từng buổi từ danh sách.
- [x] Hiển thị ca làm cùng lịch sử buổi dạy trong Công của tôi và đánh dấu check-in trễ theo giờ bắt đầu ca.
- [x] Sắp lại màn đăng ký ca, cho phép chọn một ngày, theo tuần hoặc nhiều ngày với danh sách xem trước.
- [x] Hiển thị lịch ca đã đăng ký theo thứ tự ngày và giờ bắt đầu tăng dần.
- [x] Bảng admin mở chi tiết theo từng giáo viên. Quản trị viên thêm, sửa, xóa mềm ca và bổ sung giờ thực tế có audit.
- [x] Admin chuyển chi tiết ca giữa thẻ và danh sách, xuất Excel tổng hợp và chi tiết theo tháng.
- [x] Cấp quyền quản lý ca B2C riêng cho tài khoản Cô Thy và Cô Lê, kèm mục điều hướng giáo viên.
- [ ] QA thực tế hai mục Chấm công bằng tài khoản giáo viên.

## B2C-WORK-SHIFT-PRESETS-1 — 2026-12-24

- [x] Đăng ký ca theo 7 khung giờ có sẵn ở mọi chế độ; khung sáng + tối tạo 2 ca.
- [x] Chế độ Tự do: mỗi ngày một khung giờ hoặc giờ riêng, OFF bỏ qua ngày.
- [ ] QA trên tài khoản giáo viên thật sau phát hành.

## B2C-WORK-SHIFT-DAY-LIST-1 — 2026-12-24

- [x] Đăng ký ca dạng danh sách ngày (mặc định OFF), mỗi ngày chọn khung giờ hoặc giờ riêng, đăng ký một lần.
- [ ] QA trên tài khoản giáo viên thật (mobile) sau phát hành.

## B2C-TUITION-REMINDER-1 — 2026-12-25

- [x] Việc hôm nay nhắc trước 7 ngày, tách sắp đến hạn/hôm nay/quá hạn; liệt kê học viên thiếu ngày hết học phí.
- [x] Chuông báo từng học viên khi còn 7 ngày và khi đến hạn, mỗi mốc một lần, chỉ người phụ trách học phí nhận.
- [x] Thêm đợt mới dời hạn học phí trong cùng transaction.
- [x] Áp migration `20261225000001` lên cloud trước khi deploy code.
- [ ] QA đăng nhập thật sau deploy.
