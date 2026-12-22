-- Et2aked — اتأكد | initial schema (PostgreSQL / Supabase)
-- Design rule: the platform stores what a reporter said and what a moderator did.
-- It never stores a platform verdict about a person.

create extension if not exists "pgcrypto";

-- ---------- enums ----------
create type public.user_role      as enum ('user','moderator','admin');
create type public.identifier_type as enum ('phone','facebook','instagram','tiktok','website','whatsapp','name');
create type public.verify_state    as enum ('unverified','verified','failed');
create type public.report_status   as enum ('submitted','under_review','needs_info','published','rejected','withdrawn');
create type public.risk_level      as enum ('ok','caution','warn','unknown');
create type public.audit_action    as enum ('create','update','publish','unpublish','reject','request_info','object','withdraw','delete');

-- ---------- people ----------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  handle      text not null check (char_length(handle) between 2 and 40),
  role        public.user_role not null default 'user',
  created_at  timestamptz not null default now()
);

-- ---------- businesses ----------
create table public.businesses (
  id          uuid primary key default gen_random_uuid(),
  name_ar     text not null,
  name_en     text,
  category    text,
  location    text,
  created_by  uuid references public.profiles(id),
  created_at  timestamptz not null default now()
);

create table public.business_identifiers (
  id            uuid primary key default gen_random_uuid(),
  business_id   uuid not null references public.businesses(id) on delete cascade,
  type          public.identifier_type not null,
  value         text not null,
  value_norm    text not null,               -- phone normalised to 01xxxxxxxxx; handle lowercased; host without www
  source_url    text,
  source_label  text,
  state         public.verify_state not null default 'unverified',
  checked_at    timestamptz,
  created_at    timestamptz not null default now(),
  unique (type, value_norm)
);
create index on public.business_identifiers (value_norm);
create index on public.business_identifiers (business_id);

-- ---------- evidence ----------
create table public.evidence (
  id           uuid primary key default gen_random_uuid(),
  storage_path text not null,                -- Supabase Storage object path
  mime_type    text,
  byte_size    int,
  sha256       text,
  uploaded_by  uuid references public.profiles(id),
  created_at   timestamptz not null default now()
);

-- ---------- reports (attributed to their author, always) ----------
create table public.reports (
  id                uuid primary key default gen_random_uuid(),
  code              text not null unique,           -- ETQ-XXXX-XXXX shown to the reporter
  target_business_id uuid references public.businesses(id),
  target_type       public.identifier_type not null,
  target_value      text not null,
  target_name       text,
  category          text not null,
  description       text not null check (char_length(description) between 20 and 4000),
  reporter_id       uuid references public.profiles(id) on delete set null,
  reporter_handle   text not null,                  -- public-safe handle shown next to the report
  status            public.report_status not null default 'submitted',
  moderator_id      uuid references public.profiles(id),
  mod_note          text,
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index on public.reports (status, created_at desc);
create index on public.reports (target_type, target_value);
create index on public.reports (reporter_id);

create table public.report_evidence (
  report_id   uuid not null references public.reports(id) on delete cascade,
  evidence_id uuid not null references public.evidence(id) on delete cascade,
  primary key (report_id, evidence_id)
);

-- ---------- objections / corrections (right of reply) ----------
create table public.objections (
  id            uuid primary key default gen_random_uuid(),
  report_id     uuid not null references public.reports(id) on delete cascade,
  owner_id      uuid references public.profiles(id) on delete set null,
  owner_handle  text not null,
  body          text not null check (char_length(body) between 20 and 4000),
  status        public.report_status not null default 'submitted',
  created_at    timestamptz not null default now()
);
create index on public.objections (report_id);

-- ---------- append-only moderation + audit trail ----------
create table public.moderation_actions (
  id          bigserial primary key,
  report_id   uuid references public.reports(id) on delete cascade,
  actor_id    uuid references public.profiles(id),
  action      public.audit_action not null,
  note        text,
  created_at  timestamptz not null default now()
);

create table public.audit_log (
  id          bigserial primary key,
  actor_id    uuid references public.profiles(id),
  entity      text not null,               -- 'report' | 'objection' | 'business' | 'identifier'
  entity_id   text not null,
  action      public.audit_action not null,
  diff        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index on public.audit_log (entity, entity_id);

-- ---------- risk assessments (facts vs analysis kept apart) ----------
create table public.risk_assessments (
  id            uuid primary key default gen_random_uuid(),
  business_id   uuid not null references public.businesses(id) on delete cascade,
  level         public.risk_level not null,
  facts         jsonb not null default '[]'::jsonb,   -- [{label, source_url, checked_at}]
  analysis      jsonb not null default '[]'::jsonb,   -- [{reason}]
  limits        jsonb not null default '[]'::jsonb,
  rules_version text not null,
  computed_at   timestamptz not null default now()
);

-- ---------- official authorities (verified contacts only) ----------
create table public.authorities (
  id           text primary key,
  name_ar      text not null,
  name_en      text not null,
  category     text not null,                  -- police | consumer | bank | telecom
  handles_ar   text not null,
  handles_en   text not null,
  phones       jsonb not null,                 -- [{label_ar,label_en,number}]
  website      text not null,
  email        text,
  steps_ar     jsonb not null default '[]'::jsonb,
  steps_en     jsonb not null default '[]'::jsonb,
  source_url   text not null,
  verified_on  date not null,
  note_ar      text,
  note_en      text
);

-- ---------- ai analyses (interface exists before any credential does) ----------
create table public.ai_analyses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles(id) on delete set null,
  input_kind  text not null,                  -- ad_text | chat_text | screenshot | website
  input_ref   text,
  indicators  jsonb not null default '[]'::jsonb,
  risk_level  public.risk_level,
  confidence  numeric(3,2),
  limits      jsonb not null default '[]'::jsonb,
  created_at  timestamptz not null default now()
);

-- ---------- plans ----------
create table public.plans (
  id        text primary key,                 -- 'free' | 'premium'
  name_ar   text not null,
  name_en   text not null,
  price_egp numeric(10,2) not null default 0,
  limits    jsonb not null default '{}'::jsonb
);

create table public.subscriptions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  plan_id    text not null references public.plans(id),
  status     text not null default 'inactive', -- inactive | active | past_due | canceled
  started_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- public-safe view: published reports only ----------
create view public.public_reports as
  select r.id, r.code, r.target_type, r.target_value, r.target_name, r.category,
         r.description, r.reporter_handle, r.published_at, r.target_business_id,
         (select count(*) from public.report_evidence e where e.report_id = r.id) as evidence_count
  from public.reports r
  where r.status = 'published';

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger reports_touch before update on public.reports
for each row execute function public.touch_updated_at();
