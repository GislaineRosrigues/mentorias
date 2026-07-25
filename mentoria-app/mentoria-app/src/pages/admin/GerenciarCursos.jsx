import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Sidebar from '../../components/Sidebar';

export default function GerenciarCursos() {
  const [cursos, setCursos] = useState([]);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');

  async function carregar() {
    const { data } = await supabase.from('cursos').select('*').order('nome');
    setCursos(data ?? []);
  }
  useEffect(() => { carregar(); }, []);

  async function criarCurso(e) {
    e.preventDefault();
    if (!nome.trim()) return;
    await supabase.from('cursos').insert({ nome, descricao });
    setNome(''); setDescricao('');
    carregar();
  }

  async function excluirCurso(id) {
    if (!confirm('Excluir este curso? Módulos e aulas vinculados também serão removidos.')) return;
    await supabase.from('cursos').delete().eq('id', id);
    carregar();
  }

  return (
    <div className="app-shell">
      <Sidebar perfilAtual="admin" />
      <main className="main-area">
        <div className="eyebrow">Painel administrativo</div>
        <h2 className="modtitle">Cursos e módulos</h2>
        <p className="modsub">
          Cadastro de cursos aqui. Módulos e aulas de cada curso podem ser gerenciados a partir desta mesma tela —
          esta é a base inicial; amplie com uma view de módulos/aulas por curso conforme sua necessidade.
        </p>

        <form className="panel" onSubmit={criarCurso} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="field" style={{ flex: 1, minWidth: 200 }}>
            <label>Nome do curso</label>
            <input value={nome} onChange={(e) => setNome(e.target.value)} />
          </div>
          <div className="field" style={{ flex: 2, minWidth: 240 }}>
            <label>Descrição</label>
            <input value={descricao} onChange={(e) => setDescricao(e.target.value)} />
          </div>
          <button className="btn-pill" type="submit">+ Novo curso</button>
        </form>

        <table className="grid">
          <thead><tr><th>Nome</th><th>Descrição</th><th>Ações</th></tr></thead>
          <tbody>
            {cursos.map((c) => (
              <tr key={c.id}>
                <td>{c.nome}</td>
                <td>{c.descricao}</td>
                <td className="acoes"><button onClick={() => excluirCurso(c.id)} className="danger">Excluir</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>
    </div>
  );
}
