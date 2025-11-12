import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import UsuarioDashboard from './pages/UsuarioDashboard';
import EntregadorDashboard from './pages/EntregadorDashboard';
import type { User } from './database';
import { authService } from './utils/auth';
import './App.css';

function App() {
  const [usuarioLogado, setUsuarioLogado] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carregar usuário do localStorage na inicialização
    const user = authService.getCurrentUser();
    if (user) {
      setUsuarioLogado(user);
    }
    setLoading(false);
  }, []);

  const handleLogin = (user: User) => {
    authService.login(user);
    setUsuarioLogado(user);
  };

  const handleLogout = () => {
    authService.logout();
    setUsuarioLogado(null);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '1.2rem',
        color: 'var(--cor-vermelha-primaria)'
      }}>
        Carregando...
      </div>
    );
  }

  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route
            path="/login"
            element={
              usuarioLogado ? (
                <Navigate
                  to={usuarioLogado.tipo === 'usuario' ? '/usuario' : '/entregador'}
                  replace
                />
              ) : (
                <Login onLogin={handleLogin} />
              )
            }
          />
          <Route
            path="/usuario"
            element={
              usuarioLogado && usuarioLogado.tipo === 'usuario' ? (
                <UsuarioDashboard usuario={usuarioLogado} onLogout={handleLogout} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/entregador"
            element={
              usuarioLogado && usuarioLogado.tipo === 'entregador' ? (
                <EntregadorDashboard
                  entregador={usuarioLogado}
                  onLogout={handleLogout}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
