import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Sidebar from '../../components/Sidebar';

export default function GerenciarAlunos() {
  const [alunos, setAlunos] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState(null); // registro sendo editado (ou null = novo)
  const [form, setForm] = useState({ nome: '', email: '', senha: '', curso_id: '' });
  const [mensagem, setMensagem] = useState('');

  async function carregar() {
    setCarregando(true);
    const [{ data: alunosData }, { data: cursosData }] = await Promise.all([
      supabase.from('usuarios').select('*').eq('perfil', 'aluno').order('nome'),
      supabase.from('cursos').select('id, nome').order('nome'),
    ]);
    setAlunos(alunosData ?? []);
    setCursos(cursosData ?? []);
    setCarregando(false);
  }

  useEffect(() => { carregar(); }, []);

  function abrirNovo() {
    setEditando(null);
    setForm({ nome: '', email: '', senha: '', curso_id: cursos[0]?.id ?? '' });
    setMensagem('');
    setModalAberto(true);
  }

  function abrirEdicao(aluno) {
    setEditando(aluno);
    setForm({ nome: aluno.nome, email: aluno.email, senha: '', curso_id: '' });
    setMensagem('');
    setModalAberto(true);
  }

  async function salvar(e) {
    e.preventDefault();
    setMensagem('');

    if (editando) {
      // edição: só nome (e-mail/senha têm fluxo próprio no Supabase Auth)
      const { error } = await supabase.from('usuarios').update({ nome: form.nome }).eq('id', editando.id);
      if (error) return setMensagem(error.message);
      setModalAberto(false);
      carregar();
      return;
    }

    // criação: chama a Edge Function (usa service role no servidor, nunca no navegador)
    const { data: sessao } = await supabase.auth.getSession();
    const resp = await supabase.functions.invoke('criar-aluno', {
      body: { nome: form.nome, email: form.email, senha: form.senha, curso_id: form.curso_id || null },
      headers: { Authorization: `Bearer ${sessao.session.access_token}` },
    });

    if (resp.error) {
      setMensagem(resp.error.message || 'Erro ao criar aluno.');
      return;
    }
    setModalAberto(false);
    carregar();
  }

  async function alternarStatus(aluno) {
    const novoStatus = aluno.status === 'ativo' ? 'inativo' : 'ativo';
    await supabase.from('usuarios').update({ status: novoStatus }).eq('id', aluno.id);
    carregar();
  }

  async function excluir(aluno) {
    if (!confirm(`Excluir o aluno ${aluno.nome}? Essa ação não pode ser desfeita.`)) return;
    await supabase.from('usuarios').delete().eq('id', aluno.id);
    carregar();
  }

  async function resetarSenha(aluno) {
    const novaSenha = prompt(`Nova senha para ${aluno.nome}:`);
    if (!novaSenha) return;
    const { data: sessao } = await supabase.auth.getSession();
    const resp = await supabase.functions.invoke('resetar-senha', {
      body: { usuario_id: aluno.id, nova_senha: novaSenha },
      headers: { Authorization: `Bearer ${sessao.session.access_token}` },
    });
    alert(resp.error ? `Erro: ${resp.error.message}` : 'Senha redefinida com sucesso.');
  }

  const alunosFiltrados = alunos.filter((a) =>
    (a.nome + a.email).toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="app-shell">
      <Sidebar perfilAtual="admin" />
      <main className="main-area">
        <div className="eyebrow">Painel administrativo</div>
        <h2 className="modtitle">Gerenciar alunos</h2>

        <div className="toolbar">
          <input
            className="search-input"
            placeholder="Pesquisar por nome ou e-mail..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <button className="btn-pill" onClick={abrirNovo}>+ Novo aluno</button>
        </div>

        {carregando ? (
          <p className="muted">Carregando alunos...</p>
        ) : (
          <table className="grid">
            <thead>
              <tr><th>Nome</th><th>E-mail</th><th>Status</th><th>Ações</th></tr>
            </thead>
            <tbody>
              {alunosFiltrados.map((a) => (
                <tr key={a.id}>
                  <td>{a.nome}</td>
                  <td>{a.email}</td>
                  <td>
                    <span className={'badge ' + (a.status === 'ativo' ? 'badge-on' : 'badge-off')}>
                      {a.status}
                    </span>
                  </td>
                  <td className="acoes">
                    <button onClick={() => abrirEdicao(a)}>Editar</button>
                    <button onClick={() => resetarSenha(a)}>Redefinir senha</button>
                    <button onClick={() => alternarStatus(a)}>{a.status === 'ativo' ? 'Bloquear' : 'Ativar'}</button>
                    <button onClick={() => excluir(a)} className="danger">Excluir</button>
                  </td>
                </tr>
              ))}
              {alunosFiltrados.length === 0 && (
                <tr><td colSpan={4} className="muted">Nenhum aluno encontrado.</td></tr>
              )}
            </tbody>
          </table>
        )}

        {modalAberto && (
          <div className="modal-backdrop" onClick={() => setModalAberto(false)}>
            <form className="modal-card" onClick={(e) => e.stopPropagation()} onSubmit={salvar}>
              <h3>{editando ? 'Editar aluno' : 'Novo aluno'}</h3>
              {mensagem && <div className="login-error show">{mensagem}</div>}

              <div className="field">
                <label>Nome completo</label>
                <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
              </div>

              {!editando && (
                <>
                  <div className="field">
                    <label>E-mail</label>
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                  </div>
                  <div className="field">
                    <label>Senha inicial</label>
                    <input type="text" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} required minLength={6} />
                  </div>
                  <div className="field">
                    <label>Curso vinculado</label>
                    <select value={form.curso_id} onChange={(e) => setForm({ ...form, curso_id: e.target.value })}>
                      <option value="">Selecionar depois</option>
                      {cursos.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                    </select>
                  </div>
                </>
              )}

              <div className="modal-actions">
                <button type="button" onClick={() => setModalAberto(false)}>Cancelar</button>
                <button type="submit" className="btn-pill">Salvar</button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
