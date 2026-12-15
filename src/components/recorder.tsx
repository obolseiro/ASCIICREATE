import { useEffect, useRef, useState, type RefObject } from "react";
import { Video, Square, Download, X } from "lucide-react";
import { GIFEncoder } from "gifenc";
import { Button } from "./ui/button";
import { Picker } from "./picker";
export function Recorder({
  canvas,
  light,
  disabled,
  still,
}: {
  canvas: RefObject<HTMLCanvasElement | null>;
  light: boolean;
  disabled: boolean;
  still: boolean;
}) {
  const [open, show] = useState(false),
    [type, format] = useState(0),
    [duration, limit] = useState(1),
    [time, elapsed] = useState<number | null>(null),
    [url, link] = useState(""),
    [ext, extension] = useState(""),
    [error, fail] = useState("");
  const stop = useRef<(discard: boolean) => void>(() => {});
  useEffect(() => () => stop.current(true), []);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  const seconds = [3, 5, 10][duration];
  function start() {
    const src = canvas.current;
    if (!src || !src.width) return;
    link("");
    fail("");
    const dest = document.createElement("canvas"),
      w = (dest.width = type ? 1280 : 640),
      h = (dest.height = type ? 720 : 360);
    const ctx = dest.getContext("2d", { willReadFrequently: !type })!;
    let timer = 0,
      discard = false,
      rec: MediaRecorder | undefined,
      stream: MediaStream | undefined;
    const chunks: Blob[] = [];
    const gif = GIFEncoder();
    const palette = Array.from({ length: 256 }, (_, i) =>
      [((i >> 5) * 255) / 7, (((i >> 2) & 7) * 255) / 7, (i & 3) * 85].map(
        Math.round,
      ),
    );
    function done(file: Blob, ext: string) {
      if (discard) return;
      elapsed(null);
      if (!file.size) {
        fail("Sem quadros. Tente novamente.");
        return;
      }
      extension(ext);
      link(URL.createObjectURL(file));
    }
    function finish(cancel: boolean) {
      discard = cancel;
      clearInterval(timer);
      if (rec && rec.state !== "inactive") rec.stop();
      stream?.getTracks().forEach((t) => t.stop());
      if (!cancel && !type) {
        gif.finish();
        done(new Blob([gif.bytes()], { type: "image/gif" }), "gif");
      }
    }
    try {
      const began = performance.now();
      let frames = 0;
      function tick() {
        const delta = (performance.now() - began) / 1000;
        if (delta >= seconds && frames) {
          finish(false);
          return;
        }
        ctx.fillStyle = light ? "#f5f5f6" : "#09090a";
        ctx.fillRect(0, 0, w, h);
        if (src && src.width) {
          const scale = 0.94 * Math.min(w / src.width, h / src.height),
            dw = src.width * scale,
            dh = src.height * scale;
          ctx.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
        }
        if (!type) {
          const data = ctx.getImageData(0, 0, w, h).data,
            indices = new Uint8Array(w * h);
          for (let i = 0; i < indices.length; i++) {
            const k = i * 4;
            indices[i] =
              (data[k] & 224) | ((data[k + 1] & 224) >> 3) | (data[k + 2] >> 6);
          }
          gif.writeFrame(indices, w, h, { palette, delay: 100 });
        }
        elapsed(Math.floor(delta * 10) / 10);
        frames++;
      }
      if (type) {
        const mime = [
          "video/webm;codecs=vp9",
          "video/webm;codecs=vp8",
          "video/mp4",
          "video/webm",
        ].find((m) => MediaRecorder.isTypeSupported(m));
        if (!mime) throw Error();
        stream = dest.captureStream(24);
        rec = new MediaRecorder(stream, {
          mimeType: mime,
          videoBitsPerSecond: 5000000,
        });
        rec.ondataavailable = (e) => chunks.push(e.data);
        rec.onstop = () =>
          done(
            new Blob(chunks, { type: mime }),
            mime.includes("mp4") ? "mp4" : "webm",
          );
        rec.onerror = () => {
          finish(true);
          elapsed(null);
          fail("Não foi possível gravar. Experimente GIF.");
        };
        rec.start();
      }
      stop.current = finish;
      tick();
      timer = window.setInterval(tick, type ? 1000 / 24 : 100);
    } catch {
      finish(true);
      elapsed(null);
      fail("Gravação indisponível neste navegador. Experimente GIF.");
    }
  }
  return (
    <div className="border-b bg-[#0d0e10]">
      <div className="flex min-h-11 items-center justify-between gap-2 px-3 lg:px-6">
        <Button
          disabled={disabled && time === null}
          className="px-1 text-xs"
          variant="ghost"
          onClick={() => (time !== null ? stop.current(false) : show(!open))}
        >
          {time !== null ? (
            <Square className="fill-rose-400 text-rose-400" />
          ) : (
            <Video />
          )}
          {time !== null
            ? "Parar · " + time.toFixed(1) + " s"
            : "Exportar animação"}
        </Button>
        {url ? (
          <a
            className="flex items-center gap-2 text-sm text-primary"
            href={url}
            download={"ascii-create." + ext}
          >
            <Download size={15} />
            Baixar {ext.toUpperCase()}
          </a>
        ) : (
          <small className="text-right text-xs">
            {time !== null
              ? "Gravando a prévia"
              : still
                ? "Ative Efeitos para animar"
                : "GIF ou vídeo · sem áudio"}
          </small>
        )}
      </div>
      {open && time === null && (
        <div className="flex flex-wrap items-center gap-2 px-3 pb-3 lg:px-6">
          <div className="w-28">
            <Picker
              label="Formato"
              value={type}
              items={["GIF", "Vídeo"]}
              change={format}
            />
          </div>
          <div className="w-23">
            <Picker
              label="Duração"
              value={duration}
              items={["3 s", "5 s", "10 s"]}
              change={limit}
            />
          </div>
          <Button disabled={disabled} onClick={start}>
            Gravar
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title="Fechar"
            onClick={() => show(false)}
          >
            <X />
          </Button>
          {error && <p role="alert">{error}</p>}
        </div>
      )}
    </div>
  );
}
