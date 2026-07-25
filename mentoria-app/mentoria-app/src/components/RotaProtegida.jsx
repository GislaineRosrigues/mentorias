import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Uso:
 * <RotaProtegida perfil="admin"><AdminDashboard/></RotaProtegida>
 * <RotaProtegida perfil="aluno"><Dashboard/></RotaProtegida>
 * <RotaProtegida><QualquerLogado/></RotaProtegida>  (sem restrição de perfil)
 */
export default function RotaProtegida({ children, perfil }) {
  const { session, perfil: meuPerfil, loading } = useAuth();

  if (loading) {
    return <div className="tela-carregando">Carregando...</div>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (perfil && meuPerfil?.perfil !== perfil) {
    // aluno tentando abrir /admin, ou vice-versa
    const destino = meuPerfil?.perfil === 'admin' ? '/admin' : '/dashboard';
    return <Navigate to={destino} replace />;
  }

  return children;
}
