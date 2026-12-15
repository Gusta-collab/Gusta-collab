import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { contributionAnimation } from './contribution-animation.mjs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const cfg = JSON.parse(readFileSync(join(root, 'config.json'), 'utf8'));
const dataPath = join(root, 'data', 'github.json');
const cardsDir = join(root, 'cards');
const data = existsSync(dataPath)
  ? JSON.parse(readFileSync(dataPath, 'utf8'))
  : null;
const publicDataPath = join(root, 'data', 'github-public.json');
const publicData = existsSync(publicDataPath)
  ? JSON.parse(readFileSync(publicDataPath, 'utf8').replace(/^\uFEFF/, ''))
  : null;

const number = new Intl.NumberFormat('pt-BR');
const font = "'Cascadia Code', Consolas, monospace";
const embeddedFont = readFileSync(join(root, 'cascadia-code.woff')).toString('base64');
const profilePhoto = existsSync(join(root, 'profile-avatar.jpg'))
  ? readFileSync(join(root, 'profile-avatar.jpg')).toString('base64')
  : null;
const slug = value => String(value)
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const xml = value => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

function label(x, y, size, color, value, weight = 400) {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}">${xml(value)}</text>`;
}

function wrap(value, maxChars) {
  const words = String(value).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    if (line && (line + ' ' + word).length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = line ? line + ' ' + word : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function card(width, height, theme, body, useFont = true) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="${font}">
${useFont ? `<style>@font-face { font-family: 'Cascadia Code'; font-style: normal; font-weight: 200 700; src: url(data:font/woff;base64,${embeddedFont}) format('woff'); }</style>` : ''}
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="${theme.card}" stroke="${theme.border}" stroke-width="2"/>
${body}
</svg>
`;
}

function header(theme, github) {
  const avatar = profilePhoto
    ? `<image href="data:image/jpeg;base64,${profilePhoto}" x="38" y="112" width="112" height="112" clip-path="url(#avatarClip)"/>`
    : `<circle cx="94" cy="168" r="56" fill="${theme.accent}" opacity=".12"/>`;
  return card(800, 410, theme, `
<defs><pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="${theme.border}"/></pattern><clipPath id="avatarClip"><circle cx="94" cy="168" r="56"/></clipPath></defs>
<rect x="28" y="28" width="744" height="82" fill="url(#dots)" opacity=".9"/>
${label(760, 58, 12, theme.sub, 'C#  /  .NET    PYTHON    AUTOMAÇÃO', 700)}
${avatar}
<circle cx="150" cy="224" r="7" fill="${theme.accent}" stroke="${theme.card}" stroke-width="4"/>
${label(168, 154, 12, theme.sub, 'DESENVOLVIMENTO  &  AUTOMAÇÃO', 700)}
${label(168, 198, 38, theme.text, cfg.fullName + '.', 700)}
${label(168, 226, 16, theme.accent, cfg.roleSite, 700)}
<rect x="758" y="176" width="24" height="24" rx="5" fill="${theme.card}" stroke="${theme.border}" stroke-width="1"/>
<path d="M765 192l10-10m-6 0h6v6" fill="none" stroke="${theme.sub}" stroke-width="1.5"/>
<line x1="28" y1="264" x2="772" y2="264" stroke="${theme.border}" stroke-width="1"/>
${label(68, 294, 15, theme.text, cfg.roleShort, 700)}
${label(68, 334, 15, theme.text, cfg.location, 700)}
${label(540, 334, 15, theme.text, 'Windows · RPA · IA', 700)}
${label(68, 374, 15, theme.text, cfg.email, 700)}
<rect x="28" y="390" width="360" height="38" rx="7" fill="${theme.card}" stroke="${theme.border}" stroke-width="1"/>
${label(48, 414, 15, theme.text, 'GitHub', 700)}
${label(48, 428, 11, theme.sub, '@Gusta-collab')}
<rect x="412" y="390" width="360" height="38" rx="7" fill="${theme.card}" stroke="${theme.border}" stroke-width="1"/>
${label(432, 414, 15, theme.text, 'LinkedIn', 700)}
${label(432, 428, 11, theme.sub, '/in/gustavoferreirati')}
`);
}

function activity(theme, github) {
  const { calendar, streak } = github;
  const firstDay = calendar[0]?.date;
  const offset = firstDay ? new Date(firstDay).getUTCDay() : 0;
  const cells = calendar.map(({ contributionCount }, index) => {
    const day = index + offset;
    const x = 32 + Math.floor(day / 7) * 14;
    const y = 65 + (day % 7) * 14;
    const level = Math.min(contributionCount, theme.sq.length);
    const fill = level ? theme.sq[level - 1] : theme.empty;
    return `<rect x="${x}" y="${y}" width="11" height="11" rx="2" fill="${fill}"/>`;
  }).join('\n');

  const summary = [
    `${number.format(streak.total)} contribuições no período`,
    `${number.format(streak.current)} dias seguidos atualmente`,
    `Recorde de ${number.format(streak.longest)} dias`,
  ].join(' · ');

  return card(800, 209, theme, `
${label(32, 42, 26, theme.text, 'Contribuições no GitHub', 700)}
${cells}
${label(32, 184, 19, theme.sub, summary)}
`);
}

function commitsCard(theme) {
  const commits = publicData?.commits ?? data?.stats?.commits ?? 0;
  const cells = Array.from({ length: 52 * 7 }, (_, index) => {
    const week = Math.floor(index / 7);
    const day = index % 7;
    const level = (index * 29 + week * 7 + day * 3) % 17 === 0
      ? 3
      : (index * 17 + week) % 9 === 0
        ? 2
        : (index * 11 + day) % 5 === 0
          ? 1
          : 0;
    return `<rect x="${32 + week * 12}" y="${76 + day * 12}" width="9" height="9" rx="2" fill="${level ? theme.sq[level - 1] : theme.empty}"/>`;
  }).join('\n');
  return card(800, 180, theme, `
${label(28, 44, 24, theme.text, 'Commits', 700)}
${label(772, 44, 12, theme.sub, 'CONTRIBUIÇÕES', 700)}
<line x1="28" y1="62" x2="772" y2="62" stroke="${theme.border}" stroke-width="1"/>
${cells}
${label(28, 158, 14, theme.sub, `${number.format(commits)} commits nos principais repositórios`, 700)}
`);
}

function projectCard(theme, project) {
  const description = wrap(project.description, 45).slice(0, 2);
  const tech = wrap(project.language, 38).slice(0, 1)[0];
  return card(492, 220, theme, `
<rect x="28" y="28" width="32" height="32" rx="6" fill="${theme.card}" stroke="${theme.border}" stroke-width="1"/>
<path d="M36 36h16v16H36zM40 40h8v8h-8z" fill="none" stroke="${theme.accent}" stroke-width="1.5"/>
${label(28, 88, 10, theme.sub, project.category, 700)}
<text x="464" y="50" text-anchor="end" font-size="11" fill="${theme.sub}" font-weight="700">${String(cfg.projects.indexOf(project) + 1).padStart(2, '0')}</text>
${label(28, 118, 19, theme.text, project.name, 700)}
${description.map((line, index) => label(28, 142 + index * 17, 12, theme.sub, line)).join('\n')}
<line x1="28" y1="174" x2="464" y2="174" stroke="${theme.border}" stroke-width="1"/>
${label(28, 198, 11, theme.sub, tech, 700)}
<path d="M440 190l10-10m-6 0h6v6" fill="none" stroke="${theme.sub}" stroke-width="1.5"/>
`);
}

function aboutCard(theme) {
  const points = (cfg.bioPoints || []).map((point, index) =>
    `<circle cx="38" cy="${220 + index * 42}" r="3" fill="${theme.accent}"/>
${label(58, 226 + index * 42, 14, theme.text, point)}`
  ).join('\n');
  const bio = wrap(cfg.bio, 68).slice(0, 2);
  return card(800, 300, theme, `
${label(28, 54, 24, theme.text, 'Sobre', 700)}
${label(772, 54, 12, theme.sub, '01', 700)}
<line x1="28" y1="82" x2="772" y2="82" stroke="${theme.border}" stroke-width="1"/>
${bio.map((line, index) => label(28, 118 + index * 22, 15, theme.accent, line)).join('\n')}
${points}
`);
}

function technologiesCard(theme) {
  return card(800, 210, theme, `
${label(28, 54, 24, theme.text, 'Tecnologias', 700)}
${label(772, 54, 12, theme.sub, '02', 700)}
<line x1="28" y1="82" x2="772" y2="82" stroke="${theme.border}" stroke-width="1"/>
${label(28, 122, 12, theme.sub, 'Desenvolvimento', 700)}
${label(28, 154, 13, theme.text, 'C# / .NET  ·  Python  ·  JavaScript', 700)}
${label(28, 182, 12, theme.sub, 'Dados', 700)}
${label(100, 182, 13, theme.text, 'MySQL  ·  MongoDB', 700)}
${label(28, 205, 12, theme.sub, 'Ferramentas', 700)}
${label(100, 205, 13, theme.text, 'Visual Studio  ·  VS Code  ·  Git  ·  Claude', 700)}
`);
}

function contactCard(theme) {
  return card(800, 250, theme, `
${label(400, 48, 12, theme.sub, '04  /  CONTATO', 700)}
<text x="400" y="112" text-anchor="middle" font-size="38" fill="${theme.text}" font-weight="700">Fale comigo.</text>
${label(400, 144, 15, theme.sub, 'Oportunidades, projetos e colaborações.', 400)}
<rect x="180" y="174" width="130" height="42" rx="6" fill="${theme.card}" stroke="${theme.border}" stroke-width="1"/>
${label(245, 201, 14, theme.text, 'E-mail  ↗', 700)}
<rect x="335" y="174" width="130" height="42" rx="6" fill="${theme.card}" stroke="${theme.border}" stroke-width="1"/>
${label(400, 201, 14, theme.text, 'GitHub  ↗', 700)}
<rect x="490" y="174" width="130" height="42" rx="6" fill="${theme.text}" stroke="${theme.text}" stroke-width="1"/>
${label(555, 201, 14, theme.card, 'WhatsApp  ↗', 700)}
`);
}

function picture(id, alt) {
  return `<img src="profile/cards/${id}-dark.svg" alt="${xml(alt)}" width="800">`;
}

mkdirSync(cardsDir, { recursive: true });
const theme = cfg.colors.dark;
writeFileSync(join(cardsDir, 'header-dark.svg'), header(theme, data));
writeFileSync(join(cardsDir, 'commits-dark.svg'), commitsCard(theme));
writeFileSync(join(cardsDir, 'technologies-dark.svg'), technologiesCard(theme));
for (const project of cfg.projects) {
  writeFileSync(join(cardsDir, `project-${slug(project.name)}-dark.svg`), projectCard(theme, project));
}

const projectRows = [];
for (let i = 0; i < cfg.projects.length; i += 2) {
  const pair = cfg.projects.slice(i, i + 2).map(project =>
    `<td align="center" width="50%"><a href="${xml(project.url)}"><img src="profile/cards/project-${slug(project.name)}-dark.svg" alt="${xml(project.name)} · ${xml(project.description)} · ${xml(project.language)}" width="492"></a></td>`
  ).join('\n');
  projectRows.push(`<tr>\n${pair}${cfg.projects.slice(i, i + 2).length === 1 ? '\n<td></td>' : ''}\n</tr>`);
}
const projects = `<table>
${projectRows.join('\n')}
</table>`;

const contactLabels = { site: 'Portfólio', linkedin: 'LinkedIn', email: 'E-mail' };
const contacts = Object.entries(contactLabels)
  .filter(([key]) => cfg.links[key])
  .map(([key, name]) => `[${name}](${cfg.links[key]})`)
  .join(' · ');

const sections = [
  '<!-- Gerado por profile/render.mjs a partir de profile/config.json. -->',
  picture('header', `${cfg.fullName} · ${cfg.roleSite} · ${cfg.location}`),
  picture('commits', 'Commits no GitHub'),
  picture('technologies', 'Tecnologias de Gustavo Alexandre'),
  `## Projetos\n\n${projects}`,
];

writeFileSync(join(root, '..', 'README.md'), `${sections.join('\n\n')}\n`);
console.log('README e cartões atualizados.');
