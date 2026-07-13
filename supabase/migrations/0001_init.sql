-- =====================================================================
-- 日檢通 初始 schema
-- 內容表(唯讀)+ 使用者資料表 + RLS + profiles 自動建立 trigger
-- =====================================================================

-- ============================ 內容表 ============================

create table public.grammar_points (
  id            bigint generated always as identity primary key,
  level         text not null check (level in ('N5','N4','N3','N2','N1')),
  pattern       text not null,
  connection    text,
  meaning_zh    text not null,
  explanation   text,
  examples      jsonb not null default '[]',
  comparison    text,
  sort_order    int not null default 0
);

create table public.vocabulary (
  id            bigint generated always as identity primary key,
  level         text not null check (level in ('N5','N4','N3','N2','N1')),
  word          text not null,
  reading       text not null,
  accent        smallint,
  pos           text not null,
  meaning_zh    text not null,
  example_jp    text,
  example_zh    text,
  sort_order    int not null default 0
);

create table public.questions (
  id            bigint generated always as identity primary key,
  level         text not null check (level in ('N5','N4','N3','N2','N1')),
  category      text not null check (category in ('vocab','grammar')),
  qtype         text not null check (qtype in (
                  'kanji_reading','orthography','word_formation',
                  'context_fill','paraphrase','usage',
                  'grammar_form','sentence_order','text_grammar')),
  passage       text,
  stem          text not null,
  options       jsonb not null,
  answer_index  smallint not null check (answer_index between 0 and 3),
  explanation   text not null,
  grammar_id    bigint references public.grammar_points(id),
  vocab_id      bigint references public.vocabulary(id),
  created_at    timestamptz not null default now()
);

create index questions_level_cat_qtype_idx on public.questions (level, category, qtype);
create index grammar_points_level_idx on public.grammar_points (level, sort_order);
create index vocabulary_level_idx on public.vocabulary (level, sort_order);

-- ============================ 使用者資料表 ============================

create table public.profiles (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  display_name   text,
  default_level  text not null default 'N5' check (default_level in ('N5','N4','N3','N2','N1')),
  settings       jsonb not null default '{}',
  created_at     timestamptz not null default now()
);

create table public.quiz_sessions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  mode          text not null check (mode in ('practice','review','mock')),
  level         text not null,
  qtypes        text[],
  total         int not null,
  correct       int,
  duration_sec  int,
  started_at    timestamptz not null default now(),
  finished_at   timestamptz
);

create table public.answer_logs (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  question_id  bigint not null references public.questions(id),
  session_id   uuid references public.quiz_sessions(id),
  is_correct   boolean not null,
  answered_at  timestamptz not null default now()
);

create index answer_logs_user_time_idx on public.answer_logs (user_id, answered_at);

create table public.wrong_answers (
  user_id        uuid not null references auth.users(id) on delete cascade,
  question_id    bigint not null references public.questions(id),
  wrong_count    int not null default 1,
  correct_streak int not null default 0,
  last_wrong_at  timestamptz not null default now(),
  mastered       boolean not null default false,
  primary key (user_id, question_id)
);

create table public.study_marks (
  user_id    uuid not null references auth.users(id) on delete cascade,
  item_type  text not null check (item_type in ('grammar','vocab')),
  item_id    bigint not null,
  marked_at  timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

create table public.question_reports (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  question_id  bigint not null references public.questions(id),
  reason       text not null,
  created_at   timestamptz not null default now()
);

-- ============================ RLS ============================

-- 內容表:所有人可讀,無人可寫(匯入僅透過 service_role,繞過 RLS)
alter table public.grammar_points enable row level security;
alter table public.vocabulary enable row level security;
alter table public.questions enable row level security;

create policy "public read" on public.grammar_points for select using (true);
create policy "public read" on public.vocabulary for select using (true);
create policy "public read" on public.questions for select using (true);

-- 使用者資料表:僅本人可讀寫
alter table public.profiles enable row level security;
alter table public.quiz_sessions enable row level security;
alter table public.answer_logs enable row level security;
alter table public.wrong_answers enable row level security;
alter table public.study_marks enable row level security;
alter table public.question_reports enable row level security;

create policy "own rows" on public.profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on public.quiz_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on public.answer_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on public.wrong_answers
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows" on public.study_marks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 錯誤回報:本人可新增與查看自己的回報
create policy "insert own" on public.question_reports
  for insert with check (auth.uid() = user_id);
create policy "read own" on public.question_reports
  for select using (auth.uid() = user_id);

-- ============================ Trigger ============================

-- 註冊成功後自動建立 profile
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- handle_new_user 僅供 trigger 使用,禁止透過 API RPC 呼叫
revoke execute on function public.handle_new_user() from public, anon, authenticated;
