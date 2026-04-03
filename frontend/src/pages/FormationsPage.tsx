import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, MapPin, Clock, Users, BookOpen, ChevronRight, X } from 'lucide-react';
import Navbar from '../components/Layout/Navbar';
import api from '../lib/api';
import { Formation } from '../types';
import { NIVEAU_OPTIONS, DOMAINE_OPTIONS } from '../lib/utils';

export default function FormationsPage() {
  const [formations, setFormations] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ domaine: '', niveau: '', ville: '' });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadFormations();
  }, [filters]);

  const loadFormations = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (filters.domaine) params.domaine = filters.domaine;
      if (filters.niveau) params.niveau = filters.niveau;
      if (filters.ville) params.ville = filters.ville;
      if (search) params.q = search;
      const res = await api.get('/formations', { params });
      setFormations(res.data);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadFormations();
  };

  const clearFilters = () => {
    setFilters({ domaine: '', niveau: '', ville: '' });
    setSearch('');
  };

  const hasFilters = filters.domaine || filters.niveau || filters.ville || search;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Header */}
      <div className="bg-gradient-to-r from-primary-800 to-primary-600 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Catalogue des formations</h1>
          <p className="text-blue-200 mb-6">Découvrez toutes les formations proposées par nos établissements partenaires</p>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Rechercher une formation, un domaine..."
                className="w-full pl-10 pr-4 py-3 rounded-xl text-gray-900 border-0 focus:outline-none focus:ring-2 focus:ring-white/50" />
            </div>
            <button type="submit" className="bg-white text-primary-700 px-5 py-3 rounded-xl font-medium hover:bg-blue-50 transition-colors">
              Rechercher
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 btn-secondary">
            <Filter className="w-4 h-4" /> Filtres
            {hasFilters && <span className="bg-primary-600 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">!</span>}
          </button>
          {hasFilters && (
            <button onClick={clearFilters} className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-500">
              <X className="w-4 h-4" /> Effacer les filtres
            </button>
          )}
          <span className="ml-auto text-sm text-gray-500">{formations.length} formation{formations.length > 1 ? 's' : ''} trouvée{formations.length > 1 ? 's' : ''}</span>
        </div>

        {showFilters && (
          <div className="card mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Domaine</label>
              <select value={filters.domaine} onChange={e => setFilters(f => ({ ...f, domaine: e.target.value }))} className="input-field">
                <option value="">Tous les domaines</option>
                {DOMAINE_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Niveau</label>
              <select value={filters.niveau} onChange={e => setFilters(f => ({ ...f, niveau: e.target.value }))} className="input-field">
                <option value="">Tous les niveaux</option>
                {NIVEAU_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
              <input type="text" value={filters.ville} onChange={e => setFilters(f => ({ ...f, ville: e.target.value }))}
                placeholder="Libreville..." className="input-field" />
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-4" />
                <div className="h-16 bg-gray-100 rounded mb-4" />
                <div className="h-8 bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        ) : formations.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Aucune formation trouvée avec ces critères</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {formations.map(f => (
              <Link key={f.id} to={`/formations/${f.id}`}
                className="card hover:shadow-md transition-all hover:border-primary-200 group">
                <div className="flex items-start justify-between mb-3">
                  <span className="badge-info text-xs">{f.niveau}</span>
                  <span className="text-xs text-gray-400">{f.duree} an{f.duree > 1 ? 's' : ''}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-primary-700 transition-colors">{f.intitule}</h3>
                <p className="text-sm text-primary-600 font-medium mb-3">{f.etablissement_nom}</p>
                {f.description && <p className="text-xs text-gray-500 mb-4 line-clamp-2">{f.description}</p>}
                <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-100 pt-3">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{f.etablissement_ville || 'Libreville'}</span>
                  <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{f.domaine}</span>
                  <ChevronRight className="w-4 h-4 text-primary-500 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
