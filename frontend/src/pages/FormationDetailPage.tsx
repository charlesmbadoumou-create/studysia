import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Users, BookOpen, Calendar, Globe, DollarSign, CheckCircle, Send } from 'lucide-react';
import Navbar from '../components/Layout/Navbar';
import Modal from '../components/UI/Modal';
import api from '../lib/api';
import { Formation } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

export default function FormationDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formation, setFormation] = useState<Formation | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCandidature, setShowCandidature] = useState(false);
  const [motivation, setMotivation] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/formations/${id}`)
      .then(res => setFormation(res.data))
      .catch(() => toast.error('Formation non trouvée'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCandidature = async () => {
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'postulant') { toast.error('Seuls les postulants peuvent candidater'); return; }
    setShowCandidature(true);
  };

  const submitCandidature = async () => {
    setSubmitting(true);
    try {
      await api.post('/dossiers', { formation_id: id, annee_academique: '2025-2026', motivation });
      toast.success('Dossier créé avec succès ! Vous pouvez le compléter dans votre espace.');
      setShowCandidature(false);
      navigate('/dashboard/dossiers');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de la création du dossier');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50"><Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/2 mb-4" />
        <div className="h-64 bg-gray-200 rounded" />
      </div>
    </div>
  );

  if (!formation) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link to="/formations" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 mb-6">
          <ArrowLeft className="w-4 h-4" /> Retour aux formations
        </Link>

        <div className="card mb-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="badge-info">{formation.niveau}</span>
                <span className="badge-gray">{formation.domaine}</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">{formation.intitule}</h1>
              <p className="text-primary-600 font-medium text-lg">{formation.etablissement_nom}</p>
            </div>
            {user?.role === 'postulant' || !user ? (
              <button onClick={handleCandidature} className="btn-primary flex items-center gap-2 shrink-0">
                <Send className="w-4 h-4" />
                {user ? 'Candidater' : 'Se connecter pour candidater'}
              </button>
            ) : null}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <div className="card col-span-2">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary-600" /> Présentation
            </h2>
            <p className="text-gray-600 leading-relaxed">{formation.description || 'Aucune description disponible.'}</p>

            {formation.debouches && (
              <>
                <h3 className="font-semibold text-gray-900 mt-6 mb-3">Débouchés professionnels</h3>
                <p className="text-gray-600 leading-relaxed">{formation.debouches}</p>
              </>
            )}

            {formation.conditions && (
              <>
                <h3 className="font-semibold text-gray-900 mt-6 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500" /> Conditions d'admission
                </h3>
                <p className="text-gray-600 leading-relaxed">{formation.conditions}</p>
              </>
            )}
          </div>

          <div className="space-y-4">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">Informations</h3>
              <div className="space-y-3">
                {[
                  { icon: <Clock className="w-4 h-4" />, label: 'Durée', value: `${formation.duree} an${formation.duree > 1 ? 's' : ''}` },
                  { icon: <Globe className="w-4 h-4" />, label: 'Langue', value: formation.langue },
                  { icon: <MapPin className="w-4 h-4" />, label: 'Ville', value: formation.etablissement_ville || 'Libreville' },
                  { icon: <Users className="w-4 h-4" />, label: 'Capacité', value: formation.capacite ? `${formation.capacite} places` : 'Non précisé' },
                  { icon: <DollarSign className="w-4 h-4" />, label: 'Frais d\'inscription', value: formation.frais_inscription ? `${formation.frais_inscription.toLocaleString()} FCFA` : 'À définir' },
                ].map(info => (
                  <div key={info.label} className="flex items-center gap-3 text-sm">
                    <span className="text-primary-500">{info.icon}</span>
                    <span className="text-gray-500 flex-1">{info.label}</span>
                    <span className="font-medium text-gray-800">{info.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {(formation.date_ouverture || formation.date_cloture) && (
              <div className="card bg-amber-50 border-amber-100">
                <h3 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Calendrier
                </h3>
                {formation.date_ouverture && <p className="text-sm text-amber-700">Ouverture: <strong>{formatDate(formation.date_ouverture)}</strong></p>}
                {formation.date_cloture && <p className="text-sm text-amber-700 mt-1">Clôture: <strong>{formatDate(formation.date_cloture)}</strong></p>}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal open={showCandidature} onClose={() => setShowCandidature(false)} title="Déposer une candidature">
        <div className="space-y-4">
          <div className="bg-primary-50 rounded-xl p-4">
            <p className="text-sm font-medium text-primary-800">{formation.intitule}</p>
            <p className="text-xs text-primary-600">{formation.etablissement_nom} · Année 2025-2026</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Lettre de motivation (optionnel)</label>
            <textarea value={motivation} onChange={e => setMotivation(e.target.value)}
              rows={5} className="input-field resize-none"
              placeholder="Expliquez vos motivations pour intégrer cette formation..." />
          </div>
          <p className="text-xs text-gray-500">Vous pourrez compléter votre dossier (pièces justificatives, parcours académique) dans votre espace personnel après la création.</p>
          <div className="flex gap-3">
            <button onClick={() => setShowCandidature(false)} className="btn-secondary flex-1">Annuler</button>
            <button onClick={submitCandidature} disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {submitting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Créer le dossier'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
