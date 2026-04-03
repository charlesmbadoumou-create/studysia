import express from 'express';
import cors from 'cors';
import path from 'path';
import { getDb } from './db/schema';
import authRoutes from './routes/auth';
import formationsRoutes from './routes/formations';
import dossiersRoutes from './routes/dossiers';
import messagesRoutes from './routes/messages';
import profileRoutes from './routes/profile';
import adminRoutes from './routes/admin';

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize DB on startup
getDb();

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/formations', formationsRoutes);
app.use('/api/dossiers', dossiersRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', version: '1.0.0', app: 'Studysia' });
});

app.listen(PORT, () => {
  console.log(`🚀 Studysia API démarrée sur http://localhost:${PORT}`);
});

export default app;
