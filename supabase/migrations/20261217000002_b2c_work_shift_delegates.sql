begin;

create table public.b2c_work_shift_delegates (
  user_id uuid primary key references public.profiles(id) on delete cascade
);
alter table public.b2c_work_shift_delegates enable row level security;
revoke all on public.b2c_work_shift_delegates from public, anon, authenticated;

-- Resolve each grant through the linked, active teacher account. Skip ambiguous names.
with candidates as (
  select p.id, p.full_name, count(*) over (partition by p.full_name) as matches
  from public.b2c_teachers b
  join public.teachers t on t.id = b.source_teacher_id
  join public.profiles p on p.id = t.user_id
  where b.full_name in ('Cô Thy', 'Cô Lê') and p.full_name = b.full_name
    and p.is_active and t.is_active and p.role = 'teacher'
)
insert into public.b2c_work_shift_delegates(user_id)
select id from candidates where matches = 1;

create function public.can_manage_b2c_work_shifts() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(app.is_super_admin() or exists (
    select 1 from public.b2c_work_shift_delegates d
    join public.profiles p on p.id = d.user_id
    join public.teachers t on t.user_id = p.id
    join public.b2c_teachers b on b.source_teacher_id = t.id
    where d.user_id = auth.uid() and p.is_active and t.is_active and p.role = 'teacher'
  ), false)
$$;

create function public.list_b2c_work_shift_teachers() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.can_manage_b2c_work_shifts() then
    raise exception 'Không có quyền quản lý ca làm.' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', b.id, 'full_name', b.full_name) order by b.full_name, b.id)
    from public.b2c_teachers b
  ), '[]'::jsonb);
end;
$$;

-- Extend only the work-shift RPC guards. Retain every other check and grant.
do $$
declare v record; v_sql text; v_new text;
begin
  for v in select * from (values
    ('public.save_b2c_admin_work_shift(uuid,uuid,timestamptz,timestamptz,timestamptz,timestamptz,text)', 'app.is_super_admin()', 'public.can_manage_b2c_work_shifts()'),
    ('public.archive_b2c_admin_work_shift(uuid,text)', 'app.is_super_admin()', 'public.can_manage_b2c_work_shifts()'),
    ('public.price_b2c_work_shift(uuid,numeric)', 'app.is_manager()', '(app.is_manager() or public.can_manage_b2c_work_shifts())'),
    ('public.read_b2c_work_shifts(date,boolean)', 'app.is_manager()', '(app.is_manager() or public.can_manage_b2c_work_shifts())'),
    ('public.can_read_b2c_shift_photo(text)', 'app.is_manager()', '(app.is_manager() or public.can_manage_b2c_work_shifts())')
  ) as targets(signature, previous_guard, next_guard)
  loop
    v_sql := pg_get_functiondef(v.signature::regprocedure);
    v_new := replace(v_sql, v.previous_guard, v.next_guard);
    if v_new = v_sql then raise exception 'Unexpected work shift guard: %', v.signature; end if;
    execute v_new;
  end loop;
end;
$$;

revoke all on function public.can_manage_b2c_work_shifts(), public.list_b2c_work_shift_teachers() from public, anon;
grant execute on function public.can_manage_b2c_work_shifts(), public.list_b2c_work_shift_teachers() to authenticated;
notify pgrst, 'reload schema';
commit;
