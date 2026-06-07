-- DateKeeper: Initial schema
-- Run this in your Supabase SQL editor or via supabase db push

-- Enums
create type occasion_type as enum (
  'birthday', 'anniversary', 'appointment', 'trip', 'custom'
);

create type priority_level as enum ('low', 'medium', 'high');

create type task_status as enum ('not_started', 'planned', 'done');

create type recurrence_type as enum ('none', 'yearly', 'monthly', 'weekly');

create type reminder_unit as enum ('days', 'weeks', 'months', 'custom');

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Households (couple/family shared space)
create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Our Household',
  invite_code text unique not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Household membership (max 2 users enforced in app + trigger)
create table public.household_members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  unique (household_id, user_id)
);

-- Important dates
create table public.important_dates (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  recipient text,
  occasion_type occasion_type not null default 'custom',
  occasion_date date not null,
  recurrence recurrence_type not null default 'none',
  notes text,
  action_items text,
  priority priority_level not null default 'medium',
  status task_status not null default 'not_started',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Reminder schedules per important date
create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  important_date_id uuid not null references public.important_dates(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  offset_value integer,
  offset_unit reminder_unit,
  custom_send_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Track sent notifications (prevent duplicates per occurrence)
create table public.sent_notifications (
  id uuid primary key default gen_random_uuid(),
  reminder_id uuid not null references public.reminders(id) on delete cascade,
  important_date_id uuid not null references public.important_dates(id) on delete cascade,
  occurrence_date date not null,
  sent_at timestamptz not null default now(),
  unique (reminder_id, occurrence_date)
);

-- Indexes
create index idx_household_members_user on public.household_members(user_id);
create index idx_important_dates_household on public.important_dates(household_id);
create index idx_important_dates_date on public.important_dates(occasion_date);
create index idx_reminders_date on public.reminders(important_date_id);
create index idx_sent_notifications_lookup on public.sent_notifications(reminder_id, occurrence_date);

-- Updated_at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger important_dates_updated_at
  before update on public.important_dates
  for each row execute function public.handle_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Limit household to 2 members
create or replace function public.check_household_member_limit()
returns trigger as $$
declare
  member_count integer;
begin
  select count(*) into member_count
  from public.household_members
  where household_id = new.household_id;

  if member_count >= 2 then
    raise exception 'Household can have at most 2 members';
  end if;

  return new;
end;
$$ language plpgsql;

create trigger enforce_household_member_limit
  before insert on public.household_members
  for each row execute function public.check_household_member_limit();

-- Helper: user belongs to household
create or replace function public.user_in_household(household uuid)
returns boolean as $$
  select exists (
    select 1 from public.household_members
    where household_id = household and user_id = auth.uid()
  );
$$ language sql stable security definer;

-- RLS
alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.important_dates enable row level security;
alter table public.reminders enable row level security;
alter table public.sent_notifications enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can view household partner profiles"
  on public.profiles for select
  using (
    exists (
      select 1 from public.household_members hm1
      join public.household_members hm2 on hm1.household_id = hm2.household_id
      where hm1.user_id = auth.uid() and hm2.user_id = profiles.id
    )
  );

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Households policies
create policy "Members can view their household"
  on public.households for select
  using (public.user_in_household(id));

create policy "Authenticated users can create households"
  on public.households for insert
  with check (auth.uid() = created_by);

create policy "Owners can update household"
  on public.households for update
  using (
    exists (
      select 1 from public.household_members
      where household_id = id and user_id = auth.uid() and role = 'owner'
    )
  );

-- Household members policies
create policy "Members can view household members"
  on public.household_members for select
  using (public.user_in_household(household_id));

create policy "Users can join via invite (insert self)"
  on public.household_members for insert
  with check (auth.uid() = user_id);

create policy "Owners can remove members"
  on public.household_members for delete
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.household_members hm
      where hm.household_id = household_members.household_id
        and hm.user_id = auth.uid()
        and hm.role = 'owner'
    )
  );

-- Important dates policies
create policy "Household members can view dates"
  on public.important_dates for select
  using (public.user_in_household(household_id));

create policy "Household members can create dates"
  on public.important_dates for insert
  with check (
    public.user_in_household(household_id) and auth.uid() = created_by
  );

create policy "Household members can update dates"
  on public.important_dates for update
  using (public.user_in_household(household_id));

create policy "Household members can delete dates"
  on public.important_dates for delete
  using (public.user_in_household(household_id));

-- Reminders policies
create policy "Household members can view reminders"
  on public.reminders for select
  using (
    exists (
      select 1 from public.important_dates d
      where d.id = important_date_id and public.user_in_household(d.household_id)
    )
  );

create policy "Household members can manage reminders"
  on public.reminders for insert
  with check (
    auth.uid() = created_by
    and exists (
      select 1 from public.important_dates d
      where d.id = important_date_id and public.user_in_household(d.household_id)
    )
  );

create policy "Household members can update reminders"
  on public.reminders for update
  using (
    exists (
      select 1 from public.important_dates d
      where d.id = important_date_id and public.user_in_household(d.household_id)
    )
  );

create policy "Household members can delete reminders"
  on public.reminders for delete
  using (
    exists (
      select 1 from public.important_dates d
      where d.id = important_date_id and public.user_in_household(d.household_id)
    )
  );

-- Sent notifications (service role only in practice; members can read)
create policy "Household members can view sent notifications"
  on public.sent_notifications for select
  using (
    exists (
      select 1 from public.important_dates d
      where d.id = important_date_id and public.user_in_household(d.household_id)
    )
  );

create policy "Service can insert sent notifications"
  on public.sent_notifications for insert
  with check (true);
