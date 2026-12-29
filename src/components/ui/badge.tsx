import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest border",
  {
    variants: {
      variant: {
        volt: "border-volt/50 bg-volt/15 text-volt",
        neutral: "border-line bg-panel text-bone/80",
        outline: "border-steel/40 text-steel",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
