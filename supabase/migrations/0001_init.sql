-- Enable UUID extension if not present
create extension if not exists "uuid-ossp";

create table team_members (
    id uuid primary key default gen_random_uuid(),
    email varchar(255) unique not null,
    name varchar(100) not null,
    created_at timestamptz default now()
);

create table member_availabilities (
    id bigint generated always as identity primary key,
    member_id uuid not null references team_members(id) on delete cascade,
    day_of_week varchar(9) not null check (day_of_week in ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
    start_time time not null,
    end_time time not null,
    constraint chk_time_window check (start_time < end_time)
);

create table meeting_preferences (
    id bigint generated always as identity primary key,
    member_id uuid not null unique references team_members(id) on delete cascade,
    preferred_day varchar(9) not null check (preferred_day in ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
    start_time time not null
);

-- Atomically writes a team member + their availability blocks + their single
-- meeting preference in one transaction. Any constraint violation rolls back
-- all inserts, satisfying the wizard's all-or-nothing submit requirement.
create or replace function submit_availability(
    p_name text,
    p_email text,
    p_availabilities jsonb, -- [{day_of_week, start_time, end_time}, ...]
    p_preferred_day text,
    p_preferred_start time
) returns uuid
language plpgsql
as $$
declare
    v_member_id uuid;
begin
    insert into team_members (email, name)
    values (p_email, p_name)
    returning id into v_member_id;

    insert into member_availabilities (member_id, day_of_week, start_time, end_time)
    select v_member_id, (a->>'day_of_week'), (a->>'start_time')::time, (a->>'end_time')::time
    from jsonb_array_elements(p_availabilities) a;

    insert into meeting_preferences (member_id, preferred_day, start_time)
    values (v_member_id, p_preferred_day, p_preferred_start);

    return v_member_id;
end;
$$;
