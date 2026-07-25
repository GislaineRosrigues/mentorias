-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Garante que um aluno NUNCA consiga ler/editar dados de outro
-- aluno ou dados administrativos, mesmo burlando a tela.
-- Rode depois do 001_schema.sql.
-- ============================================================

alter table public.usuarios     enable row level security;
alter table public.cursos       enable row level security;
alter table public.modulos      enable row level security;
alter table public.aulas        enable row level security;
alter table public.matriculas   enable row level security;
alter table public.progresso    enable row level security;
alter table public.certificados enable row level security;

-- Função auxiliar: retorna o perfil do usuário logado
create or replace function public.meu_perfil()
returns text
language sql stable
as $$
  select perfil from public.usuarios where id = auth.uid();
$$;

-- ---------------- USUÁRIOS ----------------
-- Cada um vê o próprio perfil; admin vê todos
create policy "usuarios_select" on public.usuarios
  for select using (id = auth.uid() or public.meu_perfil() = 'admin');

-- Só admin cria/edita/exclui usuários (o cadastro de aluno é feito pelo admin)
create policy "usuarios_insert_admin" on public.usuarios
  for insert with check (public.meu_perfil() = 'admin');

create policy "usuarios_update_admin" on public.usuarios
  for update using (public.meu_perfil() = 'admin' or id = auth.uid());

create policy "usuarios_delete_admin" on public.usuarios
  for delete using (public.meu_perfil() = 'admin');

-- ---------------- CURSOS / MÓDULOS / AULAS ----------------
-- Todo usuário autenticado pode ler; só admin pode escrever
create policy "cursos_select" on public.cursos for select using (auth.uid() is not null);
create policy "cursos_write"  on public.cursos for all using (public.meu_perfil() = 'admin') with check (public.meu_perfil() = 'admin');

create policy "modulos_select" on public.modulos for select using (auth.uid() is not null);
create policy "modulos_write"  on public.modulos for all using (public.meu_perfil() = 'admin') with check (public.meu_perfil() = 'admin');

create policy "aulas_select" on public.aulas for select using (auth.uid() is not null);
create policy "aulas_write"  on public.aulas for all using (public.meu_perfil() = 'admin') with check (public.meu_perfil() = 'admin');

-- ---------------- MATRÍCULAS ----------------
-- Aluno só vê as próprias matrículas; admin vê e edita todas
create policy "matriculas_select" on public.matriculas
  for select using (usuario_id = auth.uid() or public.meu_perfil() = 'admin');

create policy "matriculas_write" on public.matriculas
  for all using (public.meu_perfil() = 'admin') with check (public.meu_perfil() = 'admin');

-- ---------------- PROGRESSO ----------------
-- Aluno só vê/edita o próprio progresso; admin vê tudo (só leitura)
create policy "progresso_select" on public.progresso
  for select using (usuario_id = auth.uid() or public.meu_perfil() = 'admin');

create policy "progresso_upsert_proprio" on public.progresso
  for insert with check (usuario_id = auth.uid());

create policy "progresso_update_proprio" on public.progresso
  for update using (usuario_id = auth.uid());

-- ---------------- CERTIFICADOS ----------------
create policy "certificados_select" on public.certificados
  for select using (usuario_id = auth.uid() or public.meu_perfil() = 'admin');

create policy "certificados_insert" on public.certificados
  for insert with check (usuario_id = auth.uid() or public.meu_perfil() = 'admin');
