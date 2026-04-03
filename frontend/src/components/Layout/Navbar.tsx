import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Menu, X, Bell, LogOut, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getInitials } from '../../lib/utils';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'etablissement' ? '/etablissement' : '/dashboard';

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-primary-700">
            <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            Studysia
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/formations" className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors">
              Formations
            </Link>
            {!user && (
              <>
                <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors">Connexion</Link>
                <Link to="/register" className="btn-primary text-sm">S'inscrire</Link>
              </>
            )}
            {user && (
              <div className="flex items-center gap-3">
                <Link to={`${dashboardPath}/messages`} className="relative p-2 text-gray-500 hover:text-primary-600 transition-colors">
                  <Bell className="w-5 h-5" />
                </Link>
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {getInitials(user.nom, user.prenom)}
                    </div>
                    <span className="text-sm font-medium text-gray-700 max-w-[120px] truncate">
                      {user.prenom ? `${user.prenom} ${user.nom}` : user.nom}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 animate-fadeIn">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs text-gray-500">Connecté en tant que</p>
                        <p className="text-sm font-medium text-gray-800 truncate">{user.email}</p>
                        <span className="text-xs text-primary-600 font-medium capitalize">{user.role}</span>
                      </div>
                      <Link to={dashboardPath} onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <User className="w-4 h-4" /> Tableau de bord
                      </Link>
                      <button onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                        <LogOut className="w-4 h-4" /> Se déconnecter
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-2">
          <Link to="/formations" className="block py-2 text-sm text-gray-700" onClick={() => setMobileOpen(false)}>Formations</Link>
          {!user && (
            <>
              <Link to="/login" className="block py-2 text-sm text-gray-700" onClick={() => setMobileOpen(false)}>Connexion</Link>
              <Link to="/register" className="block py-2 text-sm text-primary-600 font-medium" onClick={() => setMobileOpen(false)}>S'inscrire</Link>
            </>
          )}
          {user && (
            <>
              <Link to={dashboardPath} className="block py-2 text-sm text-gray-700" onClick={() => setMobileOpen(false)}>Tableau de bord</Link>
              <button onClick={handleLogout} className="block py-2 text-sm text-red-600 w-full text-left">Se déconnecter</button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
