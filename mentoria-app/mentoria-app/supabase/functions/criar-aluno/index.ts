// Edge Function: criar-aluno
// Só pode ser chamada por um usuário já logado com perfil "admin".
// Usa a SERVICE_ROLE_KEY (fica só no servidor do Supabase, nunca no navegador)
// para criar o usuário no Auth + o registro na tabela "usuarios".

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

Deno.serve(async (req) => {
  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');

    // Cliente "do usuário que chamou", só pra confirmar que é admin
    const supabaseAsCaller = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await supabaseAsCaller.auth.getUser();
    if (!user) return json({ error: 'Não autenticado.' }, 401);

    const { data: perfilCaller } = await supabaseAsCaller
      .from('usuarios').select('perfil').eq('id', user.id).single();
    if (perfilCaller?.perfil !== 'admin') {
      return json({ error: 'Apenas administradores podem cadastrar alunos.' }, 403);
    }

    const { nome, email, senha, curso_id } = await req.json();
    if (!nome || !email || !senha) {
      return json({ error: 'Nome, e-mail e senha inicial são obrigatórios.' }, 400);
    }

    // Cliente com poder de administrador (service role) só existe aqui no servidor
    const admin = createClient(supabaseUrl, serviceRoleKey);

    const { data: novoUsuario, error: erroAuth } = await admin.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true,
    });
    if (erroAuth) return json({ error: erroAuth.message }, 400);

    const { error: erroPerfil } = await admin.from('usuarios').insert({
      id: novoUsuario.user.id,
      nome,
      email,
      perfil: 'aluno',
      status: 'ativo',
    });
    if (erroPerfil) return json({ error: erroPerfil.message }, 400);

    if (curso_id) {
      await admin.from('matriculas').insert({ usuario_id: novoUsuario.user.id, curso_id });
    }

    return json({ ok: true, usuario_id: novoUsuario.user.id });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
