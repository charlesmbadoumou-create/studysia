import { ReactNode } from 'react';
import { LayoutDashboard, BookOpen, FolderOpen, MessageSquare, Settings, User } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';

const sidebarItems = [
  { label: 'Tableau de bord', path: '/etablissement', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Nos formations', path: '/etablissement/formations', icon: <BookOpen className="w-5 h-5" /> },
  { label: 'Candidatures', path: '/etablissement/candidatures', icon: <FolderOpen className="w-5 h-5" /> },
  { label: 'Profil établissement', path: '/etablissement/profil', icon: <User className="w-5 h-5" /> },
  { label: 'Messagerie', path: '/etablissement/messages', icon: <MessageSquare className="w-5 h-5" /> },
];

export default function EtablissementLayout({ children }: { children: ReactNode }) {
  return <DashboardLayout sidebarItems={sidebarItems} sidebarTitle="Espace Établissement">{children}</DashboardLayout>;
}
