"use client";

import { useEffect, useRef, useState } from "react";
import { asset, shot } from "@/lib/asset";
import type { RunnerScene } from "@/lib/runner-scene";
import { MADE_TO_ORDER } from "@/lib/shop";
import type { Finish } from "@/lib/types";
import { cn } from "@/lib/utils";

const STEP = Math.PI / 12;

/** The runner in 3D, in the colours that are picked. Drag it or use the arrow keys to turn it. Without WebGL the photograph stays. */
export function Runner3D({ finish, className }: { finish: Finish; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<RunnerScene | null>(null);
  const first = useRef(finish);
  const [state, setState] = useState<"loading" | "ready" | "photo">("loading");

  useEffect(() => {
    const element = canvas.current!;
    let gone = false;
    const observer = new ResizeObserver(() => scene.current?.resize());
    import("@/lib/runner-scene")
      .then(({ createRunner }) => createRunner(element, asset("/models/runner.glb"), first.current, matchMedia("(prefers-reduced-motion: reduce)").matches))
      .then((made) => {
        if (gone) return made.dispose();
        scene.current = made;
        observer.observe(element.parentElement!);
        setState("ready");
      })
      .catch(() => { if (!gone) setState("photo"); });
    return () => { gone = true; observer.disconnect(); scene.current?.dispose(); scene.current = null; };
  }, []);
  useEffect(() => { first.current = finish; scene.current?.paint(finish); }, [finish]);

  return (
    <div className={cn("relative touch-pan-y select-none", className)}>
      <img src={shot(MADE_TO_ORDER, "front")} alt="Apex Urban Runner, a pair of knit running shoes" width={960} height={1200} className={cn("absolute inset-0 size-full object-contain transition-opacity duration-300", state === "ready" && "opacity-0")} />
      <canvas
        ref={canvas} data-state={state} tabIndex={state === "ready" ? 0 : -1} role="img" aria-label={`The runner in ${finish.knit.toLowerCase()} knit with a ${finish.tab.toLowerCase()} tab. Use the arrow keys to turn it.`}
        className={cn("absolute inset-0 size-full cursor-grab rounded-lg active:cursor-grabbing", state !== "ready" && "opacity-0")}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) scene.current?.turn(e.movementX * 0.011); }}
        onKeyDown={(e) => { const way = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (way) { e.preventDefault(); scene.current?.turn(way * STEP); } }}
      />
    </div>
  );
}
