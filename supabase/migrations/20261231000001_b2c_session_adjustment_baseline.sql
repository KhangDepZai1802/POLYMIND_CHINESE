-- Số buổi chỉnh tay là mốc, điểm danh sau đó vẫn cộng tiếp:
-- số hiện ra = số chỉnh tay + (số đếm hiện tại - số đếm lúc chỉnh).
create function app.b2c_session_counts(p_enrollment_id uuid)
returns table(attended integer,absent integer,excused integer,makeup integer)
language sql stable security definer set search_path='' as $$
  select count(*) filter(where a.status in ('present','late','makeup'))::integer,
    count(*) filter(where a.status='absent')::integer,
    count(*) filter(where a.status='excused')::integer,
    count(*) filter(where a.status='makeup')::integer
  from public.b2c_enrollments e
  join public.b2c_student_attendance a on a.enrollment_id=e.id
  join public.b2c_class_meetings m on m.id=a.meeting_id and m.class_id=e.class_id
  where e.id=p_enrollment_id and m.status<>'cancelled' and m.ends_at<=now()
$$;
revoke all on function app.b2c_session_counts(uuid) from public,anon,authenticated;

alter table public.b2c_session_summary_adjustments
  add column base_attended integer,
  add column base_absent integer,
  add column base_excused integer,
  add column base_makeup integer;
-- Các dòng đã chỉnh trước đây giữ nguyên số đang hiện, cộng tiếp từ bây giờ.
update public.b2c_session_summary_adjustments adj
set base_attended=c.attended,base_absent=c.absent,base_excused=c.excused,base_makeup=c.makeup
from public.b2c_session_summary_adjustments x
cross join lateral app.b2c_session_counts(x.enrollment_id) c
where x.enrollment_id=adj.enrollment_id;
alter table public.b2c_session_summary_adjustments
  alter column base_attended set not null,
  alter column base_absent set not null,
  alter column base_excused set not null,
  alter column base_makeup set not null;

create function app.b2c_adjusted_session_counts(p_enrollment_id uuid)
returns table(attended integer,absent integer,excused integer,makeup integer)
language sql stable security definer set search_path='' as $$
  select greatest(0,adj.attended+c.attended-adj.base_attended),
    greatest(0,adj.absent+c.absent-adj.base_absent),
    greatest(0,adj.excused+c.excused-adj.base_excused),
    greatest(0,adj.makeup+c.makeup-adj.base_makeup)
  from public.b2c_session_summary_adjustments adj
  cross join lateral app.b2c_session_counts(adj.enrollment_id) c
  where adj.enrollment_id=p_enrollment_id
$$;
revoke all on function app.b2c_adjusted_session_counts(uuid) from public,anon,authenticated;

create or replace function public.save_b2c_session_summary_adjustment(p_data jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare e public.b2c_enrollments; old public.b2c_session_summary_adjustments; v_reason text:=btrim(p_data->>'reason'); c record;
begin
 if p_data is null or jsonb_typeof(p_data)<>'object' or not app.has_b2c_permission('edit_students',(p_data->>'class_id')::uuid) then raise exception 'Không có quyền điều chỉnh số buổi.' using errcode='42501'; end if;
 if (p_data->>'enrollment_id') is null or (p_data->>'class_id') is null or v_reason is null or char_length(v_reason) not between 3 and 1000
  or (p_data->>'registered_sessions') !~ '^[1-9][0-9]{0,3}$' or (p_data->>'attended') !~ '^[0-9]{1,4}$' or (p_data->>'absent') !~ '^[0-9]{1,4}$' or (p_data->>'excused') !~ '^[0-9]{1,4}$' or (p_data->>'makeup') !~ '^[0-9]{1,4}$' then
  raise exception 'Nhập số buổi hợp lệ và lý do từ 3 đến 1.000 ký tự.' using errcode='22023';
 end if;
 select * into e from public.b2c_enrollments where id=(p_data->>'enrollment_id')::uuid and class_id=(p_data->>'class_id')::uuid for update;
 if not found then raise exception 'Học viên không thuộc lớp.' using errcode='22023'; end if;
 select * into old from public.b2c_session_summary_adjustments where enrollment_id=e.id for update;
 select * into c from app.b2c_session_counts(e.id);
 update public.b2c_enrollments set registered_sessions=(p_data->>'registered_sessions')::integer where id=e.id;
 insert into public.b2c_session_summary_adjustments(enrollment_id,attended,absent,excused,makeup,base_attended,base_absent,base_excused,base_makeup,reason,updated_by)
 values(e.id,(p_data->>'attended')::integer,(p_data->>'absent')::integer,(p_data->>'excused')::integer,(p_data->>'makeup')::integer,c.attended,c.absent,c.excused,c.makeup,v_reason,auth.uid())
 on conflict(enrollment_id) do update set attended=excluded.attended,absent=excluded.absent,excused=excluded.excused,makeup=excluded.makeup,
  base_attended=excluded.base_attended,base_absent=excluded.base_absent,base_excused=excluded.base_excused,base_makeup=excluded.base_makeup,
  reason=excluded.reason,updated_by=excluded.updated_by,updated_at=clock_timestamp();
 insert into public.b2c_session_summary_adjustment_history(enrollment_id,before_data,after_data,reason,actor_id)
 values(e.id,to_jsonb(old),jsonb_build_object('registered_sessions',(p_data->>'registered_sessions')::integer,'attended',(p_data->>'attended')::integer,'absent',(p_data->>'absent')::integer,'excused',(p_data->>'excused')::integer,'makeup',(p_data->>'makeup')::integer,
  'base_attended',c.attended,'base_absent',c.absent,'base_excused',c.excused,'base_makeup',c.makeup),v_reason,auth.uid());
end $$;

create or replace function public.read_b2c_session_summary_adjustments(p_class_id uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_object_agg(a.enrollment_id::text,jsonb_build_object('attended',v.attended,'absent',v.absent,'excused',v.excused,'makeup',v.makeup)),'{}'::jsonb)
 from public.b2c_session_summary_adjustments a join public.b2c_enrollments e on e.id=a.enrollment_id
 cross join lateral app.b2c_adjusted_session_counts(a.enrollment_id) v
 where e.class_id=p_class_id and app.has_b2c_permission('view_students',p_class_id);
$$;

create or replace function public.read_b2c_attended_sessions() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if not coalesce(app.is_manager(),false) then
    raise exception 'Không có quyền quản lý học viên B2C.' using errcode='42501';
  end if;
  return (
    select coalesce(jsonb_object_agg(x.enrollment_id::text,x.attended),'{}'::jsonb)
    from (
      select e.id as enrollment_id,case when adj.enrollment_id is null then counted.attended
        else greatest(0,adj.attended+coalesce(counted.attended,0)-adj.base_attended) end as attended
      from public.b2c_enrollments e
      left join public.b2c_session_summary_adjustments adj on adj.enrollment_id=e.id
      left join (
        select a.enrollment_id,m.class_id,count(*)::integer as attended
        from public.b2c_student_attendance a
        join public.b2c_class_meetings m on m.id=a.meeting_id
        where a.status in ('present','late','makeup')
          and m.status<>'cancelled' and m.ends_at<=now()
        group by a.enrollment_id,m.class_id
      ) counted on counted.enrollment_id=e.id and counted.class_id=e.class_id
    ) x
    where x.attended is not null
  );
end;
$$;
notify pgrst,'reload schema';
