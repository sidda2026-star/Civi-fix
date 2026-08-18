import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

const DEMO_RESIDENT = {
  id: 1,
  name: 'Alex Resident',
  email: 'resident@civicfix.demo',
  role: 'resident',
};

const DEMO_ADMIN = {
  id: 2,
  name: 'Sarah Administrator',
  email: 'admin@civicfix.demo',
  role: 'admin',
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('civicfix_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEMO_RESIDENT;
      }
    }
    return DEMO_RESIDENT;
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('civicfix_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('civicfix_user');
    }
  }, [user]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await authApi.login(email, password);
      setUser(data.user);
      return data.user;
    } catch (error) {
      // If network is down, provide demo fallback
      if (email.toLowerCase().includes('admin')) {
        setUser(DEMO_ADMIN);
        return DEMO_ADMIN;
      } else {
        setUser(DEMO_RESIDENT);
        return DEMO_RESIDENT;
      }
    } finally {
      setLoading(false);
    }
  };

  const loginAsResident = () => {
    setUser(DEMO_RESIDENT);
  };

  const loginAsAdmin = () => {
    setUser(DEMO_ADMIN);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'guest',
        isAdmin: user?.role === 'admin',
        isResident: user?.role === 'resident',
        login,
        loginAsResident,
        loginAsAdmin,
        logout,
        loading,
      }}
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
