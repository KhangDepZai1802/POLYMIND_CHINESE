# MODULE QA BOARD — POLYMIND CHINESE

## B2C-CLASS-TUITION-STRIPS-1 — 2026-12-14

- **Codex Status:** đang phát hành theo yêu cầu user; chờ QA giao diện đăng nhập sau deploy.
- **Fix:** trong tab Học phí của chi tiết lớp, mỗi học viên có một khối; các đợt nằm thành dải ngang bên trong với ba số tiền và thao tác. Số dư âm đổi thành "Thu dư" dương để tránh đọc như nợ âm. Dữ liệu, quyền và phiếu thu giữ nguyên.
- **Kiểm thử:** typecheck, ESLint file sửa, 28 test lớp/học phí và build Webpack đạt. Chưa đo browser đăng nhập hoặc thiết bị thật.

## B2B-LOP01-TAUGHT-COUNT-1 — 2026-12-14

- **Codex Status:** đang phát hành theo yêu cầu user; chờ QA độc lập trên trang admin LOP-01.
- **Bằng chứng:** cloud READ ONLY có 11 buổi completed; buổi 1–10 đã điểm danh nhưng còn scheduled; 27–28 báo nghỉ; 29–35 chưa điểm danh. User xác nhận mốc hiển thị hiện tại là 19.
- **Fix:** mốc 19 qua buổi 28, chỉ tăng một lần cho từng buổi từ 29 khi có điểm danh có mặt/đi muộn hoặc hoàn tất; buổi nghỉ không tính. Không sửa dữ liệu cloud; các lớp khác giữ cách đếm cũ.
- **Kiểm thử:** 2 test tập trung, typecheck, ESLint phần sửa và build Webpack đạt. Full suite 1447/1453, 6 lỗi B2C tại 2 file ngoài scope; full lint 31 lỗi/2 warning nền. Chưa QA trình duyệt đăng nhập hoặc production.

## B2B-VCB-SESSION-OFF-1 — 2026-12-03

- **Codex Status:** Implemented + migration/correction cloud; user yêu cầu đẩy GitHub ngày 03/12, đang commit/push đúng 23 file task. **Verification:** chờ QA độc lập và xác minh deployment; kết quả push/SHA báo trong chat, không đồng nhất với frontend đã online.
- **Hành vi:** chọn Lớp nghỉ / Off, lý do + xác nhận → RPC nguyên tử → cancelled/Nghỉ. Không cần chín mục dạy hoặc điểm danh. Giữ báo nghỉ trong hàng đợi/admin/xuất PDF-DOCX, loại số buổi dạy, nợ báo cáo, điểm số tổng hợp và chuyên cần. Chặn gửi báo cáo dạy cho buổi đã báo nghỉ; không suy từ từ khóa/all-excused.
- **Cloud:** migration 20261203000001, 13 statements; scoped dry-run chỉ một migration, push/history/up-to-date đạt; không replay lịch sử lệch. 29 pgTAP mới + 27 hồi quy báo cáo dạy đạt trước/sau. REST inner join trả đúng 5 báo nghỉ.
- **Điều chỉnh đã áp:** LOP-01 VCB buổi20–24, ngày12/17/19/24/26-11-2026 completed→cancelled, report outcome off. Bỏ completion stamps hiện hành; audit session.off_correction lưu nguyên session/report/attendance trước sửa và trạng thái sau. Giữ nguyên nội dung, người/thời điểm gửi, snapshot,15 attendance records và các liên kết cũ. Actor sửa là system/null, không giả giáo viên. Preview rollback đối chiếu toàn bộ trường trước commit; đọc lại5audit/5report/15records đạt. Các lớp khác không sửa.
- **Test local:** 29/29 test tập trung (UI/query/action/render/DOCX/calendar) đạt; typecheck và lint phần sửa đạt. Full lint còn31errors/2warnings ngoài task. Full suite cuối:1443/1450 tests,215/218 files;7 lỗi ngoài task (3 mock SessionSummaryAdjustmentDialog B2C,3 test homework phụ thuộc ngày28/11,1 wrong-answer-review). Toàn bộ test báo nghỉ đều đạt. Build production Webpack source cuối exit0; tạm tắt disk cache do còn khoảng1GB trống, next.config.ts đã khôi phục nguyên vẹn. Cảnh báo Supabase Edge/middleware/workspace root có sẵn. Chưa đạt cổng xanh toàn repo; source để review, không tuyên bố QA/deploy toàn ứng dụng.
- **Giới hạn:** kết nối browser trong app timeout khi khởi tạo, chưa kiểm browser authenticated/375px/landscape/Dynamic Type/thiết bị thật. Không chạy stress concurrency; thứ tự khóa và retry được kiểm SQL. Bản online cũ có thể gọi cancelled là Đã hủy; nhãn Nghỉ và luồng mới nằm trong source chưa phát hành. Không tuyên bố đã QA độc lập.

## B2B-VCB-SESSION-STATUS-DIAG-1 — 2026-12-03

- **Codex Status:** Diagnosed, chưa sửa; **Verification:** chưa QA độc lập bản sửa vì chưa có bản sửa. Task user yêu cầu kiểm tra nguyên nhân.
- **Bằng chứng:** đối chiếu cloud READ ONLY ba lớp; năm buổi bị phản ánh có report submitted + attendance excused toàn bộ, audit session.complete cùng lúc session_report.submit. Lớp so sánh chưa có report giữ scheduled. Không lưu tên/nội dung báo cáo thật vào source.
- **Nguyên nhân:** public.submit_session_report hoàn tất buổi scheduled qua save_session_log(..., true), không phân biệt báo cáo nghỉ; calendar ánh xạ đúng completed thành Đã dạy. Ghi nghỉ bằng nội dung tự do không thực hiện thao tác hủy/dời buổi.
- **Hướng sửa cần review riêng:** luồng báo nghỉ rõ ràng; điều chỉnh các buổi đã xác nhận có audit, giữ bản gốc báo cáo/điểm danh. Không tự đánh dấu nghỉ từ từ khóa hoặc all-excused. Buổi completed hiện không có thao tác hủy/dời trong UI.
- **Cổng local:** typecheck/diff-check đạt; lint 31 lỗi/2 warning baseline; full Vitest chạy nhưng dừng trước khi hoàn tất; build thất bại ENOSPC. Đã dọn đúng cache Webpack sinh tự động trong workspace, chưa build lại. Không có thay đổi ứng dụng hoặc tuyên bố bản sửa đã đạt kiểm thử.

## B2C-HOMEWORK-PDF-1 — 2026-11-27

- **Codex Status:** Implemented local + migration cloud; **Verification:** chờ QA deployment độc lập. Chưa commit/push, không tự tạo tài khoản/bài tập thật.
- **Phạm vi:** tab Bài tập trong lớp admin/teacher, PDF20MB và hạn giờ VN; học viên đăng nhập xem đúng lớp/nộp PDF hoặc ảnh/nộp lại trước hạn/xem mọi revision. Super_admin-only cấp hoặc liên kết exact login student từ danh sách Học viên; student B2C-only landing vào portal, legacy dashboard giữ nguyên. Không grading/notification ngoài scope.
- **Security/data:** RLS4bảng, bucket private, upload server path/owner/size/MIME, session client+signature check; finalizer DB checks object/deadline/current permissions. Unique request/payload/stale/audit/locks, không overwrite hay sửa bài nộp cũ. Không tự match identity hoặc xóa account khi link response chưa rõ. Cloud20261127000001 đúng51statements/scoped up to date; không replay20gaps, fixture rollback giữ dữ liệu thật.
- **Kiểm thử:**124/124 tập trung;224/224pgTAP trước/sau; typecheck/build Webpack/lint phần mới đạt. Full1426/1429,211/212files,3mock SessionSummaryAdjustmentDialog cũ; full lint31lỗi/2warning cũ.90responsive combinations actualcomponents/mockdata ở Chromium+WebKit,320/375/390/768/1440,9states; không horizontal overflow, buttons≥44px; đã xem mobile screenshots. Đã phát hiện/sửa class_id upload null, import dialog class và tên file dài làm tràn grid.
- **QA tiếp:** tài khoản được cấp rõ ràng → đăng nhập học viên; giao PDF → tải đề → nộp/nộp lại → giáo viên tải đúng bản/lịch sử; thử deadline vượt trong lúc upload, revoked permissions, network retry và hidden archived assignment. Chưa test real browser authenticated upload trên production, mobile device thật hoặc stress concurrency. Pending upload thất bại có thể còn file private cần vận hành dọn; không có cơ chế antivirus.


## B2C-TUITION-EDITABLE-TOTAL-1 — 2026-11-26

- **Codex Status:** Fixed + migration cloud, user yêu cầu phát hành ngày27/11; **Verification:** chờ QA browser/deployment độc lập. Source không đổi từ lượt kiểm tra; kết quả push/SHA xác minh trong chat, giữ ba file ngoài scope.
- **Yêu cầu/fix:** bốn ô số buổi/đơn giá/chiết khấu/tổng phải thu sửa được. Mặc định điền sẵn và tính theo công thức; tổng nhập tay giữ độc lập, Tính lại trở về tự tính. Tạo đợt mới gợi ý số đợt trước, không sao chép phiếu/tiền đã thu. Cùng dialog cho admin và giáo viên có quyền.
- **DB:** nullable total_due_override + generated effective total; reason/audit cho cả thay đổi riêng tổng/chế độ; RPC giữ quyền, expected due/paid, khóa và request payload. Correction/receipt guards dùng đúng tổng đã lưu, legacy editor chặn sửa gói manual. Bảy reader có override; roster không lộ trường tiền. Migration20261126000004 đã áp, history15 statements và scoped dry-run up to date. Không replay20 gaps, không sửa học phí/phiếu thật; digest DDL giữ trường cũ/timestamps.
- **Kiểm thử:** 126/126 UI/schema/action tests; typecheck, ESLint phần sửa và build Webpack exit0. DB214/214 trước áp;215/215 sau áp gồm86 ca mới và129 hồi quy. Fixture rollback kiểm manual0, invalid/nonfinite/fraction, nhập cao/thấp hơn công thức, dưới đã thu, quay về tự tính, audit mode-only, stale/retry, đợt riêng, corrections/receipts, quyền thường/full-access/revoked/anon và nguyên dữ liệu có trước. Một assertion quyền từng nhầm hợp đồng cũ đã đối chiếu hàm live và sửa đúng, không mở quyền.
- **Giới hạn:** full1307/1310 tests (205/206 files),3 lỗi mock SessionSummaryAdjustmentDialog cũ trong b2c-attendance-mobile; full lint31 lỗi/2 warning cũ ở .tmp/release-5cd9 và class-workspace-read.ts. Không sửa ngoài phạm vi để làm xanh cổng. Chưa QA browser/thiết bị thật/deployment hoặc stress concurrency mới.

## Phát hành các bản sửa đang chờ — 2026-11-26

User yêu cầu đẩy GitHub sau khi đã được báo kết quả kiểm tra và lỗi baseline. Phạm vi B2C-TUITION-PERIODS-1, B2C-TEACHER-TUITION-RECEIPT-MONTH-1 và B2C-CHECKIN-MOBILE-1; giữ ba file dirty ngoài phạm vi. Kết quả kiểm ở các mục dưới là trước phát hành, source không đổi trong lượt push. Kết quả push/SHA xác minh và báo trong chat; QA browser/deployment độc lập vẫn chờ. Không đổi thêm DB hoặc dữ liệu thật.

## B2C-TUITION-PERIODS-1 — 2026-11-26

- **Codex Status:** Fixed local + migration/data cloud; **Verification:** chờ QA browser/deployment độc lập. Chưa commit/push giao diện.
- **Nguyên nhân:** nhập giá đợt tiếp theo vào chính gói đã có phiếu thu làm số dư âm. User xác nhận là đợt mới; khôi phục gói cũ từ audit và tách đợt mới trong một transaction, actor quản trị đã xác định, khóa/so snapshot và so nguyên bản phiếu trước/sau. Không tạo/đổi/hoàn/hủy phiếu. Đọc lại bằng kết nối mới và quyền giáo viên thấy hai đợt đúng; legacy UI hiện đợt hiện tại.
- **Fix:** package ID riêng từng đợt, metadata current/number, quyền/stale/idempotency/audit DB. Dialog tách sửa/tạo mới, giá/số buổi mới không tự điền; table/selection/dedupe theo package. Các đợt và phiếu cũ còn trong báo cáo tháng; roster/điểm danh không nhân đôi.
- **DB:** 68 assertions mới + 24 overpayment + 37 corrections = 129/129 trước/sau migration, toàn bộ fixture rollback. Kiểm 53 đợt qua trang 50/25, distinct/thu tự/tổng; fallback chưa có gói, archived student, scoped teacher/revoked/anon, retry/stale, thu cũ giữ nguyên và không archive current gây mất luồng. Digest xác nhận DDL không sửa trường cũ/timestamps. Cloud đã áp 20261126000002/3 qua scoped CLI, history đúng và dry-run up to date; 20 gaps cũ không replay/repair.
- **App:** 134/134 tests tập trung của hai nhánh UI/read/action; full 1240/1243 tests (204/205 files), 3 lỗi mock SessionSummaryAdjustmentDialog có trước ở b2c-attendance-mobile. Typecheck/lint phần mới/build Webpack exit0 đạt; full lint vẫn 31 lỗi/2 warning cũ (.tmp release scripts và unsafe Function trong class-workspace-read). Build lần đầu Next hoàn tất nhưng PowerShell coi warning stderr là lỗi; chạy lại truyền exit code native xác minh0. Chưa QA browser/deployment.

