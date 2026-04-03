import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Public pages
import HomePage from './pages/HomePage';
import FormationsPage from './pages/FormationsPage';
import FormationDetailPage from './pages/FormationDetailPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Postulant
import PostulantDashboard from './pages/postulant/DashboardPage';
import DossiersPage from './pages/postulant/DossiersPage';
import DossierDetailPage from './pages/postulant/DossierDetailPage';
import ProfilPage from './pages/postulant/ProfilPage';
import ParcoursPage from './pages/postulant/ParcoursPage';
import PostulantLayout from './pages/postulant/PostulantLayout';
import MessagesPage from './pages/MessagesPage';

// Etablissement
import EtablissementDashboard from './pages/etablissement/DashboardPage';
import EtabFormationsPage from './pages/etablissement/FormationsPage';
import CandidaturesPage from './pages/etablissement/CandidaturesPage';
import CandidatureDetailPage from './pages/etablissement/CandidatureDetailPage';
import EtabProfilPage from './pages/etablissement/ProfilPage';
import EtablissementLayout from './pages/etablissement/EtablissementLayout';

// Admin
import AdminDashboard from './pages/admin/DashboardPage';
import AdminUsersPage from './pages/admin/UsersPage';
import AdminEtablissementsPage from './pages/admin/EtablissementsPage';
import AdminDossiersPage from './pages/admin/DossiersPage';
import AdminLayout from './pages/admin/AdminLayout';

function RequireAuth({ children, role }: { children: React.ReactNode; role?: string | string[] }) {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user) return <Navigate to="/login" replace />;

  if (role) {
    const roles = Array.isArray(role) ? role : [role];
    if (!roles.includes(user.role)) {
      const defaultPath = user.role === 'admin' ? '/admin' : user.role === 'etablissement' ? '/etablissement' : '/dashboard';
      return <Navigate to={defaultPath} replace />;
    }
  }

  return <>{children}</>;
}

function SmartRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'etablissement') return <Navigate to="/etablissement" replace />;
  return <Navigate to="/dashboard" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<HomePage />} />
      <Route path="/formations" element={<FormationsPage />} />
      <Route path="/formations/:id" element={<FormationDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Redirect after login */}
      <Route path="/me" element={<SmartRedirect />} />

      {/* Postulant */}
      <Route path="/dashboard" element={<RequireAuth role="postulant"><PostulantDashboard /></RequireAuth>} />
      <Route path="/dashboard/dossiers" element={<RequireAuth role="postulant"><DossiersPage /></RequireAuth>} />
      <Route path="/dashboard/dossiers/:id" element={<RequireAuth role="postulant"><DossierDetailPage /></RequireAuth>} />
      <Route path="/dashboard/profil" element={<RequireAuth role="postulant"><ProfilPage /></RequireAuth>} />
      <Route path="/dashboard/parcours" element={<RequireAuth role="postulant"><ParcoursPage /></RequireAuth>} />
      <Route path="/dashboard/messages" element={
        <RequireAuth role="postulant">
          <MessagesPage Layout={PostulantLayout} />
        </RequireAuth>
      } />

      {/* Etablissement */}
      <Route path="/etablissement" element={<RequireAuth role="etablissement"><EtablissementDashboard /></RequireAuth>} />
      <Route path="/etablissement/formations" element={<RequireAuth role="etablissement"><EtabFormationsPage /></RequireAuth>} />
      <Route path="/etablissement/candidatures" element={<RequireAuth role="etablissement"><CandidaturesPage /></RequireAuth>} />
      <Route path="/etablissement/candidatures/:id" element={<RequireAuth role="etablissement"><CandidatureDetailPage /></RequireAuth>} />
      <Route path="/etablissement/profil" element={<RequireAuth role="etablissement"><EtabProfilPage /></RequireAuth>} />
      <Route path="/etablissement/messages" element={
        <RequireAuth role="etablissement">
          <MessagesPage Layout={EtablissementLayout} />
        </RequireAuth>
      } />

      {/* Admin */}
      <Route path="/admin" element={<RequireAuth role="admin"><AdminDashboard /></RequireAuth>} />
      <Route path="/admin/users" element={<RequireAuth role="admin"><AdminUsersPage /></RequireAuth>} />
      <Route path="/admin/etablissements" element={<RequireAuth role="admin"><AdminEtablissementsPage /></RequireAuth>} />
      <Route path="/admin/dossiers" element={<RequireAuth role="admin"><AdminDossiersPage /></RequireAuth>} />
      <Route path="/admin/messages" element={
        <RequireAuth role="admin">
          <MessagesPage Layout={AdminLayout} />
        </RequireAuth>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ duration: 3000, style: { borderRadius: '12px', fontSize: '14px' } }} />
      </AuthProvider>
    </BrowserRouter>
  );
}
