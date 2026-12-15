import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(readFileSync(join(__dirname, 'config.json'), 'utf8'));
const dataPath = join(__dirname, 'data', 'github.json');
const cardsDir = join(__dirname, 'cards');
mkdirSync(cardsDir, { recursive: true });

const SAMPLE = !existsSync(dataPath);
const gh = SAMPLE ? sampleData() : JSON.parse(readFileSync(dataPath, 'utf8'));

function sampleData() {
  const days = [];
  const start = new Date('2024-01-01');
  for (let i = 0; i < 365; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    days.push({ date: d.toISOString().slice(0,10), contributionCount: Math.random()<0.35?0:Math.floor(Math.random()*9) });
  }
  return {
    stats: { commits: 247, prs: 18, issues: 32, stars: 14, repos: 12 },
    streak: { total: 681, current: 7, longest: 21, longestStart: '2024-11-01', longestEnd: '2024-11-21' },
    languages: [
      { name:'C#', percent:35 }, { name:'Python', percent:30 },
      { name:'Java', percent:15 }, { name:'JavaScript', percent:12 }, { name:'HTML', percent:8 }
    ],
    calendar: days,
  };
}

const C = {
  dark:  { card:'#0d1117', border:'#21262d', text:'#e6edf3', sub:'#7d8590', sq:['#0e2d1a','#0e4429','#006d32','#26a641','#39d353'], empty:'#161b22' },
  light: { card:'#ffffff', border:'#d0d7de', text:'#1f2328', sub:'#57606a', sq:['#acf2bd','#6fdd8b','#40c463','#2ea043','#1a7f37'], empty:'#ebedf0' },
};

function sqColor(level, m) { return level===0 ? C[m].empty : C[m].sq[Math.min(level-1,4)]; }

function wrap(w, h, body, m) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><rect width="${w}" height="${h}" rx="10" fill="${C[m].card}" stroke="${C[m].border}" stroke-width="1.5"/>${body}</svg>`;
}

// 5×7 pixel font
const F = {
  'A':[[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'B':[[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0]],
  'C':[[0,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[0,1,1,1,1]],
  'D':[[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0]],
  'E':[[1,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  'F':[[1,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0]],
  'G':[[0,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,0,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  'H':[[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'I':[[1,1,1],[0,1,0],[0,1,0],[0,1,0],[0,1,0],[0,1,0],[1,1,1]],
  'J':[[0,0,0,1],[0,0,0,1],[0,0,0,1],[0,0,0,1],[1,0,0,1],[1,0,0,1],[0,1,1,0]],
  'K':[[1,0,0,0,1],[1,0,0,1,0],[1,0,1,0,0],[1,1,0,0,0],[1,0,1,0,0],[1,0,0,1,0],[1,0,0,0,1]],
  'L':[[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  'M':[[1,0,0,0,1],[1,1,0,1,1],[1,0,1,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'N':[[1,0,0,0,1],[1,1,0,0,1],[1,0,1,0,1],[1,0,0,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'O':[[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  'P':[[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0]],
  'R':[[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,1,0,0],[1,0,0,1,0],[1,0,0,0,1]],
  'S':[[0,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[0,1,1,1,0],[0,0,0,0,1],[0,0,0,0,1],[1,1,1,1,0]],
  'T':[[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  'U':[[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  'V':[[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0]],
  'W':[[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,1,0,1],[1,1,0,1,1],[1,0,0,0,1],[1,0,0,0,1]],
  'X':[[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,1,0,1,0],[1,0,0,0,1],[1,0,0,0,1]],
  'Y':[[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  'Z':[[1,1,1,1,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  ' ':[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],
};

// ── Card 1: Header — nome grande animado em quadradinhos ──────────────────────
function cardHeader(m) {
  const W = 1280, H = 340;
  // fundo de quadradinhos aleatórios (contribution graph)
  const sq = 14, gap = 3, s = sq + gap;
  const cols = Math.floor((W - 80) / s);
  const rows = 6;
  const gridY = 60;

  let body = `<animate id="HL" attributeName="display" values="none" dur="13s" begin="13s;HL.end" repeatCount="indefinite"/>`;

  // fundo aleatório
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lv = Math.random() < 0.45 ? 0 : Math.floor(Math.random() * 3) + 1;
      body += `<rect x="${40 + c*s}" y="${gridY + r*s}" width="${sq}" height="${sq}" rx="3" fill="${sqColor(lv,m)}" opacity="0.35"/>`;
    }
  }

  // nome em quadradinhos grandes
  const nsq = 16, ng = 4, ns = nsq + ng;
  const nameStr = cfg.name;
  // calcular largura total do nome
  let totalW = 0;
  for (const ch of nameStr) { const g=F[ch]||F[' ']; totalW += g[0].length*ns + ng*2; }
  totalW -= ng*2;
  const nameX = (W - totalW) / 2;
  const nameY = gridY + (rows*s - 7*ns) / 2;

  let cx = nameX;
  for (const ch of nameStr) {
    const g = F[ch] || F[' '];
    const w = g[0].length;
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < w; c++) {
        if (g[r][c]) {
          const delay = ((cx - nameX) / ns) * 0.06 + r * 0.02;
          body += `<rect x="${cx+c*ns}" y="${nameY+r*ns}" width="${nsq}" height="${nsq}" rx="3" fill="${C[m].sq[4]}" opacity="0">
  <animate attributeName="opacity" values="0;0.4;1" dur="0.4s" begin="${0.5+delay}s;HL.begin+${0.5+delay}s" fill="freeze"/>
