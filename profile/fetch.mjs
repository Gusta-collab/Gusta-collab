import { readFileSync, mkdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(readFileSync(join(__dirname, 'config.json'), 'utf8'));
const TOKEN = process.env.GITHUB_TOKEN;

if (!TOKEN) {
  console.log('No GITHUB_TOKEN — skipping fetch.');
  process.exit(0);
}

async function gql(query, variables = {}) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

async function main() {
  const data = await gql(`
    query($login: String!) {
      user(login: $login) {
        followers { totalCount }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
          totalCount
          nodes {
            stargazerCount
            languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
              edges { size node { name color } }
            }
          }
        }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          contributionCalendar {
            totalContributions
            weeks { contributionDays { contributionCount date } }
          }
        }
      }
    }
  `, { login: cfg.username });

  const user = data.user;
  const contrib = user.contributionsCollection;
  const calendar = contrib.contributionCalendar;
  const repos = user.repositories.nodes;
  const stars = repos.reduce((s, r) => s + r.stargazerCount, 0);

  const langMap = {};
  for (const repo of repos)
    for (const edge of repo.languages.edges)
      langMap[edge.node.name] = (langMap[edge.node.name] || 0) + edge.size;
  const totalBytes = Object.values(langMap).reduce((a, b) => a + b, 0);
  const languages = Object.entries(langMap).sort((a,b)=>b[1]-a[1]).slice(0,8)
    .map(([name, bytes]) => ({ name, percent: Math.round(bytes/totalBytes*100) }));

  const days = calendar.weeks.flatMap(w => w.contributionDays).sort((a,b)=>a.date.localeCompare(b.date));
  let longestStreak = 0, longestStart = '', longestEnd = '', tempStreak = 0, tempStart = '';
  for (const day of days) {
    if (day.contributionCount > 0) {
      if (!tempStreak) tempStart = day.date;
      tempStreak++;
      if (tempStreak > longestStreak) { longestStreak = tempStreak; longestStart = tempStart; longestEnd = day.date; }
    } else { tempStreak = 0; }
  }
  let currentStreak = 0;
  for (const day of [...days].reverse()) {
    if (day.contributionCount > 0) currentStreak++;
    else break;
  }

  const result = {
    fetchedAt: new Date().toISOString(),
    stats: { commits: contrib.totalCommitContributions, prs: contrib.totalPullRequestContributions, issues: contrib.totalIssueContributions, stars, repos: user.repositories.totalCount },
    streak: { total: calendar.totalContributions, current: currentStreak, longest: longestStreak, longestStart, longestEnd },
    languages,
    calendar: days,
  };

  mkdirSync(join(__dirname, 'data'), { recursive: true });
  writeFileSync(join(__dirname, 'data', 'github.json'), JSON.stringify(result, null, 2));
  console.log(`Saved — ${calendar.totalContributions} contributions`);
}

main().catch(err => { console.error(err); process.exit(1); });
