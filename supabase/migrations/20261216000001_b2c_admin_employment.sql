-- Employment type for administrator accounts created from the B2C module.
-- Teacher employment remains on b2c_teachers and teachers.
create table public.b2c_admin_employment (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  employment_type text not null check (employment_type in ('full_time', 'part_time')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.b2c_admin_employment enable row level security;

create policy b2c_admin_employment_read
  on public.b2c_admin_employment for select to authenticated
  using (app.is_super_admin());

revoke all on public.b2c_admin_employment from public, anon, authenticated;
grant select on public.b2c_admin_employment to authenticated;

notify pgrst, 'reload schema';
