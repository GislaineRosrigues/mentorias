import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';

export default function Aula() {
  const { aulaId } = useParams();
  const { perfil } = useAuth();
  const navigate = useNavigate();
  const [aula, setAula] = useState(null);

  useEffect(() => {
    async function carregar() {
      const { data } = await supabase.from('aulas').select('*').eq('id', aulaId).single();
      setAula(data);

      // marca como "em andamento" assim que o aluno abre a aula
      await supabase.from('progresso').upsert({
        usuario_id: perfil.id,
        aula_id: aulaId,
        status: 'em_andamento',
        percentual: 50,
        atualizado_em: new Date().toISOString(),
      }, { onConflict: 'usuario_id,aula_id' });
    }
    if (perfil) carregar();
  }, [aulaId, perfil]);

  async function marcarConcluida() {
    await supabase.from('progresso').upsert({
      usuario_id: perfil.id,
      aula_id: aulaId,
      status: 'concluido',
      percentual: 100,
      atualizado_em: new Date().toISOString(),
    }, { onConflict: 'usuario_id,aula_id' });
    navigate('/dashboard');
  }

  if (!aula) return <div className="tela-carregando">Carregando aula...</div>;

  return (
    <div className="app-shell">
      <Sidebar perfilAtual="aluno" />
      <main className="main-area">
        <div className="eyebrow">Aula</div>
        <h2 className="modtitle">{aula.titulo}</h2>
        <div className="callout dica" style={{ whiteSpace: 'pre-wrap' }}>{aula.conteudo}</div>
        <button className="btn-pill" onClick={marcarConcluida}>Marcar como concluída</button>
      </main>
    </div>
  );
}
