import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';

export default function Dashboard() {
  const { perfil } = useAuth();
  const navigate = useNavigate();
  const [cursos, setCursos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      if (!perfil) return;

      const { data: matriculas } = await supabase
        .from('matriculas')
        .select('curso_id, cursos ( id, nome, descricao )')
        .eq('usuario_id', perfil.id);

      const cursosComProgresso = await Promise.all(
        (matriculas ?? []).map(async (m) => {
          const { data: aulas } = await supabase
            .from('aulas')
            .select('id, titulo, ordem, modulos!inner(curso_id)')
            .eq('modulos.curso_id', m.curso_id)
            .order('ordem');

          const { data: progresso } = await supabase
            .from('progresso')
            .select('aula_id, status, percentual, atualizado_em')
            .eq('usuario_id', perfil.id)
            .in('aula_id', (aulas ?? []).map((a) => a.id));

          const totalAulas = aulas?.length ?? 0;
          const concluidas = (progresso ?? []).filter((p) => p.status === 'concluido').length;
          const pct = totalAulas ? Math.round((concluidas / totalAulas) * 100) : 0;

          const ultima = (progresso ?? []).sort(
            (a, b) => new Date(b.atualizado_em) - new Date(a.atualizado_em)
          )[0];
          const ultimaAula = aulas?.find((a) => a.id === ultima?.aula_id) ?? aulas?.[0];

          return {
            ...m.cursos,
            percentual: pct,
            totalAulas,
            ultimaAula,
          };
        })
      );

      setCursos(cursosComProgresso);
      setCarregando(false);
    }
    carregar();
  }, [perfil]);

  return (
    <div className="app-shell">
      <Sidebar perfilAtual="aluno" />
      <main className="main-area">
        <div className="eyebrow">Área do aluno</div>
        <h2 className="modtitle">Olá, {perfil?.nome?.split(' ')[0]} 👋</h2>
        <p className="modsub">Acompanhe seus cursos e continue de onde parou.</p>

        {carregando ? (
          <p className="muted">Carregando seus cursos...</p>
        ) : cursos.length === 0 ? (
          <p className="muted">Você ainda não está matriculado em nenhum curso. Fale com o administrador.</p>
        ) : (
          <div className="cards-grid">
            {cursos.map((c) => (
              <div className="course-card" key={c.id}>
                <h3>{c.nome}</h3>
                <p className="muted">{c.descricao}</p>
                <div className="mock-track"><div className="mock-track-fill" style={{ width: `${c.percentual}%` }} /></div>
                <div className="mock-caption">{c.percentual}% concluído · {c.totalAulas} aulas</div>
                <button
                  className="btn-pill"
                  onClick={() => c.ultimaAula && navigate(`/aula/${c.ultimaAula.id}`)}
                  disabled={!c.ultimaAula}
                >
                  Continuar de onde parei →
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
