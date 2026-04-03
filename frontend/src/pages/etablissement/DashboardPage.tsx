import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen, BookOpen, CheckCircle, Clock, Users, ArrowRight, XCircle } from 'lucide-react';
import EtablissementLayout from './EtablissementLayout';
import StatCard from '../../components/UI/StatCard';
import { StatusBadge } from '../../components/UI/Badge';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { Dossier } from '../../types';
import { formatDate } from '../../lib/utils';

export default function EtablissementDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any[]>([]);
  const [recentDossiers, setRecentDossiers] = useState<Dossier[]>([]);
  const [formations, setFormations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const etabId = user?.etablissement?.id;
    Promise.all([
      api.get('/dossiers/stats/summary'),
      api.get('/dossiers/etablissement?statut=soumis'),
      api.get(`/formations${etabId ? `?etablissement_id=${etabId}` : ''}`),
    ]).then(([s, d, f]) => {
      setStats(s.data);
      setRecentDossiers(d.data.slice(0, 5));
      setFormations(f.data);
    }).finally(() => setLoading(false));
  }, []);

  const getCount = (statut: string) => stats.find(s => s.statut === statut)?.count || 0;

  return (
    <EtablissementLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{user?.nom}</h1>
            <p className="text-gray-500 text-sm mt-1">Espace de gestion des candidatures</p>
          </div>
          <Link to="/etablissement/formations" className="btn-primary text-sm">+ Ajouter une formation</Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Dossiers reçus" value={getCount('soumis')} icon={<FolderOpen className="w-6 h-6" />} color="blue" subtitle="À traiter" />
          <StatCard title="En cours" value={getCount('en_cours')} icon={<Clock className="w-6 h-6" />} color="orange" />
          <StatCard title="Acceptés" value={getCount('accepte')} icon={<CheckCircle className="w-6 h-6" />} color="green" />
          <StatCard title="Formations actives" value={formations.filter(f => f.actif).length} icon={<BookOpen className="w-6 h-6" />} color="purple" />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Recent candidatures */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Candidatures récentes</h2>
              <Link to="/etablissement/candidatures" className="text-sm text-primary-600 flex items-center gap-1">
                Voir tout <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {loading ? (
              <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}</div>
            ) : recentDossiers.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">Aucune candidature reçue</p>
            ) : (
              <div className="space-y-2">
                {recentDossiers.map(d => (
                  <Link key={d.id} to={`/etablissement/candidatures/${d.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                    <div className="w-9 h-9 bg-primary-100 rounded-lg flex items-center justify-center shrink-0">
                      <FolderOpen className="w-4 h-4 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{d.postulant_nom} {d.postulant_prenom}</p>
                      <p className="text-xs text-gray-500 truncate">{d.formation_intitule}</p>
                    </div>
                    <StatusBadge statut={d.statut} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Formations */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Nos formations</h2>
              <Link to="/etablissement/formations" className="text-sm text-primary-600 flex items-center gap-1">
                Gérer <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {formations.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-sm text-gray-500 mb-3">Aucune formation publiée</p>
                <Link to="/etablissement/formations" className="btn-primary text-sm">+ Ajouter une formation</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {formations.slice(0, 5).map(f => (
                  <div key={f.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                    <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{f.intitule}</p>
                      <p className="text-xs text-gray-500">{f.niveau} · {f.domaine}</p>
                    </div>
                    <span className={f.actif ? 'badge-success' : 'badge-gray'}>{f.actif ? 'Actif' : 'Inactif'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </EtablissementLayout>
  );
}
