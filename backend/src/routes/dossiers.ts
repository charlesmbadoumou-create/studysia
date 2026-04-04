import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/schema';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// Postulant: get my dossiers
router.get('/my', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const db = getDb();
  const dossiers = db.prepare(`
    SELECT d.*, f.intitule as formation_intitule, f.niveau as formation_niveau, f.domaine as formation_domaine,
           e.nom as etablissement_nom, e.ville as etablissement_ville
    FROM dossiers d
    JOIN formations f ON d.formation_id = f.id
    JOIN etablissements e ON f.etablissement_id = e.id
    WHERE d.postulant_id = ?
    ORDER BY d.created_at DESC
  `).all(req.user!.id);
  res.json(dossiers);
});

// Etablissement: get dossiers for my formations
router.get('/etablissement', requireAuth, requireRole('etablissement'), (req: Request, res: Response) => {
  const db = getDb();
  const etab = db.prepare('SELECT id FROM etablissements WHERE user_id=?').get(req.user!.id) as any;
  if (!etab) return res.status(404).json({ error: 'Établissement non trouvé' });

  const { formation_id, statut } = req.query;
  let sql = `
    SELECT d.*, f.intitule as formation_intitule, f.niveau as formation_niveau, f.domaine,
           u.nom as postulant_nom, u.prenom as postulant_prenom, u.email as postulant_email
    FROM dossiers d
    JOIN formations f ON d.formation_id = f.id
    JOIN users u ON d.postulant_id = u.id
    WHERE f.etablissement_id = ? AND d.statut != 'brouillon'
  `;
  const params: any[] = [etab.id];

  if (formation_id) { sql += ' AND d.formation_id = ?'; params.push(formation_id); }
  if (statut) { sql += ' AND d.statut = ?'; params.push(statut); }

  sql += ' ORDER BY d.date_soumission DESC';
  const dossiers = db.prepare(sql).all(...params);
  res.json(dossiers);
});

// Admin: get all dossiers
router.get('/admin/all', requireAuth, requireRole('admin'), (req: Request, res: Response) => {
  const db = getDb();
  const { statut, etablissement_id } = req.query;
  let sql = `
    SELECT d.*, f.intitule as formation_intitule, f.niveau as formation_niveau,
           e.nom as etablissement_nom, u.nom as postulant_nom, u.prenom as postulant_prenom
    FROM dossiers d
    JOIN formations f ON d.formation_id = f.id
    JOIN etablissements e ON f.etablissement_id = e.id
    JOIN users u ON d.postulant_id = u.id
    WHERE 1=1
  `;
  const params: any[] = [];
  if (statut) { sql += ' AND d.statut = ?'; params.push(statut); }
  if (etablissement_id) { sql += ' AND e.id = ?'; params.push(etablissement_id); }
  sql += ' ORDER BY d.updated_at DESC';

  res.json(db.prepare(sql).all(...params));
});

// Get single dossier
router.get('/:id', requireAuth, (req: Request, res: Response) => {
  const db = getDb();
  const dossier = db.prepare(`
    SELECT d.*, f.intitule as formation_intitule, f.niveau as formation_niveau, f.domaine as formation_domaine,
           f.description as formation_description, f.conditions as formation_conditions,
           e.nom as etablissement_nom, e.ville as etablissement_ville, e.id as etablissement_id,
           e.user_id as etablissement_user_id,
           u.nom as postulant_nom, u.prenom as postulant_prenom, u.email as postulant_email,
           u.telephone as postulant_telephone, u.date_naissance, u.nationalite
    FROM dossiers d
    JOIN formations f ON d.formation_id = f.id
    JOIN etablissements e ON f.etablissement_id = e.id
    JOIN users u ON d.postulant_id = u.id
    WHERE d.id = ?
  `).get(req.params.id) as any;

  if (!dossier) return res.status(404).json({ error: 'Dossier non trouvé' });

  // Access control
  const user = req.user!;
  if (user.role === 'postulant' && dossier.postulant_id !== user.id) {
    return res.status(403).json({ error: 'Non autorisé' });
  }
  if (user.role === 'etablissement') {
    const etab = db.prepare('SELECT id FROM etablissements WHERE user_id=?').get(user.id) as any;
    if (!etab || dossier.etablissement_id !== etab.id) {
      return res.status(403).json({ error: 'Non autorisé' });
    }
  }

  // Load parcours, competences, experiences, documents
  dossier.parcours = db.prepare('SELECT * FROM parcours_academiques WHERE postulant_id=? ORDER BY annee_obtention DESC').all(dossier.postulant_id);
  dossier.competences = db.prepare('SELECT * FROM competences WHERE postulant_id=?').all(dossier.postulant_id);
  dossier.experiences = db.prepare('SELECT * FROM experiences WHERE postulant_id=? ORDER BY date_debut DESC').all(dossier.postulant_id);
  dossier.documents = db.prepare('SELECT * FROM documents WHERE dossier_id=?').all(dossier.id);

  res.json(dossier);
});

