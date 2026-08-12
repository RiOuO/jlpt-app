-- =====================================================================
-- 閱讀功能:文章內容表(唯讀)
-- 各級別新聞/短文,日文含 furigana 標記、逐段中文翻譯
-- =====================================================================

create table public.articles (
  id            bigint generated always as identity primary key,
  level         text not null check (level in ('N5','N4','N3','N2','N1')),
  category      text not null default 'news',
  title         text not null,        -- 日文標題(含 furigana 標記:漢字[かな])
  title_zh      text not null,        -- 中文標題
  summary_zh    text,                 -- 中文導讀/摘要
  body          jsonb not null default '[]',  -- [{ jp, zh }] 逐段,jp 含 furigana 標記
  source        text,
  word_count    int,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now()
);

create index articles_level_idx on public.articles (level, sort_order);

-- 內容表:所有人可讀,無人可寫(匯入僅透過 service_role,繞過 RLS)
alter table public.articles enable row level security;
create policy "public read" on public.articles for select using (true);
