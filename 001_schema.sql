-- ============================================================
-- SCHEMA: Plataforma de Mentoria Power BI
-- Rode este arquivo no Supabase: SQL Editor > New query > colar > Run
-- ============================================================

-- Extensão usada para gerar UUIDs
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- USUÁRIOS
-- A senha em si NÃO fica nesta tabela: o Supabase Auth já guarda
-- a senha criptografada em auth.users. Esta tabela é o "perfil"
-- do usuário, ligado 1:1 ao auth.users por id.
-- ------------------------------------------------------------
create table public.usuarios (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  email text not null unique,
  perfil text not null check (perfil in ('admin','aluno')) default 'aluno',
  status text not null check (status in ('ativo','inativo')) default 'ativo',
  criado_em timestamptz not null default now(),
  ultimo_acesso timestamptz
);

-- ------------------------------------------------------------
-- CURSOS
-- ------------------------------------------------------------
create table public.cursos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text,
  criado_em timestamptz not null default now()
);

-- ------------------------------------------------------------
-- MÓDULOS
-- ------------------------------------------------------------
create table public.modulos (
  id uuid primary key default gen_random_uuid(),
  curso_id uuid not null references public.cursos(id) on delete cascade,
  nome text not null,
  ordem int not null default 0
);

-- ------------------------------------------------------------
-- AULAS
-- ------------------------------------------------------------
create table public.aulas (
  id uuid primary key default gen_random_uuid(),
  modulo_id uuid not null references public.modulos(id) on delete cascade,
  titulo text not null,
  conteudo text,
  ordem int not null default 0
);

-- ------------------------------------------------------------
-- MATRÍCULAS
-- Controla quais cursos cada aluno pode acessar
-- ------------------------------------------------------------
create table public.matriculas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  curso_id uuid not null references public.cursos(id) on delete cascade,
  matriculado_em timestamptz not null default now(),
  unique (usuario_id, curso_id)
);

-- ------------------------------------------------------------
-- PROGRESSO
-- Uma linha por (usuário, aula)
-- ------------------------------------------------------------
create table public.progresso (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  aula_id uuid not null references public.aulas(id) on delete cascade,
  status text not null check (status in ('nao_iniciado','em_andamento','concluido')) default 'nao_iniciado',
  percentual int not null default 0 check (percentual between 0 and 100),
  atualizado_em timestamptz not null default now(),
  unique (usuario_id, aula_id)
);

-- ------------------------------------------------------------
-- CERTIFICADOS (gerado quando o aluno conclui 100% de um curso)
-- ------------------------------------------------------------
create table public.certificados (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  curso_id uuid not null references public.cursos(id) on delete cascade,
  emitido_em timestamptz not null default now(),
  unique (usuario_id, curso_id)
);

-- Índices úteis para os relatórios do painel admin
create index idx_progresso_usuario on public.progresso(usuario_id);
create index idx_matriculas_usuario on public.matriculas(usuario_id);
create index idx_aulas_modulo on public.aulas(modulo_id);
create index idx_modulos_curso on public.modulos(curso_id);
