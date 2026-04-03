import { useState, useEffect } from 'react';
import { Users, Search, UserCheck, UserX, Trash2 } from 'lucide-react';
import AdminLayout from './AdminLayout';
import { Badge } from '../../components/UI/Badge';
import EmptyState from '../../components/UI/EmptyState';
import api from '../../lib/api';
import { User } from '../../types';
import { formatDate, getInitials } from '../../lib/utils';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    const params: any = {};
    if (roleFilter) params.role = roleFilter;
    api.get('/admin/users', { params }).then(res => setUsers(res.data)).finally(() => setLoading(false));
  }, [roleFilter]);

  const toggleUser = async (user: User) => {
    try {
      const res = await api.put(`/admin/users/${user.id}/toggle`);
      setUsers(u => u.map(x => x.id === user.id ? res.data : x));
      toast.success(user.actif ? 'Compte désactivé' : 'Compte activé');
    } catch { toast.error('Erreur'); }
  };

  const deleteUser = async (user: User) => {
    if (!confirm(`Supprimer le compte de ${user.nom} ?`)) return;
    try {
      await api.delete(`/admin/users/${user.id}`);
      setUsers(u => u.filter(x => x.id !== user.id));
      toast.success('Compte supprimé');
    } catch { toast.error('Erreur'); }
  };

  const filtered = users.filter(u => {
    if (!search) return true;
    const s = search.toLowerCase();
    return u.nom.toLowerCase().includes(s) || u.email.toLowerCase().includes(s) || (u.prenom || '').toLowerCase().includes(s);
  });

  const roleColors: Record<string, 'info' | 'success' | 'warning'> = {
    postulant: 'info', etablissement: 'success', admin: 'warning'
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Gestion des utilisateurs</h1>
          <span className="badge-gray">{filtered.length} utilisateurs</span>
        </div>

        <div className="card flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher par nom ou email..."
              className="input-field pl-9" />
          </div>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="input-field w-44">
            <option value="">Tous les rôles</option>
            <option value="postulant">Postulants</option>
            <option value="etablissement">Établissements</option>
            <option value="admin">Administrateurs</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-white rounded-xl border border-gray-100 animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<Users className="w-8 h-8" />} title="Aucun utilisateur trouvé" />
        ) : (
          <div className="card p-0 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Utilisateur</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Rôle</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Inscrit le</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Statut</th>
                  <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 text-xs font-bold shrink-0">
                          {getInitials(u.nom, u.prenom)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">{u.prenom} {u.nom}</p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={roleColors[u.role] || 'info'}>{u.role}</Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(u.created_at)}</td>
                    <td className="px-6 py-4">
                      <span className={u.actif ? 'badge-success' : 'badge-danger'}>{u.actif ? 'Actif' : 'Inactif'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => toggleUser(u)}
                          className={`p-1.5 rounded-lg transition-colors ${u.actif ? 'hover:bg-amber-50 text-gray-400 hover:text-amber-600' : 'hover:bg-emerald-50 text-gray-400 hover:text-emerald-600'}`}
                          title={u.actif ? 'Désactiver' : 'Activer'}>
                          {u.actif ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                        {u.role !== 'admin' && (
                          <button onClick={() => deleteUser(u)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                            title="Supprimer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
