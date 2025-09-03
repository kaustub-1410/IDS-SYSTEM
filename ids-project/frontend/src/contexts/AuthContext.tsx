import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Check if user is logged in on initial load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // In a real app, you would verify the token with your backend
        const token = localStorage.getItem('token');
        if (token) {
          // Verify token and get user data
          // const { data } = await axios.get('/api/auth/me', {
          //   headers: { Authorization: `Bearer ${token}` },
          // });
          // setUser(data.user);
          
          // For demo purposes, we'll just set a mock user
          setUser({
            id: '1',
            email: 'admin@example.com',
            name: 'Admin User',
            role: 'admin',
          });
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('token');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      // In a real app, you would make an API call to your backend
      // const { data } = await axios.post('/api/auth/login', { email, password });
      // localStorage.setItem('token', data.token);
      // setUser(data.user);
      
      // For demo purposes, we'll just set a mock user
      setUser({
        id: '1',
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'admin',
      });
      
      localStorage.setItem('token', 'dummy-token');
      navigate('/');
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      // In a real app, you would make an API call to your backend
      // const { data } = await axios.post('/api/auth/register', { name, email, password });
      // localStorage.setItem('token', data.token);
      // setUser(data.user);
      
      // For demo purposes, we'll just set a mock user
      setUser({
        id: '1',
        email,
        name,
        role: 'user',
      });
      
      localStorage.setItem('token', 'dummy-token');
      navigate('/');
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
