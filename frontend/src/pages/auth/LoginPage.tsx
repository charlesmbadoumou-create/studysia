import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Connexion réussie !');
      navigate('/me');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { label: 'Postulant (Jean Ndong)', email: 'jean.ndong@email.com', role: 'postulant' },
    { label: 'Établissement (UOB)', email: 'uob@studysia.ga', role: 'etablissement' },
    { label: 'Administration', email: 'admin@studysia.ga', role: 'admin' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-white font-bold text-2xl">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            Studysia
          </Link>
          <p className="text-blue-200 mt-2 text-sm">Plateforme d'orientation universitaire</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h1 className="text-xl font-bold text-gray-900 mb-1">Connexion</h1>
          <p className="text-gray-500 text-sm mb-6">Accédez à votre espace personnel</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Adresse email</label>
              <input
                type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="input-field" placeholder="votre@email.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Mot de passe</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'} required value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input-field pr-10" placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><LogIn className="w-4 h-4" /> Se connecter</>}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Pas encore de compte ?{' '}
            <Link to="/register" className="text-primary-600 font-medium hover:underline">S'inscrire</Link>
          </p>

          {/* Demo accounts */}
          <div className="mt-6 border-t border-gray-100 pt-5">
            <p className="text-xs font-medium text-gray-500 mb-3 text-center">Comptes de démonstration (mot de passe: password123)</p>
            <div className="space-y-2">
              {demoAccounts.map(acc => (
                <button key={acc.email}
                  onClick={() => { setEmail(acc.email); setPassword('password123'); }}
                  className="w-full text-left px-3 py-2.5 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors text-xs">
                  <span className="font-medium text-gray-700">{acc.label}</span>
                  <span className="text-gray-400 ml-2">{acc.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-blue-200 text-xs mt-6">
          <Link to="/" className="hover:text-white">← Retour à l'accueil</Link>
        </p>
      </div>
    </div>
  );
}