</rect>`;
        } else {
          // quadradinhos apagados nas letras (opcional, dá profundidade)
        }
      }
    }
    cx += w*ns + ng*2;
  }

  // role e localização embaixo
  const textY = gridY + rows*s + 36;
  body += `<text x="${W/2}" y="${textY}" font-family="monospace" font-size="18" fill="${C[m].text}" text-anchor="middle">${cfg.role}</text>`;
  body += `<text x="${W/2}" y="${textY+28}" font-family="monospace" font-size="14" fill="${C[m].sub}" text-anchor="middle">📍 ${cfg.location}  ·  github.com/${cfg.username}</text>`;
  if (SAMPLE) body += `<text x="${W-16}" y="${H-10}" font-family="monospace" font-size="11" fill="${C[m].sub}" text-anchor="end">Sample data</text>`;

  return wrap(W, H, body, m);
}

// ── Card 2: About (git log) ───────────────────────────────────────────────────
function cardAbout(m) {
  const W = 1280, H = 290;
  const hashes = cfg.about.map(l => Math.abs(l.split('').reduce((a,c)=>((a<<5)-a)+c.charCodeAt(0),0)).toString(16).padStart(7,'0').slice(0,7));
  const dates = ['2026-12-10','2026-11-28','2026-10-15','2024-08-01'];

  let body = `<animate id="AL" attributeName="display" values="none" dur="14s" begin="14s;AL.end" repeatCount="indefinite"/>`;
  body += `<text x="48" y="40" font-family="monospace" font-size="14" fill="${C[m].sub}">$ git log --oneline --graph --decorate</text>`;

  cfg.about.forEach((line, i) => {
    const y = 76 + i * 52, d = i * 0.45, head = i === 0;
    body += `<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="${0.4+d}s;AL.begin+${0.4+d}s" fill="freeze"/>
