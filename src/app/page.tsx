"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  Type,
  Orbit,
  Clapperboard,
  Webcam,
  Smile,
  Image as Photo,
  Paintbrush,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  FolderOpen,
  Upload,
  Bookmark,
  Copy,
  Download,
  ShieldCheck,
  FileText,
  CircleHelp,
} from "lucide-react";
import { Live } from "@/components/live";
import type { Point } from "@/lib/physics";
import { Hero } from "@/components/hero";
import { Picker } from "@/components/picker";
import { Preview } from "@/components/preview";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { convert, png, file } from "@/lib/ascii";
const tabs = ["Texto", "Emoji", "Imagem", "Pincel", "Playground", "Webcam"],
  icons = [Type, Smile, Photo, Paintbrush, Orbit, Webcam],
  palette = ["#74f6c4", "#ffffff", "#82b6ff", "#b99aff", "#ff89b6", "#ffb565"];
const blank = () => Array<string>(30).fill(" ".repeat(96));
type Art = { color: string; grid: string[] };
function Field({
  name,
  note,
  children,
}: {
  name: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center justify-between font-medium">
        {name}
        <small>{note}</small>
      </div>
      {children}
    </div>
  );
}
export default function Studio() {
  const [mode, tab] = useState(0),
    [active, animate] = useState(false),
    [word, type] = useState("DAVI"),
    [style, choose] = useState(0),
    [emoji, pick] = useState("😎"),
    [photo, load] = useState<ImageBitmap | null>(null),
    [invert, reverse] = useState(false);
  const pointer = useRef<Point | null>(null);
  const [widths, resize] = useState([96, 64, 100, 2, 120, 112]),
    size = widths[mode],
    [color, tint] = useState(palette[0]),
    [gridData, output] = useState<string[]>([]);
  const [brush, tool] = useState("#"),
    [erase, rub] = useState(false),
    [board, draw] = useState(blank),
    undo = useRef<string[][]>([]),
    redo = useRef<string[][]>([]);
  const grid = mode === 3 ? board : gridData,
    empty = !grid.length;
  const [modal, show] = useState(""),
    [bg, background] = useState(0),
    [saved, gallery] = useState<Art[]>([]),
    [note, notify] = useState(""),
    timer = useRef(0);
  const image = useMemo(
    () =>
      modal === "Exportar PNG" && grid.length
        ? png(grid, color, bg ? "clear" : "black")
        : null,
    [modal, grid, color, bg],
  );
  useEffect(() => {
    animate(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    try {
      gallery(JSON.parse(localStorage.asciiCreate || "[]"));
    } catch {}
  }, []);
  useEffect(() => () => photo?.close(), [photo]);
  useEffect(() => {
    if (mode >= 3) return;
    let current = true;
    function render() {
      if (current)
        output(convert(mode, word, emoji, photo, style, size, invert));
    }
    render();
    if (!mode) document.fonts.load('900 110px "Geist Variable"').then(render);
    return () => {
      current = false;
    };
  }, [mode, word, emoji, photo, style, size, invert]);
  function toast(s: string) {
    notify(s);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => notify(""), 2200);
  }
  function change(rows: string[], first: boolean) {
    if (first) {
      undo.current.push(board);
      undo.current = undo.current.slice(-60);
      redo.current = [];
    }
    draw(rows);
  }
  function back(forward = false) {
    const row = (forward ? redo : undo).current.pop();
    if (row) {
      (forward ? undo : redo).current.push(board);
      draw(row);
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        !modal &&
        mode === 3 &&
        (e.ctrlKey || e.metaKey) &&
        ["z", "y"].includes(e.key) &&
        !(e.target instanceof HTMLInputElement)
      ) {
        e.preventDefault();
        back(e.shiftKey || e.key === "y");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  function persist(items: Art[]) {
    try {
      localStorage.asciiCreate = JSON.stringify(items);
      gallery(items);
      return true;
    } catch {
      toast("Sem espaço para salvar no navegador");
      return false;
    }
  }
  async function upload(f?: File) {
    if (!f) return;
    try {
      load(await createImageBitmap(f));
    } catch {
      toast("Não foi possível abrir essa imagem");
    }
  }
  const text = grid.join("\n");
  return (
    <main
      className={
        "studio mx-auto max-w-[1160px] border-x " + (active ? "" : "paused")
      }
    >
      <header className="flex h-17 items-center justify-between border-b px-3 sm:px-7">
        <div className="flex items-center gap-2 text-lg font-semibold tracking-[-.045em] md:text-[22px]">
          <svg
            className="size-7 fill-primary transition-transform hover:-rotate-12 md:size-8"
            viewBox="0 0 26 22"
          >
            <path
              fillRule="evenodd"
              d="M4 0h3v3H4zm15 0h3v3h-3zM7 3h3v3h6V3h3v3h3v3h4v9h-3v-6h-2v6H5v-6H3v6H0V9h4V6h3zm0 7v3h3v-3zm9 0v3h3v-3zM5 18h5v3H5zm11 0h5v3h-5z"
            />
          </svg>
          ASCII Create
        </div>
        <div className="flex items-center gap-1 text-zinc-300 sm:gap-2">
          <Button
            size="icon"
            variant="ghost"
            title="Como usar"
            onClick={() => show("Como usar")}
          >
            <CircleHelp />
          </Button>
          <Button
            variant="outline"
            className="rounded-lg text-white max-sm:px-2!"
            title="Minha galeria"
            onClick={() => show("Minha galeria")}
          >
            <FolderOpen />
            <span className="max-sm:hidden">Minha galeria</span>
          </Button>
        </div>
      </header>
      <Hero active={active} />
      <nav className="relative flex h-16 divide-x max-sm:[&>button]:text-[10px] max-sm:[&>button]:min-w-0 border-b">
        {tabs.map((name, i) => {
          const Icon = icons[i];
          return (
            <button
              key={name}
              aria-pressed={i === mode}
              onClick={() => tab(i)}
              className={
                "group flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors sm:flex-row sm:gap-3 sm:text-base " +
                (i === mode
                  ? "bg-primary/5 text-primary"
                  : "text-zinc-400 hover:bg-white/4 hover:text-white")
              }
            >
              <Icon className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:-rotate-6" />
              {name}
            </button>
          );
        })}
        <span
          className="absolute bottom-0 left-0 h-0.5 w-1/6 bg-primary transition-transform duration-300"
          style={{ transform: "translateX(" + 100 * mode + "%)" }}
        />
      </nav>
      <section className="grid border-b md:grid-cols-[minmax(272px,31%)_1fr]">
        <aside
          key={mode}
          className="enter grid grid-cols-2 content-center gap-5 border-b p-4 md:grid-cols-1 md:gap-6 md:border-r md:border-b-0 md:p-6 lg:px-7"
        >
          {mode >= 4 && (
            <Live
              camera={mode === 5}
              width={size}
              pointer={pointer}
              output={output}
            />
          )}
          {mode === 0 && (
            <>
              <Field name="Seu texto" note={word.length + "/40"}>
                <input
                  aria-label="Seu texto"
                  type="text"
                  maxLength={40}
                  value={word}
                  onChange={(e) => type(e.target.value)}
                  placeholder="Digite aqui"
                />
              </Field>
              <Field name="Estilo">
                <Picker
                  label="Estilo"
                  preview
                  items={[
                    "Bloco 3D",
                    "Sólido",
                    "Contorno",
                    "Degradê",
                    "Serifado",
                  ]}
                  value={style}
                  change={choose}
                />
              </Field>
            </>
          )}
          {mode === 1 && (
            <div className="col-span-full">
              <Field name="Seu emoji">
                <input
                  type="text"
                  aria-label="Seu emoji"
                  value={emoji}
                  onFocus={(e) => e.target.select()}
                  maxLength={32}
                  onChange={(e) => pick(e.target.value)}
                />
                <div className="mt-3 grid grid-cols-5 gap-1.5">
                  {Array.from("😎😂🔥💀👻❤🚀🐱👾⭐").map((s) => (
                    <Button
                      key={s}
                      variant="outline"
                      className={
                        "text-xl hover:-translate-y-1 " +
                        (s === emoji ? "border-primary" : "")
                      }
                      onClick={() => pick(s)}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </Field>
            </div>
          )}
          {mode === 2 && (
            <div className="col-span-full">
              <Field name="Sua imagem">
                <label
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    upload(e.dataTransfer.files[0]);
                  }}
                  className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed py-6 transition-colors hover:border-primary hover:bg-primary/5"
                >
                  <Upload className="text-primary" />
                  {photo ? "Trocar imagem" : "Escolher ou soltar imagem"}
                  <small>PNG, JPG, WebP ou GIF</small>
                  <input
                    type="file"
                    className="sr-only"
                    accept="image/*"
                    onChange={(e) => upload(e.target.files?.[0])}
                  />
                </label>
                <label className="mt-4 flex gap-2">
                  <input
                    type="checkbox"
                    checked={invert}
                    className="accent-primary"
                    onChange={(e) => reverse(e.target.checked)}
                  />
                  Inverter tons
                </label>
              </Field>
            </div>
          )}
          {mode === 3 && (
            <>
              <Field name="Caractere">
                <input
                  aria-label="Caractere"
                  type="text"
                  maxLength={1}
                  onFocus={(e) => e.target.select()}
                  value={brush}
                  onChange={(e) => {
                    tool(e.target.value.replace(/[^!-~]/g, ""));
                    rub(false);
                  }}
                  onBlur={() => {
                    if (!brush) tool("#");
                  }}
                />
              </Field>
              <div className="col-span-full">
                <Field name="Ferramentas">
                  <div className="flex gap-1">
                    {[Paintbrush, Eraser, Undo2, Redo2, Trash2].map(
                      (Icon, i) => (
                        <Button
                          key={i}
                          size="icon"
                          variant="outline"
                          title={
                            [
                              "Pincel",
                              "Borracha",
                              "Desfazer",
                              "Refazer",
                              "Limpar",
                            ][i]
                          }
                          className={
                            i === Number(erase)
                              ? "border-primary text-primary"
                              : ""
                          }
                          onClick={() =>
                            i < 2
                              ? rub(!!i)
                              : i === 4
                                ? change(blank(), true)
                                : back(i === 3)
                          }
                        >
                          <Icon />
                        </Button>
                      ),
                    )}
                  </div>
                </Field>
              </div>
            </>
          )}
          <div className="col-span-full">
            <Field
              name={mode === 3 ? "Espessura" : "Largura"}
              note={size + (mode === 3 ? " células" : " caracteres")}
            >
              <input
                type="range"
                aria-label="Tamanho"
                min={mode === 3 ? 1 : 32}
                max={mode === 3 ? 9 : mode >= 4 ? 160 : 200}
                value={size}
                onChange={(e) =>
                  resize(
                    widths.map((v, i) => (mode === i ? +e.target.value : v)),
                  )
                }
              />
            </Field>
          </div>
          <div className="col-span-full">
            <Field name="Cor da arte">
              <div className="flex items-center gap-3 p-1">
                {palette.map((c, i) => (
                  <button
                    key={c}
                    title={
                      ["Menta", "Branco", "Azul", "Lilás", "Rosa", "Laranja"][i]
                    }
                    style={{ background: c }}
                    className={
                      "size-6 rounded-full transition-transform hover:scale-115 " +
                      (c === color
                        ? "ring ring-white ring-offset-3 ring-offset-background"
                        : "")
                    }
                    onClick={() => tint(c)}
                  />
                ))}
                <label className="relative size-6 rounded-full bg-[conic-gradient(#ff8181,#ffdf76,#6bffa4,#71dfff,#c08cff,#ff8181)]">
                  <input
                    type="color"
                    aria-label="Personalizar cor"
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                    value={color}
                    onChange={(e) => tint(e.target.value)}
                  />
                </label>
              </div>
            </Field>
          </div>
        </aside>
        <Preview
          pointer={pointer}
          grid={grid}
          color={color}
          active={active}
          mode={mode}
          brush={erase ? " " : brush || "#"}
          size={size}
          update={change}
        >
          <div className="flex items-center gap-2">
            <Button
              disabled={empty}
              variant="ghost"
              size="icon"
              title="Salvar na galeria"
              onClick={() => {
                if (persist([{ color, grid }, ...saved]))
                  toast("Arte salva na galeria");
              }}
            >
              <Bookmark />
            </Button>
            <Button
              disabled={empty}
              variant="outline"
              className="rounded-lg"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(text);
                  toast("Arte copiada!");
                } catch {
                  show("Copie sua arte");
                }
              }}
            >
              <Copy />
              Copiar
            </Button>
            <Button
              disabled={empty}
              className="rounded-lg font-semibold hover:shadow-[0_0_22px_#74f6c429]"
              onClick={() => show("Exportar PNG")}
            >
              <Download />
              Exportar PNG
            </Button>
          </div>
        </Preview>
      </section>
      <footer className="flex h-15 items-center justify-center px-5 text-xs text-zinc-400 sm:justify-between">
        <a
          className="flex items-center gap-2 hover:text-primary max-sm:mr-5"
          href="./trailer.mp4"
          target="_blank"
          rel="noreferrer"
        >
          <Clapperboard size={16} />
          Ver trailer
        </a>
        <span className="hidden items-center gap-2 sm:flex">
          <ShieldCheck size={16} />
          Tudo é processado no seu navegador
        </span>
        <Button
          variant="ghost"
          className="text-xs"
          disabled={empty}
          onClick={() =>
            file(
              "data:text/plain;charset=utf-8," + encodeURIComponent(text),
              "txt",
            )
          }
        >
          <FileText />
          Baixar .txt
        </Button>
      </footer>
      {note && (
        <div
          role="status"
          className="enter fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-xl border bg-popover px-5 py-3 shadow-lg"
        >
          {note}
        </div>
      )}
      <Dialog
        open={!!modal}
        onOpenChange={(open) => {
          if (!open) show("");
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-auto rounded-2xl bg-[#101012]">
          <DialogTitle>{modal}</DialogTitle>
          <DialogDescription>
            {modal === "Como usar"
              ? "Digite uma palavra, selecione o primeiro emoji ou envie uma imagem. Use a largura para ajustar o nível de detalhe."
              : modal === "Minha galeria"
                ? "As artes ficam neste navegador. Editar abre uma cópia no pincel."
                : image
                  ? "Escolha o fundo. Os efeitos de movimento aparecem apenas na prévia do editor."
                  : "Selecione e copie os caracteres."}
          </DialogDescription>
          {modal === "Como usar" && (
            <>
              <p>
                No Playground, arraste sobre a grade. Em Webcam, ative a câmera
                ou use a demonstração. Para gravar, abra Exportar animação,
                escolha formato e duração, clique em Gravar e depois em Baixar.
                O botão Efeitos alterna entre onda, glitch e a arte original.
                Use Fundo para alternar entre claro e escuro só na prévia.
              </p>
              <p>
                Salve a arte pelo marcador e abra Minha galeria para retocar com
                o pincel. Ctrl + Z desfaz o traço.
              </p>
              <p>
                Para preservar o alinhamento ao colar, use uma fonte
                monoespaçada.
              </p>
            </>
          )}
          {modal === "Copie sua arte" && (
            <textarea
              className="h-40 font-mono"
              value={text}
              readOnly
              onFocus={(e) => e.target.select()}
            />
          )}
          {modal === "Minha galeria" &&
            (saved.length ? (
              saved.map((s, i) => (
                <div key={i} className="flex items-center gap-2 border-t pt-3">
                  <pre
                    className="h-20 flex-1 overflow-hidden text-[4px] leading-[4px]"
                    style={{ color: s.color }}
                  >
                    {s.grid.join("\n")}
                  </pre>
                  <Button
                    variant="outline"
                    onClick={() => {
                      change(s.grid, true);
                      tint(s.color);
                      tab(3);
                      show("");
                    }}
                  >
                    Editar
                  </Button>
                  <Button
                    variant="ghost"
                    title="Excluir"
                    size="icon"
                    onClick={() => {
                      if (confirm("Excluir esta arte da galeria?"))
                        persist(saved.filter((_, j) => i !== j));
                    }}
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))
            ) : (
              <p>
                Use o marcador ao lado de Copiar para salvar sua primeira arte.
              </p>
            ))}
          {image && (
            <>
              <Picker
                label="Fundo"
                items={["Fundo preto", "Fundo transparente"]}
                value={bg}
                change={background}
              />
              <img
                alt="Prévia do PNG"
                className="mx-auto max-h-[35vh] rounded-lg bg-zinc-800 object-contain"
                src={image.src}
              />
              <small>
                {image.width} × {image.height} px
              </small>
              <Button onClick={() => file(image.src, "png")}>
                <Download />
                Baixar PNG
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
