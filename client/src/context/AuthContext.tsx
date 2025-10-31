import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

/**
 * Ավտոմատ IP հասցե հայտնաբերում (նույնը ինչ api.ts-ում)
 */
function getApiBaseURL(): string {
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  if (process.env.REACT_APP_NETWORK_IP) {
    const port = window.location.port === '3000' ? '5000' : window.location.port;
    return `http://${process.env.REACT_APP_NETWORK_IP}:${port}/api`;
  }
  const currentHost = window.location.hostname;
  if (currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
    const port = window.location.port === '3000' ? '5000' : window.location.port;
    return `http://${currentHost}:${port}/api`;
  }
  return 'http://localhost:5000/api';
}

const API_BASE_URL = getApiBaseURL();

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

  // Load data from localStorage on initialization
  useEffect(() => {
    const storedToken = localStorage.getItem('userToken');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Registration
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

  // Login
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

  // Logout
  const logout = () => {
    // Save cart to localStorage before logout
    try {
      const currentCart = localStorage.getItem('mini-shop-cart');
      if (currentCart) {
        console.log('💾 Cart preserved in localStorage before logout');
      }
    } catch (error) {
      console.error('Error preserving cart on logout:', error);
    }
    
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