<text x="48" y="${y}" font-family="monospace" font-size="15" fill="${C[m].sq[2]}">│</text>
<text x="62" y="${y}" font-family="monospace" font-size="15" fill="${C[m].sq[3]}">◉</text>
<text x="82" y="${y}" font-family="monospace" font-size="14" fill="${C[m].sq[2]}">${hashes[i]}</text>
${head?`<text x="152" y="${y}" font-family="monospace" font-size="13" fill="${C[m].sq[4]}">(HEAD → main)</text>`:''}
<text x="${head?310:152}" y="${y}" font-family="monospace" font-size="15" fill="${C[m].text}">${line}</text>
<text x="${W-48}" y="${y}" font-family="monospace" font-size="13" fill="${C[m].sub}" text-anchor="end">${dates[i]}</text>
</g>`;
  });
  return wrap(W, H, body, m);
}

// ── Card 3: Stats + Languages (half width cada) ───────────────────────────────
function cardStats(m) {
  const W = 630, H = 300;
  const items = [['commits',gh.stats.commits],['PRs',gh.stats.prs],['issues',gh.stats.issues],['stars',gh.stats.stars],['repos',gh.stats.repos]];
  const maxV = Math.max(...items.map(x=>x[1]));
  const bW = 60, maxH = 180, startX = (W - items.length*(bW+32)+32)/2;

  let body = `<animate id="ST" attributeName="display" values="none" dur="13s" begin="13s;ST.end" repeatCount="indefinite"/>`;
  body += `<text x="24" y="32" font-family="monospace" font-size="14" fill="${C[m].sub}">${SAMPLE?'// sample data':'// stats'}</text>`;

  items.forEach(([label,val],i) => {
    const x = startX + i*(bW+32);
    const h = Math.max(10, Math.round((Math.log(val+1)/Math.log(maxV+1))*maxH));
    const y = 56 + maxH - h, sqH = 10, sqG = 2, nb = Math.floor(h/(sqH+sqG)), d = i*0.18;
    for (let b = 0; b < nb; b++) {
      const by = y + h - (b+1)*(sqH+sqG);
      const lv = b < 2 ? 2 : b < nb*0.5 ? 3 : 4;
      body += `<rect x="${x}" y="${by}" width="${bW}" height="${sqH}" rx="2" fill="${C[m].sq[lv]}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.08s" begin="${0.6+d+b*0.035}s;ST.begin+${0.6+d+b*0.035}s" fill="freeze"/></rect>`;
    }
    body += `<text x="${x+bW/2}" y="${y-8}" font-family="monospace" font-size="14" text-anchor="middle" fill="${C[m].text}" font-weight="bold">${val}</text>`;
    body += `<text x="${x+bW/2}" y="${56+maxH+22}" font-family="monospace" font-size="12" text-anchor="middle" fill="${C[m].sub}">${label}</text>`;
  });
  if (SAMPLE) body += `<text x="${W-16}" y="${H-10}" font-family="monospace" font-size="11" fill="${C[m].sub}" text-anchor="end">Sample data</text>`;
  return wrap(W, H, body, m);
}

function cardLanguages(m) {
  const W = 630, H = 300, sq = 22, gap = 4, s = sq+gap, cols = 10;
  const ax = 32, ay = 52;
  const lc = ['#39d353','#26a641','#006d32','#0e4429','#2ea043','#40c463','#6fdd8b','#acf2bd'];
  const langs = gh.languages;
  const squares = [];
  for (const lang of langs) for (let i = 0; i < lang.percent; i++) squares.push(lang);
  while (squares.length < 100) squares.push(null);

  let body = `<animate id="LG" attributeName="display" values="none" dur="13s" begin="13s;LG.end" repeatCount="indefinite"/>`;
  body += `<text x="24" y="34" font-family="monospace" font-size="14" fill="${C[m].sub}">${SAMPLE?'// sample data':'// languages'}</text>`;

  squares.forEach((lang, i) => {
    const col = i%cols, row = Math.floor(i/cols);
    const x = ax+col*s, y = ay+row*s;
    const idx = lang ? langs.indexOf(lang) : -1;
    const fill = idx>=0 ? lc[idx%lc.length] : C[m].empty;
    const d = i*0.013;
    body += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="3" fill="${fill}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.1s" begin="${0.1+d}s;LG.begin+${0.1+d}s" fill="freeze"/></rect>`;
  });

  langs.slice(0,5).forEach((lang, i) => {
    const lx = ax+i*112, ly = ay+10*s+22;
    body += `<rect x="${lx}" y="${ly}" width="11" height="11" rx="2" fill="${lc[i]}"/><text x="${lx+15}" y="${ly+10}" font-family="monospace" font-size="12" fill="${C[m].sub}">${lang.name} ${lang.percent}%</text>`;
  });
  return wrap(W, H, body, m);
}

