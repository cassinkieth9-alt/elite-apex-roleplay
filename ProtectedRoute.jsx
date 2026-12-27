import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingSpinner from './LoadingSpinner.jsx';

export default function ProtectedRoute({ children, roles }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <LoadingSpinner label="Checking permissions..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && (!profile || !roles.includes(profile.role) || profile.is_banned)) {
    return <Navigate to="/" replace />;
  }
  return children;
}
