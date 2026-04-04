import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Edit, User, BookOpen, Award, Briefcase, FileText, MessageSquare, CheckCircle, XCircle, Clock, Upload, Trash2 } from 'lucide-react';
import PostulantLayout from './PostulantLayout';
import { StatusBadge } from '../../components/UI/Badge';
import Modal from '../../components/UI/Modal';
import api from '../../lib/api';
import { Dossier } from '../../types';
import { formatDate } from '../../lib/utils';
import toast from 'react-hot-toast';

const DOC_TYPES = ['Relevé de notes', 'Diplôme', 'Pièce d\'identité', 'Photo d\'identité', 'Lettre de recommandation', 'CV', 'Autre'];

export default function DossierDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSubmit, setShowSubmit] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [motivation, setMotivation] = useState('');
  const [messageForm, setMessageForm] = useState({ sujet: '', contenu: '' });
  const [submitting, setSubmitting] = useState(false);
  const [uploadForm, setUploadForm] = useState({ nom: '', type: DOC_TYPES[0] });
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.get(`/dossiers/${id}`)
      .then(res => { setDossier(res.data); setMotivation(res.data.motivation || ''); })
      .catch(() => toast.error('Dossier non trouvé'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSaveMotivation = async () => {
    try {
      await api.put(`/dossiers/${id}`, { motivation, annee_academique: dossier?.annee_academique });
      setDossier(d => d ? { ...d, motivation } : d);
      toast.success('Motivation enregistrée');
    } catch { toast.error('Erreur lors de la sauvegarde'); }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await api.post(`/dossiers/${id}/soumettre`);
      toast.success('Dossier soumis avec succès !');
      setShowSubmit(false);
      navigate('/dashboard/dossiers');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally { setSubmitting(false); }
  };

  const handleUpload = async () => {
    if (!uploadFile || !uploadForm.nom || !uploadForm.type || !dossier) {
      toast.error('Veuillez remplir tous les champs et sélectionner un fichier'); return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('fichier', uploadFile);
      formData.append('dossier_id', dossier.id);
      formData.append('nom', uploadForm.nom);
      formData.append('type', uploadForm.type);
      const res = await api.post('/documents/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setDossier(d => d ? { ...d, documents: [...(d.documents || []), res.data] } : d);
      toast.success('Document uploadé avec succès');
      setShowUpload(false);
      setUploadForm({ nom: '', type: DOC_TYPES[0] });
      setUploadFile(null);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de l\'upload');
    } finally { setUploading(false); }
  };

  const deleteDoc = async (docId: string) => {
    try {
      await api.delete(`/documents/${docId}`);
      setDossier(d => d ? { ...d, documents: (d.documents || []).filter((x: any) => x.id !== docId) } : d);
      toast.success('Document supprimé');
    } catch { toast.error('Erreur'); }
  };

  const sendMessage = async () => {
    if (!messageForm.sujet || !messageForm.contenu) { toast.error('Sujet et contenu requis'); return; }
    if (!dossier) return;
    try {
      await api.post('/messages', {
        destinataire_id: (dossier as any).etablissement_user_id,
        sujet: messageForm.sujet,
        contenu: messageForm.contenu,
        dossier_id: dossier.id,
      });
      toast.success('Message envoyé à l\'établissement !');
      setShowMessage(false);
      setMessageForm({ sujet: '', contenu: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de l\'envoi');
    }
  };

  if (loading) return <PostulantLayout><div className="animate-pulse space-y-4"><div className="h-8 bg-gray-200 rounded w-1/2" /><div className="h-64 bg-gray-200 rounded" /></div></PostulantLayout>;
  if (!dossier) return null;

  const canEdit = dossier.statut === 'brouillon';
  const canSubmit = dossier.statut === 'brouillon';

  const statusIcon = dossier.statut === 'accepte' ? <CheckCircle className="w-5 h-5 text-emerald-500" />
    : dossier.statut === 'refuse' ? <XCircle className="w-5 h-5 text-red-500" />
      : <Clock className="w-5 h-5 text-amber-500" />;

  return (
    <PostulantLayout>
      <div className="max-w-4xl space-y-6">
        <div className="flex items-center gap-3">
          <Link to="/dashboard/dossiers" className="p-2 hover:bg-gray-100 rounded-lg text-gray-500">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900">{dossier.formation_intitule}</h1>
            <p className="text-sm text-gray-500">{dossier.etablissement_nom} · {dossier.annee_academique}</p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge statut={dossier.statut} />
            {canSubmit && (
              <button onClick={() => setShowSubmit(true)} className="btn-primary flex items-center gap-2 text-sm">
                <Send className="w-4 h-4" /> Soumettre
              </button>
            )}
          </div>
        </div>

        {/* Decision notice */}
        {dossier.statut !== 'brouillon' && dossier.statut !== 'soumis' && (
          <div className={`rounded-xl p-4 flex gap-3 ${dossier.statut === 'accepte' ? 'bg-emerald-50 border border-emerald-200' : dossier.statut === 'refuse' ? 'bg-red-50 border border-red-200' : 'bg-amber-50 border border-amber-200'}`}>
            {statusIcon}
            <div>
              <p className="font-medium text-gray-800 text-sm">
                {dossier.statut === 'accepte' ? 'Félicitations ! Votre candidature a été acceptée.'
                  : dossier.statut === 'refuse' ? 'Votre candidature n\'a pas été retenue.'
                    : 'Votre candidature est en liste d\'attente.'}
              </p>
              {dossier.note_decision && <p className="text-sm text-gray-600 mt-1">{dossier.note_decision}</p>}
              {dossier.date_decision && <p className="text-xs text-gray-400 mt-1">Décision le {formatDate(dossier.date_decision)}</p>}
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="col-span-2 space-y-5">
            {/* Motivation */}
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Edit className="w-4 h-4 text-primary-600" /> Lettre de motivation
              </h2>
              {canEdit ? (
                <div className="space-y-3">
                  <textarea value={motivation} onChange={e => setMotivation(e.target.value)}
                    rows={5} className="input-field resize-none"
                    placeholder="Expliquez vos motivations pour intégrer cette formation..." />
                  <button onClick={handleSaveMotivation} className="btn-primary text-sm">Enregistrer</button>
                </div>
              ) : (
                <p className="text-gray-600 text-sm leading-relaxed">{dossier.motivation || 'Aucune motivation renseignée.'}</p>
              )}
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
                      <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 text-sm">{p.diplome}</p>
                        <p className="text-xs text-gray-500">{p.etablissement} · {p.annee_obtention}</p>
                        {p.mention && <p className="text-xs text-emerald-600 mt-0.5">Mention: {p.mention}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500 mb-2">Aucun parcours renseigné</p>
                  <Link to="/dashboard/parcours" className="text-sm text-primary-600 hover:underline">+ Ajouter un diplôme</Link>
                </div>
              )}
            </div>

            {/* Compétences */}
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary-600" /> Compétences
              </h2>
              {dossier.competences && dossier.competences.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {dossier.competences.map(c => (
                    <span key={c.id} className="inline-flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-medium">
                      {c.nom} · <span className="opacity-70">{c.niveau}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500 mb-2">Aucune compétence renseignée</p>
                  <Link to="/dashboard/parcours" className="text-sm text-primary-600 hover:underline">+ Ajouter des compétences</Link>
                </div>
              )}
            </div>

            {/* Documents */}
            <div className="card">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary-600" /> Pièces justificatives
                </h2>
                {canEdit && (
                  <button onClick={() => setShowUpload(true)} className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" /> Ajouter
                  </button>
                )}
              </div>
              {dossier.documents && dossier.documents.length > 0 ? (
                <div className="space-y-2">
                  {(dossier.documents as any[]).map((doc: any) => (
                    <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{doc.nom}</p>
                        <p className="text-xs text-gray-400">{doc.type} · {doc.taille ? `${Math.round(doc.taille / 1024)} Ko` : ''}</p>
                      </div>
                      {canEdit && (
                        <button onClick={() => deleteDoc(doc.id)} className="p-1 hover:bg-red-100 rounded text-gray-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500 mb-2">Aucune pièce justificative</p>
                  {canEdit && <button onClick={() => setShowUpload(true)} className="text-sm text-primary-600 hover:underline">+ Ajouter un document</button>}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">Informations</h3>
              <div className="space-y-2.5 text-sm">
                <div><span className="text-gray-500">Formation:</span><p className="font-medium text-gray-800 mt-0.5">{dossier.formation_intitule}</p></div>
                <div><span className="text-gray-500">Niveau:</span><p className="font-medium text-gray-800 mt-0.5">{dossier.formation_niveau}</p></div>
                <div><span className="text-gray-500">Établissement:</span><p className="font-medium text-gray-800 mt-0.5">{dossier.etablissement_nom}</p></div>
                <div><span className="text-gray-500">Année:</span><p className="font-medium text-gray-800 mt-0.5">{dossier.annee_academique}</p></div>
                <div><span className="text-gray-500">Créé le:</span><p className="font-medium text-gray-800 mt-0.5">{formatDate(dossier.created_at)}</p></div>
                {dossier.date_soumission && <div><span className="text-gray-500">Soumis le:</span><p className="font-medium text-gray-800 mt-0.5">{formatDate(dossier.date_soumission)}</p></div>}
              </div>
            </div>

            <button onClick={() => setShowMessage(true)}
              className="w-full btn-secondary flex items-center justify-center gap-2 text-sm">
              <MessageSquare className="w-4 h-4" /> Contacter l'établissement
            </button>
          </div>
        </div>
      </div>

      {/* Submit modal */}
      <Modal open={showSubmit} onClose={() => setShowSubmit(false)} title="Soumettre le dossier" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Êtes-vous sûr de vouloir soumettre ce dossier ? Il ne sera plus modifiable après soumission.</p>
          <div className="flex gap-3">
            <button onClick={() => setShowSubmit(false)} className="btn-secondary flex-1">Annuler</button>
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {submitting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Confirmer'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Message modal */}
      <Modal open={showMessage} onClose={() => setShowMessage(false)} title="Contacter l'établissement">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Sujet</label>
            <input type="text" value={messageForm.sujet} onChange={e => setMessageForm(f => ({ ...f, sujet: e.target.value }))}
              className="input-field" placeholder="Objet de votre message" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Message</label>
            <textarea value={messageForm.contenu} onChange={e => setMessageForm(f => ({ ...f, contenu: e.target.value }))}
              rows={5} className="input-field resize-none" placeholder="Votre message..." />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowMessage(false)} className="btn-secondary flex-1">Annuler</button>
            <button onClick={sendMessage} className="btn-primary flex-1">Envoyer</button>
          </div>
        </div>
      </Modal>

      {/* Upload modal */}
      <Modal open={showUpload} onClose={() => setShowUpload(false)} title="Ajouter une pièce justificative" size="sm">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Type de document *</label>
            <select value={uploadForm.type} onChange={e => setUploadForm(f => ({ ...f, type: e.target.value }))} className="input-field">
              {DOC_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom du document *</label>
            <input type="text" value={uploadForm.nom} onChange={e => setUploadForm(f => ({ ...f, nom: e.target.value }))}
              className="input-field" placeholder="Ex: Relevé de notes Terminale" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Fichier * (PDF, JPG, PNG — max 5 Mo)</label>
            <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={e => setUploadFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100" />
            {uploadFile && <p className="text-xs text-gray-400 mt-1">{uploadFile.name} ({Math.round(uploadFile.size / 1024)} Ko)</p>}
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowUpload(false)} className="btn-secondary flex-1">Annuler</button>
            <button onClick={handleUpload} disabled={uploading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {uploading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Upload className="w-4 h-4" /> Uploader</>}
            </button>
          </div>
        </div>
      </Modal>
    </PostulantLayout>
  );
}