## B2C-CHECKIN-MOBILE-1 — 2026-11-26

- **Codex Status:** Fixed local; **Verification:** chờ QA độc lập trên iPhone thật/deployment.
- **Tái hiện:** HTML từ component thực trước sửa, dữ liệu giả, màn 390px: document rộng 1146px trên Chromium/1169px trên WebKit. Bảng min-width 950px và phần tử absolute dành cho accessibility thoát khung cuộn; đặt khung relative giải quyết phần tràn này. Hai form ảnh cùng buổi trước sửa còn trùng ID.
- **Fix:** cùng một DOM bảng đổi thành thẻ dưới 1024px, giữ roles/header cho trình đọc màn hình và các guard/cột/thao tác theo quyền. Khung cuộn relative, tháng grid minmax(0,1fr), ảnh object-contain, nút chụp/checkpoint 44px, useId cho từng input. Không che tràn toàn trang, không thay DB/quyền/cửa sổ giờ.
- **Đo layout:** 98/98 ca (Chromium + WebKit, 320/375/390/430/768/1024/1440px × trước check-in/check-out/hoàn tất/chờ giá/rỗng/admin/không quyền xem lương), không tràn document hoặc thẻ mobile; đủ vùng chạm và ID duy nhất. Đã xem ảnh mobile trước/sau check-in và desktop. Browser tích hợp lỗi khởi tạo kernel; dùng Playwright local, HTML render từ source và CSS Tailwind thật với shell mô phỏng, không gọi DB/camera/GPS thật. Đây là kiểm layout, không thay cho E2E có đăng nhập/VoiceOver/iPhone thật.
- **Kiểm tra:** 20/20 tests liên quan đạt, gồm chọn ảnh đúng form khi cùng buổi hiện hai lần; typecheck, lint file sửa và build Webpack đạt. Full 202/203 files, 1205/1208 tests đạt, 3 lỗi mock cũ thiếu SessionSummaryAdjustmentDialog ở b2c-attendance-mobile. Full lint còn 31 lỗi/2 warning ngoài task tại .tmp/release-5cd9 và class-workspace-read.ts. Chưa commit/push.

## B2C-TEST-CHECKIN-OPEN-1 — 2026-11-26

- **Codex Status:** Configured cloud; **Verification:** chờ user thử browser.
- Theo yêu cầu user, tạo lớp TEST riêng B2C-000276 và buổi16:00–18:00 giờ VN ngày26/11 cho test.giaovien.checkin. Rate riêng buổi0đ; lớp cũ có ghi danh, lịch sử/rate mặc định/quyền/mật khẩu giữ nguyên.
- RPC authenticated của đúng tài khoản sau commit thấy buổi/can_start và can_check; cửa sổ check-in mở, chưa ghi check-in/out. Không sửa code/migration; session ID tra cứu trong WORKLOG. User vào /teacher/b2c-teaching thử trước18:00, chưa archive khi user đang thử.

## B2C-TEACHER-TUITION-RECEIPT-MONTH-1 — 2026-11-26

- **Codex Status:** Implemented local; **Verification:** Not Started cho QA browser/deployment độc lập.
- **Yêu cầu/fix:** cô Lê/Cô Thy có Tháng thu tiền/Tất cả tháng trên /teacher/tuition giống admin, dùng chung bảng/thẻ/popup/sort và giữ số toàn gói khi thao tác. Guard manage_center_tuition trước/sau khi đọc, phiếu qua RPC có kiểm quyền hiện có; không cấp quyền, migration hoặc ghi dữ liệu.
- **Đã kiểm:** 61/61 tests liên quan đạt (16 bổ sung), gồm route giáo viên, thu nhiều đợt qua trang 20 phiếu, hoàn/hủy, tháng rỗng, thiếu/trùng/count đổi, lỗi RPC và thu hồi quyền. Typecheck/lint file task/build Webpack đạt. Full 202/203 files, 1204/1207 tests đạt; 3 lỗi mock thiếu SessionSummaryAdjustmentDialog ở b2c-attendance-mobile. Full lint còn 31 lỗi/2 warning ngoài task như lượt trước. Các cổng chạy trong workspace có ba file dirty có trước, không sửa chúng.
- **Cloud chỉ đọc:** transaction REPEATABLE READ READ ONLY, set local role authenticated/JWT của đúng hai account active; kiểm guard, toàn bộ trang dashboard/phiếu, định dạng ngày/số và tổng thu ròng. Cả hai cô khớp dữ liệu; không sửa tài khoản, tiền hoặc lưu thông tin học viên thật. Chưa kiểm browser/deployment, chưa commit/push.

## B2C-TUITION-RECEIPT-MONTH-1 — 2026-11-26

- **Codex Status:** Fixed local; **Verification:** Not Started cho QA browser/deployment.
- **Yêu cầu/fix:** user chốt xem tiền đã thu theo tháng. Admin lọc theo paid_date; số thu ròng tháng đồng bộ bảng/thẻ/popup/sort, giữ số phải thu/công nợ toàn gói có nhãn rõ. Đổi tháng reset trang và lựa chọn; Tất cả tháng giữ hành vi cũ. Quyền/DB/màn giáo viên không đổi.
- **Đã chạy:** 41/41 tests domain/server/UI liên quan, typecheck và lint file task đạt. Kiểm thu nhiều đợt, hủy/hoàn hiện tại, tháng rỗng, hồ sơ cũ, 1001 phiếu vượt giới hạn trang, dữ liệu thiếu/trùng/thay đổi và guard manager. UI xác minh số toàn gói vẫn truyền vào thao tác phiếu thu. Unit giả lập transport; chưa kiểm RLS trên DB thật hoặc browser.
- **Cổng toàn repo:** build Webpack đạt; full 201/203 files, 1187/1191 tests đạt, còn 3 lỗi mock điểm danh và 1 lỗi ôn câu sai đã gặp ở lượt trước. Full lint còn 31 lỗi/2 warning tại .tmp/release-5cd9 và class-workspace-read.ts, ngoài task.
- **Phát hành:** user yêu cầu đẩy GitHub sau khi được báo các lỗi ngoài task. Chỉ 13 file task, giữ ba file dirty có trước; kết quả push/SHA báo trong chat. Source không đổi sau kiểm tra; kết quả kiểm thuộc workspace có các thay đổi có trước. Chưa xác minh deployment/browser online.

## B2C-ADMIN-CLASS-EDIT-1 — 2026-11-26

- **Codex Status:** Fixed local; **Verification:** Not Started cho QA giao diện online.
- **Nguyên nhân:** admin mở TeacherClassManageDialog từ popup lớp, nhưng ba action đọc/lưu/chọn giáo viên gọi requireTeaching() không có super_admin, dẫn đến NEXT_REDIRECT trước RPC. Lỗi áp dụng cho vai trò admin, không riêng tài khoản mới.
- **Fix:** ba action gọi requireTeaching("super_admin"); helper và action giáo viên khác giữ nguyên. DB đã cho manager sửa lớp không cần hồ sơ giáo viên, không có migration hoặc thay đổi dữ liệu/quyền tài khoản.
- **Đã chạy:** tests mới tái hiện4/34lỗi admin trước sửa; sau sửa34/34tests mới và64/64tests liên quan đạt, typecheck đạt. Guard/session và permissionRpc thật với transport giả: chặn role khác/anonymous/inactive trước RPC, truyền lỗi quyền/stale và không phân công/refresh khi lưu lỗi. Chưa kiểm trên DB hoặc browser online.
- **Cổng toàn repo:** typecheck/lint hai file code-test/build Webpack đạt. Full203files:202đạt/1lỗi,1172/1175tests;3lỗi mock SessionSummaryAdjustmentDialog tại b2c-attendance-mobile và31lint/2warning tại .tmp/release-5cd9/class-workspace-read.ts trùng lỗi đã ghi trước. Chưa commit/push/deploy; giữ ba file dirty có trước.
- **Phát hành:** user yêu cầu rõ đẩy GitHub sau khi biết lỗi cổng ngoài task. Chỉ6file task, không DB; giữ nguyên ba file dirty có trước. Verification vẫn Not Started cho browser/deployment; kết quả push/SHA báo trong chat sau xác minh.

## B2C-TUITION-PACKAGE-OVERPAYMENT-1 — 2026-11-26

- **Codex Status:** Fixed; **Verification:** Not Started. User yêu cầu lưu Gói học phí khi phải thu thấp hơn đã thu. Nguyên nhân là trigger `b2c_package_edit`, không phải validation phía giao diện.
- **Fix:** migration forward bỏ đúng trigger/hàm chặn; giữ CHECK số tiền, quyền/RLS, lý do, audit, khóa/stale và chặn phiếu thu vượt. Popup giữ lý do đã nhập khi lưu lỗi. User làm rõ giá tùy từng đợt: bỏ thông báo “Đã thu dư”; số đã thu trong lịch sử không phải căn cứ kết luận thu dư theo đơn giá đang nhập. Cho nhập giá linh hoạt, giữ phiếu thu thật; thao tác Điều chỉnh trong popup Xử lý học phí vẫn có giới hạn riêng.
- **DB:** 24/24 pgTAP mới + 19/19 học phí + 37/37 xử lý học phí đạt trước/sau migration; fixture và quyền thử đều rollback. CLI release snapshot từ152migration remote, dry-run chỉ SQL20261126000001; push thành công, history/trigger xác minh, dry-run sau áp báo Remote database is up to date. Không replay20gap cũ. Docker không chạy chỉ ảnh hưởng cache catalog CLI, không ảnh hưởng push/history/kiểm thử cloud.
- **Ứng dụng:** 38/38 tests tập trung, typecheck, lint file sửa và build --webpack đạt. Full202files:201đạt/1lỗi,1138/1141tests;3lỗi mock điểm danh thiếu SessionSummaryAdjustmentDialog đã có từ task trước. Full lint31lỗi/2warning có sẵn (.tmp/release-5cd9 và Function tại class-workspace-read.ts). Chưa QA browser, chưa commit/push giao diện; backend đã cho lưu trường hợp user yêu cầu.
- **Làm rõ giá linh hoạt:** sau khi bỏ thông báo thu dư, chạy lại38/38tests tập trung, typecheck/lint file sửa/build --webpack đạt. Kết quả full suite/lint toàn repo phía trên là lượt trước; không thay DB hoặc lặp lại80pgTAP ở lần sửa nội dung popup này.
- **Phát hành:** user yêu cầu rõ đẩy GitHub sau khi đã được báo lỗi cổng ngoài task. Chỉ phát hành bản sửa học phí, SQL đã áp cloud; không đưa ba file dirty có trước vào commit. Verification vẫn Not Started cho QA browser/deployment; kết quả push và SHA được báo trong chat sau xác minh.

## B2C-TUITION-INACTIVE-VISIBILITY-1 — 2026-11-23

- **Codex Status:** Fixed; **Verification:** Not Started. Đọc cùng snapshot dưới quyền admin và hai giáo viên chứng minh projection học phí giống nhau; lỗi là danh sách mặc định lẫn hồ sơ lưu trữ/ghi danh đã nghỉ và nhắc tái phí hồ sơ cũ.
- **Fix:** metadata lưu trữ trên cả hai RPC; bộ lọc Đang theo học/Hồ sơ cũ/Tất cả hồ sơ dùng chung. Tổng tiền, popup, số chưa có gói và phân trang cùng phạm vi; vẫn tra cứu được toàn bộ lịch sử/thu tiền, không sửa số tiền hoặc trạng thái thật.
- **Đã chạy:** 29/29 tests tập trung và typecheck đạt; DB integration mới rollback đạt trước/sau migration, gồm projection admin/teacher, giữ khoản phải thu và deny revoked/anon. CLI release dry-run chỉ đúng SQL mới, push thành công, history/projection xác minh; scoped dry-run sau áp báo up to date. Repo gốc còn 20 migration thiếu history cũ, không replay/repair.
- **Cổng cuối:** typecheck/lint file task/build --webpack đạt; full201files:200đạt/1lỗi,1134/1137tests. Ba lỗi có sẵn tại `b2c-attendance-mobile.test.tsx` thiếu `SessionSummaryAdjustmentDialog` trong mock; full lint31lỗi ngoài task. Đọc thật sau migration và đối chiếu lại ngày24/11 dưới ba tài khoản cho cùng57ghi danh hiện hành/21lịch sử và1chưa có gói hiện hành, không lệch số tiền giữa tài khoản. User yêu cầu đẩy GitHub sau khi được báo lỗi cổng ngoài task; chưa QA browser hoặc xác minh deployment online.
- **Hồi quy cũ:** hai script `b2c_center_tuition_teachers.test.sql` và `b2c_center_delete.test.sql` lỗi quyền trên fixture; tái hiện giống nhau khi tạm khôi phục định nghĩa trước migration trong rollback. Không đổi tests/quyền để che lỗi.
- **GitHub (24/11):** commit sửa ae8b09a đã push lên main sau khi user xác nhận đăng nhập; giữ ba file dirty có trước ngoài commit. Chưa xác minh giao diện online, Verification vẫn Not Started.

