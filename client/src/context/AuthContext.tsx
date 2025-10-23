import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string, address?: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Загрузка данных из localStorage при инициализации
  useEffect(() => {
    const storedToken = localStorage.getItem('userToken');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Регистрация
  const register = async (
    name: string,
    email: string,
    password: string,
    phone?: string,
    address?: string
  ) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/users/register`, {
        name,
        email,
        password,
        phone,
        address
      });

      const { token: newToken, user: newUser } = response.data.data;

      setToken(newToken);
      setUser(newUser);

      localStorage.setItem('userToken', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));

      console.log('✅ Registration successful:', newUser.name);
    } catch (error: any) {
      console.error('❌ Registration error:', error.response?.data?.message || error.message);
      throw error;
    }
  };

  // Вход
  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/users/login`, {
        email,
        password
      });

      const { token: newToken, user: newUser } = response.data.data;

      setToken(newToken);
      setUser(newUser);

      localStorage.setItem('userToken', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));

      console.log('✅ Login successful:', newUser.name);
    } catch (error: any) {
      console.error('❌ Login error:', error.response?.data?.message || error.message);
      throw error;
    }
  };

  // Выход
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('userToken');
    localStorage.removeItem('user');
    console.log('✅ Logged out');
  };

  const value = {
    user,
    token,
    login,
    register,
    logout,
    isAuthenticated: !!token && !!user,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Хук для использования контекста
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};



