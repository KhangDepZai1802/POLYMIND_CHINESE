begin;

create table public.b2c_work_shifts (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.b2c_teachers(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  hourly_rate numeric check (hourly_rate >= 0 and hourly_rate = trunc(hourly_rate)),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default clock_timestamp(),
  canceled_at timestamptz,
  canceled_by uuid references auth.users(id),
  check_in_at timestamptz,
  check_out_at timestamptz,
  check_in_photo text,
  check_out_photo text,
  check_in_latitude numeric,
  check_in_longitude numeric,
  check_in_accuracy numeric,
  check_out_latitude numeric,
  check_out_longitude numeric,
  check_out_accuracy numeric,
  work_hours numeric generated always as (
    case when check_in_at is not null and check_out_at is not null
      then round((extract(epoch from check_out_at - check_in_at) / 3600)::numeric, 2)
      else 0 end
  ) stored,
  salary numeric generated always as (
    case when check_in_at is not null and check_out_at is not null and hourly_rate is not null
      then round(extract(epoch from check_out_at - check_in_at) / 3600 * hourly_rate)
      else 0 end
  ) stored,
  constraint b2c_work_shift_time check (ends_at > starts_at and ends_at <= starts_at + interval '12 hours'),
  constraint b2c_work_shift_checkpoint check (
    (check_in_at is null) = (check_in_photo is null)
    and (check_out_at is null) = (check_out_photo is null)
    and (check_out_at is null or (check_in_at is not null and check_out_at > check_in_at))
  ),
  constraint b2c_work_shift_in_gps check (
    (check_in_latitude is null and check_in_longitude is null and check_in_accuracy is null)
    or (check_in_latitude between -90 and 90 and check_in_longitude between -180 and 180 and check_in_accuracy between 0 and 10000)
  ),
  constraint b2c_work_shift_out_gps check (
    (check_out_latitude is null and check_out_longitude is null and check_out_accuracy is null)
    or (check_out_latitude between -90 and 90 and check_out_longitude between -180 and 180 and check_out_accuracy between 0 and 10000)
  )
);
create index b2c_work_shifts_teacher_start_idx on public.b2c_work_shifts (teacher_id, starts_at);
create index b2c_work_shifts_start_idx on public.b2c_work_shifts (starts_at);
alter table public.b2c_work_shifts enable row level security;
revoke all on public.b2c_work_shifts from public, anon, authenticated;

create function public.can_check_b2c_shift(p_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.b2c_work_shifts s
    where s.id = p_id and s.canceled_at is null and s.teacher_id = app.my_b2c_teacher_id()
      and public.has_b2c_permission('check_teaching')
  );
$$;
revoke all on function public.can_check_b2c_shift(uuid) from public, anon;
grant execute on function public.can_check_b2c_shift(uuid) to authenticated;

create function public.register_b2c_work_shift(p_starts_at timestamptz, p_ends_at timestamptz) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_teacher uuid; v_rate numeric; v_id uuid; v_now timestamptz := clock_timestamp();
begin
  if not public.has_b2c_permission('check_teaching') then
    raise exception 'Không có quyền đăng ký ca B2C.' using errcode = '42501';
  end if;
  v_teacher := app.my_b2c_teacher_id();
  if v_teacher is null then raise exception 'Chưa liên kết tài khoản giáo viên B2C.' using errcode = '42501'; end if;
  if p_starts_at is null or p_ends_at is null or p_ends_at <= v_now
    or p_starts_at > v_now + interval '35 days'
    or p_ends_at <= p_starts_at or p_ends_at > p_starts_at + interval '12 hours'
    or (p_starts_at at time zone 'Asia/Ho_Chi_Minh')::date <> (p_ends_at at time zone 'Asia/Ho_Chi_Minh')::date
    then raise exception 'Ca phải trong hôm nay hoặc 35 ngày tới, cùng một ngày và dài tối đa 12 giờ.' using errcode = '22023';
  end if;
  -- Serialize registration by teacher so two overlapping requests cannot race.
  perform 1 from public.b2c_teachers where id = v_teacher for update;
  if exists (select 1 from public.b2c_work_shifts where teacher_id = v_teacher and canceled_at is null
    and starts_at < p_ends_at and ends_at > p_starts_at) then
    raise exception 'Ca này trùng với ca đã đăng ký.' using errcode = '23505';
  end if;
  select hourly_rate into v_rate from public.b2c_teachers where id = v_teacher;
  insert into public.b2c_work_shifts (teacher_id, starts_at, ends_at, hourly_rate, created_by)
    values (v_teacher, p_starts_at, p_ends_at, v_rate, auth.uid()) returning id into v_id;
  return v_id;
end;
$$;

create function public.cancel_b2c_work_shift(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.b2c_work_shifts;
begin
  if not public.can_check_b2c_shift(p_id) then raise exception 'Không có quyền hủy ca.' using errcode = '42501'; end if;
  select * into v from public.b2c_work_shifts where id = p_id for update;
  if v.check_in_at is not null or v.starts_at <= clock_timestamp() then
    raise exception 'Chỉ được hủy ca chưa bắt đầu và chưa check-in.' using errcode = '22023';
  end if;
  update public.b2c_work_shifts set canceled_at = clock_timestamp(), canceled_by = auth.uid() where id = p_id;
end;
$$;

create function public.price_b2c_work_shift(p_id uuid, p_rate numeric) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_manager() then raise exception 'Không có quyền cập nhật đơn giá.' using errcode = '42501'; end if;
  if p_rate is null or p_rate < 0 or p_rate <> trunc(p_rate) or p_rate > 999999999999
    then raise exception 'Đơn giá không hợp lệ.' using errcode = '22023'; end if;
  update public.b2c_work_shifts set hourly_rate = p_rate where id = p_id;
  if not found then raise exception 'Không tìm thấy ca làm.' using errcode = '22023'; end if;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('b2c-shift-photos', 'b2c-shift-photos', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy b2c_shift_photo_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'b2c-shift-photos' and (storage.foldername(name))[2] = auth.uid()::text
  and case when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then public.can_check_b2c_shift(((storage.foldername(name))[1])::uuid) else false end
);
create function public.can_read_b2c_shift_photo(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.b2c_work_shifts s
    where p_name in (s.check_in_photo, s.check_out_photo)
      and (app.is_manager() or s.teacher_id = app.my_b2c_teacher_id())
  );
$$;
revoke all on function public.can_read_b2c_shift_photo(text) from public, anon;
grant execute on function public.can_read_b2c_shift_photo(text) to authenticated;
create policy b2c_shift_photo_read on storage.objects for select to authenticated using (
  bucket_id = 'b2c-shift-photos' and public.can_read_b2c_shift_photo(name)
);

create function public.check_b2c_work_shift(
  p_id uuid, p_kind text, p_photo text, p_latitude numeric, p_longitude numeric, p_accuracy numeric
) returns void language plpgsql security definer set search_path = '' as $$
declare v public.b2c_work_shifts; v_now timestamptz := clock_timestamp();
begin
  if not public.can_check_b2c_shift(p_id) then raise exception 'Không có quyền chấm ca.' using errcode = '42501'; end if;
  select * into v from public.b2c_work_shifts where id = p_id for update;
  if p_kind not in ('in','out') or p_kind is null
    or p_latitude is null or p_latitude not between -90 and 90
    or p_longitude is null or p_longitude not between -180 and 180
    or p_accuracy is null or p_accuracy not between 0 and 10000
    then raise exception 'Dữ liệu chấm công không hợp lệ.' using errcode = '22023';
  end if;
  if (p_kind = 'in' and v.check_in_photo = p_photo) or (p_kind = 'out' and v.check_out_photo = p_photo) then return; end if;
  if v_now::date is null or (v.starts_at at time zone 'Asia/Ho_Chi_Minh')::date <> (v_now at time zone 'Asia/Ho_Chi_Minh')::date
    then raise exception 'Chỉ chấm công vào ngày của ca.' using errcode = '22023'; end if;
  if p_photo is null or split_part(p_photo,'/',1) <> p_id::text
    or split_part(p_photo,'/',2) <> auth.uid()::text or split_part(p_photo,'/',3) <> p_kind
    or not exists (select 1 from storage.objects where bucket_id = 'b2c-shift-photos' and name = p_photo
      and metadata->>'mimetype' in ('image/jpeg','image/png','image/webp')
      and (metadata->>'size')::bigint between 1 and 5242880)
    then raise exception 'Thiếu ảnh chấm công hợp lệ.' using errcode = '22023'; end if;
  if p_kind = 'in' then
    if v.check_in_at is not null or v_now < v.starts_at - interval '15 minutes' or v_now >= v.ends_at
      then raise exception 'Chỉ check-in từ 15 phút trước đến trước khi ca kết thúc.' using errcode = '22023'; end if;
    update public.b2c_work_shifts set check_in_at = v_now, check_in_photo = p_photo,
      check_in_latitude = p_latitude, check_in_longitude = p_longitude, check_in_accuracy = p_accuracy where id = p_id;
  else
    if v.check_in_at is null or v.check_out_at is not null or v_now <= v.check_in_at
      then raise exception 'Cần check-in trước và chỉ check-out một lần.' using errcode = '22023'; end if;
    update public.b2c_work_shifts set check_out_at = v_now, check_out_photo = p_photo,
      check_out_latitude = p_latitude, check_out_longitude = p_longitude, check_out_accuracy = p_accuracy where id = p_id;
  end if;
end;
$$;

create function public.read_b2c_work_shifts(p_month date, p_mine boolean default true) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_start timestamptz; v_end timestamptz; v_rows jsonb; v_summary jsonb;
begin
  if p_month is null or p_mine is null or (not p_mine and not app.is_manager())
    or (p_mine and app.my_b2c_teacher_id() is null)
    then raise exception 'Không có quyền xem ca làm.' using errcode = '42501'; end if;
  if p_mine and not (public.has_b2c_permission('check_teaching') or public.has_b2c_permission('view_pay'))
    then raise exception 'Không có quyền xem chấm công.' using errcode = '42501'; end if;
  v_start := date_trunc('month',p_month::timestamp) at time zone 'Asia/Ho_Chi_Minh';
  v_end := (date_trunc('month',p_month::timestamp) + interval '1 month') at time zone 'Asia/Ho_Chi_Minh';
  select coalesce(jsonb_agg(to_jsonb(q) order by q.starts_at,q.id),'[]'::jsonb) into v_rows from (
    select s.*, t.full_name as teacher_name from public.b2c_work_shifts s
      join public.b2c_teachers t on t.id = s.teacher_id
    where s.starts_at >= v_start and s.starts_at < v_end and s.canceled_at is null
      and (not p_mine or s.teacher_id = app.my_b2c_teacher_id())
    order by s.starts_at,s.id
  ) q;
  select coalesce(jsonb_agg(to_jsonb(q) order by q.teacher_name,q.teacher_id),'[]'::jsonb) into v_summary from (
    select s.teacher_id,t.full_name as teacher_name,count(*) as shifts,
      count(*) filter (where s.check_out_at is not null) as completed,
      coalesce(sum(s.work_hours),0) as hours,coalesce(sum(s.salary),0) as salary
    from public.b2c_work_shifts s join public.b2c_teachers t on t.id = s.teacher_id
    where s.starts_at >= v_start and s.starts_at < v_end and s.canceled_at is null
      and (not p_mine or s.teacher_id = app.my_b2c_teacher_id())
    group by s.teacher_id,t.full_name
  ) q;
  if p_mine and not public.has_b2c_permission('view_pay') then
    v_rows := (select coalesce(jsonb_agg(x - 'hourly_rate' - 'salary'),'[]'::jsonb) from jsonb_array_elements(v_rows) x);
    v_summary := (select coalesce(jsonb_agg(x - 'salary'),'[]'::jsonb) from jsonb_array_elements(v_summary) x);
  end if;
  return jsonb_build_object('rows',v_rows,'summary',v_summary);
end;
$$;

revoke all on function public.register_b2c_work_shift(timestamptz,timestamptz),
  public.cancel_b2c_work_shift(uuid),
  public.price_b2c_work_shift(uuid,numeric),
  public.check_b2c_work_shift(uuid,text,text,numeric,numeric,numeric),
  public.read_b2c_work_shifts(date,boolean) from public,anon;
grant execute on function public.register_b2c_work_shift(timestamptz,timestamptz),
  public.cancel_b2c_work_shift(uuid),
  public.price_b2c_work_shift(uuid,numeric),
  public.check_b2c_work_shift(uuid,text,text,numeric,numeric,numeric),
  public.read_b2c_work_shifts(date,boolean) to authenticated;

-- The old teaching-session checkpoints stay as historical records. Close every
-- legacy registration/checkpoint RPC so a class schedule cannot create new pay.
drop policy b2c_check_photo_insert on storage.objects;
revoke execute on function public.check_b2c_teaching_session(uuid,text,text),
  public.check_b2c_teaching_session_with_location(uuid,text,text,numeric,numeric,numeric),
  public.create_b2c_teaching_session(uuid,uuid,timestamptz,timestamptz),
  public.prepare_b2c_meeting_checkin(uuid),
  public.prepare_b2c_weekly_checkin(uuid) from authenticated;

notify pgrst,'reload schema';
commit;