## B2C-TEACHING-ADMIN-DELETE-PREVIEW-1 — 2026-10-26

- User ảnh thật admin thiếu nút xóa và thumbnail ở Giờ dạy & Lương. Codex bổ sung Xóa chỉ super_admin, xác nhận/lý do, lưu trữ và loại tổng công; giữ ảnh/meeting/lịch sử. Thumbnail check-in/out + popup ảnh lớn, lỗi URL có nhắc tải lại.
- 7test mới UI/page đạt, SQL02 cloud exact-history/rollback đạt (quyền, giờ/lương/pending-price, giữ ảnh/meeting/audit, retry/deny archived checkpoint); typecheck/build đạt. Chờ QA độc lập sau phát hành. Không xóa dữ liệu thật.
- Full197files:195đạt/2lỗi,1106tests đạt/4lỗi có sẵn tại checkpoint/schema; lint file task đạt, full lint vẫn Date.now render cũ. Không đổi các test/code checkpoint đang lỗi.


## B2C-CENTER-DELETE-1 — 2026-10-26

- Codex: đã bổ sung nút xác nhận/lý do tại Phụ huynh/Học viên/Học phí cho hai cô. SQL cloud/history/integration rollback đạt; grant đúng hai account, quyền cũ giữ nguyên; không xóa dữ liệu thật. Chờ QA độc lập giao diện/browser sau phát hành.
- Cổng cuối: typecheck/build/lint file task đạt; full195files:193đạt/2lỗi,1099tests đạt/4lỗi (checkpoint3,teaching-schema1). Các file lỗi không thay đổi trong task này. Chưa commit/push/deploy.
- Lint hiện có lỗi ngoài scope trong `teacher-today-classes.tsx:29` (`Date.now` trong render, code có sẵn từ origin/main). Full suite hiện có lỗi checkpoint do thiếu geolocation trong môi trường test; không thay test hoặc sửa module chấm công trong task xóa.


## B2C-ATTENDANCE-CLARITY-1 — 2026-10-22

- Giao diện chọn/tạo buổi rõ ràng; buổi theo ngày hiện trước lịch tuần, không thu gọn. Chưa chọn buổi không hiển thị roster điểm danh. Không thay dữ liệu/quyền.
- Component tests kiểm thứ tự, trạng thái chưa chọn buổi và chặn tương lai/hủy/thu hồi quyền. Chờ QA trình duyệt/điện thoại thật; chưa phát hành online.

## B2C-TEACHER-SAVE-VISIBILITY-1 — 2026-10-21

- **Codex Status:** Fixed; **Verification:** Not Started. Rà8GV/19lớp active: đủ identity/active/mapping; đọc6nhóm dữ liệu của19lớp dưới role authenticated đúng GV đều đạt. Không đổi quyền thật; cả8chưa có view/grade_assessments.
- **Fix:** shared invalidation cả admin/teacher khi lưu thành công cho11luồng. Giữ DB/RLS/actor, không gửi/duyệt hoặc cam kết realtime giữa browser.
- **Test:**11/11assertion DB rollback cùng fixture phân quyền hiện có, chứng minh admin đọc điểm danh/nhận xét/hồ sơ/2phiếu thu/chấm công/drafttháng/điểm sau teacher save.22/22unit success/failure đạt;lint/typecheck/build exit0,full185files1059/1059tests với1worker đạt. Không giữ fixture hoặc nội dung học viên thật trong repo. Chưa QA browser thật/deployment online.

## B2C-WEEKLY-CHECKIN-2 — 2026-10-21

- **Codex Status:** Fixed, đang chạy cổng phát hành; **Verification:** Not Started. Khắc phục lịch tuần hiện ở Hôm nay nhưng mất tại Chấm công; thêm cửa sổ check-in từ start−15 phút đến trước end ở UI và DB.
- **DB:** 28/28 assertion mới rollback và 28/28 regression unpriced đạt. SQL20261021000001 áp cloud, history đúng; RPC dưới identity cole trả Starter Hero hôm nay 18:00–19:30. Chưa ghi check-in thật/ảnh thật của cô. Dry-run trước/sau còn16gaps cũ ngoài scope, không replay/repair.
- **Cần QA:** điện thoại/camera thực, tự mở nút lúc17:45, check-in/check-out đúng giờ; không tự tuyên bố Verified.
- **Cổng release:** lint/typecheck/build đạt;12/12unit chấm công đạt. Chưa commit/push theo D-44 vì full suite có lỗi ngoài task ở wrong-answer-review và timeout dashboard/certificate; chạy riêng xác nhận wrong-answer-review vẫn lỗi, certificate đạt. Xem blocker WORKLOG.
- **Full suite:** 184files,1026passed/11failed trên1037tests;7files lỗi. Giữ nguyên test và timeout, không báo full pass.
- **Cho phép release:** user yêu cầu push ngày2026-10-21 sau khi được thông báo lỗi và D-44; phát hành riêng chấm công theo ngoại lệ này. Không đánh dấu Verified/deployed khi chưa QA thật.

## B2C-UNPRICED-CHECKIN-1 — 2026-10-16

- **Codex Status:** Fixed; **Verification:** Not Started. Giá null không chặn tạo/liên kết buổi/check-in/out; thẻ hôm nay hiện trước bộ lọc tháng, nhập giá riêng từng buổi còn thiếu có audit, tổng tiền cảnh báo chưa gồm buổi chờ giá. Giữ ảnh/ngày/quyền/RLS/phân công và B2B/logo.
- **Đã chạy:** lint/typecheck/build đạt,950/950 Vitest;28 DB assertions gồm retry/ảnh/quyền/peer/null/giá/giờ/ngày tương lai/hủy/thu hồi. SQL06 cloud exact-history, read-only cole thấy Pre-Movers hôm nay; chưa QA browser thật/commit/push/deploy. Dry-run16 gaps cũ, không replay/repair.

## LISTENING-LESSON-4-1 — 2026-10-15

- **Fix:** Fixed; **Verification:** Not Started. Bài4 riêng9audio/ảnh đúng trang nguồn Word, root chọn bài; giữ Bài3. Sửa audioB4 trước bị middleware chuyển login sang đúng whitelistmedia công khai và có Range regression.
- **Đã chạy:** lint/typecheck/build exit0, Vitest858/858; Edge phát thật9audio, metadata/duration,1.25x/ảnh/nav/mobile390 khôngoverflow/0pageerror; Bài3 vẫn22entries. Không DB/chưa commit/push; chờ QA độc lập.

## B2C-TEACHER-PERMISSIONS-1 — 2026-10-15

- **Fix:** Code Ready; **Verification:** Not Started. Admin B2C/Giáo viên có15 checkbox/tài khoản hiện hữu; teacher UI và server/DB kiểm theo capability/lớp, các nhóm xem/sửa/thu/check/pay tách nhau, default giữ quyền cũ.
- **Đã chạy:** lint/typecheck/build exit0; full Vitest854/854. Integration SQL migration+fixtures rollback đạt6 nhóm: defaults/assignment/unknown/self-escalation; admin/dependency/stale; attendance/comments/finance/profile/create-class; shared-profile/pay-redaction/separate-rights; audit; revocation. Không dùng dữ liệu thật.
- **DB:** user đã duyệt, SQL20261015000001 áp cloud/history và verify SQL/RLS bằng kết nối mới; integration6 nhóm quyền rollback đạt trên bản đã áp. Chưa QA browser/commit/push code; dry-run còn16 history gaps ngoài scope, không repair/replay.

## B2C-CLASS-POPUP-TABS-1 — 2026-10-15

- **Fix:** Fixed; **Verification:** Not Started. Năm nút trước đây đóng popup và chuyển route; nay đổi nội dung tại popup, dùng chung workspace với trang riêng. Tìm/page/chọn buổi, refresh sau lưu, lỗi/thử lại và chống phản hồi cũ.
- **Đã chạy:** lint/typecheck/build exit0, full Vitest845/845; test popup bản cuối6/6 (năm mục, không đổi URL, đúng lớp, search/page/link, lỗi/retry, phản hồi chậm).
- **Cần QA:** thao tác trực quan và lưu dữ liệu bằng manager thật; chưa commit/push.

## CLASS-BACK-BUTTON-1 — 2026-10-14

- **Fix:** Fixed; **Verification:** Not Started. Link trở lại nhạt chuyển BackLink vuông44px bo góc/nền/viền/hover/focus/dark, nhãn đích rõ. Teacher B2C/B2B + manager B2C class detail, giữ route.
- **Đã chạy:** lint/typecheck/build exit0, Vitest832/832, Edge3121 teacher login/roster/lịch/nhận xét/mobile: nút44×44px và back đúng /teacher/classes,0pageerror; fixtures/account dọn sạch. Chưa phát hành online.


## TEACHER-HOME-REDESIGN-1 — 2026-10-14

- **Fix:** Fixed; **Verification:** Not Started (chờ QA độc lập). Bố cục dashboard theo ảnh và giữ logo cũ; số liệu thật/scope B2B rõ, không bịa delta; header search có hoạt động.
- **Đã chạy:** lint/typecheck/build exit0, Vitest832/832 (138files),2 regression KPI/date/links/cancelled. Edge production3120:4 KPI/4 class cards cùng hàng desktop1672, logo src logopolymind.png, header search class đúng, mobile390/360 không tràn/menu hoạt động,0pageerror. Ảnh desktop/mobile cuối đã xem; synthetic15students/4classes/meeting/account đã dọn sạch.
- **Giới hạn:** giữ nguồn attendance/risk B2B hiện hữu; không thêm nghiệp vụ B2C chỉ vì UI tham chiếu. Chưa commit/push/deploy.


## B2C-STRUCTURED-SCHEDULE-1 — 2026-10-14

- **Fix:** Fixed; **Verification:** Not Started (chờ QA độc lập). Lịch lặp nhiều thứ/time/room/date-range, atomic generation, no duplicates/no resurrection, room exclusion/race, teacher actual today+room/cancellation/weekly override.
- **Đã chạy:** SQL15 cloud/history xác minh; pgTAP98/98 (40+23+35), Vitest830/830, lint/typecheck/build exit0. Edge production3117 create4/repeat0skip4/conflict rollback/concurrent1winner/teacheractual+cancel/deny/mobile0overflow/0pageerror, fixtures/account dọn sạch.
- **Giới hạn:** nhập tên phòng nhất quán, không có danh mục phòng/cơ sở; phòng cũ chưa có, không tự đoán. Rule lưu bất biến, buổi tự sinh giữ giờ gốc, đổi lịch qua hủy/buổi bù; không sinh payroll. Chưa commit/push/deploy.


## B2C-ICON-COLORS-1 — 2026-10-14

- **Fix:** Fixed; **Verification:** Not Started. B2C/giáo viên menu desktop/mobile, KPI Tổng quan, thẻ lớp, icon tìm/xem/sửa/history. Pastel theo chức năng, active trắng, dark variants; không thay quyền/dữ liệu.
- **Đã chạy:** lint/typecheck/build exit0; Vitest818/818. Edge production3115 B2C Tổng quan/Giáo viên/menu điện thoại, teacher/roster/lịch/nhận xét/IDOR/mobile đạt,0pageerror; fixtures dọn sạch. Ảnh Tổng quan desktop đã xem. Chờ QA độc lập và phát hành online.

## B2C-TEACHER-TODAY-1 — 2026-10-14

- **Lỗi:** có Starter Hero T2-T4 nhưng Hôm nay chỉ đọc buổi B2B.
- **Fix:** Fixed; **Verification:** Not Started. Kết hợp lớp B2C lịch tuần vào tổng và nội dung Hôm nay, đúng ngày Việt Nam/active/ngày khai giảng, mỗi lớp một dòng; không đổi quyền hoặc sinh buổi/lương.
- **Đã chạy:** lint/typecheck/build exit0, Vitest818/818 gồm5 regression thứ Tư/UTC/CN/trạng thái/start-date/ngày sai.
Edge production3114: đăng nhập, lịch hôm nay đúng1lần/giờ, link/roster/lịch/nhận xét, IDOR/mobile đạt,0pageerror; fixtures dọn sạch. - **Giới hạn:** lịch tuần dự kiến không thay thế buổi cụ thể/ngày nghỉ; chưa phát hành online.

## B2C-TEACHER-VISIBILITY-1 — 2026-10-14

