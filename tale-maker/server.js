#!/usr/bin/env node
// Tale Maker — server tí hon, KHÔNG thư viện (chỉ http + fs của Node).
// Chạy:  node server.js   →  mở http://localhost:7799
// Lưu nội dung vào ./content/*.json (git theo dõi được, Claude đọc/sửa thẳng).

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 7799;
const ROOT = __dirname;
const CONTENT_DIR = path.join(ROOT, 'content');

// Các collection hợp lệ (chặn ghi bậy ra ngoài content/).
const COLLECTIONS = ['storylets', 'threads', 'souls', 'locations', 'objects', 'loadout'];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function ensureContentDir() {
  if (!fs.existsSync(CONTENT_DIR)) fs.mkdirSync(CONTENT_DIR, { recursive: true });
}

function readCollection(name) {
  const file = path.join(CONTENT_DIR, name + '.json');
  if (!fs.existsSync(file)) return name === 'loadout' ? { titles: [], charms: [] } : [];
  // KHÔNG nuốt lỗi: file hỏng phải ném ra để client biết mà KHÔNG reseed đè (tránh mất dữ liệu).
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

function writeCollection(name, data) {
  ensureContentDir();
  const file = path.join(CONTENT_DIR, name + '.json');
  // Ghi atomic: ghi ra .tmp rồi rename → không bao giờ để lại file ghi dở (nửa chừng = hỏng).
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  fs.renameSync(tmp, file);
}

function sendJSON(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}

function serveStatic(res, urlPath) {
  let rel = urlPath === '/' ? '/index.html' : urlPath;
  rel = rel.split('?')[0];
  const file = path.normalize(path.join(ROOT, rel));
  // chặn path traversal
  if (!file.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(file);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = req.url || '/';

  // GET /api/content  → trả về toàn bộ
  if (req.method === 'GET' && url.startsWith('/api/content')) {
    try {
      const out = {};
      for (const name of COLLECTIONS) out[name] = readCollection(name);
      sendJSON(res, 200, out);
    } catch (e) {
      // file JSON hỏng → báo 500 để client GIỮ nguyên, KHÔNG seed đè lên file lỗi.
      sendJSON(res, 500, { error: 'corrupt', detail: e.message });
    }
    return;
  }

  // PUT /api/content/:name  → lưu 1 collection
  if (req.method === 'PUT' && url.startsWith('/api/content/')) {
    const name = decodeURIComponent(url.replace('/api/content/', '').split('?')[0]);
    if (!COLLECTIONS.includes(name)) {
      sendJSON(res, 400, { error: 'collection không hợp lệ: ' + name });
      return;
    }
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      try {
        const data = JSON.parse(body || 'null');
        writeCollection(name, data);
        sendJSON(res, 200, { ok: true, saved: name });
      } catch (e) {
        sendJSON(res, 400, { error: 'JSON hỏng: ' + e.message });
      }
    });
    return;
  }

  // còn lại: file tĩnh
  if (req.method === 'GET') {
    serveStatic(res, url);
    return;
  }

  res.writeHead(405);
  res.end('Method not allowed');
});

server.listen(PORT, () => {
  ensureContentDir();
  console.log(`Tale Maker đang chạy: http://localhost:${PORT}`);
  console.log(`Nội dung lưu tại: ${CONTENT_DIR}`);
});
