import React, { createContext, useContext, useState } from 'react';

const GlobalContext = createContext();

export const useGlobal = () => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error('useGlobal must be used within a GlobalProvider');
  }
  return context;
};

export const GlobalProvider = ({ children }) => {
  const [role, setRole] = useState('');
  const [backendUrl, setBackendUrl] = useState('http://127.0.0.1:8000');
  const [employeeNumber,setEmployeeNumber] = useState(0);

  const updateRole = (newRole) => setRole(newRole);
  const updateBackendUrl = (url) => setBackendUrl(url);
  const resetGlobalState = () => {
    setRole('');
    setBackendUrl('http://127.0.0.1:8000');
  };

  return (
    <GlobalContext.Provider
      value={{ role, backendUrl, updateRole, updateBackendUrl, resetGlobalState , employeeNumber,setEmployeeNumber}}
    >
      {children}
    </GlobalContext.Provider>
  );
};
