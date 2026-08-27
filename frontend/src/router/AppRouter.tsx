import { Routes, Route, Navigate } from "react-router-dom";
import { isTokenValid } from "../contexts/AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import App from "../App";
import LoginPage from "../pages/LoginPage";
import MembersListPage from "../pages/MembersListPage";
import MemberFormPage from "../pages/MemberFormPage";
import MemberDetailDrawer from "../pages/MemberDetailDrawer";
import MemberDetailRedirect from "../pages/MemberDetailRedirect";
import MemberPaymentsPage from "../pages/MemberPaymentsPage";
import UsersPage from "../pages/UsersPage";
import RolesPage from "../pages/RolesPage";
import AuditLogPage from "../pages/AuditLogPage";
import SettingsPage from "../pages/SettingsPage";
import BackupsPage from "../pages/BackupsPage";
import ChangePasswordPage from "../pages/ChangePasswordPage";
import UserPreferencesPage from "../pages/UserPreferencesPage";
import GroupsPage from "../pages/GroupsPage";
import GroupFormPage from "../pages/GroupFormPage";
import GroupDetailPage from "../pages/GroupDetailPage";
import DashboardPage from "../pages/DashboardPage";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={isTokenValid() ? <Navigate to="/" replace /> : <LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<App />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/athletes" element={
            <ProtectedRoute resource="members" action="read"><MembersListPage variant="athletes" /></ProtectedRoute>
          }>
            <Route path=":id" element={<MemberDetailDrawer />} />
          </Route>
          <Route path="/staff" element={
            <ProtectedRoute resource="members" action="read"><MembersListPage variant="staff" /></ProtectedRoute>
          }>
            <Route path=":id" element={<MemberDetailDrawer />} />
          </Route>
          <Route path="/members" element={<Navigate to="/athletes" replace />} />
          <Route path="/members/new" element={
            <ProtectedRoute resource="members" action="create"><MemberFormPage /></ProtectedRoute>
          } />
          <Route path="/members/:id" element={
            <ProtectedRoute resource="members" action="read"><MemberDetailRedirect /></ProtectedRoute>
          } />
          <Route path="/members/:id/edit" element={
            <ProtectedRoute resource="members" action="update"><MemberFormPage /></ProtectedRoute>
          } />
          <Route path="/members/:id/payments" element={
            <ProtectedRoute resource="members" action="read"><MemberPaymentsPage /></ProtectedRoute>
          } />

          <Route path="/users" element={
            <ProtectedRoute resource="users" action="read"><UsersPage /></ProtectedRoute>
          } />
          <Route path="/roles" element={
            <ProtectedRoute resource="roles" action="read"><RolesPage /></ProtectedRoute>
          } />
          <Route path="/logs" element={
            <ProtectedRoute resource="logs" action="read"><AuditLogPage /></ProtectedRoute>
          } />
          <Route path="/groups" element={
            <ProtectedRoute resource="members" action="read"><GroupsPage /></ProtectedRoute>
          } />
          <Route path="/groups/new" element={
            <ProtectedRoute resource="members" action="create"><GroupFormPage /></ProtectedRoute>
          } />
          <Route path="/groups/:id" element={
            <ProtectedRoute resource="members" action="read"><GroupDetailPage /></ProtectedRoute>
          } />
          <Route path="/groups/:id/edit" element={
            <ProtectedRoute resource="members" action="update"><GroupFormPage /></ProtectedRoute>
          } />

          <Route path="/backups" element={
            <ProtectedRoute superadminOnly><BackupsPage /></ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute superadminOnly><SettingsPage /></ProtectedRoute>
          } />
          <Route path="/change-password" element={<ChangePasswordPage />} />
          <Route path="/preferences" element={<UserPreferencesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
