import { ReactNode } from 'react';
import { LayoutDashboard, Users, BookOpen, FolderOpen, Building2, MessageSquare, BarChart3 } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';

const sidebarItems = [
  { label: 'Tableau de bord', path: '/admin', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Utilisateurs', path: '/admin/users', icon: <Users className="w-5 h-5" /> },
  { label: 'Établissements', path: '/admin/etablissements', icon: <Building2 className="w-5 h-5" /> },
  { label: 'Tous les dossiers', path: '/admin/dossiers', icon: <FolderOpen className="w-5 h-5" /> },
  { label: 'Messagerie', path: '/admin/messages', icon: <MessageSquare className="w-5 h-5" /> },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <DashboardLayout sidebarItems={sidebarItems} sidebarTitle="Administration">{children}</DashboardLayout>;
}
