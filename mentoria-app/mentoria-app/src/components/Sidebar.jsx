import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ perfilAtual }) {
  const { perfil, sair } = useAuth();

  const linksAdmin = [
    { to: '/admin', label: 'Visão geral', end: true },
    { to: '/admin/alunos', label: 'Gerenciar alunos' },
    { to: '/admin/cursos', label: 'Cursos e módulos' },
    { to: '/admin/relatorios', label: 'Relatórios' },
  ];
  const linksAluno = [
    { to: '/dashboard', label: 'Meus cursos', end: true },
    { to: '/certificados', label: 'Certificados' },
  ];

  const links = perfilAtual === 'admin' ? linksAdmin : linksAluno;

  return (
    <aside id="sidebar">
      <div className="brand">
        <div className="brand-mark">PBI</div>
        <div className="brand-name">Mentoria Power BI</div>
      </div>
      <div className="brand-sub">{perfilAtual === 'admin' ? 'Painel administrativo' : 'Área do aluno'}</div>

      <nav className="modlist">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => 'modlink' + (isActive ? ' active' : '')}>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="student-label">{perfil?.nome}</div>
        <button onClick={sair} className="btn-logout">Sair da conta</button>
      </div>
    </aside>
  );
}
