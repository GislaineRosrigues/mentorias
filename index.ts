// Edge Function: resetar-senha
// Só admin pode chamar. Define uma nova senha para o usuário indicado.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

Deno.serve(async (req) => {
  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');

    const supabaseAsCaller = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await supabaseAsCaller.auth.getUser();
    if (!user) return json({ error: 'Não autenticado.' }, 401);

    const { data: perfilCaller } = await supabaseAsCaller
      .from('usuarios').select('perfil').eq('id', user.id).single();
    if (perfilCaller?.perfil !== 'admin') {
      return json({ error: 'Apenas administradores podem redefinir senhas.' }, 403);
    }

    const { usuario_id, nova_senha } = await req.json();
    if (!usuario_id || !nova_senha) {
      return json({ error: 'usuario_id e nova_senha são obrigatórios.' }, 400);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);
    const { error } = await admin.auth.admin.updateUserById(usuario_id, { password: nova_senha });
    if (error) return json({ error: error.message }, 400);

    return json({ ok: true });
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
