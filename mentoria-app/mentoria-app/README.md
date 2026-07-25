# Mentoria Power BI — Plataforma com login e perfis

Frontend em React (Vite) + backend/banco em Supabase (Postgres + Auth + RLS).

## O que já está pronto
- Login único em `/login`, redirecionando automaticamente para `/admin` (administrador) ou `/dashboard` (aluno).
- Proteção de rota por perfil (`RotaProtegida.jsx`) — aluno não consegue abrir páginas `/admin/*`.
- Banco de dados completo (`supabase/migrations`) com as tabelas: usuarios, cursos, modulos, aulas, matriculas, progresso, certificados.
- Regras de segurança (RLS) que impedem um aluno de ler/editar dados de outro aluno ou dados administrativos, **mesmo tentando via API diretamente**.
- Cadastro de aluno feito **só pelo admin** (não existe tela de cadastro público) — via Edge Function segura.
- Reset de senha, bloquear/ativar aluno, editar, excluir, pesquisar.
- Dashboard do aluno com progresso, "continuar de onde parei", certificados.
- Dashboard admin com indicadores (total de alunos, ativos, cursos, taxa média de conclusão, últimos acessos, alunos sem atividade).

## O que ainda precisa de atenção (próximos passos, fora do escopo desta primeira entrega)
- Tela de cadastro de módulos/aulas dentro de "Cursos e módulos" (hoje só cursos têm CRUD completo pela interface — módulos/aulas podem ser inseridos direto no Supabase Table Editor por enquanto).
- Geração real do arquivo de certificado em PDF (hoje é só o registro no banco).
- Gráficos visuais no painel admin (hoje os indicadores são numéricos).

---

## Passo 1 — Criar o projeto no Supabase
1. Acesse **supabase.com** → **New Project**.
2. Anote a senha do banco que você definir.
3. Aguarde a criação (~2 min).

## Passo 2 — Rodar o banco de dados
1. No painel do Supabase, vá em **SQL Editor**.
2. Cole o conteúdo de `supabase/migrations/001_schema.sql` e clique em **Run**.
3. Cole o conteúdo de `supabase/migrations/002_rls.sql` e clique em **Run**.

## Passo 3 — Criar o primeiro administrador
Como não existe cadastro público, o **primeiro admin** precisa ser criado manualmente:
1. No Supabase, vá em **Authentication > Users > Add user** → crie com seu e-mail e uma senha.
2. Copie o **UUID** desse usuário criado.
3. No **SQL Editor**, rode:
   ```sql
   insert into public.usuarios (id, nome, email, perfil, status)
   values ('COLE_O_UUID_AQUI', 'Seu Nome', 'seuemail@exemplo.com', 'admin', 'ativo');
   ```
Pronto — esse e-mail já pode logar em `/login` e cair direto em `/admin`.

## Passo 4 — Publicar as Edge Functions (criar aluno / resetar senha)
Essas duas ações usam a chave de administrador do Supabase, que **nunca** pode ficar no navegador — por isso rodam como Edge Function (servidor do próprio Supabase).

Instale a CLI do Supabase e rode, na raiz do projeto:
```bash
npx supabase login
npx supabase link --project-ref SEU_PROJECT_REF
npx supabase functions deploy criar-aluno
npx supabase functions deploy resetar-senha
```
(`SEU_PROJECT_REF` está em Project Settings > General.)

## Passo 5 — Configurar as variáveis de ambiente do frontend
1. Copie `.env.example` para `.env`.
2. Preencha com os valores de **Project Settings > API** do seu projeto Supabase:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```

## Passo 6 — Rodar localmente
```bash
npm install
npm run dev
```
Abra `http://localhost:5173/login`.

## Passo 7 — Publicar (deploy)
```bash
npm run build
```
Isso gera a pasta `dist/`. Você pode:
- Arrastar a pasta `dist` no **Netlify Drop** (mesmo fluxo que você já usou), **ou**
- Conectar o repositório no Netlify/Vercel para deploy automático a cada alteração.

⚠️ Importante: no painel do Netlify/Vercel, configure as mesmas variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em **Site settings > Environment variables** — o build só funciona com elas.

## Cadastrando alunos no dia a dia
Depois de logado como admin: **Gerenciar alunos → + Novo aluno** → preencha nome, e-mail, senha inicial e curso. O aluno já pode logar em `/login` imediatamente.
