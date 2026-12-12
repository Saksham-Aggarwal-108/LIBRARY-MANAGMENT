import { request, setToken, removeToken } from './apiClient';

export const authService = {
  register(userData) {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  },

  login(credentials) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    }).then((data) => {
      if (data.token) {
        setToken(data.token, Boolean(credentials.remember));
      }
      return data;
    });
  },

  getProfile() {
    return request('/auth/me', { method: 'GET' });
  },

  logout() {
    return request('/auth/logout', { method: 'POST' }).finally(() => {
      removeToken();
    });
  },

  forgotPassword(identifier) {
    return request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier })
    });
  },

  resetPassword(payload) {
    return request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  updateProfile(profileData) {
    return request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  },

  changePassword(passwordData) {
    return request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwordData)
    });
  }
};
