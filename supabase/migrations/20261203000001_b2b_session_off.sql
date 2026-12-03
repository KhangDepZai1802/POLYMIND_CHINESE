-- A class cancellation is a reportable outcome, never a completed lesson.
-- No text matching or historical data conversion in this migration.
alter table public.session_reports
  add column outcome text not null default 'taught',
  add column off_reason text,
  add column off_recorded_at timestamptz,
  add column off_recorded_by uuid references auth.users(id) on delete set null,
  add constraint session_reports_outcome_check check (
    (outcome = 'taught' and off_reason is null and off_recorded_at is null and off_recorded_by is null)
    or (outcome = 'off' and status = 'submitted' and confirmed
      and off_reason is not null and char_length(btrim(off_reason)) between 1 and 2000
      and off_recorded_at is not null)
  );

-- Existing RLS only permits direct INSERT/UPDATE of draft reports. The CHECK
-- above therefore also prevents users from fabricating an off outcome directly.
create function app.guard_off_session_report()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    if old.outcome = 'off' then raise exception 'Không thể xóa lịch sử báo nghỉ'; end if;
    return old;
  end if;
  if new.outcome = 'off' and not exists (
    select 1 from public.class_sessions s where s.id = new.session_id and s.status = 'cancelled'
  ) then
    raise exception 'Báo nghỉ phải đi cùng trạng thái nghỉ của buổi học';
  end if;
  if tg_op = 'UPDATE' and old.outcome = 'off' and (
    new.outcome is distinct from old.outcome or new.session_id is distinct from old.session_id
    or new.off_reason is distinct from old.off_reason
    or new.off_recorded_at is distinct from old.off_recorded_at
    or (new.off_recorded_by is distinct from old.off_recorded_by and new.off_recorded_by is not null)
  ) then
    raise exception 'Báo nghỉ đã ghi nhận, không thể ghi đè lịch sử';
  end if;
  return new;
end;
$$;
create trigger trg_session_reports_off
before insert or update or delete on public.session_reports
for each row execute function app.guard_off_session_report();

create function app.guard_reported_off_session()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    if exists (select 1 from public.session_reports r where r.session_id = old.id) then
      raise exception 'Buổi có báo cáo, không thể xóa lịch sử';
    end if;
    return old;
  end if;
  if new.status <> 'cancelled' and exists (
    select 1 from public.session_reports r where r.session_id = old.id and r.outcome = 'off'
  ) then
    raise exception 'Buổi đã báo nghỉ, không thể chuyển thành buổi đã dạy hoặc lên lịch lại';
  end if;
  return new;
end;
$$;
create trigger trg_class_sessions_reported_off
before update of status on public.class_sessions
for each row execute function app.guard_reported_off_session();
create trigger trg_class_sessions_preserve_report
before delete on public.class_sessions
for each row execute function app.guard_reported_off_session();
revoke all on function app.guard_off_session_report() from public, anon, authenticated;
revoke all on function app.guard_reported_off_session() from public, anon, authenticated;

-- All report mutations lock the session before the report, including creation
-- of the first draft. This serializes a late autosave against reporting off.
do $$
declare definition text;
begin
  select pg_get_functiondef('public.save_session_report(uuid,jsonb,jsonb)'::regprocedure) into definition;
  if position('where cs.id = p_session_id;' in definition) = 0 then
    raise exception 'Unexpected save_session_report definition';
  end if;
  execute replace(definition, 'where cs.id = p_session_id;', 'where cs.id = p_session_id for update;');
end;
$$;

create function public.report_session_off(
  p_session_id uuid,
  p_reason text,
  p_expected_updated_at timestamptz
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  s public.class_sessions%rowtype;
  r public.session_reports%rowtype;
  reason text := nullif(btrim(coalesce(p_reason, '')), '');
  report_id uuid;
  recorded_at timestamptz := clock_timestamp();
begin
  if auth.uid() is null or not app.is_active() then
    raise exception 'Cần đăng nhập bằng tài khoản đang hoạt động';
  end if;
  select * into s from public.class_sessions where id = p_session_id for update;
  if s.id is null then raise exception 'Không tìm thấy buổi học'; end if;
  if not (app.teaches_class(s.class_id) or app.is_super_admin()) then
    raise exception 'Không có quyền báo nghỉ cho buổi học này';
  end if;
  if reason is null or char_length(reason) > 2000 then
    raise exception 'Nhập lý do nghỉ từ 1 đến 2000 ký tự';
  end if;
  select * into r from public.session_reports where session_id = p_session_id for update;
  if r.outcome = 'off' and s.status = 'cancelled' then
    if r.off_reason = reason then return r.id; end if;
    raise exception 'Buổi đã báo nghỉ với lý do khác. Vui lòng tải lại';
  end if;
  if s.status <> 'scheduled' or r.status = 'submitted' then
    raise exception 'Chỉ báo nghỉ buổi chưa hoàn tất. Buổi đã gửi báo cáo cần quản lý điều chỉnh';
  end if;
  if p_expected_updated_at is null or s.updated_at is distinct from p_expected_updated_at then
    raise exception 'Buổi học vừa thay đổi. Vui lòng tải lại trước khi báo nghỉ';
  end if;

  update public.class_sessions set status = 'cancelled' where id = s.id;
  if r.id is null then
    insert into public.session_reports (
      session_id, class_id, outcome, off_reason, off_recorded_at, off_recorded_by,
      status, confirmed, created_by, submitted_by, submitted_at, attendance_snapshot
    ) values (
      s.id, s.class_id, 'off', reason, recorded_at, auth.uid(),
      'submitted', true, auth.uid(), auth.uid(), recorded_at, app.build_attendance_snapshot(s.id)
    ) returning id into report_id;
  else
    -- Retain any instructional draft/evidence as history. Do not manufacture
    -- attendance, lesson content, lesson progress, or a completion timestamp.
    update public.session_reports set
      outcome = 'off', off_reason = reason, off_recorded_at = recorded_at, off_recorded_by = auth.uid(),
      status = 'submitted', confirmed = true, submitted_by = auth.uid(), submitted_at = recorded_at,
      attendance_snapshot = app.build_attendance_snapshot(s.id)
    where id = r.id returning id into report_id;
  end if;
  perform app.write_audit('session.report_off', 'class_session', s.id,
    jsonb_build_object('status', s.status, 'report_id', r.id, 'report_status', r.status),
    jsonb_build_object('status', 'cancelled', 'outcome', 'off', 'reason', reason, 'report_id', report_id));
  return report_id;
end;
$$;
revoke all on function public.report_session_off(uuid,text,timestamptz) from public, anon;
grant execute on function public.report_session_off(uuid,text,timestamptz) to authenticated;
comment on function public.report_session_off(uuid,text,timestamptz) is
  'Explicit class-off report; atomic cancellation/report/audit, no attendance or teaching progress written.';
