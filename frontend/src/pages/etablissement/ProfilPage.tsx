import { useState, useEffect } from 'react';
import { Building2, Phone, MapPin, Globe, Mail, Save } from 'lucide-react';
import EtablissementLayout from './EtablissementLayout';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const TYPES = ['université', 'institut', 'école', 'centre de formation', 'grande école', 'autre'];

export default function EtabProfilPage() {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    nom: '', type: 'université', description: '', adresse: '', ville: 'Libreville',
    pays: 'Gabon', telephone: '', email: '', site_web: '', accreditation: '', date_fondation: '',
  });

  useEffect(() => {
    api.get('/profile/etablissement').then(res => {
      if (res.data) {
        setForm({
          nom: res.data.nom || '', type: res.data.type || 'université',
          description: res.data.description || '', adresse: res.data.adresse || '',
          ville: res.data.ville || 'Libreville', pays: res.data.pays || 'Gabon',
          telephone: res.data.telephone || '', email: res.data.email || '',
          site_web: res.data.site_web || '', accreditation: res.data.accreditation || '',
          date_fondation: res.data.date_fondation || '',
        });
      }
    });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/profile/etablissement', form);
      toast.success('Profil mis à jour');
    } catch { toast.error('Erreur'); }
    finally { setSaving(false); }
  };

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  return (
    <EtablissementLayout>
      <div className="max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Profil de l'établissement</h1>

        <div className="card flex items-center gap-5">
          <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center shrink-0">
            <Building2 className="w-8 h-8 text-primary-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-lg">{form.nom || user?.nom}</p>
            <p className="text-gray-500 text-sm capitalize">{form.type}</p>
            <p className="text-gray-400 text-xs">{user?.email}</p>
          </div>
        </div>

        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Informations générales</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom de l'établissement *</label>
            <input type="text" value={form.nom} onChange={e => set('nom', e.target.value)} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Type</label>
              <select value={form.type} onChange={e => set('type', e.target.value)} className="input-field">
                {TYPES.map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date de fondation</label>
              <input type="date" value={form.date_fondation} onChange={e => set('date_fondation', e.target.value)} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} className="input-field resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Accréditation</label>
            <input type="text" value={form.accreditation} onChange={e => set('accreditation', e.target.value)} className="input-field" placeholder="N° accréditation..." />
          </div>
        </div>

        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Coordonnées</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Ville</label>
              <input type="text" value={form.ville} onChange={e => set('ville', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Pays</label>
              <input type="text" value={form.pays} onChange={e => set('pays', e.target.value)} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Adresse</label>
            <input type="text" value={form.adresse} onChange={e => set('adresse', e.target.value)} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> Téléphone</label>
              <input type="tel" value={form.telephone} onChange={e => set('telephone', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> Email public</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> Site web</label>
            <input type="url" value={form.site_web} onChange={e => set('site_web', e.target.value)} className="input-field" placeholder="https://..." />
          </div>
        </div>

        <button onClick={save} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
          Enregistrer les modifications
        </button>
      </div>
    </EtablissementLayout>
  );
}
