/**
 * TaskFlow — Authentication Service
 *
 * Handles all HTTP calls related to user authentication.
 * When VITE_USE_MOCK=true, uses localStorage simulation (no backend required).
 * When VITE_USE_MOCK=false, calls the real Flask REST API.
 *
 * All functions return Axios-style promise shapes: { data: { success, message, data } }
 */

import api from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

export const authService = {
  // ── Login ──────────────────────────────────────────────────────────────────
  login: async (email, password) => {
    if (USE_MOCK) {
      await delay(300);
      const accounts = JSON.parse(localStorage.getItem('taskflow_accounts')) || [];
      const account = accounts.find(
        (acc) => acc.email.toLowerCase() === email.toLowerCase() && acc.password === password
      );

      if (account) {
        const user = {
          name: account.name,
          full_name: account.name,
          email: account.email,
          avatar: account.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(account.email)}`,
          role: account.role || 'Team Member',
          joinedDate: account.joinedDate || 'July 2026',
        };
        // Return mock response in same shape as real API
        return {
          data: {
            success: true,
            message: 'Login successful.',
            data: { token: 'mock-jwt-token-12345', user },
          },
        };
      }
      // Throw in Axios error shape so AuthContext can catch it
      const err = new Error('Invalid email or password.');
      err.response = { data: { success: false, message: 'Invalid email or password.' } };
      throw err;
    }

    // Real API call
    return api.post('/auth/login', { email, password });
  },

  // ── Register ───────────────────────────────────────────────────────────────
  register: async (name, email, password) => {
    if (USE_MOCK) {
      await delay(300);
      const accounts = JSON.parse(localStorage.getItem('taskflow_accounts')) || [];
      const emailExists = accounts.some(
        (acc) => acc.email.toLowerCase() === email.toLowerCase()
      );

      if (emailExists) {
        const err = new Error('An account with this email address already exists.');
        err.response = {
          data: { success: false, message: 'An account with this email address already exists.' },
        };
        throw err;
      }

      const newAccount = {
        name,
        email,
        password,
        role: 'Team Member',
        joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      };
      localStorage.setItem('taskflow_accounts', JSON.stringify([...accounts, newAccount]));

      const user = {
        name: newAccount.name,
        full_name: newAccount.name,
        email: newAccount.email,
        avatar: newAccount.avatar,
        role: newAccount.role,
        joinedDate: newAccount.joinedDate,
      };

      return {
        data: {
          success: true,
          message: 'Registration successful.',
          data: { token: 'mock-jwt-token-12345', user },
        },
      };
    }

    // Real API call — backend expects full_name
    return api.post('/auth/register', { full_name: name, name, email, password });
  },

  // ── Get Profile ────────────────────────────────────────────────────────────
  getProfile: async () => {
    if (USE_MOCK) {
      await delay(200);
      const userData = localStorage.getItem('taskflow_user');
      if (!userData) {
        const err = new Error('No active session.');
        err.response = { status: 401, data: { success: false, message: 'No active session.' } };
        throw err;
      }
      const user = JSON.parse(userData);
      return { data: { success: true, message: 'OK', data: { user } } };
    }

    return api.get('/auth/profile');
  },

  // ── Logout ─────────────────────────────────────────────────────────────────
  logout: async () => {
    if (USE_MOCK) {
      await delay(100);
      return { data: { success: true, message: 'Logged out.' } };
    }

    return api.post('/auth/logout');
  },
};
