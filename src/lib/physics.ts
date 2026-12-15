export type Point = { x: number; y: number };
export function simulation(kind: number, w: number, h: number) {
  const n = w * h,
    levels = " .:-=+*#%@";
  let a = new Float32Array(n),
    b = new Float32Array(n),
    time = 0;
  const particles = Array.from({ length: w * 6 }, (_, i) => {
    const p = i * 2.4,
      r = 3 + ((i % 90) * w) / 270;
    return {
      x: w / 2 + r * Math.cos(p),
      y: h / 2 + r * 0.46 * Math.sin(p),
      vx: -Math.sin(p) * 0.82,
      vy: Math.cos(p) * 0.42,
      age: i % 64,
    };
  });
  const trail = new Float32Array(n);
  function pulse(x: number, y: number, size: number) {
    for (let j = -5; j <= 5; j++)
      for (let i = -7; i <= 7; i++) {
        const u = Math.floor(x) + i,
          v = Math.floor(y) + j;
        if (u > 0 && v > 0 && u < w - 1 && v < h - 1)
          a[v * w + u] += size * Math.exp(-0.22 * (i * i + j * j * 3));
      }
  }
  pulse(w * 0.36, h * 0.52, 9);
  pulse(w * 0.69, h * 0.42, 7);
  return (pointer: Point | null, power: number) => {
    time++;
    const x = (pointer?.x ?? 0.5) * w,
      y = (pointer?.y ?? 0.5) * h;
    if (!kind) {
      if (pointer && time % 3 === 0) pulse(x, y, power * 5);
      if (time % 20 === 0)
        pulse(
          w * (0.5 + 0.33 * Math.sin(time * 0.23)),
          h * (0.5 + 0.27 * Math.cos(time * 0.28)),
          power * 7,
        );
      for (let sub = 0; sub < 2; sub++) {
        for (let j = 1; j < h - 1; j++)
          for (let i = 1; i < w - 1; i++) {
            const k = j * w + i;
            b[k] =
              0.985 *
              (0.74 * (a[k - 1] + a[k + 1]) +
                0.26 * (a[k - w] + a[k + w]) -
                b[k]);
          }
        const tmp = a;
        a = b;
        b = tmp;
      }
      return Array.from({ length: h }, (_, j) =>
        Array.from(
          { length: w },
          (_, i) =>
            levels[Math.min(9, Math.floor(Math.abs(a[j * w + i]) * 4.3))],
        ).join(""),
      );
    }
    for (let k = 0; k < n; k++) trail[k] *= 0.75;
    for (const [i, p] of particles.entries()) {
      if (kind === 1) {
        if (p.age++ >= 64 || p.y >= h - 1 || p.x < 1 || p.x > w - 1) {
          p.x = pointer ? x : w * (0.5 + 0.16 * Math.sin(time * 0.045));
          p.y = pointer ? y : h * 0.85;
          p.vx = Math.sin(i * 12.5 + time * 0.17) * 1.42;
          p.vy = -h * (0.043 + 0.017 * (1 + Math.sin(i * 37.2)));
          p.age = 0;
        }
        p.vy += h * 0.0035 * power;
      } else {
        const dx = x - p.x,
          dy = (y - p.y) * 2,
          r = Math.hypot(dx, dy) || 0.01;
        const radius =
          w *
          (0.055 + 0.045 * (i % 5) + 0.027 * Math.sin(time * 0.05 + (i % 5)));
        const force = (r - radius) * 0.013 * power;
        const speed = (0.018 + 0.011 * (i % 5)) * (i % 3 === 0 ? -1 : 1);
        p.vx = p.vx * 0.954 + (force * dx - speed * dy) / r;
        p.vy = p.vy * 0.954 + (force * dy + speed * dx) / r / 2;
      }
      p.x += p.vx;
      p.y += p.vy;
      if (p.x >= 0 && p.x < w && p.y >= 0 && p.y < h)
        trail[Math.floor(p.x) + Math.floor(p.y) * w] = 5 + (i % 5);
    }
    return Array.from({ length: h }, (_, j) =>
      Array.from(
        { length: w },
        (_, i) => levels[Math.floor(trail[j * w + i])],
      ).join(""),
    );
  };
}
export function cameraFrame(
  ctx: CanvasRenderingContext2D,
  src: HTMLVideoElement | null,
  time: number,
  mirror: boolean,
  invert: boolean,
) {
  const { width: w, height: h } = ctx.canvas;
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  if (mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  if (src && src.videoWidth) {
    const factor = Math.max(w / src.videoWidth, (h * 1.8) / src.videoHeight);
    const dw = src.videoWidth * factor,
      dh = (src.videoHeight * factor) / 1.8;
    ctx.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
  } else {
    ctx.translate(w / 2, h / 2);
    ctx.scale(h / 22, h / 38);
    ctx.rotate(0.23 * Math.sin(time));
    for (let j = 0; j < 28; j++) {
      const angle = time + j * 0.225;
      ctx.beginPath();
      ctx.ellipse(
        16 * Math.cos(angle),
        9 * Math.sin(angle),
        14,
        5,
        angle,
        0,
        Math.PI * 2,
      );
      ctx.strokeStyle = "hsl(0,0%," + (50 + 48 * Math.sin(angle)) + "%)";
      ctx.lineWidth = 1.35;
      ctx.stroke();
    }
  }
  ctx.restore();
  const data = ctx.getImageData(0, 0, w, h).data;
  return Array.from({ length: h }, (_, j) =>
    Array.from({ length: w }, (_, i) => {
      const k = (j * w + i) * 4,
        l = (data[k] * 0.299 + data[k + 1] * 0.587 + data[k + 2] * 0.114) / 255;
      return " .:-=+*#%@"[Math.round((invert ? 1 - l : l) * 9)];
    }).join(""),
  );
}
