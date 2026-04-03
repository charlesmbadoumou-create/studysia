import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen, ArrowRight, Search, Filter } from 'lucide-react';
import PostulantLayout from './PostulantLayout';
import { StatusBadge } from '../../components/UI/Badge';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../lib/api';
import { Dossier, DossierStatut } from '../../types';
import { formatDate, STATUT_LABELS } from '../../lib/utils';

const STATUTS: { value: DossierStatut | ''; label: string }[] = [
  { value: '', label: 'Tous' },
  { value: 'brouillon', label: 'Brouillons' },
  { value: 'soumis', label: 'Soumis' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'accepte', label: 'Acceptés' },
  { value: 'refuse', label: 'Refusés' },
  { value: 'liste_attente', label: 'Liste d\'attente' },
];

export default function DossiersPage() {
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState<DossierStatut | ''>('');

  useEffect(() => {
    api.get('/dossiers/my').then(res => setDossiers(res.data)).finally(() => setLoading(false));
  }, []);

  const filtered = dossiers.filter(d => {
    const matchSearch = !search || d.formation_intitule?.toLowerCase().includes(search.toLowerCase()) || d.etablissement_nom?.toLowerCase().includes(search.toLowerCase());
    const matchStatut = !filterStatut || d.statut === filterStatut;
    return matchSearch && matchStatut;
  });

  return (
    <PostulantLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Mes dossiers de candidature</h1>
          <Link to="/formations" className="btn-primary text-sm">+ Nouvelle candidature</Link>
        </div>

        {/* Filters */}
        <div className="card flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher une formation ou un établissement..."
              className="input-field pl-9" />
          </div>
          <select value={filterStatut} onChange={e => setFilterStatut(e.target.value as any)} className="input-field sm:w-48">
            {STATUTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-white rounded-xl animate-pulse border border-gray-100" />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<FolderOpen className="w-8 h-8" />} title="Aucun dossier trouvé"
            description="Commencez par explorer le catalogue de formations et déposez votre première candidature."
            action={<Link to="/formations" className="btn-primary text-sm">Explorer les formations</Link>} />
        ) : (
          <div className="space-y-3">
            {filtered.map(d => (
              <Link key={d.id} to={`/dashboard/dossiers/${d.id}`}
                className="card flex items-center gap-4 hover:border-primary-200 hover:shadow-sm transition-all group p-4">
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                  <FolderOpen className="w-6 h-6 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-800 text-sm">{d.formation_intitule}</p>
                    <span className="badge-gray text-xs">{d.formation_niveau}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{d.etablissement_nom} · {d.annee_academique}</p>
                  {d.date_soumission && <p className="text-xs text-gray-400 mt-0.5">Soumis le {formatDate(d.date_soumission)}</p>}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge statut={d.statut} />
                  {d.date_decision && (
                    <span className="text-xs text-gray-400 hidden sm:block">Décision: {formatDate(d.date_decision)}</span>
                  )}
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-primary-500 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PostulantLayout>
  );
}
