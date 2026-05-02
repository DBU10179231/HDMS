import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './components/Login';

// Admin
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './components/admin/AdminDashboard';
import ManageUsers from './components/admin/ManageUsers';
import AddUser from './components/admin/AddUser';
import ManageTickets from './components/admin/ManageTickets';
import ReportsAnalytics from './components/admin/ReportsAnalytics';
import ManageBranches from './components/admin/ManageBranches';
import ManageDirectorates from './components/admin/ManageDirectorates';
import ManageRoles from './components/admin/ManageRoles';
import AuditLogs from './components/admin/AuditLogs';
import SystemSettings from './components/admin/SystemSettings';
import ManageKnowledgeBase from './components/admin/ManageKnowledgeBase';

// Shared / Other
import DashboardHome from './components/DashboardHome';
import ProfileSettings from './components/ProfileSettings';
import ChangePassword from './components/ChangePassword';
import ForgotPassword from './components/ForgotPassword';
import VerifyOTP from './components/VerifyOTP';
import ResetPassword from './components/ResetPassword';
import KnowledgeBase from './components/KnowledgeBase';

// SubAdmin
import SubAdminLayout from './components/subadmin/SubAdminLayout';
import SubAdminDashboard from './components/subadmin/SubAdminDashboard';
import SubAdminManageTickets from './components/subadmin/SubAdminManageTickets';
import SubAdminViewUsers from './components/subadmin/SubAdminViewUsers';

// Resolver
import ResolverLayout from './components/resolver/ResolverLayout';
import ResolverDashboard from './components/resolver/ResolverDashboard';
import AssignedTickets from './components/resolver/AssignedTickets';
import ResolvedTickets from './components/resolver/ResolvedTickets';
import ResolverNewTicket from './components/resolver/ResolverNewTicket';

// User
import UserLayout from './components/user/UserLayout';
import UserDashboard from './components/user/UserDashboard';
import NewTicket from './components/user/NewTicket';
import MyTickets from './components/user/MyTickets';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/manage-users" element={<ManageUsers />} />
            <Route path="/admin/add-user" element={<AddUser />} />
            <Route path="/admin/manage-tickets" element={<ManageTickets />} />
            <Route path="/admin/reports" element={<ReportsAnalytics />} />
            <Route path="/admin/branches" element={<ManageBranches />} />
            <Route path="/admin/directorates" element={<ManageDirectorates />} />
            <Route path="/admin/audit-logs" element={<AuditLogs />} />
            <Route path="/admin/settings" element={<SystemSettings />} />
            <Route path="/admin/knowledge-base" element={<ManageKnowledgeBase />} />
            <Route path="/admin/profile" element={<ProfileSettings />} />
            <Route path="/admin/change-password" element={<ChangePassword />} />
          </Route>
        </Route>

        {/* Shared Dashboard Route */}
        <Route element={<ProtectedRoute allowedRoles={['Admin', 'SubAdmin', 'Resolver', 'User']} />}>
          <Route path="/dashboard" element={<DashboardHome />} />
        </Route>

        {/* SubAdmin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['SubAdmin']} />}>
          <Route element={<SubAdminLayout />}>
            <Route path="/subadmin" element={<SubAdminDashboard />} />
            <Route path="/subadmin/manage-tickets" element={<SubAdminManageTickets />} />
            <Route path="/subadmin/users" element={<SubAdminViewUsers />} />
            <Route path="/subadmin/profile" element={<ProfileSettings />} />
            <Route path="/subadmin/change-password" element={<ChangePassword />} />
          </Route>
        </Route>

        {/* Resolver Routes */}
        <Route element={<ProtectedRoute allowedRoles={['Resolver']} />}>
          <Route element={<ResolverLayout />}>
            <Route path="/resolver" element={<ResolverDashboard />} />
            <Route path="/resolver/assigned" element={<AssignedTickets />} />
            <Route path="/resolver/resolved" element={<ResolvedTickets />} />
            <Route path="/resolver/new-ticket" element={<ResolverNewTicket />} />
            <Route path="/resolver/profile" element={<ProfileSettings />} />
            <Route path="/resolver/change-password" element={<ChangePassword />} />
          </Route>
        </Route>

        {/* User Routes */}
        <Route element={<ProtectedRoute allowedRoles={['User']} />}>
          <Route element={<UserLayout />}>
            <Route path="/user" element={<UserDashboard />} />
            <Route path="/user/new-ticket" element={<NewTicket />} />
            <Route path="/user/my-tickets" element={<MyTickets />} />
            <Route path="/user/knowledge-base" element={<KnowledgeBase />} />
            <Route path="/user/profile" element={<ProfileSettings />} />
            <Route path="/user/change-password" element={<ChangePassword />} />
          </Route>
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
