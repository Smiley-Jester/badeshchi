create policy "admins review deletion requests" on public.deletion_requests
  for select to authenticated using(public.is_admin());
create policy "admins process deletion requests" on public.deletion_requests
  for update to authenticated using(public.is_admin()) with check(public.is_admin());
grant update on public.deletion_requests to authenticated;
