import { useState } from 'react';
import { database } from '../database';
import type { User } from '../database';
import './Login.css';

interface LoginProps {
  onLogin: (user: User) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [tipoUsuario, setTipoUsuario] = useState<'usuario' | 'entregador'>('usuario');
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    senha: '',
  });
  const [erro, setErro] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    if (isLogin) {
      // Fazer login
      const usuario = database.fazerLogin(formData.email, formData.senha);
      if (usuario) {
        onLogin(usuario);
      } else {
        setErro('Email ou senha incorretos!');
      }
    } else {
      // Criar conta
      if (!formData.nome || !formData.email || !formData.senha) {
        setErro('Preencha todos os campos!');
        return;
      }

      const usuarioExistente = database.buscarUsuarioPorEmail(formData.email);
      if (usuarioExistente) {
        setErro('Este email já está cadastrado!');
        return;
      }

      const novoUsuario = database.criarUsuario(
        formData.nome,
        formData.email,
        formData.senha,
        tipoUsuario
      );
      onLogin(novoUsuario);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">
          {isLogin ? 'Entrar' : 'Cadastrar'}
        </h1>
        <p className="login-subtitle">
          {isLogin
            ? 'Acesse sua conta'
            : 'Crie uma nova conta'}
        </p>

        {!isLogin && (
          <div className="tipo-usuario-selector">
            <button
              type="button"
              className={`tipo-btn ${tipoUsuario === 'usuario' ? 'active' : ''}`}
              onClick={() => setTipoUsuario('usuario')}
            >
              👤 Usuário
            </button>
            <button
              type="button"
              className={`tipo-btn ${tipoUsuario === 'entregador' ? 'active' : ''}`}
              onClick={() => setTipoUsuario('entregador')}
            >
              🚴 Entregador
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="nome">Nome</label>
              <input
                id="nome"
                type="text"
                placeholder="Seu nome completo"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              placeholder="••••••••"
              value={formData.senha}
              onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
            />
          </div>

          {erro && <div className="erro-message">{erro}</div>}

          <button type="submit" className="btn-primary login-submit">
            {isLogin ? 'Entrar' : 'Cadastrar'}
          </button>
        </form>

        <div className="login-switch">
          <span>
            {isLogin ? 'Não tem uma conta? ' : 'Já tem uma conta? '}
          </span>
          <button
            type="button"
            className="link-button"
            onClick={() => {
              setIsLogin(!isLogin);
              setErro('');
              setFormData({ nome: '', email: '', senha: '' });
            }}
          >
            {isLogin ? 'Cadastre-se' : 'Fazer login'}
          </button>
        </div>
      </div>
    </div>
  );
}

