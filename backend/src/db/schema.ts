import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

const DB_PATH = path.join(__dirname, '../../studysia.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema();
    seedData();
  }
  return db;
}

function initSchema() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('postulant','etablissement','admin')),
      nom TEXT NOT NULL,
      prenom TEXT,
      telephone TEXT,
      adresse TEXT,
      date_naissance TEXT,
      nationalite TEXT,
      photo TEXT,
      actif INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS etablissements (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      nom TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT,
      adresse TEXT,
      ville TEXT,
      pays TEXT DEFAULT 'Gabon',
      telephone TEXT,
      email TEXT,
      site_web TEXT,
      logo TEXT,
      accreditation TEXT,
      date_fondation TEXT,
      actif INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS formations (
      id TEXT PRIMARY KEY,
      etablissement_id TEXT NOT NULL REFERENCES etablissements(id),
      intitule TEXT NOT NULL,
      domaine TEXT NOT NULL,
      niveau TEXT NOT NULL,
      duree INTEGER NOT NULL,
      langue TEXT NOT NULL DEFAULT 'Français',
      capacite INTEGER,
      frais_inscription REAL,
      description TEXT,
      debouches TEXT,
      conditions TEXT,
      date_ouverture TEXT,
      date_cloture TEXT,
      actif INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS dossiers (
      id TEXT PRIMARY KEY,
      postulant_id TEXT NOT NULL REFERENCES users(id),
      formation_id TEXT NOT NULL REFERENCES formations(id),
      statut TEXT NOT NULL DEFAULT 'brouillon' CHECK(statut IN ('brouillon','soumis','en_cours','accepte','refuse','liste_attente')),
      annee_academique TEXT NOT NULL,
      motivation TEXT,
      note_decision TEXT,
      date_soumission TEXT,
      date_decision TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS parcours_academiques (
      id TEXT PRIMARY KEY,
      postulant_id TEXT NOT NULL REFERENCES users(id),
      etablissement TEXT NOT NULL,
      diplome TEXT NOT NULL,
      domaine TEXT,
      annee_obtention INTEGER,
      mention TEXT,
      pays TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS experiences (
      id TEXT PRIMARY KEY,
      postulant_id TEXT NOT NULL REFERENCES users(id),
      poste TEXT NOT NULL,
      entreprise TEXT NOT NULL,
      date_debut TEXT NOT NULL,
      date_fin TEXT,
      description TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS competences (
      id TEXT PRIMARY KEY,
      postulant_id TEXT NOT NULL REFERENCES users(id),
      nom TEXT NOT NULL,
      niveau TEXT NOT NULL CHECK(niveau IN ('debutant','intermediaire','avance','expert')),
      categorie TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      dossier_id TEXT REFERENCES dossiers(id),
      postulant_id TEXT NOT NULL REFERENCES users(id),
      nom TEXT NOT NULL,
      type TEXT NOT NULL,
      fichier TEXT NOT NULL,
      taille INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      expediteur_id TEXT NOT NULL REFERENCES users(id),
      destinataire_id TEXT NOT NULL REFERENCES users(id),
      dossier_id TEXT REFERENCES dossiers(id),
      sujet TEXT NOT NULL,
      contenu TEXT NOT NULL,
      lu INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      titre TEXT NOT NULL,
      contenu TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info',
      lu INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedData() {
  const db = getDb();

  const existing = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
  if (existing.count > 0) return;

  const adminId = 'admin-001';
  const etab1Id = 'user-etab-001';
  const etab2Id = 'user-etab-002';
  const postulant1Id = 'user-post-001';
  const postulant2Id = 'user-post-002';

  const hashedPwd = bcrypt.hashSync('password123', 10);

  db.prepare(`INSERT INTO users (id,email,password,role,nom,prenom) VALUES (?,?,?,?,?,?)`)
    .run(adminId, 'admin@studysia.ga', hashedPwd, 'admin', 'Administration', 'Studysia');

  db.prepare(`INSERT INTO users (id,email,password,role,nom,prenom) VALUES (?,?,?,?,?,?)`)
    .run(etab1Id, 'uob@studysia.ga', hashedPwd, 'etablissement', 'Université Omar Bongo', '');

  db.prepare(`INSERT INTO users (id,email,password,role,nom,prenom) VALUES (?,?,?,?,?,?)`)
    .run(etab2Id, 'inst-poly@studysia.ga', hashedPwd, 'etablissement', 'Institut Polytechnique de Libreville', '');

  db.prepare(`INSERT INTO users (id,email,password,role,nom,prenom,date_naissance,nationalite) VALUES (?,?,?,?,?,?,?,?)`)
    .run(postulant1Id, 'jean.ndong@email.com', hashedPwd, 'postulant', 'Ndong', 'Jean-Paul', '2002-05-15', 'Gabonaise');

  db.prepare(`INSERT INTO users (id,email,password,role,nom,prenom,date_naissance,nationalite) VALUES (?,?,?,?,?,?,?,?)`)
    .run(postulant2Id, 'marie.obame@email.com', hashedPwd, 'postulant', 'Obame', 'Marie', '2001-11-20', 'Gabonaise');

  const etabInst1 = 'etab-001';
  const etabInst2 = 'etab-002';

  db.prepare(`INSERT INTO etablissements (id,user_id,nom,type,description,ville,pays,email) VALUES (?,?,?,?,?,?,?,?)`)
    .run(etabInst1, etab1Id, 'Université Omar Bongo', 'université', 'La plus grande université du Gabon, fondée en 1970.', 'Libreville', 'Gabon', 'contact@uob.ga');

  db.prepare(`INSERT INTO etablissements (id,user_id,nom,type,description,ville,pays,email) VALUES (?,?,?,?,?,?,?,?)`)
    .run(etabInst2, etab2Id, 'Institut Polytechnique de Libreville', 'institut', 'Institut spécialisé dans les sciences et technologies.', 'Libreville', 'Gabon', 'contact@ipl.ga');

  const formations = [
    { id: 'form-001', etab: etabInst1, intitule: 'Licence en Droit Public', domaine: 'Droit', niveau: 'Licence', duree: 3 },
    { id: 'form-002', etab: etabInst1, intitule: 'Master en Sciences Économiques', domaine: 'Économie', niveau: 'Master', duree: 2 },
    { id: 'form-003', etab: etabInst1, intitule: 'Licence en Lettres Modernes', domaine: 'Lettres & Sciences Humaines', niveau: 'Licence', duree: 3 },
    { id: 'form-004', etab: etabInst2, intitule: 'Licence en Informatique', domaine: 'Informatique', niveau: 'Licence', duree: 3 },
    { id: 'form-005', etab: etabInst2, intitule: 'Master en Génie Civil', domaine: 'Génie Civil', niveau: 'Master', duree: 2 },
    { id: 'form-006', etab: etabInst2, intitule: 'BTS Réseaux et Télécommunications', domaine: 'Informatique', niveau: 'BTS', duree: 2 },
  ];

  for (const f of formations) {
    db.prepare(`INSERT INTO formations (id,etablissement_id,intitule,domaine,niveau,duree,capacite,description,date_ouverture,date_cloture)
      VALUES (?,?,?,?,?,?,?,?,?,?)`)
      .run(f.id, f.etab, f.intitule, f.domaine, f.niveau, f.duree, 50,
        `Formation de ${f.niveau} en ${f.domaine} dispensée à ${f.etab === etabInst1 ? "l'Université Omar Bongo" : "l'Institut Polytechnique de Libreville"}.`,
        '2025-01-01', '2025-07-31');
  }

  // Sample dossiers
  db.prepare(`INSERT INTO dossiers (id,postulant_id,formation_id,statut,annee_academique,motivation,date_soumission)
    VALUES (?,?,?,?,?,?,?)`)
    .run('dossier-001', postulant1Id, 'form-004', 'soumis', '2025-2026',
      'Passionné par l\'informatique, je souhaite acquérir des compétences solides pour contribuer au développement numérique du Gabon.',
      '2025-03-15');

  db.prepare(`INSERT INTO dossiers (id,postulant_id,formation_id,statut,annee_academique,motivation,date_soumission)
    VALUES (?,?,?,?,?,?,?)`)
    .run('dossier-002', postulant1Id, 'form-001', 'accepte', '2025-2026',
      'Le droit public m\'intéresse pour servir l\'administration publique de mon pays.',
      '2025-02-20');

  db.prepare(`INSERT INTO dossiers (id,postulant_id,formation_id,statut,annee_academique,motivation)
    VALUES (?,?,?,?,?,?)`)
    .run('dossier-003', postulant2Id, 'form-002', 'brouillon', '2025-2026',
      'Intérêt fort pour l\'analyse économique et les politiques publiques.');

  // Parcours académique
  db.prepare(`INSERT INTO parcours_academiques (id,postulant_id,etablissement,diplome,domaine,annee_obtention,mention,pays)
    VALUES (?,?,?,?,?,?,?,?)`)
    .run('parc-001', postulant1Id, 'Lycée National Léon Mba', 'Baccalauréat Série D', 'Sciences', 2023, 'Bien', 'Gabon');

  db.prepare(`INSERT INTO parcours_academiques (id,postulant_id,etablissement,diplome,domaine,annee_obtention,mention,pays)
    VALUES (?,?,?,?,?,?,?,?)`)
    .run('parc-002', postulant2Id, 'Lycée Paul Indjendjet Gondjout', 'Baccalauréat Série A', 'Lettres', 2022, 'Très Bien', 'Gabon');

  // Compétences
  const comps = [
    { id: 'comp-001', pid: postulant1Id, nom: 'Python', niveau: 'intermediaire', cat: 'Programmation' },
    { id: 'comp-002', pid: postulant1Id, nom: 'Mathématiques', niveau: 'avance', cat: 'Sciences' },
    { id: 'comp-003', pid: postulant2Id, nom: 'Rédaction', niveau: 'expert', cat: 'Communication' },
    { id: 'comp-004', pid: postulant2Id, nom: 'Analyse économique', niveau: 'intermediaire', cat: 'Économie' },
  ];
  for (const c of comps) {
    db.prepare(`INSERT INTO competences (id,postulant_id,nom,niveau,categorie) VALUES (?,?,?,?,?)`).run(c.id, c.pid, c.nom, c.niveau, c.cat);
  }

  // Messages
  db.prepare(`INSERT INTO messages (id,expediteur_id,destinataire_id,dossier_id,sujet,contenu,lu)
    VALUES (?,?,?,?,?,?,?)`)
    .run('msg-001', etab1Id, postulant1Id, 'dossier-002',
      'Votre candidature en Droit Public',
      'Bonjour,\n\nNous avons le plaisir de vous informer que votre candidature en Licence de Droit Public a été retenue.\n\nCordialement,\nService des admissions UOB',
      0);

  db.prepare(`INSERT INTO messages (id,expediteur_id,destinataire_id,sujet,contenu,lu)
    VALUES (?,?,?,?,?,?)`)
    .run('msg-002', adminId, postulant1Id,
      'Bienvenue sur Studysia',
      'Bonjour,\n\nBienvenue sur la plateforme Studysia. Vous pouvez désormais déposer vos candidatures auprès des établissements partenaires.\n\nL\'équipe Studysia',
      1);

  console.log('✅ Base de données initialisée avec les données de démonstration');
}
