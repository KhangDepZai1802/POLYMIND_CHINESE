begin;
create extension if not exists pgtap with schema extensions;
select no_plan();
insert into auth.users(id) values('dc291230-0000-4000-8000-000000000001');
insert into public.profiles(id,role,full_name,is_active) values
 ('dc291230-0000-4000-8000-000000000001','super_admin','TEST CARE ADMIN',true);
insert into public.b2c_students(id,source_key,full_name,date_of_birth,birth_year) values
 ('dc291230-0000-4000-8000-000000000002','TEST-CARE-DOB','TEST CARE A',((now() at time zone 'Asia/Ho_Chi_Minh')::date-interval '8 years')::date,null),
 ('dc291230-0000-4000-8000-000000000003','TEST-CARE-YEAR','TEST CARE B',null,extract(year from now() at time zone 'Asia/Ho_Chi_Minh')::integer-10),
 ('dc291230-0000-4000-8000-000000000004','TEST-CARE-NONE','TEST CARE C',null,null);
select set_config('test.codes',(select jsonb_agg(code)::text from public.b2c_students where source_key like 'TEST-CARE-%'),true);
select set_config('request.jwt.claims','{"sub":"dc291230-0000-4000-8000-000000000001","role":"authenticated"}',true);
set local role authenticated;
select set_config('test.parent',public.save_b2c_parent_with_email(jsonb_build_object('full_name','TEST CARE PARENT',
 'relationship','mother','student_codes',current_setting('test.codes')::jsonb,'note','  Gọi buổi tối  ','last_care_date','2026-12-20'))::text,true);
select is(public.get_b2c_parents_page('TEST CARE PARENT')#>>'{parents,0,note}','Gọi buổi tối','Note is trimmed and listed');
select is(public.get_b2c_parents_page('TEST CARE PARENT')#>>'{parents,0,last_care_date}','2026-12-20','Care date is listed');
select is((select jsonb_agg(c->'age') from jsonb_array_elements(public.get_b2c_parents_page('TEST CARE PARENT')#>'{parents,0,children}') c),
 '[8,10,null]'::jsonb,'Ages use birthday, then birth year, else null');
select is(public.read_teacher_b2c_parents_page('TEST CARE PARENT')#>>'{parents,0,children,0,age}','8','Second reader returns age too');
select lives_ok($$select public.save_b2c_parent_with_email(jsonb_build_object('id',current_setting('test.parent'),'full_name','TEST CARE PARENT',
 'relationship','mother','student_codes',current_setting('test.codes')::jsonb))$$,'Older client payload still saves');
select is(public.get_b2c_parents_page('TEST CARE PARENT')#>>'{parents,0,note}','Gọi buổi tối','Missing keys keep saved note');
select throws_ok($$select public.save_b2c_parent_with_email(jsonb_build_object('full_name','TEST CARE FUTURE','relationship','mother',
 'student_codes','[]'::jsonb,'last_care_date',((now() at time zone 'Asia/Ho_Chi_Minh')::date+1)::text))$$,'22023',null,'Future care date rejected');
select * from finish();
rollback;
