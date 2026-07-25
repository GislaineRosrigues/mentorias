import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RotaProtegida from './components/RotaProtegida';

import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import GerenciarAlunos from './pages/admin/GerenciarAlunos';
import GerenciarCursos from './pages/admin/GerenciarCursos';
import Relatorios from './pages/admin/Relatorios';
import Dashboard from './pages/aluno/Dashboard';
import Aula from './pages/aluno/Aula';
import Certificados from './pages/aluno/Certificados';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />

          {/* Administrador */}
          <Route path="/admin" element={<RotaProtegida perfil="admin"><AdminDashboard /></RotaProtegida>} />
          <Route path="/admin/alunos" element={<RotaProtegida perfil="admin"><GerenciarAlunos /></RotaProtegida>} />
          <Route path="/admin/cursos" element={<RotaProtegida perfil="admin"><GerenciarCursos /></RotaProtegida>} />
          <Route path="/admin/relatorios" element={<RotaProtegida perfil="admin"><Relatorios /></RotaProtegida>} />

          {/* Aluno */}
          <Route path="/dashboard" element={<RotaProtegida perfil="aluno"><Dashboard /></RotaProtegida>} />
          <Route path="/aula/:aulaId" element={<RotaProtegida perfil="aluno"><Aula /></RotaProtegida>} />
          <Route path="/certificados" element={<RotaProtegida perfil="aluno"><Certificados /></RotaProtegida>} />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
