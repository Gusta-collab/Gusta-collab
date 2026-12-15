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

function card(width, height, theme, body, useFont = true) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="${font}">
${useFont ? `<style>@font-face { font-family: 'Cascadia Code'; font-style: normal; font-weight: 200 700; src: url(data:font/woff;base64,${embeddedFont}) format('woff'); }</style>` : ''}
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="${theme.card}" stroke="${theme.border}" stroke-width="2"/>
${body}
</svg>
`;
}

function header(theme) {
  return card(800, 168, theme, `
<rect x="28" y="32" width="5" height="104" rx="2.5" fill="${theme.accent}"/>
${label(53, 77, 44, theme.text, cfg.fullName, 700)}
${label(54, 112, 24, theme.accent, cfg.role, 600)}
${label(54, 140, 17, theme.sub, cfg.location)}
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
  return card(800, 87, theme, `
${label(26, 35, 22, theme.accent, project.name, 700)}
<text x="774" y="35" text-anchor="end" font-size="15" fill="${theme.sub}">${xml(project.language)}</text>
${label(26, 63, 16, theme.text, project.description)}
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
  writeFileSync(join(cardsDir, `commits-${mode}.svg`), card(800, 160, theme,
    contributionAnimation(cfg.username, theme, data?.calendar), false));
  for (const project of cfg.projects) {
    writeFileSync(join(cardsDir, `project-${project.name}-${mode}.svg`), projectCard(theme, project));
  }
  if (data) writeFileSync(join(cardsDir, `streak-${mode}.svg`), activity(theme, data));
}

const projects = cfg.projects.map(project =>
  `<a href="${xml(project.url)}">${picture(`project-${project.name}`, `${project.name} · ${project.description} · ${project.language}`)}</a>`
).join('\n\n');

const contactLabels = { site: 'Portfólio', linkedin: 'LinkedIn', email: 'E-mail' };
const contacts = Object.entries(contactLabels)
  .filter(([key]) => cfg.links[key])
  .map(([key, name]) => `[${name}](${cfg.links[key]})`)
  .join(' · ');

const sections = [
  '<!-- Gerado por profile/render.mjs a partir de profile/config.json. -->',
  picture('header', `${cfg.fullName} · ${cfg.role} · ${cfg.location}`),
  cfg.bio,
  picture('commits', 'Animação de contribuições formando ' + cfg.username),
  `## Projetos\n\n${projects}`,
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
if (contacts) sections.push(`## Contato\n\n${contacts}`);

writeFileSync(join(root, '..', 'README.md'), `${sections.join('\n\n')}\n`);
console.log('README e cartões atualizados.');