- **Lỗi:** cô Lê được phân công4 lớp B2C/15 ghi danh nhưng trang giáo viên chỉ query classes B2B.
- **Fix:** Fixed; **Verification:** Not Started (chờ QA độc lập). SQL14/FK tài khoản + RPC projection tối thiểu; trang chủ/lớp của tôi/chi tiết B2C chỉ lớp được phân công.
- **Đã chạy:** pgTAP23/23, Vitest813/813, lint/typecheck/build exit0; Edge production3113 login → lớp → roster/search/schedule/comments; lớp khác404, mobile390 không tràn,0pageerror. Tài khoản cô Lê kiểm tra RLS đọc4 lớp/15 ghi danh; không đổi mật khẩu. Fixtures/tài khoản thử dọn sạch.
- **Giới hạn:** lớp B2C đọc roster/lịch/nhận xét; không cấp sửa điểm danh/học phí. Chưa phát hành online.

> Bảng điều phối QA giữa **Claude (QA/Verify)** và **Codex (Fix)**. Nguồn sự thật về trạng thái QA từng module.
> Đọc cùng [`WORKLOG.md`](../../WORKLOG.md). **Không dựa vào trí nhớ phiên trước** — mọi trạng thái nằm ở đây.

- **Hệ thống:** POLYMIND CHINESE — quản lý học viên tiếng Trung (Next.js App Router + TypeScript strict + Supabase Auth/Postgres/Storage + Vercel).
- **Kiến trúc:** `src/features/*/server` (nghiệp vụ) · `src/lib/domain` (business rule thuần, có unit test) · RLS ở DB là **chốt chặn cuối**.
- **Test:** Vitest (unit/component) · pgTAP (constraint + RLS/IDOR) · Playwright (E2E 3 role).

---

## Chú thích trạng thái

- **QA Status:** `Pending` · `Analyzing` · `Test Cases Ready` · `Automated Tests Ready` · `Bugs Found` · `No Confirmed Bugs` · `Completed` · `Blocked`
- **Fix Status:** `Not Required` · `Waiting for Codex` · `Investigating` · `Fixed` · `Cannot Reproduce` · `Blocked` · `Needs Requirement Clarification`
- **Verification:** `Not Started` · `Waiting for Fix` · `Verifying` · `Verified` · `Partially Verified` · `Failed` · `Blocked`

> **Luật vàng:** người **fix** không được tự ghi `Verified`. Phải để agent kia **xác minh độc lập** — đọc diff, chạy test, dựng lại kịch bản lỗi. Đó là toàn bộ giá trị của mô hình này.

---

## Bảng module (sắp theo dependency + rủi ro)

