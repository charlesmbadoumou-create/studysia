import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen, Search, ArrowRight } from 'lucide-react';
import AdminLayout from './AdminLayout';
import { StatusBadge } from '../../components/UI/Badge';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../lib/api';
import { Dossier, DossierStatut } from '../../types';
import { formatDate, STATUT_LABELS } from '../../lib/utils';

export default function AdminDossiersPage() {
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState<DossierStatut | ''>('');

  useEffect(() => {
    const params: any = {};
    if (filterStatut) params.statut = filterStatut;
    api.get('/dossiers/admin/all', { params }).then(res => setDossiers(res.data)).finally(() => setLoading(false));
  }, [filterStatut]);

  const filtered = dossiers.filter(d => {
    if (!search) return true;
    const s = search.toLowerCase();
    return d.postulant_nom?.toLowerCase().includes(s) || d.formation_intitule?.toLowerCase().includes(s) || (d as any).etablissement_nom?.toLowerCase().includes(s);
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Supervision des dossiers</h1>
          <span className="badge-gray">{filtered.length} dossier{filtered.length > 1 ? 's' : ''}</span>
        </div>

        <div className="card flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher par postulant, formation..."
              className="input-field pl-9" />
          </div>
          <select value={filterStatut} onChange={e => setFilterStatut(e.target.value as any)} className="input-field w-48">
            <option value="">Tous les statuts</option>
            {Object.entries(STATUT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-white rounded-xl border border-gray-100 animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<FolderOpen className="w-8 h-8" />} title="Aucun dossier trouvé" />
        ) : (
          <div className="card p-0 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Postulant</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Formation</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Établissement</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(d => (
                  <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">{d.postulant_prenom} {d.postulant_nom}</td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700 max-w-xs truncate">{d.formation_intitule}</p>
                      <p className="text-xs text-gray-400">{d.formation_niveau}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{(d as any).etablissement_nom}</td>
                    <td className="px-6 py-4 text-xs text-gray-400">{formatDate(d.date_soumission || d.created_at)}</td>
                    <td className="px-6 py-4"><StatusBadge statut={d.statut} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
