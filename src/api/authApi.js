import apiClient from './client';

export const authApi = {
  /**
   * Register a new AUTHOR or EDITOR account.
   * POST /api/auth/register -> { token, id, name, email, role }
   */
  async register({ name, email, password, role }) {
    const { data } = await apiClient.post('/api/auth/register', {
      name,
      email,
      password,
      role,
    });
    return data;
  },

  /**
   * Authenticate an existing user and receive a JWT.
   * POST /api/auth/login -> { token, id, name, email, role }
   */
  async login({ email, password }) {
    const { data } = await apiClient.post('/api/auth/login', {
      email,
      password,
    });
    return data;
  },
};
