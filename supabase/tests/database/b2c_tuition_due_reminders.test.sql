begin;
create extension if not exists pgtap with schema extensions;
select no_plan();
-- Mọi dữ liệu thử đều được rollback. Dữ liệu sẵn có bị đóng để số đếm ổn định.
update public.b2c_classes set status = 'completed' where status = 'active';
insert into auth.users(id) values
 ('de250001-0000-4000-8000-000000000001'), ('de250001-0000-4000-8000-000000000002'),
 ('de250001-0000-4000-8000-000000000003');
insert into public.profiles(id, role, full_name, is_active) values
 ('de250001-0000-4000-8000-000000000001', 'super_admin', 'TEST DUE ADMIN', true),
 ('de250001-0000-4000-8000-000000000002', 'teacher', 'TEST DUE TUITION TEACHER', true),
 ('de250001-0000-4000-8000-000000000003', 'teacher', 'TEST DUE PLAIN TEACHER', true);
insert into public.teachers(id, user_id) values
 ('de250001-0000-4000-8000-000000000012', 'de250001-0000-4000-8000-000000000002'),
 ('de250001-0000-4000-8000-000000000013', 'de250001-0000-4000-8000-000000000003');
insert into public.b2c_teachers(id, full_name, source_teacher_id) values
 ('de250001-0000-4000-8000-000000000022', 'TEST DUE TUITION TEACHER', 'de250001-0000-4000-8000-000000000012'),
 ('de250001-0000-4000-8000-000000000023', 'TEST DUE PLAIN TEACHER', 'de250001-0000-4000-8000-000000000013');
insert into public.b2c_teacher_permissions(teacher_id, permissions, updated_by) values
 ('de250001-0000-4000-8000-000000000022',
  array['view_classes','view_students','view_tuition','edit_tuition','collect_tuition','manage_center_tuition'],
  'de250001-0000-4000-8000-000000000001');
insert into public.b2c_classes(id, name, program_slug, teacher_name, status, teacher_id) values
 ('de250001-0000-4000-8000-000000000031', 'TEST DUE A', 'tieng-anh', 'TEST DUE TUITION TEACHER', 'active', 'de250001-0000-4000-8000-000000000022'),
 ('de250001-0000-4000-8000-000000000032', 'TEST DUE B', 'tieng-anh', '', 'active', null),
 ('de250001-0000-4000-8000-000000000033', 'TEST DUE CLOSED', 'tieng-anh', '', 'completed', null);
insert into public.b2c_students(id, source_key, full_name)
select ('de250001-0000-4000-8000-0000000001' || lpad(n::text, 2, '0'))::uuid, 'TEST-DUE-' || n, 'TEST DUE ' || n
from generate_series(1, 7) n;
-- 2030-01-10 là hôm nay: 1 quá hạn (và sắp hạn ở lớp B), 2 hôm nay, 3 đúng 7 ngày,
-- 4 ngoài 7 ngày, 5 thiếu ngày, 6 lớp đã đóng, 7 bảo lưu.
insert into public.b2c_enrollments(id, source_key, class_id, student_id, status, tuition_end_date) values
 ('de250001-0000-4000-8000-000000000201', 'TEST-DUE-1A', 'de250001-0000-4000-8000-000000000031', 'de250001-0000-4000-8000-000000000101', 'studying', '2030-01-01'),
 ('de250001-0000-4000-8000-000000000208', 'TEST-DUE-1B', 'de250001-0000-4000-8000-000000000032', 'de250001-0000-4000-8000-000000000101', 'studying', '2030-01-12'),
 ('de250001-0000-4000-8000-000000000202', 'TEST-DUE-2', 'de250001-0000-4000-8000-000000000031', 'de250001-0000-4000-8000-000000000102', 'overdue', '2030-01-10'),
 ('de250001-0000-4000-8000-000000000203', 'TEST-DUE-3', 'de250001-0000-4000-8000-000000000031', 'de250001-0000-4000-8000-000000000103', 'awaiting_renewal', '2030-01-17'),
 ('de250001-0000-4000-8000-000000000204', 'TEST-DUE-4', 'de250001-0000-4000-8000-000000000031', 'de250001-0000-4000-8000-000000000104', 'studying', '2030-01-18'),
 ('de250001-0000-4000-8000-000000000205', 'TEST-DUE-5', 'de250001-0000-4000-8000-000000000031', 'de250001-0000-4000-8000-000000000105', 'studying', null),
 ('de250001-0000-4000-8000-000000000206', 'TEST-DUE-6', 'de250001-0000-4000-8000-000000000033', 'de250001-0000-4000-8000-000000000106', 'studying', '2030-01-10'),
 ('de250001-0000-4000-8000-000000000207', 'TEST-DUE-7', 'de250001-0000-4000-8000-000000000031', 'de250001-0000-4000-8000-000000000107', 'on_hold', '2030-01-10');

select is((select schedule from cron.job where jobname = 'b2c-tuition-reminders'), '5 * * * *', 'Kiểm mỗi giờ');
select ok(not has_function_privilege('authenticated', 'app.run_b2c_tuition_reminders(timestamptz)', 'EXECUTE'), 'Người dùng không tự chạy được lời nhắc');
-- 17:30 UTC ngày 09 đã là ngày 10 ở Việt Nam.
select ok(app.run_b2c_tuition_reminders('2030-01-09 17:30+00') >= 6, 'Gửi cho quản lý và giáo viên phụ trách');
select is((select string_agg(title, ' | ' order by title collate "C") from public.notifications where user_id = 'de250001-0000-4000-8000-000000000001'),
 'TEST DUE 1 sắp đến hạn học phí | TEST DUE 2 đến hạn học phí hôm nay | TEST DUE 3 sắp đến hạn học phí',
 'Báo riêng từng học viên; bỏ quá hạn cũ, ngoài 7 ngày, thiếu ngày, lớp đóng, bảo lưu');
