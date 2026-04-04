import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { getDb } from '../db/schema';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Format de fichier non autorisé'));
  },
});

// Upload document for a dossier
router.post('/upload', requireAuth, requireRole('postulant'), upload.single('fichier'), (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ error: 'Aucun fichier reçu' });

  const { dossier_id, nom, type } = req.body;
  if (!dossier_id || !nom || !type) return res.status(400).json({ error: 'Champs requis manquants' });

  const db = getDb();
  const dossier = db.prepare('SELECT * FROM dossiers WHERE id=? AND postulant_id=?').get(dossier_id, req.user!.id);
  if (!dossier) return res.status(404).json({ error: 'Dossier non trouvé' });

  const id = uuidv4();
  db.prepare(`INSERT INTO documents (id,dossier_id,postulant_id,nom,type,fichier,taille) VALUES (?,?,?,?,?,?,?)`)
    .run(id, dossier_id, req.user!.id, nom, type, req.file.filename, req.file.size);

  res.status(201).json(db.prepare('SELECT * FROM documents WHERE id=?').get(id));
});

// Get documents for a dossier
router.get('/dossier/:dossier_id', requireAuth, (req: Request, res: Response) => {
  const db = getDb();
  const docs = db.prepare('SELECT * FROM documents WHERE dossier_id=? ORDER BY created_at DESC').all(req.params.dossier_id);
  res.json(docs);
});

// Delete document
router.delete('/:id', requireAuth, requireRole('postulant'), (req: Request, res: Response) => {
  const db = getDb();
  const doc = db.prepare('SELECT * FROM documents WHERE id=? AND postulant_id=?').get(req.params.id, req.user!.id) as any;
  if (!doc) return res.status(404).json({ error: 'Document non trouvé' });

  const filePath = path.join(uploadDir, doc.fichier);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  db.prepare('DELETE FROM documents WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

export default router;
