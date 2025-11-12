import { database } from '../database';
import type { User } from '../database';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';

export const authService = {
  // Salvar token e dados do usuário no localStorage
  login: (user: User): void => {
    localStorage.setItem(TOKEN_KEY, user.id);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  // Remover token e dados do usuário
  logout: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  // Obter token
  getToken: (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
  },

  // Obter usuário logado
  getCurrentUser: (): User | null => {
    const token = localStorage.getItem(TOKEN_KEY);
    const userData = localStorage.getItem(USER_KEY);

    if (!token || !userData) {
      return null;
    }

    try {
      const user: User = JSON.parse(userData);
      // Verificar se o usuário ainda existe no database
      const usuarioAtualizado = database.buscarUsuarioPorId(user.id);
      if (usuarioAtualizado) {
        return usuarioAtualizado;
      }
      // Se não encontrou, limpar localStorage
      authService.logout();
      return null;
    } catch (error) {
      authService.logout();
      return null;
    }
  },

  // Verificar se está autenticado
  isAuthenticated: (): boolean => {
    return authService.getCurrentUser() !== null;
  },
};

