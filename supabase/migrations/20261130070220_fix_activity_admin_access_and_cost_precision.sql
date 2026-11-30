-- Keep personal activities private even when a user also has the admin role.
drop policy if exists "activities browse public" on public.activities;
create policy "activities browse public"
  on public.activities
  for select
  to anon, authenticated
  using (
    is_public
    or created_by = (select auth.uid())
    or (private.is_admin() and created_by is null)
  );

drop policy if exists "admin manage public activities" on public.activities;
create policy "admin manage public activities"
  on public.activities
  for all
  to authenticated
  using (
    private.is_admin()
    and (is_public or created_by is null)
  )
  with check (
    private.is_admin()
    and (is_public or created_by is null)
  );

-- Support budgets and activity costs above 999,999.99 IRR.
alter table public.activities
  alter column cost type numeric(12, 2);

alter table public.preferences
  alter column budget type numeric(12, 2);
