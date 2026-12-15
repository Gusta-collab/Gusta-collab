import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'http';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const readme = readFileSync(join(root, 'README.md'), 'utf8');

function mdToHtml(md) {
  return md
    .replace(/<!--.*?-->/gs, '')
    .replace(/<picture>[\s\S]*?<\/picture>/g, m => m)
    .replace(/\n\n/g, '<br><br>');
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Profile Preview</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: monospace; background: #0d1117; color: #c9d1d9; padding: 24px; }
  .toggle { display: flex; gap: 12px; margin-bottom: 24px; }
  button { background: #21262d; color: #c9d1d9; border: 1px solid #30363d; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-family: monospace; }
  button.active { background: #E1141A; color: #fff; border-color: #E1141A; }
  .container { max-width: 1280px; margin: 0 auto; }
  .card { margin-bottom: 8px; }
  .row { display: flex; gap: 8px; margin-bottom: 8px; }
  .row img, .row picture img { width: 49%; }
  .btn-row { display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
  .btn-row img, .btn-row picture img { width: 23%; }
  img { max-width: 100%; border-radius: 8px; display: block; }
  h2 { color: #A98F8B; margin: 16px 0 8px; font-size: 12px; }
  .label { font-size: 11px; color: #A98F8B; margin-bottom: 4px; margin-top: 12px; }
</style>
</head>
<body>
<div class="toggle">
  <button id="btn-dark" class="active" onclick="setMode('dark')">🌙 Dark</button>
  <button id="btn-light" onclick="setMode('light')">☀️ Light</button>
</div>
<div class="container" id="app"></div>
<script>
let mode = 'dark';
document.body.style.background = '#0d1117';

const cards = [
  { id: 'header', label: 'Header', full: true },
  { id: 'about', label: 'About', full: true },
  { id: 'stack', label: 'Stack', full: true },
  { id: 'stats', label: 'Stats + Languages', pair: ['stats','languages'] },
  { id: 'streak', label: 'Streak', full: true },
  { id: 'projects-heading', label: 'Projects heading', full: true },
  { id: 'projects', label: 'Projects', pair: ['project-0','project-1'] },
  { id: 'projects2', label: '', pair: ['project-2','project-3'] },
  { id: 'links', label: 'Links', quad: ['link-github','link-site','link-linkedin','link-email'] },
  { id: 'footer', label: 'Footer', full: true },
];

function render() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  for (const card of cards) {
    if (card.label) {
      const lbl = document.createElement('div');
      lbl.className = 'label';
      lbl.textContent = card.label;
      app.appendChild(lbl);
    }
    if (card.full) {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = \`<img src="profile/cards/\${card.id}-\${mode}.svg?t=\${Date.now()}" alt="\${card.id}" width="100%">\`;
      app.appendChild(div);
    } else if (card.pair) {
      const div = document.createElement('div');
      div.className = 'row';
      div.innerHTML = card.pair.map(id => \`<img src="profile/cards/\${id}-\${mode}.svg?t=\${Date.now()}" alt="\${id}">\`).join('');
      app.appendChild(div);
    } else if (card.quad) {
      const div = document.createElement('div');
      div.className = 'btn-row';
      div.innerHTML = card.quad.map(id => \`<img src="profile/cards/\${id}-\${mode}.svg?t=\${Date.now()}" alt="\${id}">\`).join('');
      app.appendChild(div);
    }
  }
}

function setMode(m) {
  mode = m;
  document.body.style.background = m === 'dark' ? '#0d1117' : '#f6f8fa';
  document.getElementById('btn-dark').className = m === 'dark' ? 'active' : '';
  document.getElementById('btn-light').className = m === 'light' ? 'active' : '';
  render();
}

render();
</script>
</body>
</html>`;

writeFileSync(join(root, 'preview.html'), html);

const server = createServer((req, res) => {
  let filePath = join(root, req.url === '/' ? 'preview.html' : req.url.split('?')[0]);
  try {
    const data = readFileSync(filePath);
    const ext = filePath.split('.').pop();
    const mime = { html: 'text/html', svg: 'image/svg+xml', json: 'application/json', js: 'application/javascript' }[ext] || 'text/plain';
    res.writeHead(200, { 'Content-Type': mime });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(3456, () => {
  console.log('Preview: http://localhost:3456');
});
