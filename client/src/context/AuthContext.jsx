/**
 * TaskFlow — Authentication Context
 *
 * Provides user auth state and actions to the entire React app.
 * All API calls go through authService so the UI never touches the backend directly.
 *
 * Context value:
 *   { user, isAuthenticated, loading, login, register, logout, updateProfile }
 *
 * Switching between mock and real backend is controlled by VITE_USE_MOCK in .env.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true); // true while verifying stored token

  // ── On mount: validate any stored JWT and restore session ──────────────────
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('taskflow_token');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        // Ask the backend to verify the token and return the current user
        const res = await authService.getProfile();
        const profileData = res.data?.data?.user || res.data;

        if (profileData && profileData.email) {
          setUser(profileData);
          setIsAuthenticated(true);
          localStorage.setItem('taskflow_user', JSON.stringify(profileData));
          localStorage.setItem('taskflow_auth', 'true');
        } else {
          _clearSession();
        }
      } catch {
        // Token is expired or invalid — clear storage and force re-login
        _clearSession();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // ── Internal helper to wipe auth state ────────────────────────────────────
  const _clearSession = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('taskflow_token');
    localStorage.removeItem('taskflow_auth');
    localStorage.removeItem('taskflow_user');
  };

  // ── login ─────────────────────────────────────────────────────────────────
  /**
   * Authenticate with email + password.
   * On success: stores JWT, updates state, returns { success: true }.
   * On failure: returns { success: false, message }.
   */
  const login = async (email, password) => {
    try {
      const res = await authService.login(email, password);
      const payload = res.data;

      // Support both mock shape { success, user } and real API shape { success, data: { token, user } }
      const token = payload?.data?.token || payload?.token;
      const userData = payload?.data?.user || payload?.user;

      if (payload?.success && userData) {
        if (token) {
          localStorage.setItem('taskflow_token', token);
        }
        localStorage.setItem('taskflow_auth', 'true');
        localStorage.setItem('taskflow_user', JSON.stringify(userData));

        setUser(userData);
        setIsAuthenticated(true);
        return { success: true };
      }

      return { success: false, message: payload?.message || 'Login failed.' };
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Invalid email or password.';
      return { success: false, message };
    }
  };

  // ── register ──────────────────────────────────────────────────────────────
  /**
   * Create a new account and auto-login.
   * Returns { success: true } or { success: false, message }.
   */
  const register = async (name, email, password) => {
    try {
      const res = await authService.register(name, email, password);
      const payload = res.data;

      const token = payload?.data?.token || payload?.token;
      const userData = payload?.data?.user || payload?.user;

      if (payload?.success && userData) {
        if (token) {
          localStorage.setItem('taskflow_token', token);
        }
        localStorage.setItem('taskflow_auth', 'true');
        localStorage.setItem('taskflow_user', JSON.stringify(userData));

        setUser(userData);
        setIsAuthenticated(true);
        return { success: true };
      }

      return { success: false, message: payload?.message || 'Registration failed.' };
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'An error occurred during registration.';
      return { success: false, message };
    }
  };

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      // Notify the backend (best-effort — don't block on failure)
      await authService.logout?.();
    } catch {
      // Ignore logout API errors; client-side cleanup is what matters
    } finally {
      _clearSession();
    }
  }, []);

  // ── updateProfile ─────────────────────────────────────────────────────────
  /**
   * Update user details locally (used by Settings/Profile pages).
   * Backend profile-update endpoint will be added in a future module.
   */
  const updateProfile = (updatedDetails) => {
    if (!user) return { success: false };

    const updatedUser = { ...user, ...updatedDetails };
    setUser(updatedUser);
    localStorage.setItem('taskflow_user', JSON.stringify(updatedUser));

    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, loading, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
