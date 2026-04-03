import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Building2, BookOpen, FolderOpen, TrendingUp, ArrowRight, CheckCircle, XCircle, Clock } from 'lucide-react';
import AdminLayout from './AdminLayout';
import StatCard from '../../components/UI/StatCard';
import { StatusBadge } from '../../components/UI/Badge';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then(res => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  const getCount = (statut: string) => stats?.dossiersByStatus?.find((s: any) => s.statut === statut)?.count || 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Administration Studysia</h1>
          <p className="text-gray-500 text-sm mt-1">Vue d'ensemble de la plateforme</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-white rounded-xl animate-pulse border border-gray-100" />)}</div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Postulants" value={stats?.totalPostulants || 0} icon={<Users className="w-6 h-6" />} color="blue" />
              <StatCard title="Établissements" value={stats?.totalEtablissements || 0} icon={<Building2 className="w-6 h-6" />} color="purple" />
              <StatCard title="Formations" value={stats?.totalFormations || 0} icon={<BookOpen className="w-6 h-6" />} color="green" />
              <StatCard title="Dossiers" value={stats?.totalDossiers || 0} icon={<FolderOpen className="w-6 h-6" />} color="orange" />
            </div>

            {/* Dossiers by status */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="card">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary-600" /> Répartition des dossiers
                </h2>
                <div className="space-y-3">
                  {[
                    { label: 'Brouillons', statut: 'brouillon', color: 'bg-gray-400' },
                    { label: 'Soumis', statut: 'soumis', color: 'bg-blue-500' },
                    { label: 'En cours', statut: 'en_cours', color: 'bg-amber-500' },
                    { label: 'Acceptés', statut: 'accepte', color: 'bg-emerald-500' },
                    { label: 'Refusés', statut: 'refuse', color: 'bg-red-500' },
                    { label: 'Liste d\'attente', statut: 'liste_attente', color: 'bg-orange-500' },
                  ].map(item => {
                    const count = getCount(item.statut);
                    const total = stats?.totalDossiers || 1;
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={item.statut} className="flex items-center gap-3">
                        <span className="text-xs text-gray-500 w-28">{item.label}</span>
                        <div className="flex-1 bg-gray-100 rounded-full h-2">
                          <div className={`h-2 rounded-full ${item.color}`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs font-medium text-gray-700 w-8 text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-gray-900">Activité récente</h2>
                  <Link to="/admin/dossiers" className="text-sm text-primary-600 flex items-center gap-1">Voir tout <ArrowRight className="w-3 h-3" /></Link>
                </div>
                {stats?.recentDossiers?.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">Aucune activité récente</p>
                ) : (
                  <div className="space-y-2">
                    {stats?.recentDossiers?.slice(0, 6).map((d: any) => (
                      <div key={d.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                        <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center shrink-0">
                          <FolderOpen className="w-4 h-4 text-primary-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-800 truncate">{d.nom} {d.prenom} – {d.formation}</p>
                          <p className="text-xs text-gray-400 truncate">{d.etablissement}</p>
                        </div>
                        <StatusBadge statut={d.statut} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick links */}
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { title: 'Gérer les utilisateurs', desc: 'Activer, désactiver ou supprimer des comptes', link: '/admin/users', color: 'border-blue-500' },
                { title: 'Voir les établissements', desc: 'Superviser les établissements partenaires', link: '/admin/etablissements', color: 'border-emerald-500' },
                { title: 'Tous les dossiers', desc: 'Superviser l\'ensemble des candidatures', link: '/admin/dossiers', color: 'border-amber-500' },
              ].map(item => (
                <Link key={item.link} to={item.link} className={`card border-l-4 ${item.color} hover:shadow-md transition-shadow group`}>
                  <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                  <p className="text-sm text-gray-500 mb-3">{item.desc}</p>
                  <span className="text-sm text-primary-600 group-hover:underline flex items-center gap-1">Accéder <ArrowRight className="w-3 h-3" /></span>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
