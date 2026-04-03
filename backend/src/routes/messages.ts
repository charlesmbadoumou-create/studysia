import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/schema';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Get inbox
router.get('/inbox', requireAuth, (req: Request, res: Response) => {
  const db = getDb();
  const messages = db.prepare(`
    SELECT m.*, u.nom as exp_nom, u.prenom as exp_prenom, u.role as exp_role
    FROM messages m
    JOIN users u ON m.expediteur_id = u.id
    WHERE m.destinataire_id = ?
    ORDER BY m.created_at DESC
  `).all(req.user!.id);
  res.json(messages);
});

// Get sent messages
router.get('/sent', requireAuth, (req: Request, res: Response) => {
  const db = getDb();
  const messages = db.prepare(`
    SELECT m.*, u.nom as dest_nom, u.prenom as dest_prenom, u.role as dest_role
    FROM messages m
    JOIN users u ON m.destinataire_id = u.id
    WHERE m.expediteur_id = ?
    ORDER BY m.created_at DESC
  `).all(req.user!.id);
  res.json(messages);
});

// Get unread count
router.get('/unread-count', requireAuth, (req: Request, res: Response) => {
  const db = getDb();
  const result = db.prepare('SELECT COUNT(*) as count FROM messages WHERE destinataire_id=? AND lu=0').get(req.user!.id) as any;
  res.json({ count: result.count });
});

// Mark as read
router.put('/:id/read', requireAuth, (req: Request, res: Response) => {
  const db = getDb();
  db.prepare('UPDATE messages SET lu=1 WHERE id=? AND destinataire_id=?').run(req.params.id, req.user!.id);
  res.json({ success: true });
});

// Send message
router.post('/', requireAuth, (req: Request, res: Response) => {
  const { destinataire_id, sujet, contenu, dossier_id } = req.body;

  if (!destinataire_id || !sujet || !contenu) {
    return res.status(400).json({ error: 'Champs requis manquants' });
  }

  const db = getDb();
  const dest = db.prepare('SELECT id FROM users WHERE id=?').get(destinataire_id);
  if (!dest) return res.status(404).json({ error: 'Destinataire non trouvé' });

  const id = uuidv4();
  db.prepare(`INSERT INTO messages (id,expediteur_id,destinataire_id,dossier_id,sujet,contenu) VALUES (?,?,?,?,?,?)`)
    .run(id, req.user!.id, destinataire_id, dossier_id || null, sujet, contenu);

  const message = db.prepare('SELECT * FROM messages WHERE id=?').get(id);
  res.status(201).json(message);
});

export default router;
