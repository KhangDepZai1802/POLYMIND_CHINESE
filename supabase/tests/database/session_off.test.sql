-- =============================================================================
-- Báo cáo sau buổi dạy (`TEACHER-REPORT-1`, `D-43`)
--
-- Bài kiểm ở đây canh đúng những vế mà `D-43` nói là KHÔNG được nới. Mỗi bài
-- đều gọi thẳng RPC / SQL, tức là đi vòng qua toàn bộ giao diện — nếu chốt chặn
-- chỉ nằm ở React thì các bài dưới đây đỏ.
-- =============================================================================

begin;

create extension if not exists pgtap with schema extensions;

select no_plan();

-- --- Dữ liệu nền -------------------------------------------------------------

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
)
values
  ('00000000-0000-0000-0000-000000000000', '90000000-0000-0000-0000-000000000001',
   'authenticated', 'authenticated', 'gv.baocao@polymind.test', '', now(), now(), now(),
   '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '90000000-0000-0000-0000-000000000002',
   'authenticated', 'authenticated', 'gv.lopkhac@polymind.test', '', now(), now(), now(),
   '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '90000000-0000-0000-0000-000000000003',
   'authenticated', 'authenticated', 'hv.baocao@polymind.test', '', now(), now(), now(),
   '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '90000000-0000-0000-0000-000000000004',
   'authenticated', 'authenticated', 'giaovu.baocao@polymind.test', '', now(), now(), now(),
   '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, '', '', '', '', '', '', '', '');

insert into public.profiles (id, role, full_name, email)
values
  ('90000000-0000-0000-0000-000000000001', 'teacher', 'Giáo viên báo cáo', 'gv.baocao@polymind.test'),
  ('90000000-0000-0000-0000-000000000002', 'teacher', 'Giáo viên lớp khác', 'gv.lopkhac@polymind.test'),
  ('90000000-0000-0000-0000-000000000003', 'student', 'Học viên tò mò', 'hv.baocao@polymind.test'),
  ('90000000-0000-0000-0000-000000000004', 'academic_manager', 'Giáo vụ', 'giaovu.baocao@polymind.test');

insert into public.teachers (id, user_id, teacher_code)
values
  ('91000000-0000-0000-0000-000000000001', '90000000-0000-0000-0000-000000000001', 'GV-BC-1'),
  ('91000000-0000-0000-0000-000000000002', '90000000-0000-0000-0000-000000000002', 'GV-BC-2');

insert into public.courses (id, code, title, course_type, status)
values ('92000000-0000-0000-0000-000000000001', 'TEST-BAOCAO', 'Khóa kiểm tra báo cáo', 'custom', 'active');

insert into public.course_modules (id, course_id, title, order_index)
values ('93000000-0000-0000-0000-000000000001', '92000000-0000-0000-0000-000000000001', 'Chương 1', 1);

insert into public.lessons (id, module_id, title, order_index)
values ('94000000-0000-0000-0000-000000000001', '93000000-0000-0000-0000-000000000001', 'Bài 1', 1);

insert into public.classes (
  id, code, course_id, name, capacity, planned_session_count,
  session_duration_minutes, start_date, delivery_mode, status
)
values
  -- `planned` chứ không `active`: DB đòi lớp phải có giáo viên phụ trách trước
  -- khi kích hoạt, mà `class_teachers` chỉ được chèn ở câu ngay bên dưới.
  ('95000000-0000-0000-0000-000000000001', 'TEST-BC-01', '92000000-0000-0000-0000-000000000001',
   'Lớp báo cáo', 10, 10, 90, date '2026-08-01', 'offline', 'planned'),
  ('95000000-0000-0000-0000-000000000002', 'TEST-BC-02', '92000000-0000-0000-0000-000000000001',
   'Lớp của giáo viên khác', 10, 10, 90, date '2026-08-01', 'offline', 'planned');

insert into public.class_teachers (class_id, teacher_id)
values
  ('95000000-0000-0000-0000-000000000001', '91000000-0000-0000-0000-000000000001'),
  ('95000000-0000-0000-0000-000000000002', '91000000-0000-0000-0000-000000000002');

insert into public.students (id, student_code, full_name, user_id)
values
  ('96000000-0000-0000-0000-000000000001', 'HV-BC-1', 'Học viên A', '90000000-0000-0000-0000-000000000003'),
  ('96000000-0000-0000-0000-000000000002', 'HV-BC-2', 'Học viên B', null);

insert into public.enrollments (id, student_id, class_id, status)
values
  ('97000000-0000-0000-0000-000000000001', '96000000-0000-0000-0000-000000000001',
   '95000000-0000-0000-0000-000000000001', 'active'),
  ('97000000-0000-0000-0000-000000000002', '96000000-0000-0000-0000-000000000002',
   '95000000-0000-0000-0000-000000000001', 'active');

insert into public.class_sessions (id, class_id, session_number, starts_at, ends_at, lesson_id, lesson_log)
values
  ('98000000-0000-0000-0000-000000000001', '95000000-0000-0000-0000-000000000001', 1,
   timestamptz '2026-08-04 11:00:00+00', timestamptz '2026-08-04 12:30:00+00',
   '94000000-0000-0000-0000-000000000001', 'Nội dung thực dạy'),
  ('98000000-0000-0000-0000-000000000002', '95000000-0000-0000-0000-000000000002', 1,
   timestamptz '2026-08-04 11:00:00+00', timestamptz '2026-08-04 12:30:00+00', null, null);

-- =============================================================================
-- 1. Giáo viên đúng lớp lưu được nháp
-- =============================================================================

-- The original report fixtures above are isolated by this transaction.
set local role authenticated;
set local request.jwt.claims = '{"sub":"90000000-0000-0000-0000-000000000002","role":"authenticated"}';
select throws_ok($$select public.report_session_off('98000000-0000-0000-0000-000000000001','Lớp nghỉ',now())$$,
 'P0001','Không có quyền báo nghỉ cho buổi học này','Other teacher denied');
set local request.jwt.claims = '{"sub":"90000000-0000-0000-0000-000000000003","role":"authenticated"}';
select throws_ok($$select public.report_session_off('98000000-0000-0000-0000-000000000001','Lớp nghỉ',now())$$,
 'P0001','Không có quyền báo nghỉ cho buổi học này','Student denied');
set local request.jwt.claims = '{"sub":"90000000-0000-0000-0000-000000000001","role":"authenticated"}';
select throws_ok($$select public.report_session_off('98000000-0000-0000-0000-000000000001','  ',now())$$,
 'P0001','Nhập lý do nghỉ từ 1 đến 2000 ký tự','Reason required');
select throws_ok($$select public.report_session_off('98000000-0000-0000-0000-000000000001','Lớp nghỉ','2000-01-01')$$,
 'P0001','Buổi học vừa thay đổi. Vui lòng tải lại trước khi báo nghỉ','Stale form denied');
select is((select status::text from public.class_sessions where id='98000000-0000-0000-0000-000000000001'),'scheduled','Rejected request does not cancel');
select public.save_session_report('98000000-0000-0000-0000-000000000001','{"topic":"Bản nháp giữ lại","confirmed":true}','[]');
select lives_ok($$select public.report_session_off('98000000-0000-0000-0000-000000000001','Ngân hàng báo nghỉ',
 (select updated_at from public.class_sessions where id='98000000-0000-0000-0000-000000000001'))$$,'Off does not require attendance or 9 teaching sections');
select is((select status::text from public.class_sessions where id='98000000-0000-0000-0000-000000000001'),'cancelled','Session cancelled');
select is((select outcome from public.session_reports where session_id='98000000-0000-0000-0000-000000000001'),'off','Explicit off outcome');
select is((select status::text from public.session_reports where session_id='98000000-0000-0000-0000-000000000001'),'submitted','Off report in submitted history');
select is((select topic from public.session_reports where session_id='98000000-0000-0000-0000-000000000001'),'Bản nháp giữ lại','Preserve draft content');
select is((select off_recorded_by from public.session_reports where session_id='98000000-0000-0000-0000-000000000001'),'90000000-0000-0000-0000-000000000001'::uuid,'Real actor');
select is((select completed_at from public.class_sessions where id='98000000-0000-0000-0000-000000000001'),null,'No completed timestamp');
select is((select count(*)::int from public.attendance_records where session_id='98000000-0000-0000-0000-000000000001'),0,'No invented attendance');
select is((select lesson_log from public.class_sessions where id='98000000-0000-0000-0000-000000000001'),'Nội dung thực dạy','Preserve lesson log');
select is((select count(*)::int from public.lesson_progress where enrollment_id in ('97000000-0000-0000-0000-000000000001','97000000-0000-0000-0000-000000000002') and status='completed'),0,'Off does not complete lesson progress');
select is((select total_sessions from public.v_student_attendance_summary where enrollment_id='97000000-0000-0000-0000-000000000001'),0::bigint,'Off excluded from attendance denominator');
select lives_ok($$select public.report_session_off('98000000-0000-0000-0000-000000000001','Ngân hàng báo nghỉ','2000-01-01')$$,'Retry idempotent despite expired token');
select is((select count(*)::int from public.session_reports where session_id='98000000-0000-0000-0000-000000000001'),1,'No duplicate reports');
select throws_ok($$select public.report_session_off('98000000-0000-0000-0000-000000000001','Lý do khác',now())$$,
 'P0001','Buổi đã báo nghỉ với lý do khác. Vui lòng tải lại','Retry cannot overwrite reason');
select throws_ok($$select public.save_session_report('98000000-0000-0000-0000-000000000001','{}','[]')$$,
 'P0001',null,'Late teaching draft rejected');
reset role;
select is((select count(*)::int from public.audit_logs where resource_id='98000000-0000-0000-0000-000000000001' and action='session.report_off'),1,'One audit event for retries');
select throws_ok($$update public.class_sessions set status='completed' where id='98000000-0000-0000-0000-000000000001'$$,
 'P0001',null,'Even direct status update cannot complete an off report');
select throws_ok($$update public.class_sessions set status='scheduled' where id='98000000-0000-0000-0000-000000000001'$$,
 'P0001',null,'Cannot reopen an off report');
select throws_ok($$delete from public.class_sessions where id='98000000-0000-0000-0000-000000000001'$$,
 'P0001',null,'Cannot cascade delete off history');
select throws_ok($$update public.session_reports set outcome='taught',off_reason=null,off_recorded_at=null,off_recorded_by=null where session_id='98000000-0000-0000-0000-000000000001'$$,
 'P0001',null,'Cannot overwrite off with taught');
-- A second session with no prior report can also be reported off.
set local role authenticated;
set local request.jwt.claims = '{"sub":"90000000-0000-0000-0000-000000000002","role":"authenticated"}';
select lives_ok($$select public.report_session_off('98000000-0000-0000-0000-000000000002','Không mở lớp',
 (select updated_at from public.class_sessions where id='98000000-0000-0000-0000-000000000002'))$$,'Create off report without draft or roster');
reset role;
select is((select count(*)::int from public.session_reports where outcome='off' and class_id in ('95000000-0000-0000-0000-000000000001','95000000-0000-0000-0000-000000000002')),2,'Both reports retained');
select throws_ok($$delete from public.session_reports where session_id='98000000-0000-0000-0000-000000000001'$$,
 'P0001','Không thể xóa lịch sử báo nghỉ','Cannot delete report to bypass session guard');
set local request.jwt.claims = '{}';
set local role service_role;
update public.profiles set is_active=false where id='90000000-0000-0000-0000-000000000002';
set local role authenticated;
set local request.jwt.claims = '{"sub":"90000000-0000-0000-0000-000000000002","role":"authenticated"}';
select throws_ok($$select public.report_session_off('98000000-0000-0000-0000-000000000002','Không mở lớp',now())$$,
 'P0001','Cần đăng nhập bằng tài khoản đang hoạt động','Inactive teacher cannot even retry');
reset role;
select * from finish();
rollback;
