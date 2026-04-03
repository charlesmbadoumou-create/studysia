import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/schema';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// Public: search formations
router.get('/', (req: Request, res: Response) => {
  const db = getDb();
  const { domaine, niveau, ville, q, etablissement_id } = req.query;

  let sql = `
    SELECT f.*, e.nom as etablissement_nom, e.ville as etablissement_ville, e.type as etablissement_type, e.logo as etablissement_logo
    FROM formations f
    JOIN etablissements e ON f.etablissement_id = e.id
    WHERE f.actif = 1
  `;
  const params: any[] = [];

  if (domaine) { sql += ' AND f.domaine = ?'; params.push(domaine); }
  if (niveau) { sql += ' AND f.niveau = ?'; params.push(niveau); }
  if (ville) { sql += ' AND e.ville = ?'; params.push(ville); }
  if (etablissement_id) { sql += ' AND f.etablissement_id = ?'; params.push(etablissement_id); }
  if (q) { sql += ' AND (f.intitule LIKE ? OR f.description LIKE ? OR f.domaine LIKE ?)'; params.push(`%${q}%`, `%${q}%`, `%${q}%`); }

  sql += ' ORDER BY f.created_at DESC';

  const formations = db.prepare(sql).all(...params);
  res.json(formations);
});

// Public: get one formation
router.get('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const formation = db.prepare(`
    SELECT f.*, e.nom as etablissement_nom, e.ville as etablissement_ville, e.type as etablissement_type,
           e.description as etablissement_description, e.email as etablissement_email
    FROM formations f
    JOIN etablissements e ON f.etablissement_id = e.id
    WHERE f.id = ?
  `).get(req.params.id);

  if (!formation) return res.status(404).json({ error: 'Formation non trouvée' });
  res.json(formation);
});

// Etablissement: create formation
router.post('/', requireAuth, requireRole('etablissement', 'admin'), (req: Request, res: Response) => {
  const db = getDb();
  const { intitule, domaine, niveau, duree, langue, capacite, frais_inscription, description, debouches, conditions, date_ouverture, date_cloture, etablissement_id } = req.body;

  if (!intitule || !domaine || !niveau || !duree) {
    return res.status(400).json({ error: 'Champs requis manquants' });
  }

  let etabId = etablissement_id;
  if (req.user!.role === 'etablissement') {
    const etab = db.prepare('SELECT id FROM etablissements WHERE user_id=?').get(req.user!.id) as any;
    if (!etab) return res.status(404).json({ error: 'Établissement non trouvé' });
    etabId = etab.id;
  }

  const id = uuidv4();
  db.prepare(`INSERT INTO formations (id,etablissement_id,intitule,domaine,niveau,duree,langue,capacite,frais_inscription,description,debouches,conditions,date_ouverture,date_cloture)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(id, etabId, intitule, domaine, niveau, duree, langue || 'Français', capacite, frais_inscription, description, debouches, conditions, date_ouverture, date_cloture);

  const formation = db.prepare('SELECT * FROM formations WHERE id=?').get(id);
  res.status(201).json(formation);
});

// Etablissement: update formation
router.put('/:id', requireAuth, requireRole('etablissement', 'admin'), (req: Request, res: Response) => {
  const db = getDb();
  const formation = db.prepare('SELECT * FROM formations WHERE id=?').get(req.params.id) as any;
  if (!formation) return res.status(404).json({ error: 'Formation non trouvée' });

  if (req.user!.role === 'etablissement') {
    const etab = db.prepare('SELECT id FROM etablissements WHERE user_id=?').get(req.user!.id) as any;
    if (!etab || formation.etablissement_id !== etab.id) {
      return res.status(403).json({ error: 'Non autorisé' });
    }
  }

  const { intitule, domaine, niveau, duree, langue, capacite, frais_inscription, description, debouches, conditions, date_ouverture, date_cloture, actif } = req.body;

  db.prepare(`UPDATE formations SET intitule=?,domaine=?,niveau=?,duree=?,langue=?,capacite=?,frais_inscription=?,
    description=?,debouches=?,conditions=?,date_ouverture=?,date_cloture=?,actif=? WHERE id=?`)
    .run(intitule, domaine, niveau, duree, langue, capacite, frais_inscription, description, debouches, conditions, date_ouverture, date_cloture, actif ?? 1, req.params.id);

  const updated = db.prepare('SELECT * FROM formations WHERE id=?').get(req.params.id);
  res.json(updated);
});

// Delete formation
router.delete('/:id', requireAuth, requireRole('etablissement', 'admin'), (req: Request, res: Response) => {
  const db = getDb();
  db.prepare('UPDATE formations SET actif=0 WHERE id=?').run(req.params.id);
  res.json({ message: 'Formation désactivée' });
});

// Get domains & levels for filters
router.get('/meta/filters', (_req: Request, res: Response) => {
  const db = getDb();
  const domaines = db.prepare('SELECT DISTINCT domaine FROM formations WHERE actif=1 ORDER BY domaine').all();
  const niveaux = db.prepare('SELECT DISTINCT niveau FROM formations WHERE actif=1 ORDER BY niveau').all();
  const villes = db.prepare('SELECT DISTINCT e.ville FROM formations f JOIN etablissements e ON f.etablissement_id=e.id WHERE f.actif=1 ORDER BY e.ville').all();
  res.json({ domaines, niveaux, villes });
});

export default router;
