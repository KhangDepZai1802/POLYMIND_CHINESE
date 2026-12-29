begin;
create extension if not exists pgtap with schema extensions;
select no_plan();
insert into auth.users(id) values
 ('dc291231-0000-4000-8000-000000000001'),('dc291231-0000-4000-8000-000000000002');
insert into public.profiles(id,role,full_name,is_active) values
 ('dc291231-0000-4000-8000-000000000001','super_admin','HIDE ADMIN',true),
 ('dc291231-0000-4000-8000-000000000002','teacher','HIDE TEACHER',true);
insert into public.teachers(id,user_id) values
 ('dc291231-0000-4000-8000-000000000003','dc291231-0000-4000-8000-000000000002');
insert into public.b2c_teachers(id,full_name,source_teacher_id) values
 ('dc291231-0000-4000-8000-000000000004','HIDE TEACHER','dc291231-0000-4000-8000-000000000003');
insert into public.b2c_classes(id,name,program_slug,teacher_name,teacher_id) values
 ('dc291231-0000-4000-8000-000000000005','HIDE CLASS','tieng-anh','HIDE TEACHER','dc291231-0000-4000-8000-000000000004'),
 ('dc291231-0000-4000-8000-000000000006','SHOW CLASS','tieng-anh','',null);
insert into public.b2c_students(id,source_key,full_name) values
 ('dc291231-0000-4000-8000-000000000007','HIDE-ONLY','HIDE STUDENT'),
 ('dc291231-0000-4000-8000-000000000008','HIDE-BOTH','SHOW STUDENT');
insert into public.b2c_enrollments(source_key,class_id,student_id,status) values
 ('HIDE-E1','dc291231-0000-4000-8000-000000000005','dc291231-0000-4000-8000-000000000007','studying'),
 ('HIDE-E2','dc291231-0000-4000-8000-000000000005','dc291231-0000-4000-8000-000000000008','studying'),
 ('HIDE-E3','dc291231-0000-4000-8000-000000000006','dc291231-0000-4000-8000-000000000008','studying');
select set_config('request.jwt.claims','{"sub":"dc291231-0000-4000-8000-000000000001","role":"authenticated"}',true);
set local role authenticated;
select is((select count(*) from public.b2c_teachers where full_name='HIDE TEACHER'),1::bigint,'Visible before hiding');
reset role;
insert into app.hidden_accounts(user_id,reason) values('dc291231-0000-4000-8000-000000000002','TEST');
set local role authenticated;
select is((select count(*) from public.profiles where full_name='HIDE TEACHER'),0::bigint,'Profile hidden from admin');
select is((select count(*) from public.teachers where id='dc291231-0000-4000-8000-000000000003'),0::bigint,'Teacher hidden');
select is((select count(*) from public.b2c_teachers where full_name='HIDE TEACHER'),0::bigint,'B2C teacher hidden');
select is((select array_agg(name) from public.b2c_classes where name in ('HIDE CLASS','SHOW CLASS')),array['SHOW CLASS'],'Only its classes hidden');
select is((select array_agg(full_name) from public.b2c_students where source_key like 'HIDE-%'),array['SHOW STUDENT'],'Student with another class stays visible');
select unalike(public.read_b2c_permission_admin()::text,'%HIDE TEACHER%','Definer permission list hides it');
select unalike(public.read_b2c_class_teacher_options()::text,'%HIDE TEACHER%','Teacher options hide it');
select set_config('request.jwt.claims','{"sub":"dc291231-0000-4000-8000-000000000002","role":"authenticated"}',true);
select is((select count(*) from public.profiles where full_name='HIDE TEACHER'),1::bigint,'Hidden account still reads itself');
select alike(public.read_my_b2c_classes()::text,'%HIDE CLASS%','Hidden account still reads its class');
select throws_ok('select public.read_hidden_account_ids()','42501',null,'Users cannot list hidden accounts');
select * from finish();
rollback;
