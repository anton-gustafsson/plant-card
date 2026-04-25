// Takes screenshots of the card states for the README.
// Run: node screenshot.js
// Output: docs/card-normal.png  docs/card-needs-water.png
//
// First time setup:
//   npm install

const puppeteer = require('puppeteer');
const http      = require('http');
const fs        = require('fs');
const path      = require('path');

// Minimal static file server so CDN resources load correctly
function startServer(dir, port) {
  const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' };
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const file = path.join(dir, req.url === '/' ? 'test.html' : req.url);
      fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404); res.end('Not found'); return; }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'text/plain' });
        res.end(data);
      });
    });
    server.on('error', reject);
    server.listen(port, () => resolve(server));
  });
}

(async () => {
  const PORT = 3399;
  const ROOT = __dirname;

  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });

  const server = await startServer(ROOT, PORT);
  console.log(`Server running on http://localhost:${PORT}`);

  const browser = await puppeteer.launch({ headless: 'new' });

  try {
    const page = await browser.newPage();

    // 2× device pixel ratio = crisp retina-style images
    await page.setViewport({ width: 500, height: 400, deviceScaleFactor: 2 });

    await page.goto(`http://localhost:${PORT}/test.html`, { waitUntil: 'networkidle0' });

    // Let the arc animations finish (0.7s transition + buffer)
    await new Promise(r => setTimeout(r, 1000));

    const PAD_X = 16, PAD_TOP = 32, PAD_BTM = 16;

    const shots = [
      { id: 'card-healthy',  file: 'docs/card-normal.png',       label: 'Normal'           },
      { id: 'card-dry',      file: 'docs/card-needs-water.png',  label: 'Needs water'      },
      { id: 'card-critical', file: 'docs/card-critical.png',     label: 'Critical battery' },
    ];

    for (const { id, file, label } of shots) {
      const el = await page.$(`#${id}`);
      if (!el) { console.warn(`  ! #${id} not found — skipping`); continue; }

      const box = await el.boundingBox();
      await page.screenshot({
        path: path.join(ROOT, file),
        clip: {
          x:      Math.max(0, box.x - PAD_X),
          y:      Math.max(0, box.y - PAD_TOP),
          width:  box.width  + PAD_X * 2,
          height: box.height + PAD_TOP + PAD_BTM,
        },
      });
      console.log(`  ✓ ${label.padEnd(16)} → ${file}`);
    }

  } finally {
    await browser.close();
    server.close();
    console.log('Done.');
  }
})();
