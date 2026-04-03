import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen, CheckCircle, Clock, XCircle, BookOpen, Plus, ArrowRight } from 'lucide-react';
import PostulantLayout from './PostulantLayout';
import StatCard from '../../components/UI/StatCard';
import { StatusBadge } from '../../components/UI/Badge';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { Dossier } from '../../types';
import { formatDate } from '../../lib/utils';

export default function PostulantDashboard() {
  const { user } = useAuth();
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dossiers/my').then(res => setDossiers(res.data)).finally(() => setLoading(false));
  }, []);

  const stats = {
    total: dossiers.length,
    soumis: dossiers.filter(d => d.statut === 'soumis').length,
    accepte: dossiers.filter(d => d.statut === 'accepte').length,
    en_cours: dossiers.filter(d => ['en_cours', 'liste_attente'].includes(d.statut)).length,
  };

  return (
    <PostulantLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Bonjour, {user?.prenom || user?.nom} 👋
            </h1>
            <p className="text-gray-500 text-sm mt-1">Bienvenue sur votre espace de candidature</p>
          </div>
          <Link to="/formations" className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Nouvelle candidature
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Dossiers créés" value={stats.total} icon={<FolderOpen className="w-6 h-6" />} color="blue" />
          <StatCard title="Dossiers soumis" value={stats.soumis} icon={<Clock className="w-6 h-6" />} color="orange" />
          <StatCard title="En cours / Attente" value={stats.en_cours} icon={<BookOpen className="w-6 h-6" />} color="purple" />
          <StatCard title="Acceptés" value={stats.accepte} icon={<CheckCircle className="w-6 h-6" />} color="green" />
        </div>

        {/* Recent dossiers */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Mes candidatures récentes</h2>
            <Link to="/dashboard/dossiers" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
              Voir tout <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
          ) : dossiers.length === 0 ? (
            <div className="text-center py-10">
              <FolderOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm mb-3">Vous n'avez pas encore de dossier de candidature</p>
              <Link to="/formations" className="btn-primary text-sm">Explorer les formations</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {dossiers.slice(0, 5).map(d => (
                <Link key={d.id} to={`/dashboard/dossiers/${d.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 hover:border-primary-200 transition-all group">
                  <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
                    <FolderOpen className="w-5 h-5 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 text-sm truncate">{d.formation_intitule}</p>
                    <p className="text-xs text-gray-500 truncate">{d.etablissement_nom}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge statut={d.statut} />
                    <span className="text-xs text-gray-400">{formatDate(d.created_at)}</span>
                    <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-primary-500 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="card border-l-4 border-primary-500">
            <h3 className="font-semibold text-gray-900 mb-2">Compléter mon profil</h3>
            <p className="text-sm text-gray-500 mb-3">Un profil complet augmente vos chances d'acceptation. Ajoutez votre parcours académique et vos compétences.</p>
            <Link to="/dashboard/profil" className="text-sm text-primary-600 font-medium hover:underline flex items-center gap-1">
              Modifier mon profil <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="card border-l-4 border-emerald-500">
            <h3 className="font-semibold text-gray-900 mb-2">Parcours académique</h3>
            <p className="text-sm text-gray-500 mb-3">Renseignez vos diplômes, expériences et compétences pour enrichir votre CV académique.</p>
            <Link to="/dashboard/parcours" className="text-sm text-emerald-600 font-medium hover:underline flex items-center gap-1">
              Gérer mon parcours <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </PostulantLayout>
  );
}
