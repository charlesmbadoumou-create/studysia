import { useState, FormEvent } from 'react';
import { User, Mail, Phone, MapPin, Calendar, Globe, Lock, Save } from 'lucide-react';
import PostulantLayout from './PostulantLayout';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { getInitials } from '../../lib/utils';
import toast from 'react-hot-toast';

export default function ProfilPage() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'info' | 'password'>('info');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    nom: user?.nom || '', prenom: user?.prenom || '', telephone: user?.telephone || '',
    adresse: user?.adresse || '', date_naissance: user?.date_naissance || '', nationalite: user?.nationalite || '',
  });
  const [pwdForm, setPwdForm] = useState({ current_password: '', new_password: '', confirm: '' });

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/auth/me', form);
      updateUser(res.data);
      toast.success('Profil mis à jour');
    } catch { toast.error('Erreur lors de la mise à jour'); }
    finally { setSaving(false); }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (pwdForm.new_password !== pwdForm.confirm) { toast.error('Les mots de passe ne correspondent pas'); return; }
    setSaving(true);
    try {
      await api.put('/auth/change-password', { current_password: pwdForm.current_password, new_password: pwdForm.new_password });
      toast.success('Mot de passe modifié');
      setPwdForm({ current_password: '', new_password: '', confirm: '' });
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erreur'); }
    finally { setSaving(false); }
  };

  return (
    <PostulantLayout>
      <div className="max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Mon profil</h1>

        {/* Avatar card */}
        <div className="card flex items-center gap-5">
          <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
            {getInitials(user?.nom || '', user?.prenom)}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-lg">{user?.prenom} {user?.nom}</p>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            <span className="badge-info text-xs mt-1">Postulant</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
          {[{ key: 'info', label: 'Informations personnelles' }, { key: 'password', label: 'Mot de passe' }].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'info' && (
          <form onSubmit={saveProfile} className="card space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Prénom</label>
                <input type="text" value={form.prenom} onChange={e => set('prenom', e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom</label>
                <input type="text" required value={form.nom} onChange={e => set('nom', e.target.value)} className="input-field" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> Téléphone</label>
              <input type="tel" value={form.telephone} onChange={e => set('telephone', e.target.value)} className="input-field" placeholder="+241 XX XX XX XX" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Adresse</label>
              <input type="text" value={form.adresse} onChange={e => set('adresse', e.target.value)} className="input-field" placeholder="Libreville, Gabon" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Date de naissance</label>
                <input type="date" value={form.date_naissance} onChange={e => set('date_naissance', e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> Nationalité</label>
                <input type="text" value={form.nationalite} onChange={e => set('nationalite', e.target.value)} className="input-field" placeholder="Gabonaise" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> Email</label>
              <input type="email" value={user?.email || ''} disabled className="input-field bg-gray-50 text-gray-500 cursor-not-allowed" />
            </div>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              Enregistrer
            </button>
          </form>
        )}

        {activeTab === 'password' && (
          <form onSubmit={changePassword} className="card space-y-4">
            {[
              { key: 'current_password', label: 'Mot de passe actuel', value: pwdForm.current_password },
              { key: 'new_password', label: 'Nouveau mot de passe', value: pwdForm.new_password },
              { key: 'confirm', label: 'Confirmer le nouveau mot de passe', value: pwdForm.confirm },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}</label>
                <input type="password" required value={f.value}
                  onChange={e => setPwdForm(p => ({ ...p, [f.key]: e.target.value }))}
                  className="input-field" placeholder="••••••••" />
              </div>
            ))}
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              <Lock className="w-4 h-4" /> Changer le mot de passe
            </button>
          </form>
        )}
      </div>
    </PostulantLayout>
  );
}
