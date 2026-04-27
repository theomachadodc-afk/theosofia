-- Theosofia — schema inicial
-- Rode este script no SQL Editor do Supabase (Dashboard → SQL Editor → New query → cola tudo → Run)
-- É idempotente (pode rodar múltiplas vezes sem efeitos colaterais).

create extension if not exists pgcrypto;

-- =============================================================================
-- posts
-- =============================================================================
create table if not exists public.posts (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  slug          text not null unique,
  content       jsonb not null default '[]'::jsonb,
  tags          text[] not null default '{}',
  status        text not null default 'draft' check (status in ('draft','published')),
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists posts_status_published_at_idx
  on public.posts (status, published_at desc);

create index if not exists posts_slug_idx
  on public.posts (slug);

-- Trigger pra manter updated_at sincronizado em UPDATEs
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- =============================================================================
-- settings (key/value para about_content, github_url etc.)
-- =============================================================================
create table if not exists public.settings (
  key   text primary key,
  value text not null
);

-- =============================================================================
-- Row Level Security
-- =============================================================================
-- RLS ativada sem policies = só o service_role (servidor) acessa.
-- A app sempre passa pelo Server Components/Server Actions, nunca expõe
-- queries direto pro browser, então não precisamos de policies para o anon.
alter table public.posts    enable row level security;
alter table public.settings enable row level security;

-- =============================================================================
-- Grants
-- =============================================================================
-- A nova API key do Supabase (sb_secret_*) é mapeada pro role service_role,
-- mas projetos recentes não dão GRANT automático em tabelas de usuário.
-- Concedemos explicitamente. (service_role já bypassa RLS por padrão.)
grant usage on schema public to service_role;
grant all on public.posts to service_role;
grant all on public.settings to service_role;

-- =============================================================================
-- Seed: texto inicial da página /about
-- =============================================================================
insert into public.settings (key, value)
values (
  'about_content',
  E'Theosofia é um reservatório mental de ideias validadas — um caderno de campo público, mantido como acompanhamento de uma jornada de crescimento em filosofia, tecnologia e arte.\n\nAqui ficam apenas registros que sobreviveram a algum critério de retorno: o que pensei e ainda penso, o que li e ainda recomendaria, o que fiz e ainda assinaria. O resto fica de fora — não por descarte, mas por economia de atenção.\n\nO conteúdo desta página é editável pelo painel admin.'
)
on conflict (key) do nothing;
