import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(readFileSync(join(__dirname, 'config.json'), 'utf8'));
const dataPath = join(__dirname, 'data', 'github.json');
const cardsDir = join(__dirname, 'cards');
mkdirSync(cardsDir, { recursive: true });

const SAMPLE = !existsSync(dataPath);
const gh = SAMPLE ? sampleData() : JSON.parse(readFileSync(dataPath, 'utf8'));

function sampleData() {
  return {
    fetchedAt: new Date().toISOString(),
    stats: { commits: 247, prs: 18, issues: 32, stars: 14, repos: 12, followers: 8 },
    streak: { total: 312, current: 7, longest: 21, longestStart: '2024-11-01', longestEnd: '2024-11-21' },
    languages: [
      { name: 'C#', percent: 42 },
      { name: 'Python', percent: 31 },
      { name: 'SQL', percent: 12 },
      { name: 'JavaScript', percent: 8 },
      { name: 'HTML', percent: 7 },
    ],
    calendar: generateSampleCalendar(),
  };
}

function generateSampleCalendar() {
  const days = [];
  const start = new Date('2024-01-01');
  for (let i = 0; i < 365; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const count = Math.random() < 0.4 ? 0 : Math.floor(Math.random() * 8);
    days.push({ date: d.toISOString().slice(0, 10), contributionCount: count });
  }
  return days;
}

// ── Colors ────────────────────────────────────────────────────────────────────
function colors(mode) { return cfg.colors[mode]; }

function squareColor(level, mode) {
  const sq = colors(mode).squares;
  if (level === 0) return colors(mode).squareEmpty;
  return sq[Math.min(level - 1, sq.length - 1)];
}