// ── Card 4: Streak ────────────────────────────────────────────────────────────
function cardStreak(m) {
  const W = 1280, H = 240, sq = 11, gap = 2, s = sq+gap, ax = 36, ay = 42;
  const days = gh.calendar, ls = gh.streak.longestStart, le = gh.streak.longestEnd;
  const weeks = [];
  for (let w = 0; w < 52; w++) weeks.push(days.slice(w*7, w*7+7));

  let body = `<animate id="SK" attributeName="display" values="none" dur="14s" begin="14s;SK.end" repeatCount="indefinite"/>`;
  body += `<text x="${ax}" y="28" font-family="monospace" font-size="14" fill="${C[m].sub}">// contribuições — ${gh.streak.total} no total</text>`;

  weeks.forEach((week, wi) => {
    week.forEach((day, di) => {
      if (!day) return;
      const x = ax+wi*s, y = ay+di*s;
      const inS = day.date>=ls && day.date<=le;
      const lv = day.contributionCount===0?0:day.contributionCount<2?1:day.contributionCount<4?2:day.contributionCount<7?3:4;
      if (inS) {
        const d = Math.max(0,(new Date(day.date)-new Date(ls))/86400000)*0.015;
        body += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2" fill="${C[m].sq[4]}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.15s" begin="${1+d}s;SK.begin+${1+d}s" fill="freeze"/></rect>`;
      } else {
        body += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2" fill="${sqColor(lv,m)}"/>`;
      }
    });
  });

  const tx = ax + 52*s + 44;
  body += `
<text x="${tx}" y="${ay+16}" font-family="monospace" font-size="13" fill="${C[m].sub}">total</text>
<text x="${tx}" y="${ay+44}" font-family="monospace" font-size="30" fill="${C[m].text}" font-weight="bold">${gh.streak.total}</text>
<text x="${tx}" y="${ay+76}" font-family="monospace" font-size="13" fill="${C[m].sub}">streak mais longo</text>
<text x="${tx}" y="${ay+104}" font-family="monospace" font-size="30" fill="${C[m].sq[4]}" font-weight="bold">${gh.streak.longest} dias</text>
<text x="${tx}" y="${ay+128}" font-family="monospace" font-size="12" fill="${C[m].sub}">${gh.streak.longestStart} → ${gh.streak.longestEnd}</text>
<text x="${tx}" y="${ay+156}" font-family="monospace" font-size="13" fill="${C[m].sub}">streak atual</text>
<text x="${tx}" y="${ay+180}" font-family="monospace" font-size="24" fill="${C[m].text}" font-weight="bold">${gh.streak.current} dias</text>`;

  if (SAMPLE) body += `<text x="${ax}" y="${H-10}" font-family="monospace" font-size="11" fill="${C[m].sub}">Sample data</text>`;
  return wrap(W, H, body, m);
}

