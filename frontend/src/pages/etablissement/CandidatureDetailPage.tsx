import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, User, Award, Briefcase, BookOpen, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import EtablissementLayout from './EtablissementLayout';
import { StatusBadge } from '../../components/UI/Badge';
import Modal from '../../components/UI/Modal';
import api from '../../lib/api';
import { Dossier } from '../../types';
import { formatDate } from '../../lib/utils';
import toast from 'react-hot-toast';

export default function CandidatureDetailPage() {
  const { id } = useParams();
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDecision, setShowDecision] = useState(false);
  const [decision, setDecision] = useState({ statut: 'accepte', note_decision: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/dossiers/${id}`)
      .then(res => setDossier(res.data))
      .catch(() => toast.error('Dossier non trouvé'))
      .finally(() => setLoading(false));
  }, [id]);

  const sendDecision = async () => {
    setSaving(true);
    try {
      const res = await api.post(`/dossiers/${id}/decision`, decision);
      setDossier(d => d ? { ...d, ...res.data } : d);
      setShowDecision(false);
      toast.success('Décision enregistrée et postulant notifié');
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erreur'); }
    finally { setSaving(false); }
  };

  if (loading) return <EtablissementLayout><div className="animate-pulse space-y-4"><div className="h-8 bg-gray-200 rounded w-1/2" /><div className="h-64 bg-gray-200 rounded" /></div></EtablissementLayout>;
  if (!dossier) return null;

  const canDecide = ['soumis', 'en_cours'].includes(dossier.statut);

  const niveauColors: Record<string, string> = {
    debutant: 'bg-gray-100', intermediaire: 'bg-blue-100 text-blue-700',
    avance: 'bg-emerald-100 text-emerald-700', expert: 'bg-purple-100 text-purple-700'
  };

  return (
    <EtablissementLayout>
      <div className="max-w-4xl space-y-6">
        <div className="flex items-center gap-3">
          <Link to="/etablissement/candidatures" className="p-2 hover:bg-gray-100 rounded-lg text-gray-500">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900">Dossier de {dossier.postulant_prenom} {dossier.postulant_nom}</h1>
            <p className="text-sm text-gray-500">{dossier.formation_intitule} · {dossier.annee_academique}</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge statut={dossier.statut} />
            {canDecide && (
              <button onClick={() => setShowDecision(true)} className="btn-primary text-sm">
                Rendre une décision
              </button>
            )}
          </div>
        </div>

        {/* Decision banner */}
        {dossier.statut === 'accepte' && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-emerald-800">Candidature acceptée</p>
              {dossier.note_decision && <p className="text-sm text-emerald-700 mt-1">{dossier.note_decision}</p>}
              {dossier.date_decision && <p className="text-xs text-emerald-600 mt-1">Décision le {formatDate(dossier.date_decision)}</p>}
            </div>
          </div>
        )}
        {dossier.statut === 'refuse' && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
            <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-800">Candidature refusée</p>
              {dossier.note_decision && <p className="text-sm text-red-700 mt-1">{dossier.note_decision}</p>}
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          <div className="col-span-2 space-y-5">
            {/* Motivation */}
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary-600" /> Lettre de motivation
              </h2>
              <p className="text-gray-600 text-sm leading-relaxed">{dossier.motivation || 'Aucune motivation renseignée.'}</p>
            </div>

            {/* Parcours */}
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Award className="w-4 h-4 text-primary-600" /> Parcours académique
              </h2>
              {dossier.parcours && dossier.parcours.length > 0 ? (
                <div className="space-y-3">
                  {dossier.parcours.map(p => (
                    <div key={p.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                      <Award className="w-5 h-5 text-primary-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-800 text-sm">{p.diplome}</p>
                        <p className="text-xs text-gray-500">{p.etablissement} · {p.annee_obtention}</p>
                        {p.mention && <span className="text-xs font-medium text-emerald-600">Mention {p.mention}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-gray-400">Non renseigné</p>}
            </div>

            {/* Compétences */}
            {dossier.competences && dossier.competences.length > 0 && (
              <div className="card">
                <h2 className="font-semibold text-gray-900 mb-3">Compétences</h2>
                <div className="flex flex-wrap gap-2">
                  {dossier.competences.map(c => (
                    <span key={c.id} className={`px-3 py-1.5 rounded-full text-xs font-medium ${niveauColors[c.niveau] || 'bg-gray-100'}`}>
                      {c.nom} · {c.niveau}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Expériences */}
            {dossier.experiences && dossier.experiences.length > 0 && (
              <div className="card">
                <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-primary-600" /> Expériences
                </h2>
                <div className="space-y-3">
                  {dossier.experiences.map(e => (
                    <div key={e.id} className="p-3 bg-gray-50 rounded-xl">
                      <p className="font-medium text-gray-800 text-sm">{e.poste}</p>
                      <p className="text-xs text-gray-500">{e.entreprise} · {e.date_debut} - {e.date_fin || 'Présent'}</p>
                      {e.description && <p className="text-xs text-gray-600 mt-1">{e.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <User className="w-4 h-4" /> Profil postulant
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-500 text-xs">Nom complet</p>
                  <p className="font-medium text-gray-800">{dossier.postulant_prenom} {dossier.postulant_nom}</p>
                </div>
                {(dossier as any).postulant_email && <div>
                  <p className="text-gray-500 text-xs">Email</p>
                  <p className="font-medium text-gray-800 text-xs break-all">{(dossier as any).postulant_email}</p>
                </div>}
                {(dossier as any).date_naissance && <div>
                  <p className="text-gray-500 text-xs">Date de naissance</p>
                  <p className="font-medium text-gray-800">{formatDate((dossier as any).date_naissance)}</p>
                </div>}
                {(dossier as any).nationalite && <div>
                  <p className="text-gray-500 text-xs">Nationalité</p>
                  <p className="font-medium text-gray-800">{(dossier as any).nationalite}</p>
                </div>}
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Dossier</h3>
              <div className="space-y-2 text-xs text-gray-500">
                <p>Formation: <span className="text-gray-800 font-medium">{dossier.formation_intitule}</span></p>
                <p>Niveau: <span className="text-gray-800 font-medium">{dossier.formation_niveau}</span></p>
                <p>Année: <span className="text-gray-800 font-medium">{dossier.annee_academique}</span></p>
                <p>Soumis: <span className="text-gray-800 font-medium">{formatDate(dossier.date_soumission)}</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal open={showDecision} onClose={() => setShowDecision(false)} title="Rendre une décision">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Dossier de <strong>{dossier.postulant_prenom} {dossier.postulant_nom}</strong> pour <strong>{dossier.formation_intitule}</strong>
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Décision *</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'accepte', label: 'Accepter', color: 'border-emerald-500 bg-emerald-50 text-emerald-700', icon: <CheckCircle className="w-4 h-4" /> },
                { value: 'liste_attente', label: 'Liste d\'attente', color: 'border-amber-500 bg-amber-50 text-amber-700', icon: <Clock className="w-4 h-4" /> },
                { value: 'refuse', label: 'Refuser', color: 'border-red-500 bg-red-50 text-red-700', icon: <XCircle className="w-4 h-4" /> },
              ].map(opt => (
                <button key={opt.value} onClick={() => setDecision(d => ({ ...d, statut: opt.value }))}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all text-xs font-medium ${decision.statut === opt.value ? opt.color : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                  {opt.icon} {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Note / Message au postulant</label>
            <textarea value={decision.note_decision} onChange={e => setDecision(d => ({ ...d, note_decision: e.target.value }))}
              rows={4} className="input-field resize-none"
              placeholder="Expliquez votre décision au postulant..." />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowDecision(false)} className="btn-secondary flex-1">Annuler</button>
            <button onClick={sendDecision} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Confirmer la décision'}
            </button>
          </div>
        </div>
      </Modal>
    </EtablissementLayout>
  );
}