select is((select body from public.notifications where user_id = 'de250001-0000-4000-8000-000000000001' and title like 'TEST DUE 3 %'),
 'Lớp TEST DUE A · Hết học phí ngày 17/01/2030.', 'Nêu lớp và ngày hết học phí');
select is((select count(distinct link)::text || max(link) from public.notifications where user_id = 'de250001-0000-4000-8000-000000000001'),
 '1/admin/b2c/today?group=tuition', 'Quản lý mở Việc hôm nay');
select is((select count(*)::text || max(link) from public.notifications where user_id = 'de250001-0000-4000-8000-000000000002'),
 '3/teacher/tuition?status=due', 'Giáo viên phụ trách mở trang học phí');
select is((select count(*)::integer from public.notifications where user_id = 'de250001-0000-4000-8000-000000000003'),
 0, 'Giáo viên không có quyền học phí trung tâm không nhận');
select is(app.run_b2c_tuition_reminders('2030-01-10 05:00+00'), 0, 'Chạy lại không gửi trùng');
select ok(app.run_b2c_tuition_reminders('2030-01-11 00:00+00') > 0, 'Học viên mới vào mốc 7 ngày được báo');
select is((select count(*)::integer from public.notifications where user_id = 'de250001-0000-4000-8000-000000000001'), 4, 'Người đã báo không bị nhắc lại hằng ngày');
select app.run_b2c_tuition_reminders('2030-01-17 00:00+00');
select is((select count(*)::integer from public.notifications where user_id = 'de250001-0000-4000-8000-000000000001' and title like 'TEST DUE 3 %'), 2, 'Đến hạn thì báo thêm một lần');
update public.b2c_enrollments set tuition_end_date = '2030-03-01' where id = 'de250001-0000-4000-8000-000000000203';
select app.run_b2c_tuition_reminders('2030-02-25 00:00+00');
select is((select count(*)::integer from public.notifications where user_id = 'de250001-0000-4000-8000-000000000001' and title like 'TEST DUE 3 %'), 3, 'Dời hạn thì mốc mới được báo lại');

select set_config('request.jwt.claims', '{"sub":"de250001-0000-4000-8000-000000000002","role":"authenticated"}', true);
set local role authenticated;
select set_config('test.p1', public.save_b2c_tuition_package_amounts(
 'de250001-0000-4000-8000-000000000201', 10, 100, 0, '', '', null, 0, null)::text, true);
select throws_ok($$select public.start_b2c_tuition_period_with_end_date('de250001-0000-4000-8000-000000000201',
 current_setting('test.p1')::uuid, 'de250001-0000-4000-8000-000000000301', 10, 100, 0, '', 'Đợt mới', 1000, 0, null, null)$$,
 '22023', null, 'Bắt buộc có ngày hết học phí mới');
select throws_ok($$select public.start_b2c_tuition_period_with_end_date('de250001-0000-4000-8000-000000000201',
 current_setting('test.p1')::uuid, 'de250001-0000-4000-8000-000000000301', 10, 100, 0, '', 'Đợt mới', 999, 0, null, '2030-06-01')$$,
 '40001', null, 'Số dư cũ không tạo đợt mới');
select set_config('test.p2', public.start_b2c_tuition_period_with_end_date('de250001-0000-4000-8000-000000000201',
 current_setting('test.p1')::uuid, 'de250001-0000-4000-8000-000000000301', 10, 100, 0, '', 'Đợt mới', 1000, 0, null, '2030-06-01')::text, true);
select is(public.start_b2c_tuition_period_with_end_date('de250001-0000-4000-8000-000000000201',
 current_setting('test.p1')::uuid, 'de250001-0000-4000-8000-000000000301', 10, 100, 0, '', 'Đợt mới', 1000, 0, null, '2030-06-01')::text,
 current_setting('test.p2'), 'Gửi lại cùng yêu cầu không tạo thêm đợt');
select throws_ok($$select public.start_b2c_tuition_period_with_end_date('de250001-0000-4000-8000-000000000201',
 current_setting('test.p1')::uuid, 'de250001-0000-4000-8000-000000000301', 10, 100, 0, '', 'Đợt mới', 1000, 0, null, '2030-07-01')$$,
 '40001', null, 'Gửi lại với ngày khác không âm thầm bỏ qua');
select is((select r->>'class_status' from jsonb_array_elements(
 public.read_center_b2c_tuition_period_page('TEST DUE 6', 0)->'rows') r), 'completed', 'Trang học phí nhận trạng thái lớp');
select set_config('request.jwt.claims', '{"sub":"de250001-0000-4000-8000-000000000003","role":"authenticated"}', true);
select throws_ok($$select public.start_b2c_tuition_period_with_end_date('de250001-0000-4000-8000-000000000201',
 current_setting('test.p2')::uuid, gen_random_uuid(), 10, 100, 0, '', 'Đợt mới', 1000, 0, null, '2030-08-01')$$,
 '42501', null, 'Giáo viên không có quyền bị chặn');
reset role;
select is((select tuition_end_date from public.b2c_enrollments where id = 'de250001-0000-4000-8000-000000000201'),
 '2030-06-01'::date, 'Hạn học phí dời cùng lúc với đợt mới');
select * from finish();
rollback;
