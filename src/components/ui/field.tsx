import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const box = "min-h-12 w-full rounded-[5px] border-2 border-ink/25 bg-white px-3 py-2 text-ink focus:border-ink focus:outline-none focus-visible:outline-3";

/** A labelled control. The hint and the problem are read out together with it. */
function Frame({ label, hint, problem, className, children }: { label: string; hint?: string; problem?: string; className?: string; children: (ids: { id: string; "aria-describedby"?: string; "aria-invalid"?: true }) => ReactNode }) {
  const id = useId();
  const note = problem ?? hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      {children({ id, ...(note && { "aria-describedby": `${id}-note` }), ...(problem && { "aria-invalid": true as const }) })}
      {note && <p id={`${id}-note`} className={cn("mt-1 text-[.95rem]", problem ? "font-semibold text-alarm" : "text-moss")}>{note}</p>}
    </div>
  );
}

type Extra = { label: string; hint?: string; problem?: string; wrap?: string };
export const Input = ({ label, hint, problem, wrap, className, ...props }: ComponentProps<"input"> & Extra) => (
  <Frame {...{ label, hint, problem }} className={wrap}>{(ids) => <input {...ids} {...props} className={cn(box, problem && "border-alarm", className)} />}</Frame>
);
export const TextArea = ({ label, hint, problem, wrap, className, ...props }: ComponentProps<"textarea"> & Extra) => (
  <Frame {...{ label, hint, problem }} className={wrap}>{(ids) => <textarea rows={3} {...ids} {...props} className={cn(box, problem && "border-alarm", className)} />}</Frame>
);
export const Select = ({ label, hint, problem, wrap, className, children, ...props }: ComponentProps<"select"> & Extra) => (
  <Frame {...{ label, hint, problem }} className={wrap}>{(ids) => <select {...ids} {...props} className={cn(box, className)}>{children}</select>}</Frame>
);

/** Radio buttons drawn as a row of blocks. */
export function Choice<T extends string>({ legend, name, options, value, onChange, dark, hideLegend }: { legend: string; name: string; options: { value: T; label: ReactNode; disabled?: boolean }[]; value: T | ""; onChange: (value: T) => void; dark?: boolean; hideLegend?: boolean }) {
  return (
    <fieldset>
      <legend className={cn("mb-2 font-semibold", hideLegend && "sr-only")}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="relative">
            <input type="radio" name={name} value={o.value} checked={value === o.value} disabled={o.disabled} onChange={() => onChange(o.value)} className="peer absolute inset-0 size-full opacity-0" />
            <span className={cn("flex min-h-11 min-w-12 items-center justify-center rounded-[5px] border-2 px-3.5 py-1.5 text-center font-medium peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blaze peer-disabled:opacity-40",
              dark ? "border-chalk/40 peer-checked:border-chalk peer-checked:bg-chalk peer-checked:text-ink" : "border-ink/25 bg-white peer-checked:border-ink peer-checked:bg-ink peer-checked:text-chalk")}>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
