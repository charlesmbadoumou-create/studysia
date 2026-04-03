import { useState, useEffect } from 'react';
import { Building2, Search, MapPin, BookOpen } from 'lucide-react';
import AdminLayout from './AdminLayout';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';

export default function AdminEtablissementsPage() {
  const [etablissements, setEtablissements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/admin/etablissements').then(res => setEtablissements(res.data)).finally(() => setLoading(false));
  }, []);

  const filtered = etablissements.filter(e => {
    if (!search) return true;
    const s = search.toLowerCase();
    return e.nom.toLowerCase().includes(s) || e.ville?.toLowerCase().includes(s);
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Établissements partenaires</h1>
          <span className="badge-gray">{filtered.length} établissements</span>
        </div>

        <div className="card">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher un établissement..."
              className="input-field pl-9" />
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-white rounded-xl border border-gray-100 animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<Building2 className="w-8 h-8" />} title="Aucun établissement" />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map(e => (
              <div key={e.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
                    <Building2 className="w-6 h-6 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 truncate">{e.nom}</h3>
                      <span className={e.user_actif ? 'badge-success' : 'badge-danger'}>{e.user_actif ? 'Actif' : 'Inactif'}</span>
                    </div>
                    <p className="text-sm text-gray-500 capitalize">{e.type}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      {e.ville && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{e.ville}</span>}
                      <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{e.nb_formations} formation{e.nb_formations > 1 ? 's' : ''}</span>
                      <span>{e.nb_dossiers} dossier{e.nb_dossiers > 1 ? 's' : ''}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{e.user_email}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
