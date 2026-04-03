import { useState, useEffect } from 'react';
import { MessageSquare, Inbox, Send, Plus, Search, CheckCircle } from 'lucide-react';
import Modal from '../components/UI/Modal';
import EmptyState from '../components/UI/EmptyState';
import api from '../lib/api';
import { Message, User } from '../types';
import { formatDateTime } from '../lib/utils';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

interface MessagesPageProps {
  Layout: React.ComponentType<{ children: React.ReactNode }>;
}

export default function MessagesPage({ Layout }: MessagesPageProps) {
  const { user } = useAuth();
  const [tab, setTab] = useState<'inbox' | 'sent'>('inbox');
  const [inbox, setInbox] = useState<Message[]>([]);
  const [sent, setSent] = useState<Message[]>([]);
  const [selected, setSelected] = useState<Message | null>(null);
  const [showCompose, setShowCompose] = useState(false);
  const [composeForm, setComposeForm] = useState({ destinataire_email: '', sujet: '', contenu: '' });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/messages/inbox'), api.get('/messages/sent')])
      .then(([i, s]) => { setInbox(i.data); setSent(s.data); })
      .finally(() => setLoading(false));
  }, []);

  const markAsRead = async (msg: Message) => {
    if (!msg.lu) {
      await api.put(`/messages/${msg.id}/read`);
      setInbox(m => m.map(x => x.id === msg.id ? { ...x, lu: 1 } : x));
    }
    setSelected(msg);
  };

  const sendMessage = async () => {
    if (!composeForm.sujet || !composeForm.contenu || !composeForm.destinataire_email) {
      toast.error('Veuillez remplir tous les champs'); return;
    }
    try {
      // Lookup user by email (simplified: need admin list)
      toast.error('Pour contacter un établissement, utilisez le bouton depuis votre dossier de candidature');
    } catch { toast.error('Erreur'); }
  };

  const messages = tab === 'inbox' ? inbox : sent;
  const filtered = messages.filter(m => {
    const s = search.toLowerCase();
    return !search || m.sujet.toLowerCase().includes(s) || m.contenu.toLowerCase().includes(s);
  });

  const unread = inbox.filter(m => !m.lu).length;

  return (
    <Layout>
      <div className="h-[calc(100vh-8rem)] flex gap-4">
        {/* Left: list */}
        <div className="w-80 flex flex-col bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Messagerie</h2>
              <button onClick={() => setShowCompose(true)} className="p-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..." className="input-field pl-9 text-xs" />
            </div>
            <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
              <button onClick={() => setTab('inbox')} className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-all ${tab === 'inbox' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>
                <Inbox className="w-3.5 h-3.5" /> Reçus {unread > 0 && <span className="bg-primary-600 text-white text-xs rounded-full px-1.5">{unread}</span>}
              </button>
              <button onClick={() => setTab('sent')} className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-all ${tab === 'sent' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>
                <Send className="w-3.5 h-3.5" /> Envoyés
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-3 space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />)}</div>
            ) : filtered.length === 0 ? (
              <div className="p-6 text-center text-sm text-gray-400">Aucun message</div>
            ) : (
              filtered.map(msg => (
                <button key={msg.id} onClick={() => markAsRead(msg)}
                  className={`w-full text-left p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors ${selected?.id === msg.id ? 'bg-primary-50 border-l-2 border-l-primary-500' : ''}`}>
                  <div className="flex items-start gap-2">
                    {!msg.lu && tab === 'inbox' && <div className="w-2 h-2 bg-primary-600 rounded-full mt-1.5 shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs truncate ${!msg.lu && tab === 'inbox' ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                        {tab === 'inbox' ? `${msg.exp_nom || ''} ${msg.exp_prenom || ''}`.trim() : `À: ${msg.dest_nom || ''}`}
                      </p>
                      <p className="text-xs font-medium text-gray-800 truncate mt-0.5">{msg.sujet}</p>
                      <p className="text-xs text-gray-400 truncate">{msg.contenu.slice(0, 50)}...</p>
                      <p className="text-xs text-gray-400 mt-1">{formatDateTime(msg.created_at)}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right: message view */}
        <div className="flex-1 bg-white rounded-xl border border-gray-100 overflow-hidden">
          {selected ? (
            <div className="h-full flex flex-col">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{selected.sujet}</h3>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <span>De: <strong>{selected.exp_nom} {selected.exp_prenom}</strong></span>
                  <span>·</span>
                  <span>{formatDateTime(selected.created_at)}</span>
                  {selected.lu ? <span className="flex items-center gap-1 text-emerald-600 text-xs"><CheckCircle className="w-3.5 h-3.5" /> Lu</span> : null}
                </div>
              </div>
              <div className="flex-1 p-6 overflow-y-auto">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{selected.contenu}</p>
              </div>
            </div>
          ) : (
            <EmptyState icon={<MessageSquare className="w-8 h-8" />} title="Sélectionnez un message"
              description="Cliquez sur un message pour l'afficher ici." />
          )}
        </div>
      </div>

      <Modal open={showCompose} onClose={() => setShowCompose(false)} title="Nouveau message">
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Destinataire (email)</label>
            <input type="email" value={composeForm.destinataire_email} onChange={e => setComposeForm(f => ({ ...f, destinataire_email: e.target.value }))} className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Sujet</label>
            <input type="text" value={composeForm.sujet} onChange={e => setComposeForm(f => ({ ...f, sujet: e.target.value }))} className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">Message</label>
            <textarea value={composeForm.contenu} onChange={e => setComposeForm(f => ({ ...f, contenu: e.target.value }))} rows={5} className="input-field resize-none" /></div>
          <div className="flex gap-3">
            <button onClick={() => setShowCompose(false)} className="btn-secondary flex-1">Annuler</button>
            <button onClick={sendMessage} className="btn-primary flex-1 flex items-center justify-center gap-2">
              <Send className="w-4 h-4" /> Envoyer
            </button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
