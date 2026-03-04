import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  _id: string;
  username: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const { authAPI } = await import('../api');
      const response = await authAPI.getMe();
      setUser(response.data);
    } catch (error) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (username: string, password: string) => {
    const { authAPI } = await import('../api');
    const response = await authAPI.login(username, password);
    const { token: newToken, userId, username: userName } = response.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser({ _id: userId, username: userName, email: '' });
  };

  const register = async (username: string, email: string, password: string) => {
    const { authAPI } = await import('../api');
    const response = await authAPI.register(username, email, password);
    const { token: newToken, userId, username: userName } = response.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser({ _id: userId, username: userName, email });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
