export interface User {
  id: string;
  email: string;
  role: 'postulant' | 'etablissement' | 'admin';
  nom: string;
  prenom?: string;
  telephone?: string;
  adresse?: string;
  date_naissance?: string;
  nationalite?: string;
  photo?: string;
  actif: number;
  created_at: string;
  etablissement?: Etablissement;
}

export interface Etablissement {
  id: string;
  user_id: string;
  nom: string;
  type: string;
  description?: string;
  adresse?: string;
  ville?: string;
  pays?: string;
  telephone?: string;
  email?: string;
  site_web?: string;
  logo?: string;
  accreditation?: string;
  date_fondation?: string;
  actif: number;
}

export interface Formation {
  id: string;
  etablissement_id: string;
  intitule: string;
  domaine: string;
  niveau: string;
  duree: number;
  langue: string;
  capacite?: number;
  frais_inscription?: number;
  description?: string;
  debouches?: string;
  conditions?: string;
  date_ouverture?: string;
  date_cloture?: string;
  actif: number;
  created_at: string;
  etablissement_nom?: string;
  etablissement_ville?: string;
  etablissement_type?: string;
}

export interface Dossier {
  id: string;
  postulant_id: string;
  formation_id: string;
  statut: 'brouillon' | 'soumis' | 'en_cours' | 'accepte' | 'refuse' | 'liste_attente';
  annee_academique: string;
  motivation?: string;
  note_decision?: string;
  date_soumission?: string;
  date_decision?: string;
  created_at: string;
  updated_at: string;
  formation_intitule?: string;
  formation_niveau?: string;
  formation_domaine?: string;
  etablissement_nom?: string;
  etablissement_ville?: string;
  postulant_nom?: string;
  postulant_prenom?: string;
  postulant_email?: string;
  parcours?: ParcourAcademique[];
  competences?: Competence[];
  experiences?: Experience[];
  documents?: Document[];
}

export interface ParcourAcademique {
  id: string;
  postulant_id: string;
  etablissement: string;
  diplome: string;
  domaine?: string;
  annee_obtention?: number;
  mention?: string;
  pays?: string;
}

export interface Experience {
  id: string;
  postulant_id: string;
  poste: string;
  entreprise: string;
  date_debut: string;
  date_fin?: string;
  description?: string;
}

export interface Competence {
  id: string;
  postulant_id: string;
  nom: string;
  niveau: 'debutant' | 'intermediaire' | 'avance' | 'expert';
  categorie?: string;
}

export interface Message {
  id: string;
  expediteur_id: string;
  destinataire_id: string;
  dossier_id?: string;
  sujet: string;
  contenu: string;
  lu: number;
  created_at: string;
  exp_nom?: string;
  exp_prenom?: string;
  exp_role?: string;
  dest_nom?: string;
  dest_prenom?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  titre: string;
  contenu: string;
  type: 'info' | 'success' | 'error' | 'warning';
  lu: number;
  created_at: string;
}

export type DossierStatut = Dossier['statut'];
