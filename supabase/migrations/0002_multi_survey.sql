-- Multi-survey support: add surveys table, scope team_members to a survey,
-- add create_survey RPC, and update submit_availability to be survey-aware.

create table surveys (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  title         text not null default 'Team Availability Survey',
  creator_name  text not null,
  creator_email text not null,
  enabled_steps jsonb not null default '["workCapacity","weeklyAvailability","meetingPreference"]',
  created_at    timestamptz default now()
);

-- Add survey_id to team_members (nullable so existing rows are unaffected)
alter table team_members
  add column survey_id uuid references surveys(id) on delete cascade;

-- Drop the global email uniqueness constraint; uniqueness is now per-survey
alter table team_members drop constraint team_members_email_key;
alter table team_members add constraint team_members_email_survey_unique unique (email, survey_id);

-- Create a survey and return its id + generated slug
create or replace function create_survey(
  p_title         text,
  p_creator_name  text,
  p_creator_email text,
  p_enabled_steps jsonb
) returns json
language plpgsql as $$
declare
  v_slug text;
  v_id   uuid;
begin
  -- Use first 10 chars of a UUID hex string as the slug
  v_slug := left(replace(gen_random_uuid()::text, '-', ''), 10);

  insert into surveys (slug, title, creator_name, creator_email, enabled_steps)
  values (v_slug, p_title, p_creator_name, p_creator_email, p_enabled_steps)
  returning id into v_id;

  return json_build_object('id', v_id, 'slug', v_slug);
end;
$$;

-- Replace submit_availability with a survey-aware version.
-- p_survey_id is required for slug-based surveys.
-- p_availabilities, p_preferred_day, p_preferred_start are optional —
-- omit them when the corresponding step is not enabled.
create or replace function submit_availability(
  p_name            text,
  p_email           text,
  p_availabilities  jsonb    default '[]',
  p_preferred_day   text     default null,
  p_preferred_start time     default null,
  p_survey_id       uuid     default null
) returns uuid
language plpgsql as $$
declare
  v_member_id uuid;
begin
  insert into team_members (email, name, survey_id)
  values (p_email, p_name, p_survey_id)
  returning id into v_member_id;

  if jsonb_array_length(p_availabilities) > 0 then
    insert into member_availabilities (member_id, day_of_week, start_time, end_time)
    select v_member_id,
           (a->>'day_of_week'),
           (a->>'start_time')::time,
           (a->>'end_time')::time
    from jsonb_array_elements(p_availabilities) a;
  end if;

  if p_preferred_day is not null and p_preferred_start is not null then
    insert into meeting_preferences (member_id, preferred_day, start_time)
    values (v_member_id, p_preferred_day, p_preferred_start);
  end if;

  return v_member_id;
end;
$$;
