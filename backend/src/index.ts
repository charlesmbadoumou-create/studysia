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
import documentsRoutes from './routes/documents';

const app = express();
const PORT = process.env.PORT || 8080;

// Initialize DB on startup
getDb();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Serve React frontend (built)
const frontendDist = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDist));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/formations', formationsRoutes);
app.use('/api/dossiers', dossiersRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/documents', documentsRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', version: '1.0.0', app: 'Studysia' });
});

// Catch-all: serve React index.html for SPA routing
app.get('*', (_req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`🚀 Studysia API démarrée sur http://0.0.0.0:${PORT}`);
});

export default app;
