// SVG fragments used by the commits card.
export function contributionAnimation(theme, calendar) {
  const glyphs = {
    g: ['01110','10000','10000','10111','10001','10001','01110'],
    u: ['10001','10001','10001','10001','10001','10001','01110'],
    s: ['01111','10000','10000','01110','00001','00001','11110'],
    t: ['11111','00100','00100','00100','00100','00100','00010'],
    a: ['01110','00001','00001','01111','10001','10001','01111'],
    '-': ['00000','00000','00000','11111','00000','00000','00000'],
    c: ['01110','10001','10000','10000','10000','10001','01110'],
    o: ['01110','10001','10001','10001','10001','10001','01110'],
    l: ['10000','10000','10000','10000','10000','10000','11111'],
    b: ['10000','10000','10000','10110','11001','11001','10110'],
  };

  const width = 53;
  const height = 7;
  const cells = [];
  for (let index = 0; index < width * height; index++) {
    const week = Math.floor(index / height);
    const row = index % height;
    const x = 32 + week * 13.5;
    const y = 108 + row * 13;
    const item = calendar?.[index];
    const count = item?.contributionCount ?? (
      ((week * 17 + row * 29 + index) % 19 < 8) ? ((week + row) % 4) : 0
    );
    const level = Math.min(count, theme.sq.length);
    const fill = level ? theme.sq[level - 1] : theme.empty;
    cells.push({ x, y, fill });
  }

  const targets = [];
  let cursor = 40;
  for (const character of 'gusta-collab') {
    const rows = glyphs[character] || glyphs.c;
    for (let row = 0; row < rows.length; row++) {
      for (let column = 0; column < 5; column++) {
        if (rows[row][column] === '1') {
          targets.push([cursor + column * 11, 112 + row * 11]);
        }
      }
    }
    cursor += 60;
  }

  const available = [...cells];
  const moving = [];
  for (const [targetX, targetY] of targets) {
    let bestIndex = 0;
    let bestScore = Infinity;
    for (let index = 0; index < available.length; index++) {
      const cell = available[index];
      const score = Math.hypot(cell.x - targetX, cell.y - targetY);
      if (score < bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    }
    const cell = available.splice(bestIndex, 1)[0];
    moving.push({ cell, targetX, targetY });
  }

  const grid = cells.map(({ x, y, fill }) => `
<rect class="grid-cell" x="${x}" y="${y}" width="10" height="10" rx="2" fill="${fill}" opacity="1">
  <animate attributeName="opacity" values="1;1;0.12;0.12;1;1" keyTimes="0;0.18;0.24;0.58;0.64;1" dur="12s" repeatCount="indefinite"/>
</rect>`).join('');

  const name = moving.map(({ cell, targetX, targetY }, index) => `
<rect class="motion" width="9" height="9" rx="2" fill="${theme.accent}" transform="translate(${targetX} ${targetY})" opacity="0">
  <animateTransform attributeName="transform" type="translate" values="${cell.x} ${cell.y};${cell.x} ${cell.y};${targetX} ${targetY};${targetX} ${targetY};${cell.x} ${cell.y};${cell.x} ${cell.y}" keyTimes="0;0.18;0.24;0.58;0.64;1" dur="12s" repeatCount="indefinite"/>
  <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.18;0.24;0.58;0.64;1" dur="12s" repeatCount="indefinite"/>
</rect>`).join('');

  return grid + name;
}
