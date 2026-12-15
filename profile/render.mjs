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
    days.push({ date: d.toISOString().slice(0,10), contributionCount: Math.random()<0.4?0:Math.floor(Math.random()*8) });
  }
  return {
    stats: { commits: 247, prs: 18, issues: 32, stars: 14, repos: 12 },
    streak: { total: 681, current: 7, longest: 21, longestStart: '2024-11-01', longestEnd: '2024-11-21' },
    languages: [{ name:'C#',percent:35 },{ name:'Python',percent:30 },{ name:'Java',percent:15 },{ name:'JavaScript',percent:12 },{ name:'HTML',percent:8 }],
    calendar: days,
  };
}

const C = {
  dark: { card:'#140A0B', border:'#2E1A1C', text:'#FBF3EC', sub:'#A98F8B', sq:['#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E'], empty:'#1E0E0F' },
  light: { card:'#FBF3EC', border:'#EAD3CC', text:'#1E0B0C', sub:'#7A5E5A', sq:['#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10'], empty:'#F5EAE6' },
};

function sqColor(level, m) { return level===0 ? C[m].empty : C[m].sq[Math.min(level-1,4)]; }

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
  'V':[[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0]],
  'W':[[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,1,0,1],[1,1,0,1,1],[1,0,0,0,1],[1,0,0,0,1]],
  'X':[[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,1,0,1,0],[1,0,0,0,1],[1,0,0,0,1]],
  'Y':[[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  'Z':[[1,1,1,1,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  ' ':[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],
};

function wrap(w, h, body, m) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><rect width="${w}" height="${h}" rx="8" fill="${C[m].card}" stroke="${C[m].border}" stroke-width="1.5"/>${body}</svg>`;
}

// ── Header ────────────────────────────────────────────────────────────────────
function header(m) {
  const W=1280, H=420, sq=9, gap=2, s=sq+gap;
  const gW=40, gH=40, ax=36, ay=(H-gH*s)/2;
  let body = `<animate id="L" attributeName="display" values="none" dur="13s" begin="13s;L.end" repeatCount="indefinite"/>`;

  // avatar grid (placeholder face pattern)
  for (let r=0;r<gH;r++) for (let c=0;c<gW;c++) {
    const inFace = r>4&&r<35&&c>4&&c<35;
    const inHead = r>2&&r<37&&c>6&&c<33;
    const lv = !inHead?0:inFace?(Math.random()<0.15?0:Math.floor(Math.random()*3)+2):1;
    const delay = (r*gW+c)*0.002;
    body += `<rect x="${ax+c*s}" y="${ay+r*s}" width="${sq}" height="${sq}" rx="2" fill="${sqColor(lv,m)}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.2s" begin="${delay}s;L.begin+${delay}s" fill="freeze"/></rect>`;
  }

  // name
  const nx=ax+gW*s+48, ny=ay+16, nsq=10, ng=2, ns=nsq+ng;
  let cx=nx;
  for (const ch of cfg.name) {
    const g=F[ch]||F[' '];
    const cols=g[0].length;
    for (let r=0;r<7;r++) for (let c=0;c<cols;c++) if (g[r][c]) {
      const d=(cx-nx)/(ns*5)*0.12;
      body += `<rect x="${cx+c*ns}" y="${ny+r*ns}" width="${nsq}" height="${nsq}" rx="2" fill="${C[m].sq[4]}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.3s" begin="${1+d}s;L.begin+${1+d}s" fill="freeze"/></rect>`;
    }
    cx+=cols*ns+ng*2;
  }

  const ty=ny+7*ns+28;
  body += `<text x="${nx}" y="${ty}" font-family="monospace" font-size="20" fill="${C[m].text}" font-weight="600">${cfg.role}</text>`;
  body += `<text x="${nx}" y="${ty+30}" font-family="monospace" font-size="14" fill="${C[m].sub}">📍 ${cfg.location}  •  github.com/${cfg.username}</text>`;
  if (SAMPLE) body += `<text x="${W-110}" y="${H-14}" font-family="monospace" font-size="11" fill="${C[m].sub}">Sample data</text>`;
  return wrap(W,H,body,m);
}

// ── About ─────────────────────────────────────────────────────────────────────
function about(m) {
  const W=1280, H=300;
  const hashes = cfg.about.map(l=>Math.abs(l.split('').reduce((a,c)=>((a<<5)-a)+c.charCodeAt(0),0)).toString(16).slice(0,7));
  const dates = ['2026-12-10','2026-11-28','2026-10-15','2024-08-01'];
  let body = `<animate id="A" attributeName="display" values="none" dur="14s" begin="14s;A.end" repeatCount="indefinite"/>`;
  body += `<text x="40" y="38" font-family="monospace" font-size="13" fill="${C[m].sub}">$ git log --oneline --graph</text>`;
  cfg.about.forEach((line,i) => {
    const y=70+i*52, d=i*0.4, head=i===0;
    body += `<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.3s" begin="${0.3+d}s;A.begin+${0.3+d}s" fill="freeze"/>
<text x="40" y="${y}" font-family="monospace" font-size="13" fill="${C[m].sq[2]}">│</text>
<text x="52" y="${y}" font-family="monospace" font-size="13" fill="${C[m].sq[3]}">◉</text>
<text x="68" y="${y}" font-family="monospace" font-size="13" fill="${C[m].sq[2]}">${hashes[i]}</text>
${head?`<text x="130" y="${y}" font-family="monospace" font-size="12" fill="${C[m].sq[4]}">(HEAD → main)</text>`:''}
<text x="${head?290:130}" y="${y}" font-family="monospace" font-size="13" fill="${C[m].text}">${line}</text>
<text x="${W-150}" y="${y}" font-family="monospace" font-size="12" fill="${C[m].sub}">${dates[i]}</text>
</g>`;
  });
  return wrap(W,H,body,m);
}

// ── Stack ─────────────────────────────────────────────────────────────────────
function stack(m) {
  const W=1280, H=260, tW=110, tH=90, gx=38, gy=16, cols=8;
  const sx=(W-cols*(tW+gx)+gx)/2;
  const labels = { csharp:'C#', dotnet:'.NET', sqlserver:'SQL Server', visualstudiocode:'VS Code', visualstudio:'VS', postgresql:'Postgres' };
  let body = `<animate id="S" attributeName="display" values="none" dur="13s" begin="13s;S.end" repeatCount="indefinite"/>`;
  body += `<text x="40" y="32" font-family="monospace" font-size="13" fill="${C[m].sub}">// stack</text>`;
  cfg.stack.forEach((tool,i) => {
    const col=i%cols, row=Math.floor(i/cols);
    const x=sx+col*(tW+gx), y=46+row*(tH+gy), d=i*0.1;
    const label = labels[tool] || tool.charAt(0).toUpperCase()+tool.slice(1);
    body += `<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.2s" begin="${0.2+d}s;S.begin+${0.2+d}s" fill="freeze"/>
<rect x="${x}" y="${y}" width="${tW}" height="${tH}" rx="6" fill="${C[m].card}" stroke="${C[m].border}" stroke-width="1.5"/>
<text x="${x+tW/2}" y="${y+42}" font-family="monospace" font-size="24" text-anchor="middle" fill="${C[m].sq[3]}">■</text>
<text x="${x+tW/2}" y="${y+65}" font-family="monospace" font-size="10" text-anchor="middle" fill="${C[m].sub}">${label}</text>
</g>`;
  });
  return wrap(W,H,body,m);
}

// ── Stats ─────────────────────────────────────────────────────────────────────
function stats(m) {
  const W=630, H=300;
  const items = [['commits',gh.stats.commits],['PRs',gh.stats.prs],['issues',gh.stats.issues],['stars',gh.stats.stars],['repos',gh.stats.repos]];
  const maxV = Math.max(...items.map(x=>x[1]));
  const bW=56, maxH=170, sx=(W-items.length*(bW+28)+28)/2;
  let body = `<animate id="ST" attributeName="display" values="none" dur="13s" begin="13s;ST.end" repeatCount="indefinite"/>`;
  body += `<text x="20" y="28" font-family="monospace" font-size="13" fill="${C[m].sub}">${SAMPLE?'// sample data':'// stats'}</text>`;
  items.forEach(([label,val],i) => {
    const x=sx+i*(bW+28), h=Math.max(8,Math.round((Math.log(val+1)/Math.log(maxV+1))*maxH));
    const y=50+maxH-h, sqH=10, sqG=2, nb=Math.floor(h/(sqH+sqG)), d=i*0.15;
    for (let b=0;b<nb;b++) {
      const by=y+h-(b+1)*(sqH+sqG), lv=b<2?2:b<nb*0.6?3:4;
      body += `<rect x="${x}" y="${by}" width="${bW}" height="${sqH}" rx="2" fill="${C[m].sq[lv]}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.1s" begin="${0.5+d+b*0.04}s;ST.begin+${0.5+d+b*0.04}s" fill="freeze"/></rect>`;
    }
    body += `<text x="${x+bW/2}" y="${y-6}" font-family="monospace" font-size="13" text-anchor="middle" fill="${C[m].text}" font-weight="bold">${val}</text>`;
    body += `<text x="${x+bW/2}" y="${50+maxH+20}" font-family="monospace" font-size="11" text-anchor="middle" fill="${C[m].sub}">${label}</text>`;
  });
  if (SAMPLE) body += `<text x="${W-110}" y="${H-10}" font-family="monospace" font-size="11" fill="${C[m].sub}">Sample data</text>`;
  return wrap(W,H,body,m);
}

// ── Languages ─────────────────────────────────────────────────────────────────
function languages(m) {
  const W=630, H=300, sq=20, gap=4, s=sq+gap, cols=10;
  const ax=28, ay=50;
  const lc=['#E1141A','#FF5A5E','#9A1218','#F08A80','#E8A87C','#5A0D12','#A98F8B','#FBF3EC'];
  const langs=gh.languages;
  const squares=[];
  for (const lang of langs) for (let i=0;i<lang.percent;i++) squares.push(lang);
  while (squares.length<100) squares.push(null);
  let body = `<animate id="LG" attributeName="display" values="none" dur="13s" begin="13s;LG.end" repeatCount="indefinite"/>`;
  body += `<text x="20" y="32" font-family="monospace" font-size="13" fill="${C[m].sub}">${SAMPLE?'// sample data':'// languages'}</text>`;
  squares.forEach((lang,i) => {
    const col=i%cols, row=Math.floor(i/cols);
    const x=ax+col*s, y=ay+row*s;
    const idx=lang?langs.indexOf(lang):-1;
    const fill=idx>=0?lc[idx%lc.length]:C[m].empty;
    const d=i*0.012;
    body += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="3" fill="${fill}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.1s" begin="${0.1+d}s;LG.begin+${0.1+d}s" fill="freeze"/></rect>`;
  });
  langs.slice(0,5).forEach((lang,i) => {
    const lx=ax+i*110, ly=ay+10*s+20;
    body += `<rect x="${lx}" y="${ly}" width="10" height="10" rx="2" fill="${lc[i]}"/><text x="${lx+14}" y="${ly+9}" font-family="monospace" font-size="11" fill="${C[m].sub}">${lang.name} ${lang.percent}%</text>`;
  });
  return wrap(W,H,body,m);
}

// ── Streak ───────────────────────────────────────────────────────────────────
function streak(m) {
  const W=1280, H=260, sq=10, gap=2, s=sq+gap, ax=36, ay=46;
  const days=gh.calendar, ls=gh.streak.longestStart, le=gh.streak.longestEnd;
  const weeks=[];
  for (let w=0;w<52;w++) weeks.push(days.slice(w*7,w*7+7));
  let body = `<animate id="SK" attributeName="display" values="none" dur="14s" begin="14s;SK.end" repeatCount="indefinite"/>`;
  body += `<text x="${ax}" y="32" font-family="monospace" font-size="13" fill="${C[m].sub}">// contribution streak — ${gh.streak.total} total</text>`;
  weeks.forEach((week,wi) => {
    week.forEach((day,di) => {
      if (!day) return;
      const x=ax+wi*s, y=ay+di*s;
      const inS=day.date>=ls&&day.date<=le;
      const lv=day.contributionCount===0?0:day.contributionCount<2?1:day.contributionCount<4?2:day.contributionCount<7?3:4;
      if (inS) {
        const d=Math.max(0,(new Date(day.date)-new Date(ls))/86400000)*0.015;
        body += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2" fill="${C[m].sq[4]}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.15s" begin="${1+d}s;SK.begin+${1+d}s" fill="freeze"/></rect>`;
      } else {
        body += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2" fill="${sqColor(lv,m)}"/>`;
      }
    });
  });
  const tx=ax+52*s+36;
  body += `
<text x="${tx}" y="${ay+16}" font-family="monospace" font-size="12" fill="${C[m].sub}">total</text>
<text x="${tx}" y="${ay+40}" font-family="monospace" font-size="26" fill="${C[m].text}" font-weight="bold">${gh.streak.total}</text>
<text x="${tx}" y="${ay+72}" font-family="monospace" font-size="12" fill="${C[m].sub}">longest streak</text>
<text x="${tx}" y="${ay+96}" font-family="monospace" font-size="26" fill="${C[m].sq[4]}" font-weight="bold">${gh.streak.longest} days</text>
<text x="${tx}" y="${ay+120}" font-family="monospace" font-size="11" fill="${C[m].sub}">${gh.streak.longestStart} → ${gh.streak.longestEnd}</text>
<text x="${tx}" y="${ay+148}" font-family="monospace" font-size="12" fill="${C[m].sub}">current streak</text>
<text x="${tx}" y="${ay+172}" font-family="monospace" font-size="22" fill="${C[m].text}" font-weight="bold">${gh.streak.current} days</text>`;
  if (SAMPLE) body += `<text x="${ax}" y="${H-10}" font-family="monospace" font-size="11" fill="${C[m].sub}">Sample data</text>`;
  return wrap(W,H,body,m);
}

// ── Project ───────────────────────────────────────────────────────────────────
function project(p, m) {
  const W=630, H=150;
  const lc={Python:'#3572A5','C#':'#178600',JavaScript:'#f1e05a',HTML:'#e34c26',Java:'#b07219',SQL:'#e38c00'};
  const dot=lc[p.language]||C[m].sq[3];
  const body=`
<text x="22" y="36" font-family="monospace" font-size="15" fill="${C[m].text}" font-weight="bold">${p.name}</text>
<text x="22" y="58" font-family="monospace" font-size="12" fill="${C[m].sub}">${p.description}</text>
<circle cx="22" cy="84" r="6" fill="${dot}"/>
<text x="34" y="89" font-family="monospace" font-size="12" fill="${C[m].sub}">${p.language}</text>
${p.tags.map((t,i)=>`<rect x="${100+i*90}" y="74" width="82" height="22" rx="4" fill="${C[m].border}"/><text x="${141+i*90}" y="89" font-family="monospace" font-size="11" fill="${C[m].sub}" text-anchor="middle">#${t}</text>`).join('')}
<text x="${W-18}" y="${H-14}" font-family="monospace" font-size="11" fill="${C[m].sq[3]}" text-anchor="end">↗ open</text>`;
  return wrap(W,H,body,m);
}

// ── Link button ───────────────────────────────────────────────────────────────
function linkBtn(label, icon, m) {
  const W=300, H=66;
  const body=`<rect x="1" y="1" width="${W-2}" height="${H-2}" rx="6" fill="${C[m].card}" stroke="${C[m].sq[3]}" stroke-width="1.5"/>
<text x="${W/2}" y="${H/2+6}" font-family="monospace" font-size="14" fill="${C[m].text}" text-anchor="middle" font-weight="bold">${icon} ${label}</text>`;
  return wrap(W,H,body,m);
}

// ── Footer ────────────────────────────────────────────────────────────────────
function footer(m) {
  const W=1280, H=86, sq=10, gap=2, s=sq+gap, n=62, bx=400, by=44;
  let body = `<animate id="FT" attributeName="display" values="none" dur="12s" begin="12s;FT.end" repeatCount="indefinite"/>`;
  body += `<text x="36" y="34" font-family="monospace" font-size="13" fill="${C[m].sub}">$ git push origin main</text>`;
  for (let i=0;i<n;i++) {
    const lv=Math.floor(i/n*4);
    body += `<rect x="${bx+i*s}" y="${by}" width="${sq}" height="${sq}" rx="2" fill="${C[m].sq[lv]}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.08s" begin="${0.4+i*0.04}s;FT.begin+${0.4+i*0.04}s" fill="freeze"/></rect>`;
  }
  body += `<text x="36" y="70" font-family="monospace" font-size="13" fill="${C[m].sq[3]}" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.3s" begin="3.2s;FT.begin+3.2s" fill="freeze"/>Everything up-to-date ✓</text>`;
  return wrap(W,H,body,m);
}

// ── Write all cards ───────────────────────────────────────────────────────────
const all = {};
for (const m of ['dark','light']) {
  all[`header-${m}`]=header(m);
  all[`about-${m}`]=about(m);
  all[`stack-${m}`]=stack(m);
  all[`stats-${m}`]=stats(m);
  all[`languages-${m}`]=languages(m);
  all[`streak-${m}`]=streak(m);
  cfg.projects.forEach((p,i)=>{ all[`project-${i}-${m}`]=project(p,m); });
  all[`link-github-${m}`]=linkBtn('GitHub','◉',m);
  all[`link-site-${m}`]=linkBtn('Portfolio','◈',m);
  all[`link-linkedin-${m}`]=linkBtn('LinkedIn','◆',m);
  all[`link-email-${m}`]=linkBtn('Email','✉',m);
  all[`footer-${m}`]=footer(m);
}
for (const [name,svg] of Object.entries(all))
  writeFileSync(join(cardsDir,`${name}.svg`),svg);
console.log(`Generated ${Object.keys(all).length} SVGs${SAMPLE?' (sample data)':''}`);

// ── README ────────────────────────────────────────────────────────────────────
function pic(id,alt,w='100%') {
  return `<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${id}-dark.svg">\n  <img src="profile/cards/${id}-light.svg" alt="${alt}" width="${w}">\n</picture>`;
}
function picLink(id,alt,url,w='23%') {
  return `<a href="${url}">${pic(id,alt,w)}</a>`;
}

const readme = `<!-- Auto-generated — edit profile/config.json, not this file -->

${pic('header',cfg.fullName)}

${pic('about','About')}

${pic('stack','Stack')}

<p>
${pic('stats','Stats','49%')}
${pic('languages','Languages','49%')}
</p>

${pic('streak','Streak')}

<p>
${cfg.projects.map((p,i)=>`<a href="${p.url}">${pic(`project-${i}`,p.name,'49%')}</a>`).join('\n')}
</p>

<p>
${picLink('link-github','GitHub',cfg.links.github)}
${picLink('link-site','Portfolio',cfg.links.site)}
${picLink('link-linkedin','LinkedIn',cfg.links.linkedin||'#')}
${picLink('link-email','Email',cfg.links.email)}
</p>

${pic('footer','Footer')}
`;

writeFileSync(join(__dirname,'..','README.md'),readme);
console.log('README.md written');
