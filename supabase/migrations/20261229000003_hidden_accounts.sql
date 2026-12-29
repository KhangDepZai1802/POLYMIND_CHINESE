-- Tài khoản kiểm thử vẫn đăng nhập và dùng bình thường, nhưng người khác không
-- thấy nó cùng các lớp B2C, buổi dạy và học viên chỉ thuộc về nó. Không xóa gì:
-- gỡ dòng trong app.hidden_accounts là hiện lại.
create table app.hidden_accounts(
  user_id uuid primary key references public.profiles(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default clock_timestamp()
);
alter table app.hidden_accounts enable row level security;
revoke all on app.hidden_accounts from public,anon,authenticated;
insert into app.hidden_accounts(user_id,reason)
select id,'Tài khoản kiểm thử chấm công' from public.profiles
where id='bcc37f1a-403f-4a04-879f-e1af7b1148f6';

-- Các hàm bỏ qua chính người đang đăng nhập, nên tài khoản ẩn vẫn thấy dữ liệu của mình.
create function app.hidden_account_ids() returns setof uuid
language sql stable security definer set search_path='' as $$
  select user_id from app.hidden_accounts where user_id is distinct from auth.uid()
$$;
create function app.hidden_b2c_teacher_ids() returns setof uuid
language sql stable security definer set search_path='' as $$
  select b.id from public.b2c_teachers b join public.teachers t on t.id=b.source_teacher_id
  where t.user_id in (select app.hidden_account_ids())
$$;
create function app.hidden_b2c_class_ids() returns setof uuid
language sql stable security definer set search_path='' as $$
  select id from public.b2c_classes where teacher_id in (select app.hidden_b2c_teacher_ids())
$$;
create function app.hidden_b2c_student_ids() returns setof uuid
language sql stable security definer set search_path='' as $$
  select student_id from public.b2c_enrollments
  where class_id in (select app.hidden_b2c_class_ids())
  except
  select student_id from public.b2c_enrollments
  where class_id is null or class_id not in (select app.hidden_b2c_class_ids())
$$;
revoke all on function app.hidden_account_ids(),app.hidden_b2c_teacher_ids(),
  app.hidden_b2c_class_ids(),app.hidden_b2c_student_ids() from public,anon;
grant execute on function app.hidden_account_ids(),app.hidden_b2c_teacher_ids(),
  app.hidden_b2c_class_ids(),app.hidden_b2c_student_ids() to authenticated;

-- Cho hai danh sách tài khoản đọc bằng service role (bỏ qua RLS).
create function public.read_hidden_account_ids() returns setof uuid
language sql stable security definer set search_path='' as $$ select app.hidden_account_ids() $$;
revoke all on function public.read_hidden_account_ids() from public,anon,authenticated;
grant execute on function public.read_hidden_account_ids() to service_role;

create policy hidden_profiles on public.profiles as restrictive for select to authenticated
  using(id not in (select app.hidden_account_ids()));
create policy hidden_teachers on public.teachers as restrictive for select to authenticated
  using(user_id is null or user_id not in (select app.hidden_account_ids()));
create policy hidden_b2c_teachers on public.b2c_teachers as restrictive for select to authenticated
  using(id not in (select app.hidden_b2c_teacher_ids()));
create policy hidden_b2c_classes on public.b2c_classes as restrictive for select to authenticated
  using(id not in (select app.hidden_b2c_class_ids()));
create policy hidden_b2c_enrollments on public.b2c_enrollments as restrictive for select to authenticated
  using(class_id is null or class_id not in (select app.hidden_b2c_class_ids()));
create policy hidden_b2c_students on public.b2c_students as restrictive for select to authenticated
  using(id not in (select app.hidden_b2c_student_ids()));
create policy hidden_b2c_meetings on public.b2c_class_meetings as restrictive for select to authenticated
  using(class_id not in (select app.hidden_b2c_class_ids()));
create policy hidden_b2c_teaching on public.b2c_teaching_sessions as restrictive for select to authenticated
  using(teacher_id is null or teacher_id not in (select app.hidden_b2c_teacher_ids()));

-- Hàm SECURITY DEFINER không đi qua RLS nên lọc ngay tại nguồn đọc.
do $$
declare f record; d text; o text;
begin
  for f in select p.oid,p.oid::regprocedure::text as name from pg_proc p
    join pg_namespace n on n.oid=p.pronamespace
    where n.nspname in ('public','app') and p.prosecdef and p.prokind='f'
      and p.proname ~ '^(read|get|find|list)_.*b2c'
      and p.proname not in ('read_public_b2c_nps','read_b2c_student_account')
  loop
    o:=pg_get_functiondef(f.oid); d:=o;
    d:=regexp_replace(d,'(from|join) public\.b2c_teachers (b|t)\M',
      '\1 (select * from public.b2c_teachers where id not in (select app.hidden_b2c_teacher_ids())) \2','g');
    d:=regexp_replace(d,'(from|join) public\.b2c_classes (cc|c)\M',
      '\1 (select * from public.b2c_classes where id not in (select app.hidden_b2c_class_ids())) \2','g');
    d:=replace(d,'from public.b2c_students where archived_at is null)',
      'from public.b2c_students where archived_at is null and id not in (select app.hidden_b2c_student_ids()))');
    d:=replace(d,'from public.b2c_teaching_sessions where archived_at is null)',
      'from public.b2c_teaching_sessions where archived_at is null and (teacher_id is null or teacher_id not in (select app.hidden_b2c_teacher_ids())))');
    if f.name like '%read_b2c_permission_admin%' then
      d:=replace(d,'from public.teachers t join','from (select * from public.teachers where user_id is null or user_id not in (select app.hidden_account_ids())) t join');
    end if;
    if f.name like '%read_b2c_enrollment_classes%' then
      d:=replace(d,'from public.b2c_classes where status','from public.b2c_classes where id not in (select app.hidden_b2c_class_ids()) and status');
    end if;
    if d is distinct from o then execute d; end if;
  end loop;
end;
$$;
notify pgrst,'reload schema';
