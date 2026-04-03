import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/schema';
import { JWT_SECRET, requireAuth } from '../middleware/auth';

const router = Router();

router.post('/register', async (req: Request, res: Response) => {
  const { email, password, role, nom, prenom, telephone } = req.body;

  if (!email || !password || !role || !nom) {
    return res.status(400).json({ error: 'Champs requis manquants' });
  }
  if (!['postulant', 'etablissement'].includes(role)) {
    return res.status(400).json({ error: 'Rôle non autorisé lors de l\'inscription' });
  }

  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'Cet email est déjà utilisé' });
  }

  const hashed = await bcrypt.hash(password, 10);
  const id = uuidv4();

  db.prepare(`INSERT INTO users (id,email,password,role,nom,prenom,telephone) VALUES (?,?,?,?,?,?,?)`)
    .run(id, email.toLowerCase(), hashed, role, nom, prenom || '', telephone || '');

  if (role === 'etablissement') {
    const etabId = uuidv4();
    db.prepare(`INSERT INTO etablissements (id,user_id,nom,type,ville) VALUES (?,?,?,?,?)`)
      .run(etabId, id, nom, 'université', 'Libreville');
  }

  const token = jwt.sign({ id, email: email.toLowerCase(), role, nom }, JWT_SECRET, { expiresIn: '7d' });
  const user = db.prepare('SELECT id,email,role,nom,prenom,telephone,photo,actif FROM users WHERE id=?').get(id);

  res.status(201).json({ token, user });
});

router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis' });
  }

  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase()) as any;
  if (!user) {
    return res.status(401).json({ error: 'Identifiants incorrects' });
  }
  if (!user.actif) {
    return res.status(403).json({ error: 'Compte désactivé. Contactez l\'administration.' });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: 'Identifiants incorrects' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role, nom: user.nom }, JWT_SECRET, { expiresIn: '7d' });
  const { password: _pwd, ...safeUser } = user;

  res.json({ token, user: safeUser });
});

router.get('/me', requireAuth, (req: Request, res: Response) => {
  const db = getDb();
  const user = db.prepare('SELECT id,email,role,nom,prenom,telephone,adresse,date_naissance,nationalite,photo,actif,created_at FROM users WHERE id=?').get(req.user!.id) as any;
  if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });

  let extra: any = {};
  if (user.role === 'etablissement') {
    extra.etablissement = db.prepare('SELECT * FROM etablissements WHERE user_id=?').get(user.id);
  }
  res.json({ ...user, ...extra });
});

router.put('/me', requireAuth, async (req: Request, res: Response) => {
  const db = getDb();
  const { nom, prenom, telephone, adresse, date_naissance, nationalite } = req.body;

  db.prepare(`UPDATE users SET nom=?,prenom=?,telephone=?,adresse=?,date_naissance=?,nationalite=?,updated_at=datetime('now') WHERE id=?`)
    .run(nom, prenom, telephone, adresse, date_naissance, nationalite, req.user!.id);

  const user = db.prepare('SELECT id,email,role,nom,prenom,telephone,adresse,date_naissance,nationalite,photo,actif FROM users WHERE id=?').get(req.user!.id);
  res.json(user);
});

router.put('/change-password', requireAuth, async (req: Request, res: Response) => {
  const { current_password, new_password } = req.body;
  if (!current_password || !new_password) {
    return res.status(400).json({ error: 'Champs requis manquants' });
  }
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(req.user!.id) as any;
  const valid = await bcrypt.compare(current_password, user.password);
  if (!valid) return res.status(400).json({ error: 'Mot de passe actuel incorrect' });

  const hashed = await bcrypt.hash(new_password, 10);
  db.prepare(`UPDATE users SET password=?,updated_at=datetime('now') WHERE id=?`).run(hashed, req.user!.id);
  res.json({ message: 'Mot de passe modifié avec succès' });
});

export default router;
