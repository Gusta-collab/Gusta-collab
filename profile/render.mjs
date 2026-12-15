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

const number = new Intl.NumberFormat('pt-BR');
const font = "'Cascadia Code', Consolas, monospace";
const embeddedFont = readFileSync(join(root, 'cascadia-code.woff')).toString('base64');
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

function header(theme) {
  return card(1000, 260, theme, `
${label(760, 38, 14, theme.sub, 'C#  /  .NET    PYTHON    AUTOMAÇÃO', 700)}
<circle cx="86" cy="105" r="43" fill="#151c2b" stroke="${theme.border}" stroke-width="2"/>
<circle cx="86" cy="105" r="35" fill="${theme.accent}" opacity=".12"/>
${label(86, 119, 38, theme.text, 'GA', 700)}
<text x="86" y="105" text-anchor="middle"/>
${label(158, 88, 15, theme.accent, 'DESENVOLVIMENTO  &  AUTOMAÇÃO', 700)}
${label(158, 135, 48, theme.text, cfg.fullName + '.', 700)}
${label(158, 174, 22, theme.accent, cfg.role, 700)}
<rect x="958" y="120" width="28" height="28" rx="6" fill="#111827" stroke="${theme.border}" stroke-width="1"/>
<path d="M966 140l12-12m-8 0h8v8" fill="none" stroke="${theme.sub}" stroke-width="2"/>
<line x1="28" y1="210" x2="972" y2="210" stroke="${theme.border}" stroke-width="1" opacity=".7"/>
<circle cx="48" cy="239" r="9" fill="none" stroke="${theme.sub}" stroke-width="1.5"/>
<rect x="44" y="236" width="8" height="7" rx="1" fill="none" stroke="${theme.sub}" stroke-width="1.5"/>
${label(74, 245, 18, theme.text, cfg.roleShort, 700)}
<circle cx="328" cy="239" r="10" fill="none" stroke="${theme.sub}" stroke-width="1.5"/>
${label(348, 245, 18, theme.text, cfg.location, 700)}
${label(728, 245, 18, theme.text, 'Windows · RPA · IA', 700)}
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

function projectCard(theme, project) {
  const description = wrap(project.description, 49).slice(0, 2);
  return card(492, 160, theme, `
<rect x="28" y="28" width="32" height="32" rx="7" fill="${theme.accent}" opacity=".12"/>
<path d="M36 36h16v16H36zM40 40h8v8h-8z" fill="none" stroke="${theme.accent}" stroke-width="2"/>
${label(76, 50, 23, theme.text, project.name, 700)}
<text x="464" y="50" text-anchor="end" font-size="14" fill="${theme.sub}" font-weight="700">${xml(project.language)}</text>
${description.map((line, index) => label(28, 82 + index * 20, 15, theme.sub, line)).join('\n')}
<line x1="28" y1="112" x2="464" y2="112" stroke="${theme.border}" stroke-width="1" opacity=".55"/>
${label(28, 140, 14, theme.accent, 'VER NO GITHUB', 700)}
<path d="M440 132l12-12m-7 0h7v7" fill="none" stroke="${theme.sub}" stroke-width="1.5"/>
`);
}

function aboutCard(theme) {
  const points = (cfg.bioPoints || []).map((point, index) =>
    `<circle cx="38" cy="${222 + index * 48}" r="3" fill="${theme.accent}"/>
${label(58, 228 + index * 48, 17, theme.text, point)}`
  ).join('\n');
  const bio = wrap(cfg.bio, 68).slice(0, 2);
  return card(1000, 350, theme, `
${label(28, 54, 30, theme.text, 'Sobre', 700)}
${label(948, 54, 16, theme.sub, '01', 700)}
<line x1="28" y1="82" x2="972" y2="82" stroke="${theme.border}" stroke-width="1" opacity=".6"/>
${bio.map((line, index) => label(28, 118 + index * 24, 17, theme.accent, line)).join('\n')}
${points}
`);
}

function contactCard(theme) {
  return card(1000, 260, theme, `
${label(500, 52, 14, theme.sub, '04  /  CONTATO', 700)}
<text x="500" y="112" text-anchor="middle" font-size="42" fill="${theme.text}" font-weight="700">Fale comigo.</text>
${label(500, 148, 17, theme.sub, 'Oportunidades, projetos e colaborações.', 400)}
<rect x="320" y="178" width="175" height="46" rx="7" fill="#111827" stroke="${theme.border}" stroke-width="1"/>
${label(408, 208, 16, theme.text, 'E-mail  ↗', 700)}
<rect x="505" y="178" width="175" height="46" rx="7" fill="#111827" stroke="${theme.border}" stroke-width="1"/>
${label(593, 208, 16, theme.text, 'GitHub  ↗', 700)}
`);
}

function picture(id, alt) {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${id}-dark.svg">
  <img src="profile/cards/${id}-light.svg" alt="${xml(alt)}" width="800">
</picture>`;
}

mkdirSync(cardsDir, { recursive: true });
for (const mode of ['light', 'dark']) {
  const theme = cfg.colors[mode];
  writeFileSync(join(cardsDir, `header-${mode}.svg`), header(theme));
  writeFileSync(join(cardsDir, `about-${mode}.svg`), aboutCard(theme));
  writeFileSync(join(cardsDir, `contact-${mode}.svg`), contactCard(theme));
  writeFileSync(join(cardsDir, `commits-${mode}.svg`), card(800, 160, theme,
    contributionAnimation(cfg.username, theme, data?.calendar), false));
  for (const project of cfg.projects) {
    writeFileSync(join(cardsDir, `project-${project.name}-${mode}.svg`), projectCard(theme, project));
  }
  if (data) writeFileSync(join(cardsDir, `streak-${mode}.svg`), activity(theme, data));
}

const projectRows = [];
for (let i = 0; i < cfg.projects.length; i += 2) {
  const pair = cfg.projects.slice(i, i + 2).map(project =>
    `<td align="center" width="50%"><a href="${xml(project.url)}"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/project-${project.name}-dark.svg">
  <img src="profile/cards/project-${project.name}-light.svg" alt="${xml(project.name)} · ${xml(project.description)} · ${xml(project.language)}" width="492">
</picture></a></td>`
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
  picture('header', `${cfg.fullName} · ${cfg.role} · ${cfg.location}`),
  picture('about', 'Sobre Gustavo Alexandre'),
  `## Projetos\n\n${projects}`,
  picture('commits', 'Animação de contribuições formando ' + cfg.username),
];
if (data) {
  const { stats, streak, languages } = data;
  sections.push(
    picture('streak', `Contribuições no GitHub: ${number.format(streak.total)} no período, ${streak.current} dias seguidos atualmente e recorde de ${streak.longest} dias.`),
    `**GitHub** · ${number.format(stats.commits)} commits · ${number.format(stats.prs)} pull requests · ${number.format(stats.issues)} issues · ${number.format(stats.stars)} estrelas · ${number.format(stats.repos)} repositórios`,
  );
  if (languages.length) {
    sections.push(`**Linguagens** · ${languages.map(({ name, percent }) => `${name} ${percent}%`).join(' · ')}`);
  }
}
if (contacts) {
  sections.push(
    `<a href="${xml(cfg.links.email)}">${picture('contact', 'Fale comigo')}</a>`,
    `**Contato** · ${contacts}`,
  );
}

writeFileSync(join(root, '..', 'README.md'), `${sections.join('\n\n')}\n`);
console.log('README e cartões atualizados.');
