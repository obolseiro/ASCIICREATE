import { useState, useEffect, useRef } from "react";
import { ghost, planet } from "@/lib/ascii";
export function Hero({ active }: { active: boolean }) {
  const [frame, tick] = useState(4),
    last = useRef(0);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      if (!document.hidden) tick((n) => n + 1);
    }, 130);
    return () => clearInterval(timer);
  }, [active]);
  return (
    <div
      className="hero relative isolate grid place-content-center overflow-hidden border-b text-center"
      onPointerMove={(e) => {
        if (!active || performance.now() - last.current < 48) return;
        last.current = performance.now();
        const root = e.currentTarget,
          r = root.getBoundingClientRect(),
          x = e.clientX - r.left,
          y = e.clientY - r.top;
        root.style.setProperty("--x", x + "px");
        root.style.setProperty("--y", y + "px");
        const el = document.createElement("span");
        el.className = "spark";
        el.setAttribute("aria-hidden", "true");
        el.textContent = "*+#01@%="[Math.floor(Math.random() * 8)];
        el.style.left = x + "px";
        el.style.top = y + "px";
        root.append(el);
        setTimeout(() => el.remove(), 730);
      }}
    >
      <pre aria-hidden className="orbit left-[15%]">
        {planet(frame)}
      </pre>
      <pre aria-hidden className="orbit left-[85%]">
        {ghost(frame)}
      </pre>
      <h1 className="relative text-[clamp(2.45rem,5vw,4.45rem)] leading-tight font-semibold tracking-[-.065em]">
        Crie arte <span className="text-primary shine">ASCII</span>
      </h1>
      <p className="relative mt-2 px-5 text-sm tracking-tight text-zinc-400 lg:text-[17px]">
        Transforme textos, emojis e imagens em arte com caracteres.
      </p>
    </div>
  );
}
