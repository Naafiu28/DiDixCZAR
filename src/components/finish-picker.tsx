"use client";

import { useId } from "react";
import { KNITS, TABS } from "@/lib/shop";
import type { Finish } from "@/lib/types";

/** Swatches for the one shoe that is made in the colours you pick. */
export function FinishPicker({ finish, onChange }: { finish: Finish; onChange: (finish: Finish) => void }) {
  const id = useId();
  const row = (part: keyof Finish, title: string, colours: [string, string][]) => (
    <fieldset>
      <legend className="mb-2 font-semibold">{title} <span className="font-normal opacity-80">{finish[part]}</span></legend>
      <div className="flex gap-2.5">
        {colours.map(([name, colour]) => (
          <label key={name} className="relative" title={name}>
            <input type="radio" name={`${id}-${part}`} checked={finish[part] === name} onChange={() => onChange({ ...finish, [part]: name })} className="absolute inset-0 size-full opacity-0" aria-label={name} />
            <span className="swatch block" style={{ "--c": colour } as React.CSSProperties} />
          </label>
        ))}
      </div>
    </fieldset>
  );
  return (
    <div className="flex flex-wrap gap-x-8 gap-y-4">
      {row("knit", "Knit", Object.entries(KNITS).map(([name, [colour]]) => [name, colour]))}
      {row("tab", "Tab", Object.entries(TABS))}
    </div>
  );
}
