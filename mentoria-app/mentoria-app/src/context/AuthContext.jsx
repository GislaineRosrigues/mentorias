import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [perfil, setPerfil] = useState(null); // registro da tabela "usuarios"
  const [loading, setLoading] = useState(true);

  async function carregarPerfil(userId) {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Erro ao carregar perfil:', error);
      setPerfil(null);
      return;
    }
    setPerfil(data);

    // registra último acesso (não bloqueia a UI se falhar)
    supabase
      .from('usuarios')
      .update({ ultimo_acesso: new Date().toISOString() })
      .eq('id', userId)
      .then(() => {});
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) carregarPerfil(session.user.id);
      else setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        carregarPerfil(session.user.id).finally(() => setLoading(false));
      } else {
        setPerfil(null);
        setLoading(false);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (perfil !== null) setLoading(false);
  }, [perfil]);

  async function entrar(email, senha) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) return { error };

    // bloqueia login de usuário inativo
    const { data: perfilData } = await supabase
      .from('usuarios')
      .select('status')
      .eq('id', data.user.id)
      .single();

    if (perfilData?.status === 'inativo') {
      await supabase.auth.signOut();
      return { error: { message: 'Este usuário está inativo. Fale com o administrador.' } };
    }

    return { error: null };
  }

  async function sair() {
    await supabase.auth.signOut();
  }

  const value = {
    session,
    usuario: session?.user ?? null,
    perfil,          // { id, nome, email, perfil: 'admin'|'aluno', status, ... }
    loading,
    entrar,
    sair,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>');
  return ctx;
}
