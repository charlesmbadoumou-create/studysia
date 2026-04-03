import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen, ArrowRight, Search, Filter } from 'lucide-react';
import EtablissementLayout from './EtablissementLayout';
import { StatusBadge } from '../../components/UI/Badge';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../lib/api';
import { Dossier, DossierStatut } from '../../types';
import { formatDate, STATUT_LABELS } from '../../lib/utils';

export default function CandidaturesPage() {
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState<DossierStatut | ''>('');

  useEffect(() => {
    const params: any = {};
    if (filterStatut) params.statut = filterStatut;
    api.get('/dossiers/etablissement', { params }).then(res => setDossiers(res.data)).finally(() => setLoading(false));
  }, [filterStatut]);

  const filtered = dossiers.filter(d => {
    if (!search) return true;
    const s = search.toLowerCase();
    return d.postulant_nom?.toLowerCase().includes(s) || d.postulant_prenom?.toLowerCase().includes(s) || d.formation_intitule?.toLowerCase().includes(s);
  });

  const stats = {
    total: dossiers.length,
    soumis: dossiers.filter(d => d.statut === 'soumis').length,
    en_cours: dossiers.filter(d => d.statut === 'en_cours').length,
    accepte: dossiers.filter(d => d.statut === 'accepte').length,
    refuse: dossiers.filter(d => d.statut === 'refuse').length,
  };

  return (
    <EtablissementLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Dossiers de candidature</h1>

        {/* Stats bar */}
        <div className="grid grid-cols-5 gap-3">
          {[
            { label: 'Total', value: stats.total, color: 'bg-gray-100 text-gray-700' },
            { label: 'Soumis', value: stats.soumis, color: 'bg-blue-100 text-blue-700' },
            { label: 'En cours', value: stats.en_cours, color: 'bg-amber-100 text-amber-700' },
            { label: 'Acceptés', value: stats.accepte, color: 'bg-emerald-100 text-emerald-700' },
            { label: 'Refusés', value: stats.refuse, color: 'bg-red-100 text-red-700' },
          ].map(s => (
            <div key={s.label} className={`card p-3 text-center ${s.color} border-0`}>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs font-medium">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="card flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher par nom ou formation..."
              className="input-field pl-9" />
          </div>
          <select value={filterStatut} onChange={e => setFilterStatut(e.target.value as any)} className="input-field w-48">
            <option value="">Tous les statuts</option>
            {Object.entries(STATUT_LABELS).filter(([k]) => k !== 'brouillon').map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-white rounded-xl border border-gray-100 animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<FolderOpen className="w-8 h-8" />} title="Aucun dossier"
            description="Vous n'avez pas encore reçu de candidatures ou aucune ne correspond à vos filtres." />
        ) : (
          <div className="space-y-2">
            {filtered.map(d => (
              <Link key={d.id} to={`/etablissement/candidatures/${d.id}`}
                className="card flex items-center gap-4 p-4 hover:border-primary-200 hover:shadow-sm transition-all group">
                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                  <FolderOpen className="w-5 h-5 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-800 text-sm">{d.postulant_prenom} {d.postulant_nom}</p>
                  </div>
                  <p className="text-xs text-gray-500">{d.formation_intitule} · {d.formation_niveau}</p>
                  {d.date_soumission && <p className="text-xs text-gray-400 mt-0.5">Soumis le {formatDate(d.date_soumission)}</p>}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge statut={d.statut} />
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-primary-500 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </EtablissementLayout>
  );
}
