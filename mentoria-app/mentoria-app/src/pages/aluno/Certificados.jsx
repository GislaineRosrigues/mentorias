import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';

export default function Certificados() {
  const { perfil } = useAuth();
  const [certificados, setCertificados] = useState([]);

  useEffect(() => {
    async function carregar() {
      const { data } = await supabase
        .from('certificados')
        .select('emitido_em, cursos ( nome )')
        .eq('usuario_id', perfil.id);
      setCertificados(data ?? []);
    }
    if (perfil) carregar();
  }, [perfil]);

  return (
    <div className="app-shell">
      <Sidebar perfilAtual="aluno" />
      <main className="main-area">
        <div className="eyebrow">Área do aluno</div>
        <h2 className="modtitle">Meus certificados</h2>

        {certificados.length === 0 ? (
          <p className="muted">Você ainda não concluiu nenhum curso. Continue estudando para desbloquear seu certificado!</p>
        ) : (
          <div className="cards-grid">
            {certificados.map((c, i) => (
              <div className="course-card" key={i}>
                <h3>{c.cursos?.nome}</h3>
                <p className="muted">Emitido em {new Date(c.emitido_em).toLocaleDateString('pt-BR')}</p>
                <button className="btn-pill">Baixar certificado</button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
