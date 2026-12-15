import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contributionAnimation } from './contribution-animation.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const cfg = JSON.parse(readFileSync(join(root, 'config.json'), 'utf8'));
const cardsDir = join(root, 'cards');
const dataPath = join(root, 'data', 'github.json');
const publicDataPath = join(root, 'data', 'github-public.json');
const data = existsSync(dataPath) ? JSON.parse(readFileSync(dataPath, 'utf8')) : null;
const publicData = existsSync(publicDataPath)
  ? JSON.parse(readFileSync(publicDataPath, 'utf8').replace(/^\uFEFF/, ''))
  : null;
const embeddedFont = readFileSync(join(root, 'cascadia-code.woff')).toString('base64');
const number = new Intl.NumberFormat('pt-BR');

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

function label(x, y, size, color, value, weight = 400, extra = '') {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" ${extra}>${xml(value)}</text>`;
}

function card(width, height, theme, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" font-family="'Cascadia Code', Consolas, monospace">
<style>@font-face{font-family:'Cascadia Code';font-style:normal;font-weight:200 700;src:url(data:font/woff;base64,${embeddedFont}) format('woff')}@media(prefers-reduced-motion:reduce){.motion{display:none}}</style>
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="2"/>
${body}
</svg>
`;
}

function header(theme) {
  return card(800, 252, theme, `
${label(32, 43, 12, theme.sub, '01 / PERFIL', 700)}
${label(768, 43, 12, theme.sub, cfg.location.toUpperCase(), 700, 'text-anchor="end"')}
<line x1="32" y1="62" x2="768" y2="62" stroke="${theme.border}"/>
${label(32, 117, 40, theme.text, cfg.fullName, 700)}
${label(32, 150, 17, theme.accent, cfg.roleSite, 700)}
${label(32, 185, 13, theme.sub, cfg.roleShort)}
<line x1="32" y1="206" x2="768" y2="206" stroke="${theme.border}"/>
${label(32, 232, 12, theme.text, cfg.technologies, 700)}
${label(768, 232, 12, theme.sub, `@${cfg.username}`, 700, 'text-anchor="end"')}
`);
}

function commitsCard(theme) {
  const commits = data?.stats?.commits ?? publicData?.commits ?? null;
  const calendar = data?.calendar?.length ? data.calendar : null;
  return card(800, 230, theme, `
${label(32, 41, 12, theme.sub, '02 / ATIVIDADE', 700)}
${label(32, 76, 25, theme.text, 'Commits no GitHub', 700)}
${commits === null ? '' : label(768, 77, 31, theme.accent, number.format(commits), 700, 'text-anchor="end"')}
<line x1="32" y1="94" x2="768" y2="94" stroke="${theme.border}"/>
${contributionAnimation(theme, calendar)}
${label(32, 215, 11, theme.sub, calendar ? 'Contribuições dos últimos 12 meses' : 'Atividade em atualização')}
`);
}

function technologiesCard(theme) {
  const columns = [
    { x: 32, title: 'DESENVOLVIMENTO', first: 'C# / .NET', second: 'Python · JavaScript' },
    { x: 292, title: 'AUTOMAÇÃO', first: 'Selenium · RPA', second: 'Excel · PDF · Drive API' },
    { x: 552, title: 'DADOS E FERRAMENTAS', first: 'MySQL · MongoDB', second: 'Git · VS Code' },
  ];
  return card(800, 170, theme, `
${label(32, 41, 12, theme.sub, '03 / TECNOLOGIAS', 700)}
<line x1="32" y1="58" x2="768" y2="58" stroke="${theme.border}"/>
${columns.map(({ x, title, first, second }) => `
${label(x, 89, 11, theme.sub, title, 700)}
${label(x, 120, 15, theme.text, first, 700)}
${label(x, 147, 12, theme.sub, second)}
`).join('')}
<line x1="278" y1="76" x2="278" y2="147" stroke="${theme.border}"/>
<line x1="538" y1="76" x2="538" y2="147" stroke="${theme.border}"/>
`);
}

function projectCard(theme, project, index) {
  return card(800, 150, theme, `
${label(32, 37, 11, theme.sub, String(index + 1).padStart(2, '0') + ' / ' + project.category, 700)}
${label(768, 38, 16, theme.sub, '↗', 700, 'text-anchor="end"')}
${label(32, 76, 23, theme.text, project.name, 700)}
${label(32, 102, 13, theme.sub, project.description)}
<line x1="32" y1="116" x2="768" y2="116" stroke="${theme.border}"/>
${label(32, 139, 11, theme.accent, project.language, 700)}
`);
}

function picture(id, alt) {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${id}-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="profile/cards/${id}-light.svg">
  <img src="profile/cards/${id}-light.svg" alt="${xml(alt)}" width="800">
</picture>`;
}

mkdirSync(cardsDir, { recursive: true });
for (const mode of ['light', 'dark']) {
  const theme = cfg.colors[mode];
  writeFileSync(join(cardsDir, `header-${mode}.svg`), header(theme));
  writeFileSync(join(cardsDir, `commits-${mode}.svg`), commitsCard(theme));
  writeFileSync(join(cardsDir, `technologies-${mode}.svg`), technologiesCard(theme));
  for (const [index, project] of cfg.projects.entries()) {
    writeFileSync(join(cardsDir, `project-${slug(project.name)}-${mode}.svg`), projectCard(theme, project, index));
  }
}

const projects = cfg.projects.map(project =>
  `<a href="${xml(project.url)}">${picture(`project-${slug(project.name)}`, `${project.name}: ${project.description} Tecnologias: ${project.language}`)}</a>`
).join('\n\n');

const readme = [
  '<!-- Gerado por profile/render.mjs a partir de profile/config.json. -->',
  picture('header', `${cfg.fullName}, ${cfg.roleSite}, ${cfg.location}`),
  '## Sobre',
  cfg.bio,
  cfg.bioPoints.map(point => `- ${point}`).join('\n'),
  '## Atividade',
  picture('commits', 'Atividade de commits no GitHub'),
  '## Tecnologias',
  picture('technologies', 'Tecnologias e ferramentas'),
  '## Projetos',
  projects,
  '## Contato',
  `[Portfólio](${cfg.links.site}) · [LinkedIn](${cfg.links.linkedin}) · [E-mail](${cfg.links.email})`,
].join('\n\n') + '\n';

writeFileSync(join(root, '..', 'README.md'), readme);
console.log('README e cartões claros/escuros atualizados.');
