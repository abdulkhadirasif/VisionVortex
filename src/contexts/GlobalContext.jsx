import React, { createContext, useContext, useState, useEffect } from 'react';

const GlobalContext = createContext();

export const useGlobal = () => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error('useGlobal must be used within a GlobalProvider');
  }
  return context;
};

export const GlobalProvider = ({ children }) => {
  // Initialize state from localStorage with safe defaults
  const [selectedRole, setRole] = useState(() => {
    const stored = localStorage.getItem('selectedRole');
    return stored ? String(stored) : '';
  });

  const [backendUrl, setBackendUrl] = useState(() => {
    const stored = localStorage.getItem('backendUrl');
    return stored ? String(stored) : 'http://localhost:8001';
  });

  const [employeeNumber, setEmployeeNumber] = useState(() => {
    const stored = localStorage.getItem('employeeNumber');
    return stored && !isNaN(parseInt(stored)) ? parseInt(stored) : 0;
  });

  // Update localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('selectedRole', selectedRole || '');
  }, [selectedRole]);

  useEffect(() => {
    localStorage.setItem('backendUrl', backendUrl || 'http://localhost:8001');
  }, [backendUrl]);

  useEffect(() => {
    localStorage.setItem('employeeNumber', employeeNumber || 0);
  }, [employeeNumber]);

  const updateRole = (newRole) => setRole(newRole || '');
  const updateBackendUrl = (url) => setBackendUrl(url || 'http://localhost:8001');
  const resetGlobalState = () => {
    setRole('');
    setBackendUrl('http://localhost:8001');
    setEmployeeNumber(0);
  };

  return (
    <GlobalContext.Provider
      value={{
        selectedRole,
        setRole,
        backendUrl,
        updateRole,
        updateBackendUrl,
        resetGlobalState,
        employeeNumber,
        setEmployeeNumber,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};
