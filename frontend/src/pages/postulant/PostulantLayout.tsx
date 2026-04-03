import { ReactNode } from 'react';
import { LayoutDashboard, FolderOpen, User, MessageSquare, BookOpen, Award } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';

const sidebarItems = [
  { label: 'Tableau de bord', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Mes dossiers', path: '/dashboard/dossiers', icon: <FolderOpen className="w-5 h-5" /> },
  { label: 'Mon profil', path: '/dashboard/profil', icon: <User className="w-5 h-5" /> },
  { label: 'Parcours académique', path: '/dashboard/parcours', icon: <Award className="w-5 h-5" /> },
  { label: 'Formations', path: '/formations', icon: <BookOpen className="w-5 h-5" /> },
  { label: 'Messagerie', path: '/dashboard/messages', icon: <MessageSquare className="w-5 h-5" /> },
];

export default function PostulantLayout({ children }: { children: ReactNode }) {
  return <DashboardLayout sidebarItems={sidebarItems} sidebarTitle="Espace Postulant">{children}</DashboardLayout>;
}
