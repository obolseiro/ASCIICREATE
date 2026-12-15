import { useRef, useState, useEffect, type PointerEvent } from "react";
import { Recorder } from "./recorder";
import type { Point } from "@/lib/physics";
import { paint } from "@/lib/ascii";
import { Button } from "./ui/button";
import {
  Minus,
  Plus,
  Maximize,
  Minimize,
  Sparkles,
  Sun,
  Moon,
} from "lucide-react";
type Props = {
  pointer: React.RefObject<Point | null>;
  grid: string[];
  color: string;
  mode: number;
  active: boolean;
  brush: string;
  size: number;
  update: (grid: string[], first: boolean) => void;
  children: React.ReactNode;
};
export function Preview({
  pointer,
  grid,
  color,
  mode,
  active,
  brush,
  size,
  update,
  children,
}: Props) {
  const box = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    last = useRef<number[] | null>(null);
  const [zoom, setZoom] = useState(1),
    [light, setLight] = useState(false),
    [full, expand] = useState(false),
    [fx, effect] = useState(0);
  const w = grid[0]?.length || 0,
    h = grid.length,
    drawing = mode === 3;
  useEffect(() => {
    setZoom(1);
    effect(0);
  }, [mode]);
  useEffect(() => {
    if (!full) return;
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && !document.querySelector("[role=dialog]"))
        expand(false);
    }
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [full]);
  useEffect(() => {
    const c = canvas.current,
      b = box.current;
    if (!c || !b || !w) return;
    function fit(el: HTMLCanvasElement, wrap: HTMLDivElement) {
      el.style.width =
        Math.min(
          wrap.clientWidth * (drawing ? 0.97 : 0.88),
          (wrap.clientHeight * (mode >= 3 ? 0.96 : 0.79) * w * 10) / (h * 18),
        ) *
          zoom +
        "px";
      wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2;
      wrap.scrollTop = (wrap.scrollHeight - wrap.clientHeight) / 2;
    }
    const obs = new ResizeObserver(() => fit(c, b));
    obs.observe(b);
    fit(c, b);
    return () => obs.disconnect();
  }, [w, h, zoom, drawing, mode]);
  useEffect(() => {
    const c = canvas.current;
    if (!c || !w) return;
    const start = performance.now();
    let id = 0,
      prev = -100;
    function render(now: number) {
      if (!c) return;
      const animate = active && mode < 3,
        phase = animate ? Math.min(1, (now - start) / 480) : 1;
      if (now - prev > 40 || (phase === 1 && !fx)) {
        prev = now;
        let rows = grid;
        if (animate && fx === 1)
          rows = grid.map((row, y) =>
            Array.from(
              row,
              (ch, x) =>
                grid[y + Math.round(Math.sin(now * 0.004 + x * 0.14) * 1.4)]?.[
                  x
                ] ?? " ",
            ).join(""),
          );
        if (animate && fx === 2)
          rows = grid.map((row, y) =>
            Math.sin(now * 0.008 + y * 18) > 0.92
              ? row.slice(2) + row.slice(0, 2)
              : row,
          );
        paint(c, rows, color, w < 90 ? 2 : 1, undefined, phase);
      }
      if (animate && (phase < 1 || fx)) id = requestAnimationFrame(render);
    }
    render(start);
    return () => cancelAnimationFrame(id);
  }, [grid, color, mode, active, fx, w]);
  function stroke(e: PointerEvent<HTMLCanvasElement>, first = false) {
    if (mode === 4) {
      const el = e.currentTarget;
      if (first) el.setPointerCapture(e.pointerId);
      if (el.hasPointerCapture(e.pointerId)) {
        const r = el.getBoundingClientRect();
        pointer.current = {
          x: Math.max(0, Math.min(0.99, (e.clientX - r.left) / r.width)),
          y: Math.max(0, Math.min(0.99, (e.clientY - r.top) / r.height)),
        };
      }
      return;
    }
    if (!drawing || (!first && !last.current)) return;
    const c = e.currentTarget,
      r = c.getBoundingClientRect();
    if (first) c.setPointerCapture(e.pointerId);
    const x = Math.floor(((e.clientX - r.left) * w) / r.width),
      y = Math.floor(((e.clientY - r.top) * h) / r.height);
    const [px, py] = first ? [x, y] : last.current!,
      n = Math.max(1, Math.abs(x - px), Math.abs(y - py)),
      rows = grid.slice();
    for (let i = 1; i <= n; i++) {
      const a = Math.round(px + ((x - px) * i) / n) - Math.floor(size / 2),
        b = Math.round(py + ((y - py) * i) / n) - Math.floor(size / 2);
      for (let j = b; j < b + size; j++)
        if (rows[j] && a < w && a + size > 0)
          rows[j] =
            rows[j].slice(0, Math.max(0, a)) +
            brush.repeat(Math.min(w, a + size) - Math.max(0, a)) +
            rows[j].slice(a + size);
    }
    last.current = [x, y];
    update(rows, first);
  }
  return (
    <article
      className={
        "flex min-w-0 flex-col bg-background " +
        (full ? "fixed inset-0 z-40" : "")
      }
    >
      <div className="flex h-14 items-center justify-between border-b px-3 lg:px-6">
        <span className="flex items-center gap-2 font-medium">
          <i className="size-1.5 rounded-full bg-primary shadow-[0_0_9px_#74f6c480] animate-pulse" />
          Prévia
        </span>
        <div className="flex items-center text-zinc-300 max-[420px]:[&>button]:w-8 max-[420px]:[&>button]:px-0">
          <Button
            variant="ghost"
            className="px-2 text-xs sm:mr-1"
            aria-label="Fundo claro da prévia"
            aria-pressed={light}
            title={
              light
                ? "Usar fundo escuro na prévia"
                : "Usar fundo claro na prévia"
            }
            onClick={() => setLight(!light)}
          >
            {light ? <Moon /> : <Sun />}
            <span className="hidden sm:inline">Fundo</span>
          </Button>
          {mode < 3 && active && (
            <Button
              variant="ghost"
              className={"mr-1 px-2 text-xs " + (fx ? "text-primary" : "")}
              disabled={!w}
              title="Alternar efeito da prévia"
              onClick={() => effect((fx + 1) % 3)}
            >
              <Sparkles />
              <span className="max-sm:sr-only">
                {["Efeitos", "Onda", "Glitch"][fx]}
              </span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            title="Diminuir"
            onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
          >
            <Minus />
          </Button>
          <Button
            variant="ghost"
            className="w-12 text-xs"
            title="Ajustar"
            onClick={() => setZoom(1)}
          >
            {zoom * 100}%
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title="Ampliar"
            onClick={() => setZoom(Math.min(4, zoom + 0.25))}
          >
            <Plus />
          </Button>
          <div className="mx-1 h-4 border-l sm:mx-3" />
          <Button
            variant="ghost"
            size="icon"
            title={full ? "Sair da tela cheia" : "Tela cheia"}
            onClick={() => expand(!full)}
          >
            {full ? <Minimize /> : <Maximize />}
          </Button>
        </div>
      </div>
      <div
        data-light={light}
        className="stage relative min-h-[210px] flex-1 md:min-h-[295px]"
        style={
          mode >= 4 ? { minHeight: "clamp(220px, 33vw, 390px)" } : undefined
        }
      >
        <div className="absolute inset-0 flex overflow-auto" ref={box}>
          {w ? (
            <canvas
              ref={canvas}
              aria-label="Arte ASCII"
              className={
                "m-auto max-w-none flex-none " +
                (drawing || mode === 4 ? "cursor-crosshair touch-none" : "")
              }
              onPointerDown={(e) => stroke(e, true)}
              onPointerMove={(e) => stroke(e)}
              onLostPointerCapture={() => {
                last.current = null;
                pointer.current = null;
              }}
            />
          ) : (
            <p className="m-auto text-zinc-400">
              {
                [
                  "Digite seu texto",
                  "Escolha um emoji",
                  "Escolha uma imagem para começar",
                ][mode]
              }
            </p>
          )}
        </div>
      </div>
      <Recorder
        key={mode}
        canvas={canvas}
        light={light}
        disabled={!w}
        still={mode < 3 && !fx && active}
      />
      <div className="flex min-h-17 items-center justify-center border-t px-2 lg:justify-between lg:px-6">
        <small className="hidden lg:block">
          {w ? w + " × " + h + " caracteres" : ""}
        </small>
        {children}
      </div>
    </article>
  );
}
