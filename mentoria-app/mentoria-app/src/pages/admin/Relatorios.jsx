import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Sidebar from '../../components/Sidebar';

export default function Relatorios() {
  const [semAtividade, setSemAtividade] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      const limite = new Date();
      limite.setDate(limite.getDate() - 14); // 14 dias sem acesso

      const { data } = await supabase
        .from('usuarios')
        .select('nome, email, ultimo_acesso')
        .eq('perfil', 'aluno')
        .or(`ultimo_acesso.is.null,ultimo_acesso.lt.${limite.toISOString()}`)
        .order('ultimo_acesso', { ascending: true, nullsFirst: true });

      setSemAtividade(data ?? []);
      setCarregando(false);
    }
    carregar();
  }, []);

  return (
    <div className="app-shell">
      <Sidebar perfilAtual="admin" />
      <main className="main-area">
        <div className="eyebrow">Painel administrativo</div>
        <h2 className="modtitle">Relatórios</h2>
        <p className="modsub">Alunos sem atividade nos últimos 14 dias.</p>

        {carregando ? (
          <p className="muted">Carregando...</p>
        ) : semAtividade.length === 0 ? (
          <p className="muted">Todos os alunos tiveram atividade recente. 🎉</p>
        ) : (
          <table className="grid">
            <thead><tr><th>Nome</th><th>E-mail</th><th>Último acesso</th></tr></thead>
            <tbody>
              {semAtividade.map((u) => (
                <tr key={u.email}>
                  <td>{u.nome}</td>
                  <td>{u.email}</td>
                  <td>{u.ultimo_acesso ? new Date(u.ultimo_acesso).toLocaleDateString('pt-BR') : 'Nunca acessou'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </div>
  );
}
