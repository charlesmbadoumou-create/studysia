import { useState, useEffect, useRef } from 'react';
import { Bell, CheckCheck, Info, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import api from '../../lib/api';
import { Notification } from '../../types';
import { formatDateTime } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';

export default function NotificationBell() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const load = () => api.get('/admin/notifications').then(r => setNotifs(r.data)).catch(() => {});
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unread = notifs.filter(n => !n.lu).length;

  const markAll = async () => {
    await api.put('/admin/notifications/read-all');
    setNotifs(n => n.map(x => ({ ...x, lu: 1 })));
  };

  const markOne = async (id: string) => {
    await api.put(`/admin/notifications/${id}/read`);
    setNotifs(n => n.map(x => x.id === id ? { ...x, lu: 1 } : x));
  };

  const typeIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500 shrink-0" />;
      case 'warning': return <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />;
      default: return <Info className="w-4 h-4 text-blue-500 shrink-0" />;
    }
  };

  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)}
        className="relative p-2 text-gray-500 hover:text-primary-600 transition-colors rounded-lg hover:bg-gray-100">
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fadeIn">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <p className="font-semibold text-gray-900 text-sm">Notifications</p>
            {unread > 0 && (
              <button onClick={markAll} className="text-xs text-primary-600 hover:underline flex items-center gap-1">
                <CheckCheck className="w-3.5 h-3.5" /> Tout marquer lu
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifs.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400">Aucune notification</div>
            ) : (
              notifs.map(n => (
                <button key={n.id} onClick={() => markOne(n.id)}
                  className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors flex items-start gap-3 ${!n.lu ? 'bg-blue-50/50' : ''}`}>
                  {typeIcon(n.type)}
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium truncate ${!n.lu ? 'text-gray-900' : 'text-gray-600'}`}>{n.titre}</p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.contenu}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDateTime(n.created_at)}</p>
                  </div>
                  {!n.lu && <div className="w-2 h-2 bg-primary-500 rounded-full shrink-0 mt-1.5" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
