create table public.shared_plans (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  monthly_cost numeric(10, 2) not null check (monthly_cost > 0),
  members jsonb not null default '[]'::jsonb check (jsonb_typeof(members) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index shared_plans_owner_created_idx
  on public.shared_plans (owner_id, created_at);

alter table public.shared_plans enable row level security;

create policy "Owners can manage their shared plans"
  on public.shared_plans
  for all
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.shared_plans to authenticated;