// ── Card 5: Project (half width) ──────────────────────────────────────────────
function cardProject(p, m) {
  const W = 630, H = 160;
  const lc = { Python:'#3572A5','C#':'#178600', JavaScript:'#f1e05a', HTML:'#e34c26', Java:'#b07219' };
  const dot = lc[p.language] || C[m].sq[3];
  const body = `
<text x="24" y="38" font-family="monospace" font-size="16" fill="${C[m].text}" font-weight="bold">${p.name}</text>
<text x="24" y="62" font-family="monospace" font-size="13" fill="${C[m].sub}">${p.description}</text>
<circle cx="24" cy="90" r="7" fill="${dot}"/>
<text x="38" y="95" font-family="monospace" font-size="13" fill="${C[m].sub}">${p.language}</text>
${p.tags.map((t,i)=>`<rect x="${110+i*96}" y="78" width="88" height="24" rx="4" fill="${C[m].border}"/><text x="${154+i*96}" y="94" font-family="monospace" font-size="12" fill="${C[m].sub}" text-anchor="middle">#${t}</text>`).join('')}
<text x="${W-20}" y="${H-16}" font-family="monospace" font-size="12" fill="${C[m].sq[3]}" text-anchor="end">↗ abrir</text>`;
  return wrap(W, H, body, m);
}

// ── Card 6: Link button ───────────────────────────────────────────────────────
function cardLink(label, icon, m) {
  const W = 300, H = 66;
  const body = `<rect x="1" y="1" width="${W-2}" height="${H-2}" rx="6" fill="${C[m].card}" stroke="${C[m].sq[3]}" stroke-width="1.5"/>
<text x="${W/2}" y="${H/2+6}" font-family="monospace" font-size="15" fill="${C[m].text}" text-anchor="middle" font-weight="bold">${icon} ${label}</text>`;
  return wrap(W, H, body, m);
}

// ── Card 7: Footer ────────────────────────────────────────────────────────────
function cardFooter(m) {
  const W = 1280, H = 82, sq = 11, gap = 2, s = sq+gap, n = 64, bx = 390, by = 42;
  let body = `<animate id="FT" attributeName="display" values="none" dur="12s" begin="12s;FT.end" repeatCount="indefinite"/>`;
  body += `<text x="40" y="30" font-family="monospace" font-size="14" fill="${C[m].sub}">$ git push origin main</text>`;
  for (let i = 0; i < n; i++) {
    const lv = Math.floor(i/n*4);
    body += `<rect x="${bx+i*s}" y="${by}" width="${sq}" height="${sq}" rx="2" fill="${C[m].sq[lv]}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.07s" begin="${0.4+i*0.038}s;FT.begin+${0.4+i*0.038}s" fill="freeze"/></rect>`;
  }
  body += `<text x="40" y="68" font-family="monospace" font-size="14" fill="${C[m].sq[3]}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.3s" begin="3.2s;FT.begin+3.2s" fill="freeze"/>Everything up-to-date ✓</text>`;
  return wrap(W, H, body, m);
}

// ── Render tudo ───────────────────────────────────────────────────────────────
const all = {};
for (const m of ['dark','light']) {
  all[`header-${m}`]   = cardHeader(m);
  all[`about-${m}`]    = cardAbout(m);
  all[`stats-${m}`]    = cardStats(m);
  all[`languages-${m}`]= cardLanguages(m);
  all[`streak-${m}`]   = cardStreak(m);
  cfg.projects.forEach((p,i) => { all[`project-${i}-${m}`] = cardProject(p,m); });
  all[`link-github-${m}`]   = cardLink('GitHub','◉',m);
  all[`link-site-${m}`]     = cardLink('Portfolio','◈',m);
  all[`link-linkedin-${m}`] = cardLink('LinkedIn','◆',m);
  all[`link-email-${m}`]    = cardLink('Email','✉',m);
  all[`footer-${m}`]   = cardFooter(m);
}

for (const [name, svg] of Object.entries(all))
  writeFileSync(join(cardsDir, `${name}.svg`), svg);
console.log(`Gerados ${Object.keys(all).length} SVGs${SAMPLE?' (sample data)':''}`);

// ── README ────────────────────────────────────────────────────────────────────
function pic(id, alt, w='100%') {
  return `<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${id}-dark.svg">\n  <img src="profile/cards/${id}-light.svg" alt="${alt}" width="${w}">\n</picture>`;
}
function picA(id, alt, url, w='49%') {
  return `<a href="${url}"><picture>\n    <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${id}-dark.svg">\n    <img src="profile/cards/${id}-light.svg" alt="${alt}" width="${w}">\n  </picture></a>`;
}

const readme = `<!-- Auto-generated — edite profile/config.json -->

${pic('header', cfg.fullName)}

${pic('about', 'About')}

<p>
${pic('stats','Stats','49%')}
${pic('languages','Languages','49%')}
</p>

${pic('streak', 'Streak')}

<p>
${cfg.projects.map((p,i) => picA(`project-${i}`, p.name, p.url)).join('\n')}
</p>

<p>
${picA('link-github','GitHub',cfg.links.github,'23%')}
${picA('link-site','Portfolio',cfg.links.site,'23%')}
${picA('link-linkedin','LinkedIn',cfg.links.linkedin||'#','23%')}
${picA('link-email','Email',cfg.links.email,'23%')}
</p>

${pic('footer', 'Footer')}
`;

writeFileSync(join(__dirname, '..', 'README.md'), readme);
console.log('README.md escrito');
