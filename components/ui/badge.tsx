import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-primary/15 text-primary border border-primary/20",
        secondary: "bg-surface-elevated text-muted-foreground border border-border",
        outline: "border border-border text-muted-foreground",
        destructive: "bg-destructive/15 text-red-400 border border-destructive/20",
        success: "bg-green-500/15 text-green-400 border border-green-500/20",
        warning: "bg-amber-500/15 text-amber-400 border border-amber-500/20",
        scan: "bg-blue-500/15 text-blue-400 border border-blue-500/20",
        weight: "bg-amber-500/15 text-amber-400 border border-amber-500/20",
        implement: "bg-violet-500/15 text-violet-400 border border-violet-500/20",
        polish: "bg-green-500/15 text-green-400 border border-green-500/20",
        expand: "bg-pink-500/15 text-pink-400 border border-pink-500/20",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
export { Badge, badgeVariants };
