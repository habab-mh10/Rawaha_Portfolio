import { createContext, useState, useContext, useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { login as loginApi, logout as logoutApi, getMe } from '../../api/auth.api';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkedPath, setCheckedPath] = useState(null);
  const location = useLocation();
  const checkSequence = useRef(0);

  // Remove tokens written by older versions; credentials now stay in HttpOnly cookies.
  useEffect(() => {
    try {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
    } catch {
      // Storage may be unavailable in restricted browser contexts.
    }
  }, []);

  const checkAuth = useCallback(async () => {
    const checkId = ++checkSequence.current;
    const path = location.pathname;
    const isLoginPage = path === '/secret/admin/login';
    const isProtectedAdminPath =
      path === '/secret/admin' ||
      (path.startsWith('/secret/admin/') && !isLoginPage);

    // Avoid an auth API request for public visitors and the public login screen.
    if (!isProtectedAdminPath) {
      setLoading(false);
      setCheckedPath(path);
      return;
    }

    try {
      const response = await getMe();
      if (checkId === checkSequence.current) {
        setUser(response.data);
        setIsAuthenticated(true);
      }
    } catch {
      if (checkId === checkSequence.current) {
        setUser(null);
        setIsAuthenticated(false);
      }
    } finally {
      if (checkId === checkSequence.current) {
        setLoading(false);
        setCheckedPath(path);
      }
    }
  }, [location.pathname]);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  const login = async (email, password) => {
    try {
      const response = await loginApi(email, password);
      const { user: userData } = response;

      setUser(userData);
      setIsAuthenticated(true);

      toast.success('Login successful!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch {
      // Clear in-memory auth state even if the server cannot be reached.
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      toast.success('Logged out successfully');
    }
  };

  const value = {
    user,
    loading: loading || (
      (location.pathname === '/secret/admin' ||
        (location.pathname.startsWith('/secret/admin/') && location.pathname !== '/secret/admin/login')) &&
      checkedPath !== location.pathname
    ),
    isAuthenticated,
    login,
    logout,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
