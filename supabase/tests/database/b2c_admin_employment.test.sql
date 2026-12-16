begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(4);

select has_table('public', 'b2c_admin_employment', 'B2C administrator employment is stored separately');
select ok((select relrowsecurity from pg_class where oid = 'public.b2c_admin_employment'::regclass), 'RLS is enabled');
select ok(has_table_privilege('authenticated', 'public.b2c_admin_employment', 'SELECT'), 'Authenticated role can read through RLS');
select ok(not has_table_privilege('authenticated', 'public.b2c_admin_employment', 'INSERT'), 'Client cannot create administrator employment records');

select * from finish();
rollback;
