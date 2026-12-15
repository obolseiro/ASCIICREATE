import { useState, useEffect, useRef, type RefObject } from "react";
import { Camera, CameraOff, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";
import { Picker } from "./picker";
import { cameraFrame, simulation, type Point } from "@/lib/physics";
export function Live({
  camera,
  width,
  pointer,
  output,
}: {
  camera: boolean;
  width: number;
  pointer: RefObject<Point | null>;
  output: (grid: string[]) => void;
}) {
  const [kind, setKind] = useState(0),
    [power, setPower] = useState(1),
    [paused, pause] = useState(false),
    [seed, reset] = useState(0);
  const [mirror, flip] = useState(true),
    [invert, reverse] = useState(false),
    [status, setStatus] = useState("off"),
    [error, fail] = useState("");
  const stream = useRef<MediaStream | null>(null),
    video = useRef<HTMLVideoElement>(null),
    generation = useRef(0);
  function stop() {
    generation.current++;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
  }
  function off() {
    stop();
    setStatus("off");
    pause(false);
  }
  useEffect(() => {
    function away() {
      if (document.hidden && stream.current) off();
    }
    document.addEventListener("visibilitychange", away);
    window.addEventListener("pagehide", off);
    return () => {
      stop();
      pointer.current = null;
      document.removeEventListener("visibilitychange", away);
      window.removeEventListener("pagehide", off);
    };
  }, [pointer]);
  async function start() {
    fail("");
    setStatus("waiting");
    const id = ++generation.current;
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 } },
        audio: false,
      });
      if (generation.current !== id || !video.current) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = media;
      video.current.srcObject = media;
      media.getVideoTracks()[0].onended = () => {
        if (generation.current === id) off();
      };
      await video.current.play();
      if (id === generation.current) {
        setStatus("on");
        pause(false);
      }
    } catch (e) {
      if (id === generation.current) {
        off();
        fail(
          e instanceof DOMException && e.name === "NotAllowedError"
            ? "Permita o acesso à câmera nas configurações deste site."
            : "Câmera indisponível. Confira o dispositivo e use HTTPS ou localhost.",
        );
      }
    }
  }
  const controls = useRef({ power, paused, mirror, invert });
  useEffect(() => {
    controls.current = { power, paused, mirror, invert };
  }, [power, paused, mirror, invert]);
  useEffect(() => {
    const h = Math.max(15, Math.round(width * 0.31)),
      update = simulation(kind, width, h);
    const buffer = document.createElement("canvas");
    buffer.width = width;
    buffer.height = h;
    const ctx = buffer.getContext("2d", { willReadFrequently: true })!;
    let frame = 0;
    function tick() {
      const opts = controls.current;
      if (opts.paused && frame) return;
      frame++;
      output(
        camera
          ? cameraFrame(
              ctx,
              status === "on" ? video.current : null,
              frame / 24,
              opts.mirror,
              opts.invert,
            )
          : update(pointer.current, opts.power),
      );
    }
    tick();
    const interval = window.setInterval(tick, 1000 / 24);
    return () => clearInterval(interval);
  }, [kind, width, camera, seed, status, output, pointer]);
  return (
    <div className="col-span-full grid gap-4">
      {camera ? (
        <>
          <video ref={video} playsInline muted hidden />
          <Button
            variant={status === "on" ? "outline" : "default"}
            onClick={status === "off" ? start : off}
          >
            {status === "on" ? <CameraOff /> : <Camera />}
            {status === "off"
              ? "Ativar câmera"
              : status === "on"
                ? "Desligar câmera"
                : "Cancelar acesso"}
          </Button>
          <p className="text-xs text-zinc-400" role="status">
            {error ||
              (status === "on"
                ? "Ao vivo · Sem áudio. O vídeo fica no dispositivo."
                : "Demonstração sem câmera. Ative para aparecer em ASCII.")}
          </p>
          <div className="flex gap-5 text-sm">
            {["Espelhar", "Inverter tons"].map((label, i) => (
              <label key={i} className="flex items-center gap-2">
                <input
                  className="accent-primary"
                  type="checkbox"
                  checked={i ? invert : mirror}
                  onChange={(e) => (i ? reverse : flip)(e.target.checked)}
                />
                {label}
              </label>
            ))}
          </div>
        </>
      ) : (
        <>
          <div>
            <p className="mb-2 font-medium">Simulação</p>
            <Picker
              label="Simulação"
              value={kind}
              items={["Ondas na água", "Fonte de partículas", "Órbita"]}
              change={(i) => {
                setKind(i);
                pause(false);
              }}
            />
          </div>
          <p className="text-xs text-zinc-400">
            {
              [
                "Arraste pela prévia para criar ondas.",
                "Arraste para mover a fonte de partículas.",
                "Arraste para atrair os caracteres.",
              ][kind]
            }
          </p>
          <label className="text-sm">
            {["Intensidade", "Gravidade", "Atração"][kind]}{" "}
            <small className="float-right">{power.toFixed(1)}×</small>
            <input
              type="range"
              min=".3"
              max="2"
              step=".1"
              value={power}
              onChange={(e) => setPower(+e.target.value)}
            />
          </label>
        </>
      )}
      <div className="flex gap-2">
        <Button
          className="flex-1"
          variant="outline"
          onClick={() => pause(!paused)}
        >
          {paused ? <Play /> : <Pause />}
          {paused ? "Continuar" : camera ? "Congelar quadro" : "Pausar"}
        </Button>
        {!camera && (
          <Button
            variant="outline"
            title="Reiniciar"
            onClick={() => {
              reset(seed + 1);
              pause(false);
            }}
          >
            <RotateCcw />
          </Button>
        )}
      </div>
    </div>
  );
}
