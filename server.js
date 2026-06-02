require('dotenv').config();

const express = require('express');
const path = require('path');
const multer = require('multer');
const { readContent, writeContent, uploadLogo } = require('./lib/storage');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const PUBLIC_DIR = path.join(__dirname, 'public');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|gif|webp|svg\+xml)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error('Format d\'image non supporté'));
  },
});

app.use(express.json({ limit: '2mb' }));

function checkAuth(req, res, next) {
  const password = req.headers['x-admin-password'];
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Mot de passe incorrect' });
  }
  next();
}

app.get('/api/content', async (_req, res) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json(await readContent());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/content', checkAuth, async (req, res) => {
  try {
    await writeContent(req.body);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/login', (req, res) => {
  if (req.body.password === ADMIN_PASSWORD) {
    return res.json({ ok: true });
  }
  res.status(401).json({ error: 'Mot de passe incorrect' });
});

app.post('/api/upload/logo', checkAuth, upload.single('logo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Aucun fichier' });
    const ext = path.extname(req.file.originalname).toLowerCase() || '.png';
    const logoUrl = await uploadLogo(req.file.buffer, ext, req.file.mimetype);
    const content = await readContent();
    content.site.logo = logoUrl;
    await writeContent(content);
    res.json({ ok: true, logo: logoUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function sendAdminPage(_req, res) {
  res.sendFile(path.join(__dirname, 'admin', 'index.html'));
}

app.get('/admin', sendAdminPage);
app.get('/admin/', sendAdminPage);
app.use('/admin', express.static(path.join(__dirname, 'admin'), { index: false }));

app.use('/uploads', express.static(UPLOADS_DIR));
app.use(express.static(PUBLIC_DIR));

module.exports = app;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Serveur: http://localhost:${PORT}`);
    console.log(`Admin:   http://localhost:${PORT}/admin`);
    console.log(`Mot de passe admin: ${ADMIN_PASSWORD}`);
    console.log(`Stockage: ${process.env.BLOB_READ_WRITE_TOKEN ? 'Vercel Blob' : 'fichiers locaux'}`);
  });
}
