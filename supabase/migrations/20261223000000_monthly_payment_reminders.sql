alter table public.shared_plans
  add column due_day smallint not null default 5
    check (due_day between 1 and 28),
  add column payment_history jsonb not null default '[]'::jsonb
    check (jsonb_typeof(payment_history) = 'array');

update public.shared_plans as plan
set payment_history = coalesce(
  (
    select jsonb_agg(
      jsonb_build_object(
        'memberId', member->>'id',
        'period', to_char(now() at time zone 'Africa/Blantyre', 'YYYY-MM'),
        'paidAt', now()
      )
    )
    from jsonb_array_elements(plan.members) as members(member)
    where member->>'status' = 'received'
  ),
  '[]'::jsonb
);

update public.shared_plans as plan
set members = coalesce(
  (
    select jsonb_agg(
      case
        when member->>'status' = 'host' then member
        else jsonb_set(member, '{status}', '"due"'::jsonb)
      end
    )
    from jsonb_array_elements(plan.members) as members(member)
  ),
  '[]'::jsonb
);
