// SVG fragments used by the commits card. The grid only appears when real
// contribution data has been fetched by the GitHub Actions workflow.
export function contributionAnimation(theme, calendar) {
  if (!calendar) {
    const track = Array.from({ length: 25 }, (_, index) =>
      `<rect x="${32 + index * 30}" y="143" width="10" height="10" rx="2" fill="${theme.border}"/>`
    ).join('\n');
    return `${track}
<rect class="motion" x="32" y="143" width="10" height="10" rx="2" fill="${theme.accent}">
  <animate attributeName="x" values="32;752" dur="5s" repeatCount="indefinite"/>
</rect>
<rect x="32" y="143" width="10" height="10" rx="2" fill="${theme.accent}"/>`;
  }

  const offset = new Date(calendar[0].date).getUTCDay();
  return calendar.map(({ contributionCount }, index) => {
    const column = Math.floor((index + offset) / 7);
    const row = (index + offset) % 7;
    const x = 32 + column * 13.5;
    const y = 108 + row * 13;
    const level = Math.min(contributionCount, theme.sq.length);
    const fill = level ? theme.sq[level - 1] : theme.empty;
    const pulse = level ? `<rect class="motion" x="${x}" y="${y}" width="10" height="10" rx="2" fill="${theme.accent}" opacity="0">
  <animate attributeName="opacity" values="0;0.9;0" begin="${(column * 0.08).toFixed(2)}s" dur="4.4s" repeatCount="indefinite"/>
</rect>` : '';
    return `<rect x="${x}" y="${y}" width="10" height="10" rx="2" fill="${fill}"/>${pulse}`;
  }).join('\n');
}
