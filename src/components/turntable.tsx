"use client";

import { useEffect, useRef, useState } from "react";
import { shot } from "@/lib/asset";
import { cn } from "@/lib/utils";
import { TurnIcon } from "./icons";

const FRAMES = 24;
const side = (frame: number) => ["front", "right side", "back", "left side"][Math.round(frame / 6) % 4];

/** A product photographed from 24 sides. Drag it, or use the arrow keys. */
export function Turntable({ id, name, className }: { id: string; name: string; className?: string }) {
  const [frame, setFrame] = useState(0);
  const [turned, setTurned] = useState(false);
  const pictures = useRef<HTMLImageElement[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; frame: number } | null>(null);

  function load() {
    if (pictures.current.length) return;
    pictures.current = Array.from({ length: FRAMES }, (_, i) => Object.assign(new Image(), { src: shot(id, `spin-${String(i).padStart(2, "0")}`), onload: () => draw(i) }));
  }
  const current = useRef(0);
  function draw(only?: number) {
    const picture = pictures.current[current.current];
    const context = canvas.current?.getContext("2d");
    if (!context || !picture?.complete || !picture.naturalWidth || (only !== undefined && only !== current.current)) return;
    context.clearRect(0, 0, 480, 600);
    context.drawImage(picture, 0, 0, 480, 600);
  }
  function show(next: number) {
    load();
    const wrapped = ((Math.round(next) % FRAMES) + FRAMES) % FRAMES;
    current.current = wrapped;
    setFrame(wrapped);
    setTurned(true);
  }
  useEffect(() => { draw(); }, [frame, turned]);

  return (
    <div
      role="slider" tabIndex={0} aria-label={`Turn the ${name}`} aria-valuemin={0} aria-valuemax={360 - 360 / FRAMES} aria-valuenow={(frame * 360) / FRAMES} aria-valuetext={side(frame)}
      className={cn("relative aspect-[4/5] cursor-grab touch-pan-y select-none active:cursor-grabbing", className)}
      onPointerEnter={load} onFocus={load}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, frame: current.current }; load(); }}
      onPointerMove={(e) => { if (drag.current) { const next = drag.current.frame + ((e.clientX - drag.current.x) / e.currentTarget.clientWidth) * FRAMES * 0.75; if (Math.round(next) !== Math.round(drag.current.frame) || turned) show(next); } }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
      onKeyDown={(e) => {
        const to = { ArrowLeft: frame - 1, ArrowRight: frame + 1, PageDown: frame - 6, PageUp: frame + 6, Home: 0, End: 12 }[e.key];
        if (to !== undefined) { e.preventDefault(); show(to); }
      }}
    >
      <img src={shot(id, "front")} alt={`${name}, front`} width={960} height={1200} draggable={false} className={cn("size-full object-contain", turned && "invisible")} />
      <canvas ref={canvas} width={480} height={600} aria-hidden="true" className={cn("absolute inset-0 size-full", !turned && "hidden")} />
      {!turned && <span className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto flex w-fit items-center gap-2 rounded-[5px] bg-deep/85 px-3 py-1.5 text-chalk"><TurnIcon className="size-5" />Drag to turn</span>}
    </div>
  );
}
