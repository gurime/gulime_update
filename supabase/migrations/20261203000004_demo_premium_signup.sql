create or replace function public.start_demo_premium()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user_id uuid := auth.uid();
begin
  if authenticated_user_id is null then
    raise exception 'You must be signed in to start a demo subscription.';
  end if;

  insert into public.subscriptions (user_id, status, current_period_end)
  values (
    authenticated_user_id,
    'active',
    pg_catalog.now() + interval '30 days'
  )
  on conflict (user_id) do update
  set status = excluded.status,
      current_period_end = excluded.current_period_end
  where public.subscriptions.status not in ('active', 'trialing')
    or public.subscriptions.current_period_end is null
    or public.subscriptions.current_period_end <= pg_catalog.now();
end;
$$;

revoke all on function public.start_demo_premium() from public, anon, authenticated;
grant execute on function public.start_demo_premium() to authenticated;
