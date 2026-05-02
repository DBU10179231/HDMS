import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div>Loading...</div>; // Could be a spinner component
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their appropriate dashboard if unauthorized for this specific route
    switch (user.role) {
      case 'Admin':
        return <Navigate to="/admin" replace />;
      case 'SubAdmin':
        return <Navigate to="/subadmin" replace />;
      case 'Resolver':
        return <Navigate to="/resolver" replace />;
      case 'User':
      default:
        return <Navigate to="/user" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