// Postulant: create dossier
router.post('/', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const db = getDb();
  const { formation_id, annee_academique, motivation } = req.body;

  if (!formation_id || !annee_academique) {
    return res.status(400).json({ error: 'Champs requis manquants' });
  }

  const formation = db.prepare('SELECT id FROM formations WHERE id=? AND actif=1').get(formation_id);
  if (!formation) return res.status(404).json({ error: 'Formation non trouvée' });

  const existing = db.prepare('SELECT id FROM dossiers WHERE postulant_id=? AND formation_id=? AND annee_academique=?')
    .get(req.user!.id, formation_id, annee_academique);
  if (existing) return res.status(409).json({ error: 'Vous avez déjà un dossier pour cette formation' });

  const id = uuidv4();
  db.prepare(`INSERT INTO dossiers (id,postulant_id,formation_id,statut,annee_academique,motivation) VALUES (?,?,?,?,?,?)`)
    .run(id, req.user!.id, formation_id, 'brouillon', annee_academique, motivation || '');

  const dossier = db.prepare('SELECT * FROM dossiers WHERE id=?').get(id);
  res.status(201).json(dossier);
});

// Postulant: update dossier
router.put('/:id', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const db = getDb();
  const dossier = db.prepare('SELECT * FROM dossiers WHERE id=? AND postulant_id=?').get(req.params.id, req.user!.id) as any;
  if (!dossier) return res.status(404).json({ error: 'Dossier non trouvé' });
  if (dossier.statut !== 'brouillon') return res.status(400).json({ error: 'Dossier déjà soumis, non modifiable' });

  const { motivation, annee_academique } = req.body;
  db.prepare(`UPDATE dossiers SET motivation=?,annee_academique=?,updated_at=datetime('now') WHERE id=?`)
    .run(motivation, annee_academique, req.params.id);

  res.json(db.prepare('SELECT * FROM dossiers WHERE id=?').get(req.params.id));
});

// Postulant: submit dossier
router.post('/:id/soumettre', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const db = getDb();
  const dossier = db.prepare('SELECT * FROM dossiers WHERE id=? AND postulant_id=?').get(req.params.id, req.user!.id) as any;
  if (!dossier) return res.status(404).json({ error: 'Dossier non trouvé' });
  if (dossier.statut !== 'brouillon') return res.status(400).json({ error: 'Dossier déjà soumis' });

  db.prepare(`UPDATE dossiers SET statut='soumis',date_soumission=datetime('now'),updated_at=datetime('now') WHERE id=?`).run(req.params.id);
  res.json(db.prepare('SELECT * FROM dossiers WHERE id=?').get(req.params.id));
});

// Etablissement/Admin: decision
router.post('/:id/decision', requireAuth, requireRole('etablissement', 'admin'), (req: Request, res: Response) => {
  const db = getDb();
  const { statut, note_decision } = req.body;

  if (!['accepte', 'refuse', 'liste_attente', 'en_cours'].includes(statut)) {
    return res.status(400).json({ error: 'Statut invalide' });
  }

  const dossier = db.prepare(`
    SELECT d.*, e.user_id as etab_user_id
    FROM dossiers d
    JOIN formations f ON d.formation_id = f.id
    JOIN etablissements e ON f.etablissement_id = e.id
    WHERE d.id = ?
  `).get(req.params.id) as any;

  if (!dossier) return res.status(404).json({ error: 'Dossier non trouvé' });

  if (req.user!.role === 'etablissement' && dossier.etab_user_id !== req.user!.id) {
    return res.status(403).json({ error: 'Non autorisé' });
  }

  db.prepare(`UPDATE dossiers SET statut=?,note_decision=?,date_decision=datetime('now'),updated_at=datetime('now') WHERE id=?`)
    .run(statut, note_decision, req.params.id);

  // Notification
  const notifId = uuidv4();
  const messages: Record<string, string> = {
    accepte: 'Félicitations ! Votre candidature a été acceptée.',
    refuse: 'Votre candidature n\'a pas été retenue.',
    liste_attente: 'Votre candidature est en liste d\'attente.',
    en_cours: 'Votre dossier est en cours d\'examen.',
  };
  db.prepare(`INSERT INTO notifications (id,user_id,titre,contenu,type) VALUES (?,?,?,?,?)`)
    .run(notifId, dossier.postulant_id, 'Décision sur votre candidature', messages[statut], statut === 'accepte' ? 'success' : statut === 'refuse' ? 'error' : 'info');

  res.json(db.prepare('SELECT * FROM dossiers WHERE id=?').get(req.params.id));
});

// Stats for dashboard
router.get('/stats/summary', requireAuth, (req: Request, res: Response) => {
  const db = getDb();
  const user = req.user!;

  if (user.role === 'postulant') {
    const stats = db.prepare(`
      SELECT statut, COUNT(*) as count FROM dossiers WHERE postulant_id=? GROUP BY statut
    `).all(user.id);
    return res.json(stats);
  }

  if (user.role === 'etablissement') {
    const etab = db.prepare('SELECT id FROM etablissements WHERE user_id=?').get(user.id) as any;
    if (!etab) return res.json([]);
    const stats = db.prepare(`
      SELECT d.statut, COUNT(*) as count FROM dossiers d
      JOIN formations f ON d.formation_id = f.id
      WHERE f.etablissement_id = ? AND d.statut != 'brouillon'
      GROUP BY d.statut
    `).all(etab.id);
    return res.json(stats);
  }

  if (user.role === 'admin') {
    const stats = db.prepare(`SELECT statut, COUNT(*) as count FROM dossiers GROUP BY statut`).all();
    const users = db.prepare(`SELECT role, COUNT(*) as count FROM users GROUP BY role`).all();
    const formations = db.prepare(`SELECT COUNT(*) as count FROM formations WHERE actif=1`).get();
    return res.json({ dossiers: stats, users, formations });
  }
});

export default router;