|   # | ID  | Module                        | Phạm vi                                                                                            | Phase           | Rủi ro       | QA                    | Fix          | Verification |
| --: | --- | ----------------------------- | -------------------------------------------------------------------------------------------------- | --------------- | ------------ | --------------------- | ------------ | ------------ |
|   1 | M01 | Authentication & Session      | Login, logout, forgot/reset password, accept-invite, middleware, session cookie SSR                | P1              | **Critical** | Pending               | Not Required | Not Started  |
|   2 | M02 | Authorization & RLS           | `app.*` helper, RLS policy toàn bộ bảng, fail-closed, IDOR                                         | P2              | **Critical** | **Bugs Found**        | **Waiting for Codex** | 🔧 **Fixed local — chờ xác minh độc lập** (`GIAOVU-RLS-001`, `GIAOVU-ROUTE-002`, `GIAOVU-MIG-005`) |
|   3 | M03 | User & Account Management     | Invite (service role, server-only), khóa/mở tài khoản, đổi role, `profiles`                        | P1, P3          | **High**     | Pending               | Not Required | Not Started  |
|   4 | M04 | Students                      | CRUD hồ sơ, guardian (field, **không phải role**), link tài khoản                                  | P3              | High         | Pending               | Not Required | Not Started  |
|   5 | M05 | Teachers                      | CRUD hồ sơ, `teacher_code`, phân công lớp                                                          | P3              | Medium       | Pending               | Not Required | Not Started  |
|   6 | M06 | Courses & Curriculum          | Level, Course, Module, Lesson, Materials                                                           | P3              | Medium       | **Bugs Found**        | **Fixed**    | Not Started  |
|   7 | M07 | Classes                       | Lớp triển khai, sĩ số, hình thức, địa điểm, một GV phụ trách                                       | P3, P7          | High         | Pending               | Not Required | Not Started  |
|   8 | M08 | Schedules & Sessions          | Lịch lặp, **sinh buổi idempotent**, đổi lịch/học bù, lớp linh hoạt                                 | P3, P4          | **High**     | **Bugs Found**        | **Fixed**    | 🔧 **Fixed local — chờ xác minh độc lập** (`BUG-SCHED-MAKEUP-1`) |
|   9 | M09 | Enrollments                   | Ghi danh (**capacity race**), tạm dừng, **chuyển lớp giữ lịch sử**, rút, hoàn thành                | P3              | **High**     | Pending               | Not Required | Not Started  |
|  10 | M10 | Attendance                    | Bulk upsert (**không sinh trùng**), class-match trigger, attribution actor thật                    | P4              | **High**     | Pending               | Not Required | Not Started  |
|  11 | M11 | Assignments & Submissions     | Draft/publish, hạn nộp, nộp text/file, chấm điểm, **HV không sửa được score**                      | P4, P5          | **High**     | **Bugs Found**        | **Fixed**    | Not Started  |
|  12 | M12 | Assessments & Evaluations     | Điểm 0–100 + 6 kỹ năng, **draft ≠ publish**, xếp loại từ grading scale, `student_notes` staff_only | P4              | **High**     | **Bugs Found**        | **Fixed**    | Not Started  |
|  13 | M13 | Progress & Completion         | View tiến độ (tính, không nhập tay), readiness, xác nhận hoàn thành có audit                       | P4, P5          | Medium       | Pending               | Not Required | Not Started  |
|  14 | M14 | Tuition                       | Invoice/payment/**receipt duy nhất**, số dư = tính ra, **teacher DENY toàn bộ**                    | P6              | **High**     | Pending               | Not Required | Not Started  |
|  15 | M15 | Notifications & Announcements | In-app một chiều, **dedupe cron**, link có authorization                                           | P6              | Medium       | **Bugs Found**        | **Waiting for Codex** | 🔧 **Fixed local — chờ xác minh độc lập** (`GIAOVU-NOTIFY-004`) |
|  16 | M16 | Reports & Export              | Báo cáo theo scope, **export giữ đúng filter đang chọn**                                           | P6              | Medium       | **Bugs Found**        | **Waiting for Codex** | 🔧 **Fixed local — chờ xác minh độc lập** (`GIAOVU-REPORT-003`) |
|  17 | M17 | Dashboards                    | 3 dashboard theo role, KPI từ view                                                                 | P3–P5           | Low          | Pending               | Not Required | Not Started  |
|  18 | M18 | Storage & Files               | 6 bucket nghiệp vụ private, **object_path do server sinh**, signed URL ngắn hạn, IDOR file         | P2, P4, P5, P14 | **High**     | **Bugs Found**        | **Fixed**    | Not Started  |
|  19 | M19 | Audit Log                     | Append-only, **chỉ super admin đọc**, actor thật                                                   | P6              | Medium       | Pending               | Not Required | Not Started  |
|  20 | M20 | Security & Deployment         | Headers, rate limit, upload abuse, env/secret, production seed, RLS trên cloud                     | P7              | **High**     | Pending               | Not Required | Not Started  |
|  21 | M21 | Student Class Portal          | Lớp của tôi chỉ đọc; không roster; gộp lịch/tài liệu/chuyên cần/assessment/progress                | P14             | Medium       | Automated Tests Ready | Not Required | Not Started  |
|  22 | M22 | Flashcards & Wrong Review     | Signed media; publish scope; IDOR queue; answer key không xuống client; mastery atomic             | P14             | **High**     | Automated Tests Ready | Not Required | Not Started  |
|  22b| M24/M06 | Flashcard cấu trúc (Phase 16) | Thẻ từ vựng bản ghi có cấu trúc (§7ter); `media_paths`+GIN cho ảnh câu ví dụ; nhập hàng loạt idempotent DB; ★ thẻ khó; xáo trộn/phát tự động | P16 | **High** | **Verified (local + cloud schema)** | **`BUG-P16-001` Verified độc lập — Claude 2026-07-24 (Codex fix). ✅ Cloud 070–072 pushed + remote up-to-date (BLK-4 gỡ)** | Not Started |

**Trạng thái:** chưa bắt đầu đợt QA module toàn diện. Bug phát hiện trong lúc build được ghi ngay vào Verification Queue để không mất dấu.

---

## Handoff Queue (bug đang chờ fix)

| #   | Bug ID            | Module | Severity   | Khu vực nghi ngờ                                                                                                                                                                                                                                                                                                                                                                                             | Trạng thái                                                                                                                        |
| --- | ----------------- | ------ | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `UX-UIUX-M00-018` | M00    | **Medium** | `src/components/ui/button.tsx:37` — `icon: "size-10"` (40px) và media query `pointer: coarse` chỉ đặt `min-height: 44px`, **thiếu `min-width`**. Nút `Mở menu điều hướng` đo được **40×44**, chuẩn WCAG cần ≥44×44. `tests/e2e/accessibility-responsive.spec.ts` **đang đỏ trên cả `chromium` lẫn `mobile`** vì lỗi này | ⏸ **Có TRƯỚC đợt logo** — đã `git stash` toàn bộ thay đổi logo rồi chạy lại spec: **đỏ y hệt**. Đụng tầng dùng chung → chờ user duyệt (tiền lệ `DS-030`) |
| 2   | `UX-UIUX-M00-025` | M00    | **High**   | 🔴 **Server Component truyền React element vào prop `trigger`, Client Component đặt nó vào Radix `asChild` → `Children.only()` có lúc ném `Primitive.button failed to slot onto its children` → cả trang rơi vào error boundary `(dashboard)/error.tsx`.** Đo được **47/120 lượt hỏng (39%) · 99 lỗi "failed to slot"** ở `/admin/classes/[id]` trên Pixel 7. **Sống sót qua BA đợt QA vì trang lỗi có đúng một `<h1>` và không `<h2>` nào** — trùng khít triệu chứng "màn thiếu heading cấp 2": đợt 9 ghi thành lỗi a11y của sản phẩm, đợt 10 ghi thành "RSC còn stream", đầu đợt 11 tôi ghi thành "truy vấn máy chủ `throw`" — **cả ba đều sai**. Bác bỏ vế cuối bằng `webServer.stdout: "pipe"`: log `next dev` cho thấy **mọi request đều `200`**, lỗi nằm ở trình duyệt lúc render (bắt bằng `page.on("console")`) | ☑ **Fixed (Claude) — chờ xác minh độc lập.** Nút mở dialog nay do chính Client Component dựng (suy từ `isEdit`/`version`), không nhận element qua ranh giới RSC. 3 call site: `admin/classes/[id]`, `admin/courses/[id]`, `question-bank-page.tsx` (2 chỗ). **Sau sửa: `0/120` và `0/90`, giao diện không đổi.** Khoá **hai lớp**: (a) bỏ hẳn prop `trigger` khỏi ba component đó — cả sáu chỗ gọi đều là Server Component nên prop này vừa chết vừa chỉ có thể dùng sai, bỏ đi thì lỗi **không tái tạo được**; (b) bài kiểm **tĩnh** `tests/unit/rsc-aschild-trigger.test.ts` chặn cả lớp lỗi cho mọi prop tương lai (không dùng E2E: lỗi 47/120 lượt thì bài E2E chỉ là bài chập chờn — `DS-038`), **đã kiểm ngược**. Xác nhận lại sau khi bỏ prop: **0/24 · 0 lỗi** ngay cả lúc máy kiệt RAM |
| 3   | `GIAOVU-RLS-001` | M02/M12 | **High** | JWT giáo vụ đọc được `questions.visibility='global'` và tự tạo `question_sets`; policy teacher thiếu khóa role. pgTAP chỉ thử câu private và không thử ghi bộ đề nên `651/651` vẫn xanh. Chi tiết: `modules/M02-authorization/06-bug-report.md`. | 🔧 **Fixed — chờ xác minh độc lập.** Claude 2026-08-03, `…089`. ⚠️ **Phạm vi sửa KHÁC mô tả gốc:** giáo vụ dạy lớp thì soạn bài **cấp giáo viên** (câu hỏi của mình + `global` + được chia sẻ) — cấm sạch là làm hỏng nhánh 2. Cái đóng lại là quyền **cấp quản trị**: `admin_all_question*` và RPC duyệt vẫn `is_super_admin()`. 🔴 **Truy ra một lỗ NGHIÊM TRỌNG HƠN có sẵn từ `…038`, KHÔNG do `GIAOVU-1`: HỌC VIÊN đọc được toàn bộ ngân hàng câu hỏi `global` và tạo được `question_sets` mang tên mình** — ba policy đó không kiểm role một chữ nào. `…089` vá luôn. pgTAP +11 bài (35 tổng). |
| 4   | `GIAOVU-ROUTE-002` | M02/M10–M13 | **High** | Sau tự phân công, `teaches_class()=true` và menu nhánh 2 hiện, nhưng 17 page `/teacher` cùng các action teacher không nhận `academic_manager`; Chromium bị redirect về `/admin`. | 🔧 **Fixed — chờ xác minh độc lập.** Claude 2026-08-03. Thêm `requireTeaching()`; 17 page `/teacher` + 27 server action nhận `academic_manager`. ⚠️ **Gồm cả `/teacher/*/question-bank` và `/sets`** — đó là bề mặt SOẠN bài của giáo viên, khác `/admin/question-bank-review` (duyệt vào ngân hàng chung, vẫn `super_admin`). |
| 5   | `GIAOVU-REPORT-003` | M16 | **Medium** | `/admin/reports` nhận manager và bày CSV/XLSX, nhưng `/api/export/reports` đóng cứng `super_admin`; browser cùng session nhận **403**. | 🔧 **Fixed — chờ xác minh độc lập.** Claude 2026-08-03. `/api/export/reports` đổi `user.role !== "super_admin"` → `!isManagerRole(user.role)`, dùng chung khái niệm với `requireManager()` và `app.is_manager()`. |
| 6   | `GIAOVU-NOTIFY-004` | M15 | **Medium** | Chuông giáo vụ trỏ `/academic_manager/notifications` không tồn tại; sanitizer không hiểu hai root `/admin` + `/teacher`, trong khi page admin hardcode role `super_admin`. | 🔧 **Fixed — chờ xác minh độc lập.** Claude 2026-08-03. `links.ts` bỏ lối dựng đường bằng tên role, thay bằng bảng tra `ROLE_ROOTS`; giáo vụ có **hai** root (`/admin` là nhà chính, `/teacher` cho lớp được phân công) nên deep-link cả hai cây đều lọt, `/student` vẫn bị loại. Vitest +3. |
| 7   | `GIAOVU-MIG-005` | M02 | **Low/Medium** | Thân 26 hàm migration `088` sinh lại khớp tuyệt đối, nhưng header ghi sai `48/22` thay vì `49/23`, và 7 hàm đã mở manager vẫn báo “Chỉ quản trị viên…”. | 🔧 **Fixed — chờ xác minh độc lập.** Claude 2026-08-03. 7 thông báo sửa ở `…089` (forward-fix, **KHÔNG đụng SQL của `…088` đã áp production**). Header `…088` sửa **chỉ phần chú thích** 48/22 → 49/23 — chênh 1 vì 48 là số TÊN hàm còn cổng đếm HÀNG `pg_proc`, có một hàm nạp chồng; cổng vốn đã đúng. |

---

## Verification Queue (fix đang chờ xác minh độc lập)

| Bug ID              | Module        | Fix của Codex                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Trạng thái                                                                                 |
| ------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `BUG-SCHED-MAKEUP-1` | M08 | Xóa một buổi rồi thêm ngày bù từng lấy `max(session_number)+1`, tạo Buổi 36 cho lớp chỉ có 35 buổi. Fix dùng RPC nguyên tử bỏ mốc nghỉ/thêm mốc bù rồi gán lại time slot trên chính các row hiện hữu; giữ tổng row/ID/số 1…N/nội dung/điểm danh, có history + idempotency + kiểm xung đột. App chặn “Thêm buổi” khi lớp đủ kế hoạch và DB trigger chặn mọi số ngoài `1..planned_session_count`. Migration có guard sửa đúng hai fingerprint LOP-02/LOP-03 hiện tại. | ⏳ Fixed + cloud applied; LOP-02/03 đều 35 row, số 1…35, điểm danh 156/156; pgTAP 708/708 + Vitest 585/585 + build xanh. Chờ Claude/agent khác xác minh độc lập — Codex 2026-08-12 |
| `REVIEW-FRAME-8` | M22/M24 | User phản hồi ba dòng mặt trước quá nhỏ với chữ/từ đơn nhưng quá lớn với câu; sếp user chốt từ/cụm tăng đúng 5px. Đã phân tích đủ 564 thẻ trong 35 buổi (559 từ/cụm + 5 câu), thêm nhận diện câu bằng dấu kết câu/biên dữ liệu, cho câu co đồng tỷ lệ theo tải cả ba ngôn ngữ rồi đo overflow thật; từ/cụm giữ scale 1 và cộng đúng 5px. Áp qua component dùng chung cho Ôn tập, QR và preview Admin; không ảnh thì cụm chữ tự về giữa thẻ. | ☑ Fixed locally, chờ user smoke production — Codex 2026-07-27; Vitest 349/349, Playwright Chromium 37/37 + Mobile 37/37, build xanh, ảnh 360×800 đã kiểm tra. |
| `REVIEW-FRAME-7` | M22/M24 | (Codex tiếp quản phần Claude đang dở theo yêu cầu user 2026-07-27) Bố cục mặt trước ở trang Ôn tập và link QR public có cụm chữ cách xa ảnh, thứ tự/cấp độ chữ chưa đúng và Hán tự bị giãn theo pinyin. Đã chuyển thành **Hán tự liền mạch → pinyin → nghĩa**, đặt cụm chữ ngay trên ảnh gần tâm thẻ, áp thang cỡ **pinyin > nghĩa > Hán tự**; bổ sung đo hình học responsive cho cả hai bề mặt. | ☑ Fixed locally, chờ user smoke production — Codex 2026-07-27; Vitest 346/346, Playwright Chromium 35/35 + Mobile 35/35, ảnh 360×800 đã kiểm tra. |
| `REVIEW-FRAME-4` · `REVIEW-FRAME-5` · `REVIEW-FRAME-6` | M22/M24 | (Claude, **user phân tích tiếp 2026-07-25 trên ảnh máy thật**) 🔴 **`REVIEW-FRAME-4` — thẻ phải cuộn mới đọc hết một mặt:** gốc rễ là `FlashcardSizer` đo chiều cao bằng mặt CAO HƠN, nên mặt trước bị đẩy lệch khỏi vùng nhìn (*"phải lướt lên mới thấy pinyin và hán tự"*). Sửa: `FlashcardSurface fill` (thẻ = vùng thẻ) + mặt trước cho ảnh co + mặt sau thu cỡ chữ `FitText` (thu bằng `font-size`, KHÔNG `transform` — `transform` không đổi chiều cao layout). Đo 360×800: `fit-scale = 0.780`, hộp mặt sau `client = scroll = 522` ⇒ 4 khối thấy hết. 🔴 **`REVIEW-FRAME-5`:** bỏ HẲN xáo trộn / thứ tự gốc / phát tự động (`Q6`/`P16-T6` hết hiệu lực, đã ghi vào `docs/10` + `docs/08`, có bài ghim chiều phủ định) + bỏ `env(safe-area-inset-top)` cho khung trong dashboard (Zalo WebView báo ~30px dù không edge-to-edge) + nút mục lục `h-9`. 🔴 **`REVIEW-FRAME-6`:** tab Flashcard mở ra trang mở đầu module (CTA `Bắt đầu ôn thẻ`) + `FlashcardStartHint` (mũi tên ↓ động, ✕, "Không nhắc lại") — giải cả hai lo ngại ngược nhau của user. Đo sau sửa: lint/typecheck/build exit 0 · Vitest `349/349` · E2E `33/33` mỗi project · kiểm ngược `MIN_SCALE = 1` → đỏ đúng "mặt back còn phải cuộn". ⚠️ Lượt `mobile` đầu có 1 đỏ KHÔNG tái diễn (`không tràn ngang ở mobile-360`, bài đầu file, chạy nguội) — chi tiết đã mất, chưa kết luận nguyên nhân. | ⏳ Chờ Codex/agent khác xác minh độc lập — **Claude là người sửa, không tự ghi Verified** |
| `REVIEW-FRAME-1` · `REVIEW-FRAME-2` · `REVIEW-FRAME-3` | M22/M24 | (Claude, **user yêu cầu 2026-07-25**: *"áp dụng giao diện flashcard công khai từ mã QR cho module ôn tập… phải lướt lên lướt xuống nhiều để tương tác"*) Màn Ôn tập của học viên nay dùng **khung một-màn-hình** của trang QR, mặc định toàn màn hình, ✕ để thoát về dạng inline. Đo bản cũ ở 360×800: trang cao **1795px** trong khung nhìn 800px; nay **≤800px, không cuộn** và cả 12 nút user liệt kê đều trong khung nhìn. Hình học trích ra `flashcard-reader-frame.tsx` cho **cả hai** trình đọc cùng gọi (chép JSX = hình dạng `BUG_M10_01`); CSS `.fc-public` → `.fc-frame` chuyển về `globals.css`, xoá `public-flashcard.css`. Toàn màn hình dùng `fixed inset-0` + `html[data-flashcard-focus]`, cùng lối `data-exam-active`. Giữ nguyên ★/mục lục buổi/xáo trộn/phát tự động/hoạt ảnh chuyển trang. Đo sau sửa: lint/typecheck/build exit 0 · Vitest `350/350` · E2E `68/68` (chromium 34/34 · mobile 18/18 + 16/16) · kiểm ngược đỏ đúng `scrollHeight = 1795`. ⚠️ Một lượt E2E cho 31 đỏ GIẢ do chạy Vitest song song — chạy lại sạch 16/16 trong 30,5s; **đừng chạy song song khi xác minh**. Chi tiết: `docs/08-phase-plan.md` §Khung đọc thẻ MỘT MÀN HÌNH. | ⏳ Chờ Codex/agent khác xác minh độc lập — **Claude là người sửa, không tự ghi Verified** |
| `BUG-P17-002` · `BUG-P17-003` | M22 | (Claude fix, trang công khai `/t/<mã>` — **user báo kèm ảnh chụp máy thật 2026-07-25**) 🔴 **`BUG-P17-002` — mất hẳn nút mũi tên ▶ trên điện thoại:** `StudentAudioPlayer` không phải một nút mà là khối `flex-wrap` rộng tối thiểu ~390px và **không co được**, đặt cùng MỘT hàng `flex` với `[◀] [Lật thẻ] [▶]` thì phần dư bị `overflow-hidden` **cắt đứt** nút ▶. Đo thật ở 360px: mép phải nút ở `x = 488.1875`. Sửa: thanh điều khiển **hai hàng** + `density="compact"` mới cho trình phát (mặc định `comfortable` nên **màn học viên không đổi một pixel**). 🔴 **`BUG-P17-003` — thẻ 1 (trang mở đầu) trắng tinh:** `next/image fill` là `absolute` nên không đẩy chiều cao, mà trang này **cố ý** đặt `--fc-face-min-h: 0px` (sàn cứng làm vỡ máy màn ngắn) → mặt thẻ cao **`2px`** = đúng hai đường viền. **Không phải lỗi tải ảnh** (URL vẫn được ký). Sửa: `aspect-ratio: 4/5` + trần `55dvh` + `object-contain`, chỉ trong khung đọc thẻ (`.fc-public`, đợt 25 đổi tên thành `.fc-frame` trong `globals.css`). **Bài học về bài kiểm:** bài "không tràn ngang" ở 6 bề rộng vẫn xanh suốt vì `overflow-hidden` cắt phần tràn nên `scrollWidth == clientWidth` — phải đo **toạ độ của chính phần tử**. Đo sau sửa: lint/typecheck/build exit 0 · Vitest `348/348` · E2E `66/66` cả hai project · kiểm ngược 2/2 đỏ đúng hai con số `488.1875` và `2`. Bug report: `modules/M22-flashcards/06-bug-report.md`. | ⏳ Chờ Codex/agent khác xác minh độc lập — **Claude là người sửa, không tự ghi Verified** |
| `BUG-P16-001` | M22/M06 | (Codex fix trong lượt xác minh Phase 16) `seed.dev.sql` và E2E từng ghim UUID sinh động của Course `VCB-BANK`, nên `db:reset → db:seed:dev` đỏ FK và bằng chứng E2E chỉ tái lập trên DB cũ. Sửa bằng khóa nghiệp vụ `courses.code`, thêm static regression test. Sau sửa: reset→seed exit 0, UTF-8 đúng; `flashcard-responsive` Chromium `16/16` + Pixel 7 `16/16`. Bug report: `modules/M22-flashcards/06-bug-report.md`. | ⏳ Chờ Claude/agent khác xác minh độc lập — **Codex là người sửa, không tự ghi Verified** |
| UX-UIUX-M02-001 · UX-UIUX-M00-021…024 · UX-UIUX-M05-002 · UX-UIUX-M04-003 · UX-UIUX-M01-004 · UX-UIUX-M09-005…007 | M11 | (Claude fix, `P18-T2`…`P18-T14` — khu **Quản trị M01–M12**, **13 bề mặt × 6 bề rộng × 2 project**) 🔴 **`UX-UIUX-M02-001` — 6 bảng GIẤU MẤT DỮ LIỆU trên điện thoại**: bản `md:hidden` bỏ hẳn **email + người giám hộ** (Học viên), **điện thoại + chuyên môn** (Giáo viên), **học phí + số buổi** (Khóa học), **khai giảng** (Lớp), **mã + điện thoại** (Tài khoản) — quản trị viên dùng điện thoại **không có cách nào** đọc được; **không spec nào báo đỏ** vì mỗi bản đều 'đúng' theo tiêu chí của chính nó (mẫu `UX-UIUX-M25-010`), và đây cũng là nguyên nhân `admin-accounts.smoke` đỏ ở `P17-T5`. 🔴 **`UX-UIUX-M00-021` — tương phản tab 4.07:1** ở **tầng dùng chung** `ui/tabs.tsx` (`text-foreground/60`, mức `serious`); khu học viên không dính vì tự đè màu — **đã quét axe `/student/class` + `/student/results` TRƯỚC khi sửa để chứng minh** (0 vi phạm). 🔴 tràn ngang **127px** `/admin`, **193px** `classes/[id]`, **106px** `courses/[id]`, **93px** `reports`; ⚠️ **chẩn đoán đầu SAI** — rải `min-w-0` theo mẫu `DS-039` xong đo lại **vẫn tràn nguyên**, nguyên nhân thật là `div.flex.shrink-0.flex-wrap` rộng **516px trong khung 360px** (`shrink-0` + `flex-wrap` triệt tiêu nhau) và dải 4 tab rộng **450px**. 🔴 **`UX-UIUX-M09-005` — `/admin/reports` in THẲNG chuỗi ISO `2026-07-15`** ra màn hình, trái `D-12`; không ai thấy vì **seed không có hóa đơn nào**. 🔴 `scrollable-region-focusable` mức `serious`. 🔸 **`<h2>` = 0 trên 12/13 màn** + nhảy cấp `h1→h3`; ~200 chỗ chữ <14px; **không `<caption>` nào**, `0/4` `th` có `scope`; `<select>` viền **1.27:1** (bản chép thứ 7–8). ⚠️ **Ba lỗi tự gây, bắt trước khi giao**: `<dl>` sai cấu trúc (axe `serious`, 10 node); **ô định danh dính không đổi màu theo hàng — E2E 14/14 xanh vẫn không bắt được, chỉ lộ khi nhìn ảnh chụp**; chặng Tab vô nghĩa. ⚠️ **Ba bẫy đo của chính mình**: contrast tự tính **18.52:1** vs axe **4.07:1** (`getComputedStyle` trả màu **chưa trộn nền**), probe chỉ báo ruột SVG, và 'tràn' của con nằm **trong** vùng cuộn. Vitest **226/226** (+6, kiểm ngược bằng cách cài đặt sai → đỏ đúng như mong đợi); `admin-responsive` **14/14**; spec liên quan **14/14**. Không migration, không đổi query/action/RPC/RLS/route/phân quyền/validation/nhãn. | ⏳ Chờ Codex/user xác minh độc lập — **Claude là người sửa, không tự ghi Verified** |
| UX-UIUX-M13-010 · UX-UIUX-M14-020…022 · UX-UIUX-M00-019 · UX-UIUX-M18-008 | M11 | (Claude fix, `P17-T5` — quality gate liên module M13→M19, **13 bề mặt × 6 bề rộng**) 🔴 **Hai lỗi tràn ngang là MỘT nguyên nhân gốc:** grid item mặc định `min-width: auto` nên không co được dưới min-content — `/teacher` tràn **31px**@360, `/teacher/classes` tràn **70px**@360 và **40px**@390 (thẻ lớp đo được **414px** ở cả hai viewport, tức bị min-content ghim). Kiểm chứng **trong trình duyệt trước khi sửa**: đặt `min-width: 0` → tràn về **0px** cả hai màn. 🔴 dải **8 tab** `/teacher/classes/[id]` cuộn ngang mà `tabindex=null` và chỉ **1** phần tử Tab tới được bên trong — Radix dùng **roving tabindex** nên "bên trong có `<Link>`" không cứu được; đúng lỗi `UX-UIUX-M21-009` lặp lại ở phía giáo viên. 🔸 tên lớp bị `truncate` mất hậu tố phân biệt `(Lớp 02)`/`(Ban Giám đốc)` — **E2E 14/14 xanh vẫn không bắt được**, chỉ lộ khi nhìn ảnh chụp (bài học `UX-UIUX-M19-007`); đã khoá bằng assertion đo bề rộng thật. 🔴 **`UX-UIUX-M00-019` — 9 spec E2E ghim UUID hàng seed**: `seed.sql` insert `classes`/`students`/`enrollments` không chỉ định `id` → UUID sinh mới sau **mỗi `db reset`**, nên **mọi con số "E2E xanh" của các phiên trước chỉ tái lập được trên DB chưa reset** (cùng loại `UX-UIUX-M18-007`); sửa bằng cách tra theo khóa nghiệp vụ ổn định. ✅ `UX-UIUX-M18-008` đóng: quét lại toàn `src/` ra **32 `SelectTrigger`, 0 chỗ vô danh**. ⚠️ **Hai lần suýt báo động giả, cả hai là lỗi ĐO**: `h1=0` do đếm khi RSC còn stream, contrast 4.45:1 do quét axe giữa lúc dialog fade-in — nếu tin lượt đo đầu thì đã sửa nhầm token dùng chung toàn app. Không migration, không đổi query/action/RPC/RLS/route/phân quyền. | ⏳ Chờ Codex/user xác minh độc lập — **Claude là người sửa, không tự ghi Verified** |
| UX-UIUX-M18-001…007 · UX-UIUX-M19-001…007 | M11 | (Claude fix, `P17-T3` + `P17-T4`) **M18 Đánh giá & Ghi chú** — 🔴 `ClassPicker` là **combobox KHÔNG CÓ TÊN** (axe `select-name`, critical): `SelectTrigger` render `role="combobox"`, mà role này **không lấy tên từ nội dung** nên chữ hiển thị bên trong không thành accessible name; quét repo ra 32 `SelectTrigger`/**6 vô danh**, `ClassPicker` dùng ở 3 trang gồm cả M19 → sửa một chỗ sạch hai module. 🔴 `FieldError` thiếu `role="alert"`/`id`, không ô nhập nào có `aria-invalid`/`aria-describedby`. 🔴 mỗi bản đánh giá không có heading + cụm nút icon **trùng tên nhau**, kể cả nút Gửi không thu hồi được. 🔴 **dialog nói SAI hậu quả** — sửa bản đã gửi thì học viên thấy ngay nhưng UI ghi "Lưu form không gửi cho học viên"; **chỉ sửa câu chữ, không đổi luật nghiệp vụ**. 🔴 `evaluation.smoke` **hỏng sẵn từ trước** (dùng `page.once("dialog")` cho AlertDialog của Radix) nên nhánh Gửi **chưa từng chạy** — kiểm chứng bằng `git stash` là lỗi có sẵn. **M19 Báo cáo lớp** — cả trang chỉ có **một heading**; bảng 7 cột **vừa không cuộn được bằng bàn phím vừa không cuộn** (thiếu `tabIndex` + thiếu `min-width`, bị bóp còn ~51px/cột @360); thiếu `<caption>`/`scope`; số liệu can thiệp ở **12px**; thêm biểu đồ `AttendanceBars` (**không** thêm query/công thức/ngưỡng, **không** dùng `recharts`); nhãn "Cần chú ý" **bị cắt cụt** — lỗi tự gây, E2E 8/8 xanh vẫn không bắt được, chỉ lộ khi nhìn ảnh chụp. **Export/date-range của M19 ghi N/A có bằng chứng** (`DS-037`). E2E **16/16 + 16/16**, lượt chạy chung **38/38**, `evaluation.smoke` 2/2, `report.smoke` 2/2, a11y 2/2; lint/typecheck/build xanh. ⚠️ **Vitest 218–220/220 — chưa ổn định**, timeout 5s ở file không liên quan, chạy riêng đều xanh (`UX-UIUX-M19-008`). Không migration. | ⏳ Chờ Codex/user xác minh độc lập — **Claude là người sửa, không tự ghi Verified** |
| UX-UIUX-M17-001…007 + UX-UIUX-M00-018 | M11           | (Claude fix, `P17-T2`) Kiểm tra/Thi giáo viên: **giờ đóng thi lệch múi giờ** — `exam-dashboard.tsx:245`, đo Node cùng một `closes_at`: Berlin **14/8 19:30** vs VN **15/8 00:30**, lệch hẳn một ngày; **hai landmark `<main>` lồng nhau** ở `grading-workspace.tsx` (dùng chung, hỏng cả màn chấm Bài tập lẫn Thi — E2E đếm được 2); học viên đang chọn **chỉ báo bằng màu** → thêm `aria-current` + `role="img"`; nhóm lớp thành `<fieldset>/<legend>` + ô tick có focus ring; bản chép **thứ 6** của `<select>` → `NativeSelect`; `<ul>/<li>`, `text-sm`, `EmptyState`, token `--success`/`--warning` thay `emerald`/`amber` thô; gom logic nhóm theo lớp chép 2 bản + 5 unit test. **`UX-UIUX-M00-018`** (user duyệt): luật 44px cho nút icon chưa bao giờ áp được vì Radix `asChild` **ghi đè `data-slot`** — đổi selector sang `[data-size^="icon"]`. Ngoài kế hoạch: sửa nốt **1 chỗ `D-12` sót từ đợt 4** ở `exam-attempt.tsx` (màn thi học viên). E2E M17 **12/12** + M16 chạy lại **16/16** + a11y **2/2** + M23 **2/2**; Vitest 220/220; lint/typecheck/build xanh. | ⏳ Chờ Codex/user xác minh độc lập — **Claude là người sửa, không tự ghi Verified** |
| UX-UIUX-M16-001…006 | M11           | (Claude fix, `P17-T1`) Bài tập giáo viên: **hạn nộp lệch múi giờ** — `toLocaleString("vi-VN")` lấy múi giờ MÁY giáo viên (Berlin 15:05 vs VN 20:05 cho cùng một hạn), đổi sang `formatDateTime` theo `D-12`; ngân hàng câu hỏi **tràn ngang 67px** @360 do `shrink-0` khoá cụm badge ở 398px; **11 control không có nhãn gọi được** (8 form giao bài + 3 bộ lọc) + nhóm lớp thành `<fieldset>/<legend>`; gom chuỗi class `<select>` chép 6 chỗ thành `NativeSelect` (viền 1.27:1 → **3.39:1**); danh sách thành `<ul>/<li>`, meta `text-xs` → `text-sm`, `EmptyState`. **Giữ nguyên `<input type="checkbox">` gốc cho `class_ids`** vì gửi nhiều giá trị cùng tên là hành vi nghiệp vụ. E2E **14/14** (Chromium + Pixel 7) gồm một bài giao bài THẬT rồi đọc DB xác nhận `attempt_limit`; Vitest 209/209; lint/typecheck/build xanh; fixture tự dọn, 5 bảng đếm cuối = 0. | ⏳ Chờ Codex/user xác minh độc lập — **Claude là người sửa, không tự ghi Verified** |
| UX-UIUX-M21-009 · UX-UIUX-M25-010 | M21, M17 | (Claude fix, `P15-T9`) Soát liên module M20–M27 ở **sáu** bề rộng 360/390/430/768/1024/1280. Hai lỗi thật mà spec từng module không bắt được: (1) dải 7 tab `/student/class` cuộn ngang ở 360px **không focus được** → bàn phím không tới được ba tab cuối (ba dải tab học viên còn lại đã đúng từ trước, chỉ màn này sót); (2) ô số liệu bento chép **ba bản** và đã trôi khác nhau ở `tabular-nums` → gom vào `StudentStatCard` dùng chung, lấy hợp của cả ba. Không đổi query/action/RPC/RLS/route/phân quyền/công thức/nhãn, không migration. E2E liên module **10/10** (Chromium + Pixel 7); unit mới **5/5**; full Vitest **209/209** (60 file); lint/typecheck/build xanh. | ⏳ Chờ Codex/user xác minh độc lập — **Claude là người sửa, không tự ghi Verified** |
| UX-UIUX-M23-001…009 | M12           | (Codex fix, `P15-T4`) Thi học viên: summary/card/status semantic, phòng chờ ba bước, lượt thi đủ context/timer/live status/heading, wrapper kết quả nhất quán; giữ fullscreen/integrity/anti-leak/player/timer/save/submit/scoring/query/RLS. Target 11/11; Playwright Chromium + Pixel 7 xanh cho list/waiting/attempt/result ở 360/768/1280 + axe A/AA + không overflow; full Vitest 180/180, lint/typecheck/build xanh. Fixture local tự dọn và năm count cuối bằng 0.                 | ⏳ Chờ Claude/user xác minh độc lập audio/micro/fullscreen, integrity và submit end-to-end |
| UX-UIUX-M22-001…009 | M11           | (Codex fix, `P15-T3`) Bài tập học viên: list summary/tab/card, lượt làm đủ context/live status/heading, kết quả semantic + progressbar; giữ scoring/submission/anti-leak/player/query/RLS. Target 6/6; Playwright Chromium + Pixel 7 xanh cho list/attempt/result ở 360/768/1280 + axe A/AA + không overflow; full Vitest 179/179, lint/typecheck/build xanh. Fixture local tự dọn và count cuối bằng 0.                                                                                  | ⏳ Chờ Claude/user xác minh độc lập dữ liệu thật, audio/micro và submit end-to-end         |
| UX-UIUX-M21-001…008 | M21           | (Codex fix, `P15-T2`) `/student/class` có class identity banner, 7 tab journey có icon, section `<h2>` thật, metadata ≥14px, mobile stack và semantic palette student-only. Giữ read-only/query/route/RLS/công thức; không sửa shared calendar/material. Component 2/2; Playwright Chromium + Pixel 7 xanh, 360/768/1280 + axe A/AA + không overflow; full Vitest 176/176, lint/typecheck/build xanh.                                                                                     | ⏳ Chờ Claude/user xác minh độc lập hình ảnh, dữ liệu thật và đủ 7 tab                     |
| UX-UIUX-M20-001…005 | M17           | (Codex fix, `P15-T1`) Dashboard học viên chuyển sang Learning Journey Bento: hero buổi kế tiếp, KPI amber/cyan/coral qua token WCAG, heading thật, metadata ≥14px và mobile stack. Component 2/2; Playwright Chromium 1/1 ở 360/768/1280 + axe A/AA + không overflow; full Vitest 175/175, lint/typecheck/build xanh. Không đổi query/route/RLS/nghiệp vụ.                                                                                                                                | ⏳ Chờ Claude/user xác minh độc lập hình ảnh và dữ liệu thật                               |
| UX-M22-M24-001      | M11, M12, M22 | (Codex fix, `P14-T12`) Player audio học viên dùng chung cho audio nguồn ở lượt làm/kết quả Bài tập/Thi, Flashcard và Ôn câu sai: mặc định `1×`, đúng ba tốc độ `0.5×/0.75×/1×`, giữ cao độ nếu hỗ trợ, reset khi URL đổi; bản ghi Nói của học viên không có tốc độ. Component test mục tiêu 8/8, full Vitest 173/173, lint/typecheck/build xanh.                                                                                                                                          | ⏳ Chờ Claude/user smoke media thật, keyboard/touch và xác minh độc lập                    |
| UX-M22-003          | M22           | (Claude fix) Trang mở đầu có nút xóa (lưu trữ) như mọi trang khác trong màn admin flashcard. Migration 69: `archive_flashcard_page` bỏ chặn `session_cover` và không dồn thứ tự khi bỏ cover (trang từ vựng giữ `order_index > 0`); `reorder_flashcard_pages` chỉ bắt cover đứng đầu khi buổi còn cover, đánh số từ 1 khi thiếu cover. Publish vẫn bị trigger chặn tới khi thêm lại trang mở đầu.                                                                                         | ⏳ Chờ Codex/user xác minh độc lập trên UI thật                                            |
| UX-M22-002          | M22           | (Claude fix) Form thêm trang theo loại: trang mở đầu chỉ nhập 2 ảnh, trang từ vựng chỉ nhập từ/cụm từ + audio + 2 ảnh; bỏ ô mô tả mặt trước/sau (alt do server sinh). Reader học viên: bỏ vùng tối + nhãn mặt/từ trên thẻ, desktop hiện trọn ảnh (`object-contain`, cao 560px, mobile giữ nguyên), rời trang nào thì trang đó reset về mặt trước, audio là một nút mang đúng tiêu đề trang thay cho thanh `<audio controls>`. Migration 68 cho `audio_path` nullable + check theo `kind`. | ⏳ Chờ Codex/user xác minh độc lập trên desktop/mobile với media thật                      |
| UX-M22-001          | M22           | Thay animation chỉ đưa trang mới vào bằng hai nửa của một cú lật toàn bộ flashcard quanh tâm: phải→trái khi tiến, chiều ngược khi lùi; lật mặt dưới↔trên dùng state riêng theo từng page, giữ nguyên khi sang/lùi trang; có reduced-motion và component test.                                                                                                                                                                                                                             | ⏳ Chờ Claude/user xác minh hướng chuyển động trên desktop/mobile với media thật           |
| UX-M11-M12-001      | M11, M12      | Đồng bộ builder Bài tập/Thi: đánh dấu câu đã chọn theo câu gốc, bắt buộc nhập điểm, preview modal cuộn, tổng điểm giao bài lấy từ bộ; kỳ thi tick nhiều lớp qua RPC transaction; thay toàn bộ native confirm bằng dialog theo theme.                                                                                                                                                                                                                                                      | ⏳ Chờ Claude xác minh UI độc lập                                                          |
| UX-M11-M12-002      | M11, M12      | Nộp bài có loading + kiểm lỗi lưu cuối + toast + chuyển tab Đã nộp; preflight micro theo câu Nói; chế độ tập trung khi thi ẩn dashboard/cảnh báo rời trang; ngân hàng câu hỏi dùng thao tác Chỉnh sửa nhưng vẫn giữ version lịch sử.                                                                                                                                                                                                                                                      | ⏳ Chờ Claude xác minh UI và thiết bị độc lập                                              |
| UX-M11-M12-003      | M11, M12      | Màn chấm bỏ JSON/enum/thuật ngữ kỹ thuật; câu trống là Chưa chấm, cảnh báo sót và một nút lưu bulk atomic; delivery gọn theo lớp; kết quả học viên hiển thị nội dung dễ đọc; sửa header `microphone=(self)` và chẩn đoán policy.                                                                                                                                                                                                                                                          | ⏳ Chờ Claude xác minh UI, bulk save và micro trên bản deploy                              |
| UX-M11-M12-004      | M11, M12      | Thêm nút quay lại đúng danh sách ở kết quả học viên và màn chấm giáo viên; phân trang kẹp trang vượt giới hạn, giữ filter, không bọc Link trong nút disabled.                                                                                                                                                                                                                                                                                                                             | ⏳ Chờ Claude xác minh UI và URL `page=3` độc lập                                          |
| UX-M11-M12-005      | M11, M12      | Nút bắt đầu Bài tập/Thi dùng trạng thái pending chung: hiện spinner + nhãn đang mở, khóa nút chống bấm lặp cho tới khi tạo attempt và redirect.                                                                                                                                                                                                                                                                                                                                           | ⏳ Chờ Claude/user smoke độ trễ thật sau redeploy                                          |
| BUG-M11-M12-003     | M11, M12, M18 | Query preview bộ lấy `prompt_content` + `question_media`, tạo signed URL private 5 phút và truyền vào cùng renderer học viên.                                                                                                                                                                                                                                                                                                                                                             | ⏳ Chờ Claude xác minh MP3 thật ở preview bộ bài tập/bộ đề                                 |
| BUG-M11-004         | M11, M18      | Dừng thu thì tự upload; chuẩn hóa MIME Chrome `audio/webm;codecs=opus`; chặn nộp khi đang thu/tải/lỗi và cho retry. RPC/answer_media giữ nguyên, pgTAP 291/291.                                                                                                                                                                                                                                                                                                                           | ⏳ Chờ Claude xác minh Chrome/Safari/mobile và màn chấm                                    |
| BUG-M11-M12-005     | M11, M12, M18 | MP3/M4A của Question Bank upload thẳng browser → Storage bằng vé server ký, server kiểm path/MIME/size thật trước khi gắn version; tạo mới và chỉnh sửa dùng chung luồng, mở lại editor phát được audio hiện tại.                                                                                                                                                                                                                                                                         | ⏳ Chờ Claude/user smoke MP3 thật sau redeploy                                             |
| BUG-M11-M12-006     | M11, M12, M18 | Bản ghi Nói của học viên không còn đi qua Server Action 1 MB: Bài tập/Thi dùng signed direct upload chung, server kiểm owner/attempt/item/path/MIME/size rồi RPC gắn đáp án; bổ sung `SELECT answer_media` qua RLS để màn chấm ký URL được.                                                                                                                                                                                                                                               | ⏳ Chờ Claude/user smoke micro thật và màn chấm sau redeploy                               |
| BUG-M11-M12-007     | M11, M12, M18 | RLS metadata + Storage cho phép học viên đọc MP3 đề chỉ khi câu thuộc đúng lượt Bài tập/Thi đang mở của mình; lượt khác/học viên khác fail-closed. Migration 63–64 đã áp cloud.                                                                                                                                                                                                                                                                                                           | ⏳ Chờ Claude/user smoke tài khoản học viên trên bản deploy                                |
| BUG-M11-M12-008     | M11, M12, M18 | Audit đủ ma trận audio: pipeline chung ký audio đề + bản ghi Nói cho Bài tập/Thi; màn giáo viên chấm và kết quả học viên đều render hai loại. RLS mở đúng delivery giáo viên và kết quả đã công bố của chính học viên; migration 65 đã áp cloud.                                                                                                                                                                                                                                          | ⏳ Chờ Claude/user smoke đủ 6 bề mặt audio trên bản redeploy                               |
| PERF-M20-001        | M01, M02, M20 | Xác minh JWT request thường bằng `getClaims()`/ES256 thay vì gọi Auth server lặp lại; helper fail-closed, role + `is_active` vẫn đọc từ `profiles`, RLS giữ nguyên; `getUser()` chỉ còn ở reset mật khẩu cần Auth record mới nhất.                                                                                                                                                                                                                                                        | ⏳ Chờ Claude/user đo production trước/sau deploy                                          |
| BR-M10-M13-001      | M10, M13      | Thêm công thức thuần `max(0, 10 - absent_count × 0,5)`; hiện điểm `/10` ở dashboard/lịch học viên và các màn tiến độ giáo viên, vẫn giữ tỉ lệ chuyên cần riêng cho điều kiện hoàn thành khóa.                                                                                                                                                                                                                                                                                             | ⏳ Chờ Claude xác minh nghiệp vụ độc lập                                                   |
| UX-M08-005          | M08           | Dùng chung `SessionCalendar` ba chế độ Tối giản/Tuần/Tháng cho admin, tab Lịch/Buổi giáo viên và Lịch học học viên; hành động/badge thay đổi đúng vai trò.                                                                                                                                                                                                                                                                                                                                | ⏳ Chờ Claude xác minh UI responsive độc lập                                               |

### Đã xác minh độc lập

| Bug ID      | Module   | Fix của Codex                                                                                                                                                   | Xác minh của Claude                                                                                                                                                                                                                                                                                                                                                                                                                     | Trạng thái      |
| ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| BUG-M08-001 | M08      | `getSessionLog` fail-fast khi route param không phải UUID → `notFound()` thay vì gửi chuỗi rác xuống Postgres và trả 500.                                       | **(2026-07-14, phiên 18) Góc soi riêng, không chạy lại test của Codex.** Rủi ro thật của một guard **không phải** "URL rác còn 500" mà là **guard chặn nhầm đường đi đúng** — nên kiểm đủ 3 ca: (a) 4 URL rác (`khong-phai-uuid`, `123`, `../etc`) → **404**, không 500; (b) UUID **hợp lệ nhưng của lớp GV B** → vẫn **404** (guard không nới lỏng IDOR); (c) **REGRESSION**: buổi học của chính GV A → **200** và render đúng LOP-02. | ✅ **Verified** |
| BUG-M11-002 | M11      | `getSubmissionGradingBoard` fail-fast khi route param không phải UUID → `notFound()` thay vì 500.                                                               | **(2026-07-14, phiên 18)** Cùng bộ 3 ca như trên: URL rác → **404**; assignment của chính GV A → **200**, hiện đúng bảng chấm bài. Đường đi đúng không bị guard chặn nhầm.                                                                                                                                                                                                                                                              | ✅ **Verified** |
| BUG-M06-001 | M06, M18 | Upload tài liệu ở cấp khóa học chấp nhận `module_id`/`lesson_id` không được gửi; mở server action tài liệu cho teacher rồi để RLS khoanh course được phân công. | _(2026-07-14, phiên 14)_                                                                                                                                                                                                                                                                                                                                                                                                                | ✅ **Verified** |
| BUG-M11-001 | M11      | Trigger khởi tạo submission chuẩn hóa mọi user flow có `auth.uid()` (kể cả super admin), không chỉ role student.                                                | _(2026-07-14, phiên 14)_                                                                                                                                                                                                                                                                                                                                                                                                                | ✅ **Verified** |
| GIAOVU-UI-ACCOUNT-001 | M03/M04/M05 | Claude ẩn “Thêm giáo viên”, reset/khóa tài khoản giáo viên và cấp/reset tài khoản học viên khỏi giáo vụ, vẫn giữ sửa hồ sơ/lưu trữ. | **Codex 2026-08-03:** Chromium bằng tài khoản giáo vụ xác nhận UI đúng; Vitest mục tiêu 3/3 xanh. Kiểm ngược ép hai component bỏ qua `canManageAccounts` làm đỏ đúng **2/3**, khôi phục code thì **3/3** xanh lại. RLS/JWT đồng thời chặn INSERT/DELETE teacher, ghi profile người khác và tự nâng role. | ✅ **Verified (local)** |

> Chi tiết bằng chứng của `BUG-M06-001` và `BUG-M11-001`: xem `WORKLOG.md` phiên 14.

---

## Điểm rủi ro cao — QA phải soi kỹ (rút từ bug có thật ở POLYMIND APP)

| #    | Rủi ro                                                                                       | Module        | Bug tương ứng ở hệ cũ                                             |
| ---- | -------------------------------------------------------------------------------------------- | ------------- | ----------------------------------------------------------------- |
| R-1  | **Race condition ghi danh vượt sĩ số** — kiểm ở app thay vì `FOR UPDATE` trong transaction   | M09           | — (thiết kế mới chặn sẵn)                                         |
| R-2  | **Idempotency chỉ ở app-level** → bulk attendance / sinh buổi / receipt bị trùng khi gọi lại | M08, M10, M14 | `BUG_M09_01` (trả hoa hồng 2 lần vì thiếu unique index)           |
| R-3  | **Attribution sai** — `created_by`/`marked_by` lấy "user đầu tiên" thay vì actor thật        | M04, M10, M14 | `BUG_M06_01`, `BUG_M12_01`                                        |
| R-4  | **Fail-open trong hàm phân quyền** — nhánh `return true` mặc định                            | M02           | `CR-M14-3` (`MessagingPolicy.CanMessage` → "nhắn loạn xạ")        |
| R-5  | **Nhiều đường ghi cho cùng một hành động** → lệch trạng thái                                 | M14           | `BUG_M10_01` (3 đường set `Payment→Paid`)                         |
| R-6  | **Export bỏ qua filter đang chọn**                                                           | M16           | `BUG_M16_01`                                                      |
| R-7  | **Dữ liệu chưa publish bị lộ** cho học viên                                                  | M11, M12      | — (thiết kế mới cưỡng chế bằng RLS)                               |
| R-8  | **IDOR qua object_path / signed URL**                                                        | M18           | `OBS-M18-01/02/03`                                                |
| R-9  | **Teacher đọc được tuition/audit**                                                           | M14, M19      | `CR-M16-1`, `CR-M17-1` (KPI tài chính lộ cho role không được xem) |
| R-10 | **Service role dùng cho user flow** → vô hiệu hóa toàn bộ RLS                                | M02, M03      | — (luật cứng ở `AGENTS.md`)                                       |

---

## Cấu trúc hồ sơ mỗi module

Khi bắt đầu QA một module, tạo `docs/testing/modules/<ID>-<tên>/`:

```text
01-analysis.md            Phân tích scope + luồng + điểm rủi ro
02-business-flows.md      Luồng nghiệp vụ chi tiết
03-test-cases.md          Test case (gồm negative path + IDOR)
04-traceability.md        Ánh xạ requirement ↔ test case
05-automation-report.md   Test tự động: lệnh chạy + kết quả THẬT (pass/fail)
06-bug-report.md          Bug tìm được → chuyển Codex
07-fix-report.md          Codex ghi: sửa gì, file nào, test gì
08-verification-report.md Claude xác minh ĐỘC LẬP → Verified / Failed
```


## HYDRATION-PERF-1 (2026-10-14)

- Fix: sửa thời gian báo cáo B2C dùng múi giờ cố định và snapshot kỳ báo cáo; tách chuông thông báo khỏi đường chờ layout.
- Regression: Vitest SSR→hydrate qua giao năm, không có recoverable error; 761/761 toàn bộ test đạt, build/typecheck/lint exit0.
- Verification: Not Started — chờ xác minh độc lập và URL tái hiện #418 của user. Chưa xác nhận tốc độ dưới 2 giây; thiếu tài khoản/phiên đo PERF_USER/PERF_PASS.


## XKLD-CANDIDATES-1 — 2026-10-14

- Fix/Implementation: hoàn thành code local và SQL08 cloud; chưa xác minh độc lập.
- Automated checks: pgTAP24/24, Vitest774/774, lint/typecheck/build exit0. Edge production local: tạo/tìm/sửa, actor, chặn stale-write, retry không trùng, mobile không tràn, executive chỉ đọc, consultant bị chặn; 0 pageerror, fixture TEST được dọn.
- Verification: Not Started — chờ review độc lập. Chưa deploy online, chưa thử danh sách quy mô lớn hoặc tải đồng thời.


## XKLD-ORDERS-1 — 2026-10-14

- Implementation: thị trường/đơn hàng code local, SQL09 đã áp cloud, chưa phát hành web online.
- Automated: pgTAP31/31, Vitest785/785, lint/typecheck/build exit0. Edge production local: tạo/sửa market/order, ngừng market giữ đơn, lương/tiền tệ/kỳ, tìm kiếm, actor thật, chặn stale-update cả market/order, mobile không tràn, executive read-only, consultant denied;0pageerror. Hồ sơ thử riêng đã dọn.
- Verification: Not Started — chờ xác minh độc lập; chưa đo tải lớn/đồng thời.


## XKLD-PIPELINE-1 — 2026-10-14

- Implementation: board10 bước/popup liên kết/lịch sử, SQL10 cloud; chưa phát hành online.
- Automated: pgTAP43/43, Vitest794/794, lint/typecheck/build exit0. Edge production local bản cuối: đi đủ10 bước, chặn thiếu lớp/đơn, liên kết B2C/order, rollback có lý do,11 event thật, retry không đổi ngược bước, stale bị chặn, raw B2C vẫn kín/không enrollment tự sinh, mobile không tràn, executive chỉ xem, consultant denied;0pageerror. Fixtures ứng viên/đơn/lớp/history riêng đã dọn.
- UI refresh: server action revalidatePath cập nhật cùng response, không thêm router.refresh trùng ở popup pipeline. Hồ sơ/đơn thay đổi cũng invalidate pipeline.
- Verification: Not Started — chờ xác minh độc lập. Chưa đo tải lớn/đồng thời hoặc camera/tài liệu/hậu xuất cảnh chi tiết.


## XKLD-DOCUMENTS-1 — 2026-10-14

Codex Status: Implemented; Verification: Not Started (chờ QA độc lập). SQL11 cloud/history xác minh, pgTAP28/28. Vitest798/798, lint/typecheck/build exit0. Edge production local: create checklist/save dates/expiry/PDF upload/download, fake signature rejected, public URL/overwrite/delete denied; executive readonly/download, consultant/anonymous denied;390px không tràn,0pageerror. Fixtures/auth sessions thử đã dọn. Chưa commit/push/deploy; signature không thay antivirus/legal review.


## MODULE-SWITCHER-CLOSE-1 — 2026-10-14

Bug: chọn module đã chuyển trang nhưng popup vẫn mở vì layout dùng chung giữ Dialog. Codex Status: Fixed — DialogClose asChild trên cả3 Link; test layout giữ mounted, chọn từng module/đang sử dụng và mở lại. Verification: Not Started (chờ QA độc lập). Không đổi DB/quyền.

MODULE-SWITCHER-CLOSE-1 validation: lint/typecheck/build exit0, Vitest801/801 gồm3 regression. Chưa kiểm tra phiên admin thật; Verification vẫn Not Started.


## XKLD-FINANCE-1 — 2026-10-14

Codex Status: Implemented; Verification: Not Started (chờ QA độc lập). SQL12 cloud/history xác minh; pgTAP43/43 về RLS/projection/thu-hoàn-hủy/giới hạn/actor/retry/stale. Edge production local3106 tạo/sửa phí, thu tiền, hoàn cả2 chính sách, hủy hoàn, chi CTV/thu đối tác, lịch sử10 event actor thật, concurrent1 thu nhận/1 thu vượt từ chối. Staff chỉ debt/no raw tx/write, consultant denied; mobile390px không tràn,0pageerror, fixture dọn. Bản cuối3107 sau đổi invalidate page pattern đã chạy lại đủ luồng đạt; lint/typecheck/build exit0, Vitest805/805. Verification vẫn Not Started, chưa commit/push/deploy.


## B2C-CLASS-DETAIL-1 — 2026-10-14

Bug: con mắt trong danh sách lớp B2C là span, chưa mở chi tiết. Codex Status: Fixed — tên lớp và mắt là button mở dialog, thông tin lớp/roster lọc đúng classCode, search/page20/empty state. Regression mở từ2 nút, không lẫn học viên lớp khác, search reset pagination. Verification: Not Started (chờ QA độc lập). Không DB hoặc đổi quyền.

B2C-CLASS-DETAIL-1 validation: lint/typecheck/build exit0, Vitest807/807 gồm2 regression. Chưa kiểm tra trực quan manager thật; Verification vẫn Not Started.


## B2C-CLASS-WORKSPACE-1 — 2026-10-14

Codex Status: Implemented; Verification: Not Started (chờ QA độc lập). SQL13 cloud/history xác minh, pgTAP40/40 (RLS/manager/roster class/attendance/comments/tuition/retry/stale/future/history). Vitest811/811, build exit0. Edge production cuối3112 temporary academic_manager/lớp fixture: mở từ popup5 tabs, thêm lịch, điểm danh present→late, nhận xét theo buổi, gói/phiếu thu1m-400k=600k, history4actor, mirrorpayroll1, cross-class/anonymous deny,390px không tràn,0pageerror; fixtures/account dọn sạch. Lint/typecheck/build exit0. Verification vẫn Not Started. Không mở quyền teacher/XKLĐ, không tự trừ học phí hoặc thay tiền công.


## B2C-TUITION-CARD-POPUPS — 2026-10-17

Bug:3thẻ tiền chỉ là div, click không mở danh sách. Codex Status: Fixed — đổi button và popup đúng nhóm/tìm/page20/empty/gói-phiếu thu, giữ bảng ngoài và popup cần xử lý. Verification: Not Started (chờ QA độc lập). Không API/DB/quyền mới.
# B2C-PARENT-NPS-ERROR-1 — 2026-11-03

- Codex Status: Fixed — chờ xác minh độc lập.
- Production `/admin/b2c/nps` lỗi Server Components: RPC lỗi SQL42803 tại GROUP BY phụ huynh. Migration `20261103000001` đã áp cloud và exact-history khớp; request mặc định authenticated thành công, 59/59 pgTAP rollback đạt. Không đổi dữ liệu thật.
- QA: mở trang bằng tài khoản quản lý, kiểm tra danh sách khảo sát hiện bình thường; không gửi phản hồi thật để thử.
## B2C-TEACHER-WORK-HISTORY-1 — 2026-12-17

- Codex đã sửa điều hướng giữa Đăng ký ca và Công của tôi. Đổi tháng giữ chế độ xem. Lịch buổi dạy chỉ đọc.
- Kiểm tra tự động tập trung đạt 8/8. Chờ QA độc lập trên tài khoản giáo viên.

### Bố cục Công của tôi

- Kiểm tra trên điện thoại bằng tài khoản giáo viên: chuyển tháng, chọn ngày, mở buổi dạy, kiểm tra ảnh và vị trí nếu có, rồi quay về Đăng ký ca.
- Kiểm thử UI kiểm tra chi tiết giờ vào chỉ hiện sau khi mở buổi và ngày trống có thông báo riêng.

### Đồng bộ ca làm vào Công của tôi

- Kiểm thử ca 08:00–12:00, check-in lúc 08:24:43 và chưa check-out. Ca hiện trong lịch cùng nhãn Trễ 24 phút. Mở ca xem giờ vào và ảnh; lịch sử buổi dạy vẫn xem được.
- Chờ QA tài khoản giáo viên trên môi trường phát hành.

### Đăng ký ca theo tuần hoặc nhiều ngày

- Kiểm thử chọn tuần với 5 ngày làm, xem tổng 20 giờ, lưu 4 ngày và thử lại đúng ngày bị lỗi. Server vẫn kiểm tra từng ca theo quyền, thời hạn và khung giờ đã đăng ký.
- QA trên điện thoại: chuyển giữa ba hình thức, đối chiếu Ca hôm nay khi chọn một tháng khác, chụp ảnh mới và kiểm tra nút Check-out.
- Kiểm thử thứ tự lịch ca đã đăng ký xác nhận ngày 16/12 xuất hiện trước 19/12.
- QA Safari iPhone: ô chọn tháng và nút Xem tháng cùng chiều cao, ô Ngày làm và Ca làm nằm gọn trong hai cột, bấm vào ngày vẫn mở bộ chọn gốc.
### Quản trị ca làm theo giáo viên

- Kiểm tra bảng chỉ tải chi tiết và ảnh sau khi chọn giáo viên. Tạo ca quá khứ với giờ thực tế, sửa lịch, thử ca trùng và xóa mềm có lý do. Kiểm tra tổng công và quyền giáo viên bị từ chối khi gọi RPC quản trị.
### Chấm công B2C dạng danh sách và Excel

- Chọn giáo viên, chuyển qua lại giữa thẻ và bảng. Xuất Excel theo tháng, kiểm tra số liệu ở hai sheet và xác nhận giáo viên không có quyền tải báo cáo quản trị.
### Quyền quản lý ca của Cô Thy và Cô Lê

- Production đã xác nhận đúng hai tài khoản có quyền đọc ca toàn trung tâm và danh sách giáo viên. Sau phát hành, kiểm menu, sửa/xóa và tải Excel. Kiểm tra giáo viên thường bị từ chối.
