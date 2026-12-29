import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("border border-line bg-graphite transition-colors hover:border-volt/40", className)}
      {...props}
    />
  );
}
