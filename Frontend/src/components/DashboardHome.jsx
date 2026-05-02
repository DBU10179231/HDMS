import React, { useContext } from 'react';
import AuthContext from '../context/AuthContext';
import AdminDashboard from './admin/AdminDashboard';
import SubAdminDashboard from './subadmin/SubAdminDashboard';
import ResolverDashboard from './resolver/ResolverDashboard';
import UserDashboard from './user/UserDashboard';

const DashboardHome = () => {
  const { user } = useContext(AuthContext);

  if (!user) return null;

  switch (user.role) {
    case 'Admin':
      return <AdminDashboard />;
    case 'SubAdmin':
      return <SubAdminDashboard />;
    case 'Resolver':
      return <ResolverDashboard />;
    case 'User':
    default:
      return <UserDashboard />;
  }
};

export default DashboardHome;
