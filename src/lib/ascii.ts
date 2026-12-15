export function pattern(
  w: number,
  h: number,
  fn: (x: number, y: number, i: number, j: number) => string,
) {
  return Array.from({ length: h }, (_, j) =>
    Array.from({ length: w }, (_, i) => fn(i - w / 2, j - h / 2, i, j)).join(
      "",
    ),
  ).join("\n");
}
export const planet = (frame: number) =>
  pattern(45, 18, (x, y, i, j) => {
    const d = Math.hypot(x, y * 1.8),
      v = y + x * 0.22,
      r = Math.hypot(x, v * 9);
    if (r < 22 && r > 14 && (v > 0 || d > 11))
      return r > 20 ? "." : r > 18 ? "=" : "+";
    if (d < 11)
      return ".:-=+*#%@"[
        Math.max(
          0,
          Math.min(
            8,
            Math.round(
              4 - x * 0.32 - y * 0.43 + Math.sin(v * 3 + frame * 0.22) * 1.6,
            ),
          ),
        )
      ];
    return (i === 6 && j === 3) || (i === 39 && j === 14)
      ? "+"
      : (i * 19 + j * 7) % 89
        ? " "
        : ".";
  });
export const ghost = (frame: number) =>
  pattern(40, 18, (x, y, i, j) => {
    if (
      Math.abs(x) < 11 &&
      y <= 6 - Math.round(Math.cos(x * 1.25) * 1.4) &&
      Math.hypot(x, Math.min(0, y + 1) * 1.75) < 11
    ) {
      if (
        y >= (frame % 37 < 2 ? 0 : -2) &&
        y < 1 &&
        (Math.abs(x + 5) < 2 || Math.abs(x - 2) < 2)
      )
        return " ";
      return Math.abs(x) >= 9 || y < -5
        ? "#"
        : x + y > 7
          ? "+"
          : (i + j + Math.floor(frame / 4)) % 3
            ? "%"
            : "#";
    }
    return (i === 3 && j === 6) ||
      (i === 36 && j === 2) ||
      (i === 34 && j === 13)
      ? "+"
      : (i * 13 + j * 5) % 93
        ? " "
        : ".";
  });

export function convert(
  mode: number,
  word: string,
  emoji: string,
  photo: ImageBitmap | null,
  style: number,
  w: number,
  invert: boolean,
) {
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d")!;
  let h: number;
  const src =
    mode === 1
      ? [...new Intl.Segmenter().segment(emoji.trim())][0]?.segment || ""
      : word.trim();
  if (mode !== 2 && !src) return [];
  if (mode === 2) {
    if (!photo) return [];
    h = Math.max(
      1,
      Math.min(220, Math.round((w * 0.55 * photo.height) / photo.width)),
    );
    c.width = w;
    c.height = h;
    ctx.drawImage(photo, 0, 0, w, h);
  } else {
    const font =
      mode === 1
        ? '110px "Segoe UI Emoji",sans-serif'
        : style === 4
          ? "bold 110px Georgia"
          : '900 110px "Geist Variable",Arial';
    ctx.font = font;
    ctx.letterSpacing = mode ? "0px" : "10px";
    const a = ctx.measureText(src),
      sw = a.actualBoundingBoxLeft + a.actualBoundingBoxRight,
      sh = a.actualBoundingBoxAscent + a.actualBoundingBoxDescent;
    h = Math.min(
      100,
      Math.max(5, Math.round(((w * sh) / (sw || 1)) * (mode ? 0.55 : 0.72))),
    );
    c.width = w;
    c.height = h;
    ctx.font = font;
    ctx.letterSpacing = mode ? "0px" : "10px";
    ctx.fillStyle = "white";
    ctx.scale(w / (sw || 1), h / (sh || 1));
    ctx.fillText(src, a.actualBoundingBoxLeft, a.actualBoundingBoxAscent);
  }
  const data = ctx.getImageData(0, 0, w, h).data,
    at = (x: number, y: number) =>
      x < 0 || y < 0 || x >= w || y >= h ? 0 : data[(y * w + x) * 4 + 3] / 255;
  const depth = !mode && !style ? Math.max(1, Math.round(h / 11)) : 0;
  return pattern(w + depth * 2, h + depth, (_, __, x, y) => {
    const v = at(x, y);
    if (mode) {
      if (v < 0.12) return " ";
      const i = (y * w + x) * 4,
        l = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
      return " .:-=+*#%@"[
        Math.round(v * (mode === 1 ? 1.8 + 7.2 * l : 9 * (invert ? 1 - l : l)))
      ];
    }
    if (v > 0.38) {
      if (
        style === 2 &&
        [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ].every(([a, b]) => at(x + a, y + b) > 0.38)
      )
        return " ";
      if (style === 3) return "@%#*+=-:"[Math.floor((y * 8) / h)];
      return v < 0.65 ? "+" : style === 1 ? "#" : "@";
    }
    for (let i = 1; i <= depth * 2; i++)
      if (at(x - i, y - Math.ceil(i / 2)) > 0.38) return i > depth ? ":" : "+";
    return " ";
  }).split("\n");
}
export function paint(
  c: HTMLCanvasElement,
  grid: string[],
  color: string,
  scale: number,
  bg?: string,
  phase = 1,
) {
  const w = grid[0].length,
    h = grid.length,
    p = bg ? 3 : 0;
  c.width = (w + p * 2) * 10 * scale;
  c.height = (h * 18 + p * 20) * scale;
  const ctx = c.getContext("2d")!;
  ctx.scale(scale, scale);
  if (bg === "black") {
    ctx.fillStyle = "#060607";
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.fillStyle = color;
  ctx.font = 'bold 17px "Courier New", monospace';
  grid.forEach((r, y) =>
    [...r].forEach((ch, x) => {
      if (ch === " ") return;
      const progress = phase * 1.45 - x / w - (y / h) * 0.12;
      if (phase < 1 && progress < 0) return;
      const symbol =
        phase < 1 && progress < 0.24
          ? "*+%#01@"[(x + y + Math.floor(phase * 40)) % 7]
          : ch;
      ctx.fillText(symbol, (x + p) * 10, y * 18 + 14 + p * 10);
    }),
  );
}

export function file(url: string, ext: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = "ascii-create." + ext;
  link.click();
}
export function png(grid: string[], color: string, bg: string) {
  const canvas = document.createElement("canvas");
  paint(canvas, grid, color, 2, bg);
  return {
    src: canvas.toDataURL(),
    width: canvas.width,
    height: canvas.height,
  };
}
