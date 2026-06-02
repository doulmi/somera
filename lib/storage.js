const fs = require('fs');
const path = require('path');

const CONTENT_FILE = path.join(__dirname, '..', 'data', 'content.json');
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const BLOB_CONTENT_PATH = 'content.json';

const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

if (!useBlob && !fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readSeedContent() {
  return JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'));
}

async function readContentFromBlob() {
  const { list } = require('@vercel/blob');
  const { blobs } = await list({ prefix: BLOB_CONTENT_PATH, limit: 1 });
  if (blobs.length > 0) {
    const blob = blobs[0];
    const version = new Date(blob.uploadedAt).getTime();
    const res = await fetch(`${blob.url}?v=${version}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (!res.ok) throw new Error('Impossible de lire le contenu depuis Blob');
    return res.json();
  }
  const seed = readSeedContent();
  await writeContentToBlob(seed);
  return seed;
}

async function writeContentToBlob(data) {
  const { put } = require('@vercel/blob');
  await put(BLOB_CONTENT_PATH, JSON.stringify(data, null, 2), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
  });
}

async function readContent() {
  if (useBlob) return readContentFromBlob();
  return readSeedContent();
}

async function writeContent(data) {
  if (useBlob) {
    await writeContentToBlob(data);
    return;
  }
  fs.writeFileSync(CONTENT_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

async function uploadLogo(buffer, ext, mimeType) {
  const normalizedExt = ext.toLowerCase();
  if (useBlob) {
    const { put } = require('@vercel/blob');
    const blob = await put(`logos/logo${normalizedExt}`, buffer, {
      access: 'public',
      contentType: mimeType,
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return blob.url;
  }
  const filename = 'logo' + normalizedExt;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  return '/uploads/' + filename;
}

module.exports = { readContent, writeContent, uploadLogo, useBlob };
