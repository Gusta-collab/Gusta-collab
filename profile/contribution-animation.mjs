// Pixel outlines from Cascadia Code at 13 px.
const glyphs = {
  "G": ["00000000", "00111100", "01100010", "01000000", "11000000", "11000000", "11001110", "01000010", "01100010", "00111110", "00000000"],
  "u": ["00000000", "00000000", "00000000", "01000100", "01000100", "01000100", "01000100", "01000100", "01000100", "00111110", "00000000"],
  "s": ["00000000", "00000000", "00000000", "00111100", "01100000", "01100000", "00111100", "00000110", "00000110", "01111100", "00000000"],
  "t": ["00000000", "00100000", "00100000", "11111110", "00100000", "00100000", "00100000", "00100000", "00110000", "00011110", "00000000"],
  "a": ["00000000", "00000000", "00000000", "01111000", "00000100", "00000100", "01111100", "01000100", "01001100", "01110110", "00000000"],
  "-": ["00000000", "00000000", "00000000", "00000000", "00000000", "01111110", "00000000", "00000000", "00000000", "00000000", "00000000"],
  "c": ["00000000", "00000000", "00000000", "00111100", "01100110", "01000000", "01000000", "01000000", "01100000", "00111110", "00000000"],
  "o": ["00000000", "00000000", "00000000", "00111100", "01100100", "01000110", "01000110", "01000110", "01100100", "00111100", "00000000"],
  "l": ["01110000", "00010000", "00010000", "00010000", "00010000", "00010000", "00010000", "00010000", "00010000", "00011110", "00000000"],
  "b": ["01000000", "01000000", "01000000", "01011100", "01100110", "01000010", "01000010", "01000110", "01000100", "01111000", "00000000"],
};

const timeline = '0;0.22;0.42;0.64;0.88;1';
const timing = `dur="9s" repeatCount="indefinite" keyTimes="${timeline}"`;

export function contributionAnimation(username, theme, calendar) {
  const characters = [...username];
  const columns = characters.reduce((width, character) => width + glyphs[character][0].length, 0);
  const step = Math.min(7, 720 / columns);
  let left = (800 - columns * step) / 2;
  const targets = characters.flatMap(character => {
    const rows = glyphs[character];
    const x = left;
    left += rows[0].length * step;
    return rows.flatMap((bits, row) =>
      [...bits].flatMap((bit, column) => bit === '1' ? [[x + column * step, 42 + row * step]] : [])
    );
  });

  const offset = calendar?.length ? new Date(calendar[0].date).getUTCDay() : 0;
  const cells = Array.from({ length: 53 * 7 }, (_, index) => {
    const count = calendar
      ? calendar[index - offset]?.contributionCount ?? 0
      : ((index * 73 + 29) % 103 < 37 ? index % 4 + 1 : 0);
    const level = Math.min(count, theme.sq.length);
    return {
      index,
      x: 32 + Math.floor(index / 7) * 14,
      y: 34 + (index % 7) * 14,
      level,
      fill: level ? theme.sq[level - 1] : theme.empty,
    };
  });

  // Prefer active days and keep each moving tile near its final column.
  const available = new Set(cells);
  const moving = new Map();
  for (const [x, y] of targets) {
    const score = cell => Math.hypot(cell.x - x, cell.y - y) + (cell.level ? 0 : 170);
    const tile = [...available].reduce((best, cell) => score(cell) < score(best) ? cell : best);
    available.delete(tile);
    moving.set(tile, [x, y]);
  }

  const grid = cells.map(cell => {
    const reveal = ((Math.floor(cell.index / 7) % 13) * 0.012).toFixed(3);
    return `<rect x="${cell.x}" y="${cell.y}" width="8" height="8" rx="2" fill="${cell.fill}" opacity="0">
<animate attributeName="opacity" values="0;0;1;1;0;0;0" keyTimes="0;${reveal === '0.000' ? '0.001' : reveal};0.22;0.42;0.56;0.88;1" dur="9s" repeatCount="indefinite"/>
</rect>`;
  });

  const letters = [...moving].map(([cell, [x, y]]) => {
    const start = `${cell.x} ${cell.y}`;
    const end = `${x} ${y}`;
    return `<rect width="${step - 2}" height="${step - 2}" rx="1" fill="${theme.accent}" transform="translate(${end})">
<animateTransform attributeName="transform" type="translate" values="${start};${start};${start};${end};${end};${end}" ${timing}/>
<animate attributeName="opacity" values="0;0;0;1;1;0" ${timing}/>
</rect>`;
  });

  return [...grid, ...letters].join('\n');
}
