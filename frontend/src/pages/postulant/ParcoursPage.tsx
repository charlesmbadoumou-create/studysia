import { useState, useEffect } from 'react';
import { Award, Plus, Trash2, Briefcase, BookOpen, Edit, X, Check } from 'lucide-react';
import PostulantLayout from './PostulantLayout';
import Modal from '../../components/UI/Modal';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../lib/api';
import { ParcourAcademique, Experience, Competence } from '../../types';
import { NIVEAU_OPTIONS } from '../../lib/utils';
import toast from 'react-hot-toast';

export default function ParcoursPage() {
  const [tab, setTab] = useState<'parcours' | 'experiences' | 'competences'>('parcours');
  const [parcours, setParcours] = useState<ParcourAcademique[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [competences, setCompetences] = useState<Competence[]>([]);
  const [showModal, setShowModal] = useState(false);

  // Forms
  const [parcoursForm, setParcoursForm] = useState({ etablissement: '', diplome: '', domaine: '', annee_obtention: '', mention: '', pays: 'Gabon' });
  const [expForm, setExpForm] = useState({ poste: '', entreprise: '', date_debut: '', date_fin: '', description: '' });
  const [compForm, setCompForm] = useState({ nom: '', niveau: 'intermediaire', categorie: '' });

  useEffect(() => {
    api.get('/profile/parcours').then(r => setParcours(r.data));
    api.get('/profile/experiences').then(r => setExperiences(r.data));
    api.get('/profile/competences').then(r => setCompetences(r.data));
  }, []);

  const addParcours = async () => {
    try {
      const res = await api.post('/profile/parcours', { ...parcoursForm, annee_obtention: parcoursForm.annee_obtention ? parseInt(parcoursForm.annee_obtention) : null });
      setParcours(p => [res.data, ...p]);
      setShowModal(false);
      setParcoursForm({ etablissement: '', diplome: '', domaine: '', annee_obtention: '', mention: '', pays: 'Gabon' });
      toast.success('Diplôme ajouté');
    } catch { toast.error('Erreur'); }
  };

  const deleteParcours = async (id: string) => {
    await api.delete(`/profile/parcours/${id}`);
    setParcours(p => p.filter(x => x.id !== id));
    toast.success('Supprimé');
  };

  const addExp = async () => {
    try {
      const res = await api.post('/profile/experiences', expForm);
      setExperiences(e => [res.data, ...e]);
      setShowModal(false);
      setExpForm({ poste: '', entreprise: '', date_debut: '', date_fin: '', description: '' });
      toast.success('Expérience ajoutée');
    } catch { toast.error('Erreur'); }
  };

  const deleteExp = async (id: string) => {
    await api.delete(`/profile/experiences/${id}`);
    setExperiences(e => e.filter(x => x.id !== id));
    toast.success('Supprimé');
  };

  const addComp = async () => {
    try {
      const res = await api.post('/profile/competences', compForm);
      setCompetences(c => [...c, res.data]);
      setShowModal(false);
      setCompForm({ nom: '', niveau: 'intermediaire', categorie: '' });
      toast.success('Compétence ajoutée');
    } catch { toast.error('Erreur'); }
  };

  const deleteComp = async (id: string) => {
    await api.delete(`/profile/competences/${id}`);
    setCompetences(c => c.filter(x => x.id !== id));
  };

  const niveauColors: Record<string, string> = {
    debutant: 'bg-gray-100 text-gray-600', intermediaire: 'bg-blue-100 text-blue-700',
    avance: 'bg-emerald-100 text-emerald-700', expert: 'bg-purple-100 text-purple-700'
  };

  return (
    <PostulantLayout>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Parcours académique & CV</h1>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 gap-6">
          {[
            { key: 'parcours', label: 'Diplômes', count: parcours.length, icon: <Award className="w-4 h-4" /> },
            { key: 'experiences', label: 'Expériences', count: experiences.length, icon: <Briefcase className="w-4 h-4" /> },
            { key: 'competences', label: 'Compétences', count: competences.length, icon: <BookOpen className="w-4 h-4" /> },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key as any)}
              className={`flex items-center gap-2 pb-3 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t.icon} {t.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === t.key ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-500'}`}>{t.count}</span>
            </button>
          ))}
        </div>

        {/* Diplômes */}
        {tab === 'parcours' && (
          parcours.length === 0 ? (
            <EmptyState icon={<Award className="w-8 h-8" />} title="Aucun diplôme renseigné"
              description="Ajoutez vos diplômes et formations obtenues."
              action={<button onClick={() => setShowModal(true)} className="btn-primary text-sm">+ Ajouter un diplôme</button>} />
          ) : (
            <div className="space-y-3">
              {parcours.map(p => (
                <div key={p.id} className="card flex items-start gap-4 p-4">
                  <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{p.diplome}</p>
                    <p className="text-sm text-gray-500">{p.etablissement}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                      {p.domaine && <span>{p.domaine}</span>}
                      {p.annee_obtention && <span>· {p.annee_obtention}</span>}
                      {p.mention && <span className="text-emerald-600 font-medium">· {p.mention}</span>}
                      {p.pays && <span>· {p.pays}</span>}
                    </div>
                  </div>
                  <button onClick={() => deleteParcours(p.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )
        )}

        {/* Expériences */}
        {tab === 'experiences' && (
          experiences.length === 0 ? (
            <EmptyState icon={<Briefcase className="w-8 h-8" />} title="Aucune expérience renseignée"
              description="Ajoutez vos expériences professionnelles, stages et bénévolats."
              action={<button onClick={() => setShowModal(true)} className="btn-primary text-sm">+ Ajouter une expérience</button>} />
          ) : (
            <div className="space-y-3">
              {experiences.map(e => (
                <div key={e.id} className="card flex items-start gap-4 p-4">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{e.poste}</p>
                    <p className="text-sm text-gray-500">{e.entreprise}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{e.date_debut} → {e.date_fin || 'Présent'}</p>
                    {e.description && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{e.description}</p>}
                  </div>
                  <button onClick={() => deleteExp(e.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )
        )}

        {/* Compétences */}
        {tab === 'competences' && (
          <div>
            {competences.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {competences.map(c => (
                  <span key={c.id} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${niveauColors[c.niveau]}`}>
                    {c.nom}
                    {c.categorie && <span className="opacity-60 text-xs">· {c.categorie}</span>}
                    <button onClick={() => deleteComp(c.id)} className="ml-1 hover:opacity-100 opacity-50 transition-opacity">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            {competences.length === 0 && (
              <EmptyState icon={<BookOpen className="w-8 h-8" />} title="Aucune compétence renseignée"
                description="Ajoutez vos compétences techniques et transversales."
                action={<button onClick={() => setShowModal(true)} className="btn-primary text-sm">+ Ajouter une compétence</button>} />
            )}
          </div>
        )}
      </div>

      {/* Add modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={tab === 'parcours' ? 'Ajouter un diplôme' : tab === 'experiences' ? 'Ajouter une expérience' : 'Ajouter une compétence'}>
        {tab === 'parcours' && (
          <div className="space-y-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Diplôme *</label>
              <input type="text" value={parcoursForm.diplome} onChange={e => setParcoursForm(f => ({ ...f, diplome: e.target.value }))} className="input-field" placeholder="Baccalauréat, Licence, Master..." /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Établissement *</label>
              <input type="text" value={parcoursForm.etablissement} onChange={e => setParcoursForm(f => ({ ...f, etablissement: e.target.value }))} className="input-field" placeholder="Nom de l'établissement" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Domaine</label>
                <input type="text" value={parcoursForm.domaine} onChange={e => setParcoursForm(f => ({ ...f, domaine: e.target.value }))} className="input-field" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Année d'obtention</label>
                <input type="number" value={parcoursForm.annee_obtention} onChange={e => setParcoursForm(f => ({ ...f, annee_obtention: e.target.value }))} className="input-field" placeholder="2023" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Mention</label>
                <select value={parcoursForm.mention} onChange={e => setParcoursForm(f => ({ ...f, mention: e.target.value }))} className="input-field">
                  <option value="">-</option>
                  {['Passable', 'Assez Bien', 'Bien', 'Très Bien'].map(m => <option key={m}>{m}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Pays</label>
                <input type="text" value={parcoursForm.pays} onChange={e => setParcoursForm(f => ({ ...f, pays: e.target.value }))} className="input-field" /></div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Annuler</button>
              <button onClick={addParcours} className="btn-primary flex-1">Ajouter</button>
            </div>
          </div>
        )}
        {tab === 'experiences' && (
          <div className="space-y-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Poste *</label>
              <input type="text" value={expForm.poste} onChange={e => setExpForm(f => ({ ...f, poste: e.target.value }))} className="input-field" placeholder="Stagiaire, Développeur..." /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Entreprise / Organisation *</label>
              <input type="text" value={expForm.entreprise} onChange={e => setExpForm(f => ({ ...f, entreprise: e.target.value }))} className="input-field" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Date de début *</label>
                <input type="date" value={expForm.date_debut} onChange={e => setExpForm(f => ({ ...f, date_debut: e.target.value }))} className="input-field" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Date de fin</label>
                <input type="date" value={expForm.date_fin} onChange={e => setExpForm(f => ({ ...f, date_fin: e.target.value }))} className="input-field" /></div>
            </div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea value={expForm.description} onChange={e => setExpForm(f => ({ ...f, description: e.target.value }))} rows={3} className="input-field resize-none" /></div>
            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Annuler</button>
              <button onClick={addExp} className="btn-primary flex-1">Ajouter</button>
            </div>
          </div>
        )}
        {tab === 'competences' && (
          <div className="space-y-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Compétence *</label>
              <input type="text" value={compForm.nom} onChange={e => setCompForm(f => ({ ...f, nom: e.target.value }))} className="input-field" placeholder="Python, Excel, Rédaction..." /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Niveau *</label>
              <select value={compForm.niveau} onChange={e => setCompForm(f => ({ ...f, niveau: e.target.value }))} className="input-field">
                {[['debutant', 'Débutant'], ['intermediaire', 'Intermédiaire'], ['avance', 'Avancé'], ['expert', 'Expert']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Catégorie</label>
              <input type="text" value={compForm.categorie} onChange={e => setCompForm(f => ({ ...f, categorie: e.target.value }))} className="input-field" placeholder="Informatique, Langues..." /></div>
            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Annuler</button>
              <button onClick={addComp} className="btn-primary flex-1">Ajouter</button>
            </div>
          </div>
        )}
      </Modal>
    </PostulantLayout>
  );
}
