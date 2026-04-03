import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/schema';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// ---- Parcours académiques ----
router.get('/parcours', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM parcours_academiques WHERE postulant_id=? ORDER BY annee_obtention DESC').all(req.user!.id));
});

router.post('/parcours', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const { etablissement, diplome, domaine, annee_obtention, mention, pays } = req.body;
  if (!etablissement || !diplome) return res.status(400).json({ error: 'Champs requis manquants' });
  const db = getDb();
  const id = uuidv4();
  db.prepare(`INSERT INTO parcours_academiques (id,postulant_id,etablissement,diplome,domaine,annee_obtention,mention,pays) VALUES (?,?,?,?,?,?,?,?)`)
    .run(id, req.user!.id, etablissement, diplome, domaine, annee_obtention, mention, pays);
  res.status(201).json(db.prepare('SELECT * FROM parcours_academiques WHERE id=?').get(id));
});

router.put('/parcours/:id', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const { etablissement, diplome, domaine, annee_obtention, mention, pays } = req.body;
  const db = getDb();
  db.prepare(`UPDATE parcours_academiques SET etablissement=?,diplome=?,domaine=?,annee_obtention=?,mention=?,pays=? WHERE id=? AND postulant_id=?`)
    .run(etablissement, diplome, domaine, annee_obtention, mention, pays, req.params.id, req.user!.id);
  res.json(db.prepare('SELECT * FROM parcours_academiques WHERE id=?').get(req.params.id));
});

router.delete('/parcours/:id', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const db = getDb();
  db.prepare('DELETE FROM parcours_academiques WHERE id=? AND postulant_id=?').run(req.params.id, req.user!.id);
  res.json({ success: true });
});

// ---- Experiences ----
router.get('/experiences', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM experiences WHERE postulant_id=? ORDER BY date_debut DESC').all(req.user!.id));
});

router.post('/experiences', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const { poste, entreprise, date_debut, date_fin, description } = req.body;
  if (!poste || !entreprise || !date_debut) return res.status(400).json({ error: 'Champs requis manquants' });
  const db = getDb();
  const id = uuidv4();
  db.prepare(`INSERT INTO experiences (id,postulant_id,poste,entreprise,date_debut,date_fin,description) VALUES (?,?,?,?,?,?,?)`)
    .run(id, req.user!.id, poste, entreprise, date_debut, date_fin || null, description);
  res.status(201).json(db.prepare('SELECT * FROM experiences WHERE id=?').get(id));
});

router.put('/experiences/:id', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const { poste, entreprise, date_debut, date_fin, description } = req.body;
  const db = getDb();
  db.prepare(`UPDATE experiences SET poste=?,entreprise=?,date_debut=?,date_fin=?,description=? WHERE id=? AND postulant_id=?`)
    .run(poste, entreprise, date_debut, date_fin || null, description, req.params.id, req.user!.id);
  res.json(db.prepare('SELECT * FROM experiences WHERE id=?').get(req.params.id));
});

router.delete('/experiences/:id', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const db = getDb();
  db.prepare('DELETE FROM experiences WHERE id=? AND postulant_id=?').run(req.params.id, req.user!.id);
  res.json({ success: true });
});

// ---- Compétences ----
router.get('/competences', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM competences WHERE postulant_id=?').all(req.user!.id));
});

router.post('/competences', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const { nom, niveau, categorie } = req.body;
  if (!nom || !niveau) return res.status(400).json({ error: 'Champs requis manquants' });
  const db = getDb();
  const id = uuidv4();
  db.prepare(`INSERT INTO competences (id,postulant_id,nom,niveau,categorie) VALUES (?,?,?,?,?)`)
    .run(id, req.user!.id, nom, niveau, categorie);
  res.status(201).json(db.prepare('SELECT * FROM competences WHERE id=?').get(id));
});

router.delete('/competences/:id', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const db = getDb();
  db.prepare('DELETE FROM competences WHERE id=? AND postulant_id=?').run(req.params.id, req.user!.id);
  res.json({ success: true });
});

// ---- Établissement profile ----
router.get('/etablissement', requireAuth, requireRole('etablissement'), (req: Request, res: Response) => {
  const db = getDb();
  const etab = db.prepare('SELECT * FROM etablissements WHERE user_id=?').get(req.user!.id);
  res.json(etab);
});

router.put('/etablissement', requireAuth, requireRole('etablissement'), (req: Request, res: Response) => {
  const db = getDb();
  const { nom, type, description, adresse, ville, pays, telephone, email, site_web, accreditation, date_fondation } = req.body;
  db.prepare(`UPDATE etablissements SET nom=?,type=?,description=?,adresse=?,ville=?,pays=?,telephone=?,email=?,site_web=?,accreditation=?,date_fondation=? WHERE user_id=?`)
    .run(nom, type, description, adresse, ville, pays, telephone, email, site_web, accreditation, date_fondation, req.user!.id);
  res.json(db.prepare('SELECT * FROM etablissements WHERE user_id=?').get(req.user!.id));
});

export default router;
