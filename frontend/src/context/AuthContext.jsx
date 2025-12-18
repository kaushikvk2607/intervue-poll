import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState({ name: '', role: '' }); // role: 'teacher' | 'student' | ''

  const login = (name, role) => {
    setUser({ name, role });
  };

  const logout = () => {
    setUser({ name: '', role: '' });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
