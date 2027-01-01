import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const button = cva("inline-flex items-center justify-center gap-2 rounded-[5px] font-semibold leading-tight transition-colors disabled:opacity-50", {
  variants: {
    look: {
      main: "bg-blaze text-ink hover:bg-[#ff7a49]",
      dark: "bg-deep text-chalk hover:bg-olive",
      line: "border-2 border-current bg-transparent hover:bg-black/10",
      quiet: "bg-transparent hover:bg-black/10",
    },
    size: { md: "min-h-12 px-6 py-3", sm: "min-h-10 px-4 py-2 text-[.97rem]", icon: "size-12" },
  },
  defaultVariants: { look: "main", size: "md" },
});

export function Button({ className, look, size, type = "button", ...props }: ComponentProps<"button"> & VariantProps<typeof button>) {
  return <button type={type} className={cn(button({ look, size }), className)} {...props} />;
}
