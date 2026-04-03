import { useState, useEffect } from 'react';
import { BookOpen, Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import EtablissementLayout from './EtablissementLayout';
import Modal from '../../components/UI/Modal';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../lib/api';
import { Formation } from '../../types';
import { NIVEAU_OPTIONS, DOMAINE_OPTIONS } from '../../lib/utils';
import toast from 'react-hot-toast';

const EMPTY_FORM = { intitule: '', domaine: '', niveau: 'Licence', duree: '3', langue: 'Français', capacite: '', frais_inscription: '', description: '', debouches: '', conditions: '', date_ouverture: '', date_cloture: '' };

export default function EtabFormationsPage() {
  const [formations, setFormations] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Formation | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    api.get('/profile/etablissement').then(etabRes => {
      api.get(`/formations?etablissement_id=${etabRes.data.id}`).then(r => setFormations(r.data));
    }).finally(() => setLoading(false));
  }, []);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit = (f: Formation) => {
    setEditing(f);
    setForm({ intitule: f.intitule, domaine: f.domaine, niveau: f.niveau, duree: String(f.duree), langue: f.langue, capacite: f.capacite ? String(f.capacite) : '', frais_inscription: f.frais_inscription ? String(f.frais_inscription) : '', description: f.description || '', debouches: f.debouches || '', conditions: f.conditions || '', date_ouverture: f.date_ouverture || '', date_cloture: f.date_cloture || '' });
    setShowModal(true);
  };

  const save = async () => {
    const data = { ...form, duree: parseInt(form.duree), capacite: form.capacite ? parseInt(form.capacite) : null, frais_inscription: form.frais_inscription ? parseFloat(form.frais_inscription) : null };
    try {
      if (editing) {
        const res = await api.put(`/formations/${editing.id}`, data);
        setFormations(f => f.map(x => x.id === editing.id ? res.data : x));
        toast.success('Formation mise à jour');
      } else {
        const res = await api.post('/formations', data);
        setFormations(f => [res.data, ...f]);
        toast.success('Formation créée');
      }
      setShowModal(false);
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erreur'); }
  };

  const toggleActive = async (f: Formation) => {
    await api.put(`/formations/${f.id}`, { ...f, actif: f.actif ? 0 : 1 });
    setFormations(fs => fs.map(x => x.id === f.id ? { ...x, actif: x.actif ? 0 : 1 } : x));
    toast.success(f.actif ? 'Formation désactivée' : 'Formation activée');
  };

  return (
    <EtablissementLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Gestion des formations</h1>
          <button onClick={openAdd} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Ajouter une formation
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-white rounded-xl border border-gray-100 animate-pulse" />)}</div>
        ) : formations.length === 0 ? (
          <EmptyState icon={<BookOpen className="w-8 h-8" />} title="Aucune formation publiée"
            description="Ajoutez vos premières formations pour recevoir des candidatures."
            action={<button onClick={openAdd} className="btn-primary text-sm">+ Créer une formation</button>} />
        ) : (
          <div className="space-y-3">
            {formations.map(f => (
              <div key={f.id} className={`card p-4 flex items-center gap-4 ${!f.actif ? 'opacity-60' : ''}`}>
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-800">{f.intitule}</p>
                    <span className={f.actif ? 'badge-success' : 'badge-gray'}>{f.actif ? 'Actif' : 'Inactif'}</span>
                  </div>
                  <p className="text-sm text-gray-500">{f.niveau} · {f.domaine} · {f.duree} an{f.duree > 1 ? 's' : ''}</p>
                  {f.capacite && <p className="text-xs text-gray-400">{f.capacite} places</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => openEdit(f)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-primary-600 transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => toggleActive(f)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-amber-600 transition-colors">
                    {f.actif ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Modifier la formation' : 'Nouvelle formation'} size="lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Intitulé *</label>
            <input type="text" value={form.intitule} onChange={e => set('intitule', e.target.value)} className="input-field" placeholder="Licence en Informatique..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Domaine *</label>
              <select value={form.domaine} onChange={e => set('domaine', e.target.value)} className="input-field">
                <option value="">Sélectionner</option>
                {DOMAINE_OPTIONS.map(d => <option key={d}>{d}</option>)}
              </select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Niveau *</label>
              <select value={form.niveau} onChange={e => set('niveau', e.target.value)} className="input-field">
                {NIVEAU_OPTIONS.map(n => <option key={n}>{n}</option>)}
              </select></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Durée (ans) *</label>
              <input type="number" min="1" max="8" value={form.duree} onChange={e => set('duree', e.target.value)} className="input-field" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Capacité</label>
              <input type="number" value={form.capacite} onChange={e => set('capacite', e.target.value)} className="input-field" placeholder="50" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Frais (FCFA)</label>
              <input type="number" value={form.frais_inscription} onChange={e => set('frais_inscription', e.target.value)} className="input-field" /></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} className="input-field resize-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Débouchés professionnels</label>
            <textarea value={form.debouches} onChange={e => set('debouches', e.target.value)} rows={2} className="input-field resize-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Conditions d'admission</label>
            <textarea value={form.conditions} onChange={e => set('conditions', e.target.value)} rows={2} className="input-field resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Ouverture candidatures</label>
              <input type="date" value={form.date_ouverture} onChange={e => set('date_ouverture', e.target.value)} className="input-field" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Clôture candidatures</label>
              <input type="date" value={form.date_cloture} onChange={e => set('date_cloture', e.target.value)} className="input-field" /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Annuler</button>
            <button onClick={save} className="btn-primary flex-1">{editing ? 'Mettre à jour' : 'Créer la formation'}</button>
          </div>
        </div>
      </Modal>
    </EtablissementLayout>
  );
}
