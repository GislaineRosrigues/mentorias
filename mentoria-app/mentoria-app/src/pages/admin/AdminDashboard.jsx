import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import Sidebar from '../../components/Sidebar';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      const [{ count: totalAlunos }, { count: alunosAtivos }, { count: totalCursos }, { data: progresso }] =
        await Promise.all([
          supabase.from('usuarios').select('*', { count: 'exact', head: true }).eq('perfil', 'aluno'),
          supabase.from('usuarios').select('*', { count: 'exact', head: true }).eq('perfil', 'aluno').eq('status', 'ativo'),
          supabase.from('cursos').select('*', { count: 'exact', head: true }),
          supabase.from('progresso').select('percentual'),
        ]);

      const media = progresso?.length
        ? Math.round(progresso.reduce((s, p) => s + p.percentual, 0) / progresso.length)
        : 0;

      const { data: ultimosAcessos } = await supabase
        .from('usuarios')
        .select('nome, email, ultimo_acesso')
        .eq('perfil', 'aluno')
        .order('ultimo_acesso', { ascending: false, nullsFirst: false })
        .limit(6);

      setStats({
        totalAlunos: totalAlunos ?? 0,
        alunosAtivos: alunosAtivos ?? 0,
        totalCursos: totalCursos ?? 0,
        taxaMedia: media,
        ultimosAcessos: ultimosAcessos ?? [],
      });
      setCarregando(false);
    }
    carregar();
  }, []);

  return (
    <div className="app-shell">
      <Sidebar perfilAtual="admin" />
      <main className="main-area">
        <div className="eyebrow">Painel administrativo</div>
        <h2 className="modtitle">Visão geral</h2>

        {carregando ? (
          <p className="muted">Carregando indicadores...</p>
        ) : (
          <>
            <div className="cards-grid">
              <div className="stat-card">
                <div className="stat-n">{stats.totalAlunos}</div>
                <div className="stat-l">Total de alunos</div>
              </div>
              <div className="stat-card">
                <div className="stat-n">{stats.alunosAtivos}</div>
                <div className="stat-l">Alunos ativos</div>
              </div>
              <div className="stat-card">
                <div className="stat-n">{stats.totalCursos}</div>
                <div className="stat-l">Cursos cadastrados</div>
              </div>
              <div className="stat-card">
                <div className="stat-n">{stats.taxaMedia}%</div>
                <div className="stat-l">Taxa média de conclusão</div>
              </div>
            </div>

            <div className="panel">
              <h3>Últimos acessos</h3>
              <table className="grid">
                <thead>
                  <tr><th>Aluno</th><th>E-mail</th><th>Último acesso</th></tr>
                </thead>
                <tbody>
                  {stats.ultimosAcessos.map((u) => (
                    <tr key={u.email}>
                      <td>{u.nome}</td>
                      <td>{u.email}</td>
                      <td>{u.ultimo_acesso ? new Date(u.ultimo_acesso).toLocaleString('pt-BR') : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Link className="btn-pill" to="/admin/alunos">Gerenciar alunos →</Link>
          </>
        )}
      </main>
    </div>
  );
}
