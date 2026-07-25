import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { entrar, session, perfil, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  // já logado? manda pra área certa
  if (!loading && session && perfil) {
    return <Navigate to={perfil.perfil === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    if (!email || !senha) {
      setErro('Preencha e-mail e senha para continuar.');
      return;
    }
    setEnviando(true);
    const { error } = await entrar(email.trim(), senha.trim());
    setEnviando(false);
    if (error) setErro(error.message === 'Invalid login credentials'
      ? 'E-mail ou senha incorretos.'
      : error.message);
  }

  return (
    <div className="login-screen">
      <div className="login-glow" />
      <div className="login-glow teal" />

      <div className="login-side">
        <div className="login-grid" />
        <div className="brand">
          <div className="brand-mark">PBI</div>
          <div className="brand-name">Mentoria Power BI</div>
        </div>

        <div className="login-pitch">
          <div className="eyebrow">ÁREA DO ALUNO</div>
          <h1>Sua mentoria de<br />Power BI, do zero<br />ao insight.</h1>
          <p>Entre com o acesso fornecido pelo administrador para continuar de onde parou.</p>
        </div>

        <div className="login-copyright">© Mentoria Power BI — turma introdutória</div>
      </div>

      <div className="login-form-wrap">
        <form className="login-card" onSubmit={handleSubmit}>
          <h2>Entrar na plataforma</h2>
          <div className="sub">Acesse com o e-mail cadastrado pelo administrador.</div>

          {erro && <div className="login-error show">{erro}</div>}

          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@exemplo.com"
              autoComplete="email"
            />
          </div>
          <div className="field">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <button className="btn-login" type="submit" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>

          <div className="login-help">Esqueceu a senha ou não tem acesso? Fale com o administrador.</div>
        </form>
      </div>
    </div>
  );
}
