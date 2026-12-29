import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "flex h-10 w-full border border-line bg-obsidian px-3 py-2 text-sm text-bone placeholder:text-steel/70 focus:border-volt focus:outline-none font-sans",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";
