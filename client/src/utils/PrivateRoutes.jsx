// src/utils/PrivateRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContexts';

export const PrivateRoute = () => {
  const { isAuthenticated } = useAuth() || { isAuthenticated: false };
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" />;
};