create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.admin_roles where user_id=auth.uid());
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

drop policy "categories visible" on public.categories;
drop policy "admin manage categories" on public.categories;
drop policy "activities browse public" on public.activities;
drop policy "admin manage public activities" on public.activities;
drop policy "admin roles visible to admins" on public.admin_roles;
drop policy "admins review deletion requests" on public.deletion_requests;
drop policy "admins process deletion requests" on public.deletion_requests;

create policy "categories visible" on public.categories for select to anon,authenticated using(is_active or private.is_admin());
create policy "admin manage categories" on public.categories for all to authenticated using(private.is_admin()) with check(private.is_admin());
create policy "activities browse public" on public.activities for select to anon,authenticated using(is_public or created_by=auth.uid() or private.is_admin());
create policy "admin manage public activities" on public.activities for all to authenticated using(private.is_admin()) with check(private.is_admin());
create policy "admin roles visible to admins" on public.admin_roles for select to authenticated using(private.is_admin());
create policy "admins review deletion requests" on public.deletion_requests for select to authenticated using(private.is_admin());
create policy "admins process deletion requests" on public.deletion_requests for update to authenticated using(private.is_admin()) with check(private.is_admin());

drop function public.is_admin();
revoke all on function public.handle_new_user() from public, anon, authenticated;
