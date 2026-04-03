import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/schema';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// Get all users
router.get('/users', requireAuth, requireRole('admin'), (req: Request, res: Response) => {
  const db = getDb();
  const { role, actif } = req.query;
  let sql = 'SELECT id,email,role,nom,prenom,telephone,actif,created_at FROM users WHERE 1=1';
  const params: any[] = [];
  if (role) { sql += ' AND role=?'; params.push(role); }
  if (actif !== undefined) { sql += ' AND actif=?'; params.push(actif === 'true' ? 1 : 0); }
  sql += ' ORDER BY created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

// Toggle user active
router.put('/users/:id/toggle', requireAuth, requireRole('admin'), (req: Request, res: Response) => {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(req.params.id) as any;
  if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
  db.prepare('UPDATE users SET actif=?,updated_at=datetime(\'now\') WHERE id=?').run(user.actif ? 0 : 1, req.params.id);
  res.json(db.prepare('SELECT id,email,role,nom,prenom,actif FROM users WHERE id=?').get(req.params.id));
});

// Delete user
router.delete('/users/:id', requireAuth, requireRole('admin'), (req: Request, res: Response) => {
  const db = getDb();
  if (req.params.id === req.user!.id) return res.status(400).json({ error: 'Impossible de supprimer votre propre compte' });
  db.prepare('DELETE FROM users WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// Get all etablissements
router.get('/etablissements', requireAuth, requireRole('admin'), (req: Request, res: Response) => {
  const db = getDb();
  const etablissements = db.prepare(`
    SELECT e.*, u.email as user_email, u.actif as user_actif,
      (SELECT COUNT(*) FROM formations f WHERE f.etablissement_id=e.id AND f.actif=1) as nb_formations,
      (SELECT COUNT(*) FROM dossiers d JOIN formations f ON d.formation_id=f.id WHERE f.etablissement_id=e.id AND d.statut!='brouillon') as nb_dossiers
    FROM etablissements e
    JOIN users u ON e.user_id = u.id
    ORDER BY e.created_at DESC
  `).all();
  res.json(etablissements);
});

// Global stats
router.get('/stats', requireAuth, requireRole('admin'), (req: Request, res: Response) => {
  const db = getDb();

  const totalUsers = db.prepare("SELECT COUNT(*) as c FROM users WHERE role='postulant'").get() as any;
  const totalEtab = db.prepare("SELECT COUNT(*) as c FROM etablissements WHERE actif=1").get() as any;
  const totalFormations = db.prepare("SELECT COUNT(*) as c FROM formations WHERE actif=1").get() as any;
  const totalDossiers = db.prepare("SELECT COUNT(*) as c FROM dossiers").get() as any;
  const dossiersByStatus = db.prepare("SELECT statut, COUNT(*) as count FROM dossiers GROUP BY statut").all();
  const recentDossiers = db.prepare(`
    SELECT d.id, d.statut, d.created_at, u.nom, u.prenom, f.intitule as formation, e.nom as etablissement
    FROM dossiers d
    JOIN users u ON d.postulant_id=u.id
    JOIN formations f ON d.formation_id=f.id
    JOIN etablissements e ON f.etablissement_id=e.id
    ORDER BY d.created_at DESC LIMIT 10
  `).all();

  res.json({
    totalPostulants: totalUsers.c,
    totalEtablissements: totalEtab.c,
    totalFormations: totalFormations.c,
    totalDossiers: totalDossiers.c,
    dossiersByStatus,
    recentDossiers,
  });
});

// Notifications
router.get('/notifications', requireAuth, (req: Request, res: Response) => {
  const db = getDb();
  const notifs = db.prepare('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 20').all(req.user!.id);
  res.json(notifs);
});

router.put('/notifications/:id/read', requireAuth, (req: Request, res: Response) => {
  const db = getDb();
  db.prepare('UPDATE notifications SET lu=1 WHERE id=? AND user_id=?').run(req.params.id, req.user!.id);
  res.json({ success: true });
});

router.put('/notifications/read-all', requireAuth, (req: Request, res: Response) => {
  const db = getDb();
  db.prepare('UPDATE notifications SET lu=1 WHERE user_id=?').run(req.user!.id);
  res.json({ success: true });
});

export default router;
