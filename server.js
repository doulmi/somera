require('dotenv').config();

const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const CONTENT_FILE = path.join(__dirname, 'data', 'content.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (_req, _file, cb) => cb(null, 'logo' + path.extname(_file.originalname).toLowerCase()),
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|gif|webp|svg\+xml)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error('Format d\'image non supporté'));
  },
});

app.use(express.json({ limit: '2mb' }));

function readContent() {
  return JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'));
}

function writeContent(data) {
  fs.writeFileSync(CONTENT_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function checkAuth(req, res, next) {
  const password = req.headers['x-admin-password'];
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Mot de passe incorrect' });
  }
  next();
}

app.get('/api/content', (_req, res) => {
  try {
    res.json(readContent());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/content', checkAuth, (req, res) => {
  try {
    writeContent(req.body);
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

app.post('/api/upload/logo', checkAuth, upload.single('logo'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Aucun fichier' });
    const logoUrl = '/uploads/' + req.file.filename;
    const content = readContent();
    content.site.logo = logoUrl;
    writeContent(content);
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
app.use(express.static(__dirname));

app.listen(PORT, () => {
  console.log(`Serveur: http://localhost:${PORT}`);
  console.log(`Admin:   http://localhost:${PORT}/admin`);
  console.log(`Mot de passe admin: ${ADMIN_PASSWORD}`);
});
