import { DossierStatut } from '../types';

export function formatDate(date: string | undefined): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(date: string | undefined): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export const STATUT_LABELS: Record<DossierStatut, string> = {
  brouillon: 'Brouillon',
  soumis: 'Soumis',
  en_cours: 'En cours d\'examen',
  accepte: 'Accepté',
  refuse: 'Refusé',
  liste_attente: 'Liste d\'attente',
};

export const STATUT_COLORS: Record<DossierStatut, string> = {
  brouillon: 'badge-gray',
  soumis: 'badge-info',
  en_cours: 'badge-warning',
  accepte: 'badge-success',
  refuse: 'badge-danger',
  liste_attente: 'badge-warning',
};

export const NIVEAU_OPTIONS = ['BTS', 'Licence', 'Licence Pro', 'Master', 'Master Pro', 'Doctorat', 'DUT', 'Autre'];

export const DOMAINE_OPTIONS = [
  'Droit', 'Économie', 'Gestion', 'Informatique', 'Mathématiques',
  'Sciences', 'Médecine', 'Pharmacie', 'Lettres & Sciences Humaines',
  'Sciences Sociales', 'Génie Civil', 'Électronique', 'Géologie',
  'Environnement', 'Agriculture', 'Communication', 'Éducation', 'Autre'
];

export function getInitials(nom: string, prenom?: string): string {
  const first = prenom ? prenom[0] : '';
  const last = nom[0] || '';
  return `${first}${last}`.toUpperCase();
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}
