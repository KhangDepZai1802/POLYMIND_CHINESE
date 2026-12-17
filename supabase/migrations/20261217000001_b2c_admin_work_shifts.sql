begin;

alter table public.b2c_work_shifts
  add column manual_checkpoints boolean not null default false,
  drop constraint b2c_work_shift_checkpoint,
  add constraint b2c_work_shift_checkpoint check (
    (check_out_at is null or (check_in_at is not null and check_out_at > check_in_at))
    and (
      (not manual_checkpoints
        and (check_in_at is null) = (check_in_photo is null)
        and (check_out_at is null) = (check_out_photo is null))
      or (manual_checkpoints and check_in_at is not null and check_out_at is not null
        and check_in_photo is null and check_out_photo is null)
    )
  );

create function public.save_b2c_admin_work_shift(
  p_id uuid, p_teacher_id uuid, p_starts_at timestamptz, p_ends_at timestamptz,
  p_check_in_at timestamptz default null, p_check_out_at timestamptz default null,
  p_reason text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_before public.b2c_work_shifts;
  v_after public.b2c_work_shifts;
  v_rate numeric;
  v_day date := (p_starts_at at time zone 'Asia/Ho_Chi_Minh')::date;
  v_manual boolean := p_check_in_at is not null or p_check_out_at is not null;
begin
  if not coalesce(app.is_super_admin(), false) then
    raise exception 'Chỉ quản trị viên được thêm hoặc sửa ca làm.' using errcode = '42501';
  end if;
  if v_manual and (
    p_id is not null or p_check_in_at is null or p_check_out_at is null
    or not isfinite(p_check_in_at) or not isfinite(p_check_out_at)
    or p_check_out_at <= p_check_in_at or p_check_out_at > clock_timestamp()
    or (p_check_in_at at time zone 'Asia/Ho_Chi_Minh')::date <> v_day
    or (p_check_out_at at time zone 'Asia/Ho_Chi_Minh')::date <> v_day
    or p_reason is null or char_length(btrim(p_reason)) not between 1 and 1000
  ) then
    raise exception 'Ca bổ sung cần giờ vào, giờ ra thực tế trong ngày ca và lý do hợp lệ.' using errcode = '22023';
  end if;
  if p_starts_at is null or p_ends_at is null or not isfinite(p_starts_at) or not isfinite(p_ends_at)
    or p_ends_at <= p_starts_at or p_ends_at > p_starts_at + interval '12 hours'
    or v_day <> (p_ends_at at time zone 'Asia/Ho_Chi_Minh')::date then
    raise exception 'Ca phải trong cùng một ngày và dài tối đa 12 giờ.' using errcode = '22023';
  end if;

  -- Use the same teacher row lock as self-registration to prevent overlapping writes.
  select hourly_rate into v_rate from public.b2c_teachers where id = p_teacher_id for update;
  if not found then raise exception 'Không tìm thấy giáo viên B2C.' using errcode = '22023'; end if;

  if p_id is not null then
    select * into v_before from public.b2c_work_shifts
      where id = p_id and teacher_id = p_teacher_id and canceled_at is null for update;
    if not found then raise exception 'Không tìm thấy ca làm còn hiệu lực.' using errcode = '22023'; end if;
    if v_before.check_in_at is not null and v_day <> (v_before.starts_at at time zone 'Asia/Ho_Chi_Minh')::date then
      raise exception 'Ca đã check-in chỉ được sửa giờ trong cùng ngày.' using errcode = '22023';
    end if;
  end if;

  if exists (
    select 1 from public.b2c_work_shifts
    where teacher_id = p_teacher_id and canceled_at is null and id is distinct from p_id
      and starts_at < p_ends_at and ends_at > p_starts_at
  ) then
    raise exception 'Ca này trùng với ca đã đăng ký của giáo viên.' using errcode = '23505';
  end if;

  if p_id is null then
    insert into public.b2c_work_shifts (
      teacher_id, starts_at, ends_at, hourly_rate, created_by, check_in_at, check_out_at, manual_checkpoints
    ) values (
      p_teacher_id, p_starts_at, p_ends_at, v_rate, auth.uid(), p_check_in_at, p_check_out_at, v_manual
    ) returning * into v_after;
    perform app.write_audit('work_shift.create', 'b2c_work_shift', v_after.id, null,
      case when v_manual then to_jsonb(v_after) || jsonb_build_object('reason', btrim(p_reason)) else to_jsonb(v_after) end);
  else
    update public.b2c_work_shifts set starts_at = p_starts_at, ends_at = p_ends_at
      where id = p_id returning * into v_after;
    perform app.write_audit('work_shift.update', 'b2c_work_shift', p_id, to_jsonb(v_before), to_jsonb(v_after));
  end if;
  return v_after.id;
end;
$$;

create function public.archive_b2c_admin_work_shift(p_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_before public.b2c_work_shifts;
  v_after public.b2c_work_shifts;
begin
  if not coalesce(app.is_super_admin(), false) then
    raise exception 'Chỉ quản trị viên được xóa ca làm.' using errcode = '42501';
  end if;
  if p_reason is null or char_length(btrim(p_reason)) not between 1 and 1000 then
    raise exception 'Nhập lý do xóa ca làm.' using errcode = '22023';
  end if;
  select * into v_before from public.b2c_work_shifts where id = p_id for update;
  if not found then raise exception 'Không tìm thấy ca làm.' using errcode = '22023'; end if;
  if v_before.canceled_at is not null then return; end if;

  update public.b2c_work_shifts set canceled_at = clock_timestamp(), canceled_by = auth.uid()
    where id = p_id returning * into v_after;
  perform app.write_audit('work_shift.archive', 'b2c_work_shift', p_id,
    to_jsonb(v_before), to_jsonb(v_after) || jsonb_build_object('reason', btrim(p_reason)));
end;
$$;

-- An in-flight checkpoint that already passed its permission read must not update an archived row.
create function app.guard_canceled_b2c_work_shift()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.canceled_at is not null then
    raise exception 'Ca làm đã xóa hoặc đã hủy.' using errcode = '22023';
  end if;
  return new;
end;
$$;
create trigger guard_canceled_b2c_work_shift before update on public.b2c_work_shifts
  for each row execute function app.guard_canceled_b2c_work_shift();

revoke all on function app.guard_canceled_b2c_work_shift() from public, anon, authenticated;
revoke all on function public.save_b2c_admin_work_shift(uuid, uuid, timestamptz, timestamptz, timestamptz, timestamptz, text),
  public.archive_b2c_admin_work_shift(uuid, text) from public, anon;
grant execute on function public.save_b2c_admin_work_shift(uuid, uuid, timestamptz, timestamptz, timestamptz, timestamptz, text),
  public.archive_b2c_admin_work_shift(uuid, text) to authenticated;
notify pgrst, 'reload schema';
commit;