// ── 5×7 pixel font (A-Z 0-9 space) ───────────────────────────────────────────
const FONT5X7 = {
  'A':[[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'B':[[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0]],
  'C':[[0,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[0,1,1,1,1]],
  'D':[[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0]],
  'E':[[1,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  'F':[[1,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0]],
  'G':[[0,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,0,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  'H':[[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'I':[[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[1,1,1,1,1]],
  'J':[[0,0,0,0,1],[0,0,0,0,1],[0,0,0,0,1],[0,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  'K':[[1,0,0,0,1],[1,0,0,1,0],[1,0,1,0,0],[1,1,0,0,0],[1,0,1,0,0],[1,0,0,1,0],[1,0,0,0,1]],
  'L':[[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  'M':[[1,0,0,0,1],[1,1,0,1,1],[1,0,1,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'N':[[1,0,0,0,1],[1,1,0,0,1],[1,0,1,0,1],[1,0,0,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'O':[[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  'P':[[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0]],
  'Q':[[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,0,1,0],[0,1,1,0,1]],
  'R':[[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,1,0,0],[1,0,0,1,0],[1,0,0,0,1]],
  'S':[[0,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[0,1,1,1,0],[0,0,0,0,1],[0,0,0,0,1],[1,1,1,1,0]],
  'T':[[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  'U':[[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  'V':[[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,1,0,1,0],[0,0,1,0,0]],
  'W':[[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,1,0,1],[1,1,0,1,1],[1,0,0,0,1]],
  'X':[[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,1,0,1,0],[1,0,0,0,1]],
  'Y':[[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  'Z':[[1,1,1,1,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  ' ':[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],
  '0':[[0,1,1,1,0],[1,0,0,0,1],[1,0,0,1,1],[1,0,1,0,1],[1,1,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  '1':[[0,0,1,0,0],[0,1,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,1,1,1,0]],
  '.':[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,1,0,0],[0,0,1,0,0]],
};

function renderText5x7(text, x, y, sq, gap, fill, mode) {
  const rects = [];
  let cx = x;
  for (const ch of text.toUpperCase()) {
    const glyph = FONT5X7[ch] || FONT5X7[' '];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (glyph[row][col]) {
          rects.push(`<rect x="${cx + col*(sq+gap)}" y="${y + row*(sq+gap)}" width="${sq}" height="${sq}" rx="1" fill="${fill}"/>`);
        }
      }
    }
    cx += 5*(sq+gap) + gap*2;
  }
  return rects.join('');
}

// ── SVG wrapper ───────────────────────────────────────────────────────────────
function svg(w, h, content, mode, animDuration = 12) {
  const c = colors(mode);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<style>
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<rect width="${w}" height="${h}" rx="8" fill="${c.card}" stroke="${c.border}" stroke-width="1.5"/>
${content}
</svg>`;
}

// ── Card 1: Header ────────────────────────────────────────────────────────────
function cardHeader(mode) {
  const W = 1280, H = 420;
  const c = colors(mode);
  const sq = 8, gap = 2, step = sq + gap;
  const gridW = 40, gridH = 40;
  const avatarX = 40, avatarY = (H - gridH * step) / 2;

  // Checkerboard placeholder avatar (until real photo)
  let avatarRects = '';
  for (let row = 0; row < gridH; row++) {
    for (let col = 0; col < gridW; col++) {
      const level = Math.random() < 0.3 ? 0 : Math.floor(Math.random() * 5) + 1;
      const fill = squareColor(level, mode);
      const delay = (row * gridW + col) * 0.003;
      avatarRects += `<rect x="${avatarX + col*step}" y="${avatarY + row*step}" width="${sq}" height="${sq}" rx="2" fill="${fill}">
  <animate attributeName="opacity" values="0;1" dur="0.3s" begin="${delay}s;anim_loop.begin+${delay}s" fill="freeze"/>
</rect>`;
    }
  }

  // Name grid
  const nameX = avatarX + gridW * step + 48;
  const nameY = avatarY + 20;
  const nsq = 10, ngap = 2, nstep = nsq + ngap;
  const name = cfg.name;

  // Background random squares for name area
  let nameGrid = '';
  const nameGridW = name.length * (5 * nstep + ngap*2) + 20;
  const nameGridH = 7 * nstep;
  for (let r = 0; r < 7; r++) {
    for (let c2 = 0; c2 < Math.floor(nameGridW / nstep); c2++) {
      const lv = Math.random() < 0.5 ? 0 : Math.floor(Math.random() * 3) + 1;
      nameGrid += `<rect x="${nameX + c2*nstep}" y="${nameY + r*nstep}" width="${nsq}" height="${nsq}" rx="2" fill="${squareColor(lv, mode)}" opacity="0.4"/>`;
    }
  }

  // Name text squares
  let namePx = nameX;
  let nameSquares = '';
  for (const ch of name) {
    const glyph = FONT5X7[ch] || FONT5X7[' '];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (glyph[row][col]) {
          const delay = (namePx - nameX) / (nstep * 5) * 0.15;
          nameSquares += `<rect x="${namePx + col*nstep}" y="${nameY + row*nstep}" width="${nsq}" height="${nsq}" rx="2" fill="${c.squares[4]}">
  <animate attributeName="opacity" values="0;1;1;0.6;1" dur="0.4s" begin="${1 + delay}s;anim_loop.begin+${1 + delay}s" fill="freeze"/>
</rect>`;
        }
      }
    }
    namePx += 5*nstep + ngap*3;
  }

  // Role and location
  const textY = nameY + 7*nstep + 24;
  const roleText = `<text x="${nameX}" y="${textY}" font-family="monospace" font-size="22" fill="${c.text}" font-weight="600">${cfg.role}</text>`;
  const locText = `<text x="${nameX}" y="${textY + 32}" font-family="monospace" font-size="16" fill="${c.textSecondary}">📍 ${cfg.location} • github.com/${cfg.username}</text>`;

  const loopAnim = `<animate id="anim_loop" attributeName="display" values="none" dur="13s" begin="13s;anim_loop.end" repeatCount="indefinite"/>`;

  const content = `
${loopAnim}
${avatarRects}
${nameGrid}
${nameSquares}
${roleText}
${locText}
${SAMPLE ? `<text x="${W-120}" y="${H-16}" font-family="monospace" font-size="11" fill="${c.textSecondary}">Sample data</text>` : ''}
`;

  return svg(W, H, content, mode);
}

// ── Card 2: About (git log) ───────────────────────────────────────────────────
function cardAbout(mode) {
  const W = 1280, H = 320;
  const c = colors(mode);
  const lines = cfg.about;
  const hashes = lines.map(l => Math.abs(l.split('').reduce((a,ch) => ((a<<5)-a)+ch.charCodeAt(0),0)).toString(16).slice(0,7));
  const dates = ['2025-12-10','2025-11-28','2025-10-15','2024-08-01'];

  let content = `<text x="40" y="40" font-family="monospace" font-size="13" fill="${c.textSecondary}">$ git log --oneline --graph</text>`;

  lines.forEach((line, i) => {
    const y = 70 + i * 52;
    const delay = i * 0.4;
    const isHead = i === 0;
    content += `
<g opacity="0">
  <animate attributeName="opacity" values="0;1" dur="0.3s" begin="${0.3 + delay}s;anim_loop2.begin+${0.3 + delay}s" fill="freeze"/>
  <text x="40" y="${y}" font-family="monospace" font-size="13" fill="${c.squares[2]}">│</text>
  <text x="52" y="${y}" font-family="monospace" font-size="13" fill="${c.squares[3]}">◉</text>
  <text x="68" y="${y}" font-family="monospace" font-size="13" fill="${c.squares[2]}">${hashes[i]}</text>
  ${isHead ? `<text x="130" y="${y}" font-family="monospace" font-size="12" fill="${c.squares[4]}">(HEAD → main)</text>` : ''}
  <text x="${isHead ? 290 : 130}" y="${y}" font-family="monospace" font-size="13" fill="${c.text}">${line}</text>
  <text x="${W - 160}" y="${y}" font-family="monospace" font-size="12" fill="${c.textSecondary}">${dates[i]}</text>
</g>`;
  });

  content += `<animate id="anim_loop2" attributeName="display" values="none" dur="14s" begin="14s;anim_loop2.end" repeatCount="indefinite"/>`;
  return svg(W, H, content, mode);
}

// ── Card 3: Stack ─────────────────────────────────────────────────────────────
function cardStack(mode) {
  const W = 1280, H = 280;
  const c = colors(mode);
  const tools = cfg.stack;
  const cols = 8;
  const tileW = 120, tileH = 100, gapX = 40, gapY = 20;
  const startX = (W - cols * (tileW + gapX) + gapX) / 2;

  let content = `<text x="40" y="36" font-family="monospace" font-size="13" fill="${c.textSecondary}">// stack</text>`;

  tools.forEach((tool, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (tileW + gapX);
    const y = 52 + row * (tileH + gapY);
    const delay = i * 0.1;

    content += `
<g opacity="0">
  <animate attributeName="opacity" values="0;1" dur="0.2s" begin="${0.2 + delay}s;anim_stack.begin+${0.2 + delay}s" fill="freeze"/>
  <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="6" fill="${c.card}" stroke="${c.border}" stroke-width="1.5"/>
  <text x="${x + tileW/2}" y="${y + 44}" font-family="monospace" font-size="28" text-anchor="middle" fill="${c.squares[3]}">■</text>
  <text x="${x + tileW/2}" y="${y + 72}" font-family="monospace" font-size="10" text-anchor="middle" fill="${c.textSecondary}">${tool.replace('csharp','C#').replace('dotnet','.NET').replace('sqlserver','SQL Server').replace('visualstudiocode','VS Code').replace('visualstudio','VS').replace('postgresql','Postgres')}</text>
</g>`;
  });

  content += `<animate id="anim_stack" attributeName="display" values="none" dur="13s" begin="13s;anim_stack.end" repeatCount="indefinite"/>`;
  return svg(W, H, content, mode);
}

// ── Card 4: Stats (half width) ────────────────────────────────────────────────
function cardStats(mode) {
  const W = 630, H = 320;
  const c = colors(mode);
  const stats = [
    { label: 'commits', value: gh.stats.commits },
    { label: 'PRs', value: gh.stats.prs },
    { label: 'issues', value: gh.stats.issues },
    { label: 'stars', value: gh.stats.stars },
    { label: 'repos', value: gh.stats.repos },
  ];
  const maxVal = Math.max(...stats.map(s => s.value));
  const barMaxH = 180;
  const barW = 60;
  const startX = (W - stats.length * (barW + 30) + 30) / 2;

  let content = `<text x="20" y="30" font-family="monospace" font-size="13" fill="${c.textSecondary}">${SAMPLE ? '// sample data' : '// contributions'}</text>`;

  stats.forEach((s, i) => {
    const x = startX + i * (barW + 30);
    const h = Math.max(8, Math.round((Math.log(s.value + 1) / Math.log(maxVal + 1)) * barMaxH));
    const y = 60 + barMaxH - h;
    const sq = 10, gap = 2;
    const nBlocks = Math.floor(h / (sq + gap));
    const delay = i * 0.15;

    for (let b = 0; b < nBlocks; b++) {
      const by = y + h - (b + 1) * (sq + gap);
      const lv = b < 2 ? 2 : b < nBlocks * 0.6 ? 3 : 4;
      content += `<rect x="${x}" y="${by}" width="${barW}" height="${sq}" rx="2" fill="${c.squares[lv]}" opacity="0">
  <animate attributeName="opacity" values="0;1" dur="0.1s" begin="${0.5 + delay + b*0.04}s;anim_stats.begin+${0.5 + delay + b*0.04}s" fill="freeze"/>
</rect>`;
    }
    content += `<text x="${x + barW/2}" y="${y - 6}" font-family="monospace" font-size="13" text-anchor="middle" fill="${c.text}" font-weight="bold">${s.value}</text>`;
    content += `<text x="${x + barW/2}" y="${60 + barMaxH + 20}" font-family="monospace" font-size="11" text-anchor="middle" fill="${c.textSecondary}">${s.label}</text>`;
  });

  content += `<animate id="anim_stats" attributeName="display" values="none" dur="13s" begin="13s;anim_stats.end" repeatCount="indefinite"/>`;
  return svg(W, H, content, mode);
}

// ── Card 5: Languages (half width) ───────────────────────────────────────────
function cardLanguages(mode) {
  const W = 630, H = 320;
  const c = colors(mode);
  const langs = gh.languages;
  const sq = 22, gap = 4, step = sq + gap;
  const cols = 10;
  const startX = 30, startY = 55;

  // Fill 100 squares
  const squares = [];
  for (const lang of langs) {
    for (let i = 0; i < lang.percent; i++) squares.push(lang);
  }
  while (squares.length < 100) squares.push(null);

  const langColors = ['#E1141A','#FF5A5E','#9A1218','#F08A80','#F7C6BF','#E1141A','#5A0D12','#A98F8B','#FBF3EC','#7A5E5A'];

  let content = `<text x="20" y="30" font-family="monospace" font-size="13" fill="${c.textSecondary}">${SAMPLE ? '// sample data' : '// languages'}</text>`;

  squares.forEach((lang, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * step;
    const y = startY + row * step;
    const idx = lang ? langs.indexOf(lang) : -1;
    const fill = idx >= 0 ? langColors[idx % langColors.length] : c.squareEmpty;
    const delay = i * 0.015;
    content += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="3" fill="${fill}" opacity="0">
  <animate attributeName="opacity" values="0;1" dur="0.1s" begin="${0.1 + delay}s;anim_lang.begin+${0.1 + delay}s" fill="freeze"/>
</rect>`;
  });

  // Legend
  langs.slice(0, 5).forEach((lang, i) => {
    const lx = startX + i * 110;
    const ly = startY + 10 * step + 24;
    content += `<rect x="${lx}" y="${ly}" width="10" height="10" rx="2" fill="${langColors[i]}"/>`;
    content += `<text x="${lx + 14}" y="${ly + 9}" font-family="monospace" font-size="11" fill="${c.textSecondary}">${lang.name} ${lang.percent}%</text>`;
  });

  content += `<animate id="anim_lang" attributeName="display" values="none" dur="13s" begin="13s;anim_lang.end" repeatCount="indefinite"/>`;
  return svg(W, H, content, mode);
}

// ── Card 6: Streak ───────────────────────────────────────────────────────────
function cardStreak(mode) {
  const W = 1280, H = 280;
  const c = colors(mode);
  const days = gh.calendar;
  const sq = 11, gap = 2, step = sq + gap;
  const cols = 52, rows = 7;
  const startX = 40, startY = 50;

  // Group by week
  const weeks = [];
  for (let w = 0; w < cols; w++) {
    weeks.push(days.slice(w * 7, w * 7 + 7));
  }

  let content = `<text x="40" y="36" font-family="monospace" font-size="13" fill="${c.textSecondary}">// contribution streak</text>`;

  // Find longest streak indices
  const longestStart = gh.streak.longestStart;
  const longestEnd = gh.streak.longestEnd;

  weeks.forEach((week, wi) => {
    week.forEach((day, di) => {
      if (!day) return;
      const x = startX + wi * step;
      const y = startY + di * step;
      const inStreak = day.date >= longestStart && day.date <= longestEnd;
      const level = day.contributionCount === 0 ? 0
        : day.contributionCount < 2 ? 1
        : day.contributionCount < 4 ? 2
        : day.contributionCount < 7 ? 3 : 4;
      const fill = squareColor(level, mode);
      const delay = inStreak ? (day.date.localeCompare(longestStart)) * 0.01 : 0;
      if (inStreak) {
        content += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2" fill="${c.squares[4]}" opacity="0">
  <animate attributeName="opacity" values="0;0;1" dur="0.2s" begin="${1 + delay}s;anim_streak.begin+${1 + delay}s" fill="freeze"/>
</rect>`;
      } else {
        content += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2" fill="${fill}"/>`;
      }
    });
  });

  // Stats text
  const sx = startX + cols * step + 40;
  content += `
<text x="${sx}" y="${startY + 20}" font-family="monospace" font-size="13" fill="${c.textSecondary}">total</text>
<text x="${sx}" y="${startY + 42}" font-family="monospace" font-size="28" fill="${c.text}" font-weight="bold">${gh.streak.total}</text>
<text x="${sx}" y="${startY + 80}" font-family="monospace" font-size="13" fill="${c.textSecondary}">longest streak</text>
<text x="${sx}" y="${startY + 102}" font-family="monospace" font-size="28" fill="${c.squares[4]}" font-weight="bold">${gh.streak.longest} days</text>
<text x="${sx}" y="${startY + 130}" font-family="monospace" font-size="11" fill="${c.textSecondary}">${gh.streak.longestStart} → ${gh.streak.longestEnd}</text>
<text x="${sx}" y="${startY + 160}" font-family="monospace" font-size="13" fill="${c.textSecondary}">current streak</text>
<text x="${sx}" y="${startY + 182}" font-family="monospace" font-size="22" fill="${c.text}" font-weight="bold">${gh.streak.current} days</text>
${SAMPLE ? `<text x="40" y="${H - 12}" font-family="monospace" font-size="11" fill="${c.textSecondary}">Sample data</text>` : ''}
`;

  content += `<animate id="anim_streak" attributeName="display" values="none" dur="14s" begin="14s;anim_streak.end" repeatCount="indefinite"/>`;
  return svg(W, H, content, mode);
}

// ── Card 7: Projects heading ──────────────────────────────────────────────────
function cardProjectsHeading(mode) {
  const W = 1280, H = 60;
  const c = colors(mode);
  return svg(W, H, `<text x="40" y="38" font-family="monospace" font-size="16" fill="${c.textSecondary}">// projects</text>`, mode);
}

// ── Card 7b: Project card (half width) ───────────────────────────────────────
function cardProject(project, mode) {
  const W = 630, H = 160;
  const c = colors(mode);
  const langDotColor = { Python:'#3572A5', 'C#':'#178600', JavaScript:'#f1e05a', HTML:'#e34c26', SQL:'#e38c00' };
  const dot = langDotColor[project.language] || c.squares[3];
  const content = `
<text x="24" y="38" font-family="monospace" font-size="16" fill="${c.text}" font-weight="bold">${project.name}</text>
<text x="24" y="62" font-family="monospace" font-size="12" fill="${c.textSecondary}">${project.description}</text>
<circle cx="24" cy="90" r="6" fill="${dot}"/>
<text x="36" y="95" font-family="monospace" font-size="12" fill="${c.textSecondary}">${project.language}</text>
${project.tags.map((tag, i) => `<rect x="${100 + i*90}" y="78" width="82" height="22" rx="4" fill="${c.border}"/>
<text x="${100 + i*90 + 41}" y="93" font-family="monospace" font-size="11" fill="${c.textSecondary}" text-anchor="middle">#${tag}</text>`).join('')}
<text x="${W - 20}" y="${H - 16}" font-family="monospace" font-size="11" fill="${c.textSecondary}" text-anchor="end">↗ view</text>
`;
  return svg(W, H, content, mode);
}

// ── Card 8: Links ─────────────────────────────────────────────────────────────
function cardLink(label, icon, url, mode) {
  const W = 300, H = 70;
  const c = colors(mode);
  const content = `
<rect x="1" y="1" width="${W-2}" height="${H-2}" rx="6" fill="${c.card}" stroke="${c.squares[3]}" stroke-width="1.5"/>
<text x="${W/2}" y="${H/2 + 5}" font-family="monospace" font-size="14" fill="${c.text}" text-anchor="middle" font-weight="bold">${icon} ${label}</text>
`;
  return svg(W, H, content, mode);
}

// ── Card 9: Footer ────────────────────────────────────────────────────────────
function cardFooter(mode) {
  const W = 1280, H = 90;
  const c = colors(mode);
  const sq = 10, gap = 2, step = sq + gap;
  const nSquares = 60;
  const barX = 440, barY = 48;

  let bars = '';
  for (let i = 0; i < nSquares; i++) {
    const lv = Math.floor((i / nSquares) * 4) + 1;
    const delay = i * 0.04;
    bars += `<rect x="${barX + i*step}" y="${barY}" width="${sq}" height="${sq}" rx="2" fill="${c.squares[lv-1]}" opacity="0">
  <animate attributeName="opacity" values="0;1" dur="0.1s" begin="${0.5 + delay}s;anim_footer.begin+${0.5 + delay}s" fill="freeze"/>
</rect>`;
  }

  const content = `
<text x="40" y="38" font-family="monospace" font-size="13" fill="${c.textSecondary}">$ git push origin main</text>
${bars}
<text x="40" y="72" font-family="monospace" font-size="13" fill="${c.squares[3]}" opacity="0">
  <animate attributeName="opacity" values="0;1" dur="0.3s" begin="3.5s;anim_footer.begin+3.5s" fill="freeze"/>
  Everything up-to-date ✓
</text>
<animate id="anim_footer" attributeName="display" values="none" dur="12s" begin="12s;anim_footer.end" repeatCount="indefinite"/>
`;
  return svg(W, H, content, mode);
}

// ── Render all cards ──────────────────────────────────────────────────────────
const modes = ['dark', 'light'];
const cards = {};

for (const mode of modes) {
  cards[`header-${mode}`] = cardHeader(mode);
  cards[`about-${mode}`] = cardAbout(mode);
  cards[`stack-${mode}`] = cardStack(mode);
  cards[`stats-${mode}`] = cardStats(mode);
  cards[`languages-${mode}`] = cardLanguages(mode);
  cards[`streak-${mode}`] = cardStreak(mode);
  cards[`projects-heading-${mode}`] = cardProjectsHeading(mode);
  cfg.projects.forEach((p, i) => {
    cards[`project-${i}-${mode}`] = cardProject(p, mode);
  });
  cards[`link-github-${mode}`] = cardLink('GitHub', '◉', cfg.links.github, mode);
  cards[`link-site-${mode}`] = cardLink('Portfolio', '◈', cfg.links.site, mode);
  cards[`link-linkedin-${mode}`] = cardLink('LinkedIn', '◆', cfg.links.linkedin || '#', mode);
  cards[`link-email-${mode}`] = cardLink('Email', '✉', cfg.links.email, mode);
  cards[`footer-${mode}`] = cardFooter(mode);
}

for (const [name, content] of Object.entries(cards)) {
  writeFileSync(join(cardsDir, `${name}.svg`), content);
}
console.log(`Generated ${Object.keys(cards).length} SVG cards${SAMPLE ? ' (sample data)' : ''}`);

// ── Write README.md ───────────────────────────────────────────────────────────
function pic(name, alt, width = '100%') {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg">
  <img src="profile/cards/${name}-light.svg" alt="${alt}" width="${width}">
</picture>`;
}

function picLink(name, alt, url, width = '23%') {
  return `<a href="${url}"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg">
  <img src="profile/cards/${name}-light.svg" alt="${alt}" width="${width}">
</picture></a>`;
}

const readme = `<!-- Auto-generated by profile/render.mjs — do not edit by hand -->

${pic('header', cfg.fullName)}

${pic('about', 'About')}

${pic('stack', 'Stack')}

<p>
  <img src="profile/cards/stats-dark.svg#gh-dark-mode-only" alt="Stats" width="49%">
  <img src="profile/cards/stats-light.svg#gh-light-mode-only" alt="Stats" width="49%">
  <img src="profile/cards/languages-dark.svg#gh-dark-mode-only" alt="Languages" width="49%">
  <img src="profile/cards/languages-light.svg#gh-light-mode-only" alt="Languages" width="49%">
</p>

${pic('streak', 'Streak')}

${pic('projects-heading', 'Projects')}

<p>
${cfg.projects.map((p, i) => `  <a href="${p.url}"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="profile/cards/project-${i}-dark.svg">
    <img src="profile/cards/project-${i}-light.svg" alt="${p.name}" width="49%">
  </picture></a>`).join('\n')}
</p>

<p>
  ${picLink('link-github', 'GitHub', cfg.links.github)}
  ${picLink('link-site', 'Portfolio', cfg.links.site)}
  ${picLink('link-linkedin', 'LinkedIn', cfg.links.linkedin || '#')}
  ${picLink('link-email', 'Email', cfg.links.email)}
</p>

${pic('footer', 'Footer')}
`;

writeFileSync(join(__dirname, '..', 'README.md'), readme);
console.log('README.md written');
