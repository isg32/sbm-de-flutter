import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground shadow",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground",
        outline: "text-foreground",
        success:
          "border-transparent bg-success/10 text-success border-success/20",
        warning:
          "border-transparent bg-warning/10 text-warning border-warning/20",
        pending:
          "border-transparent bg-muted text-muted-foreground",
        paid:
          "border-transparent bg-success/10 text-success",
        unpaid:
          "border-transparent bg-destructive/10 text-destructive",
        overdue:
          "border-transparent bg-warning/10 text-warning",
        low:
          "border-transparent bg-muted text-muted-foreground",
        normal:
          "border-transparent bg-primary/10 text-primary",
        high:
          "border-transparent bg-warning/10 text-warning",
        urgent:
          "border-transparent bg-destructive/10 text-destructive",
        in_progress:
          "border-transparent bg-secondary/10 text-secondary",
        resolved:
          "border-transparent bg-success/10 text-success",
        approved:
          "border-transparent bg-success/10 text-success",
        rejected:
          "border-transparent bg-destructive/10 text-destructive",
        cancelled:
          "border-transparent bg-muted text-muted-foreground",
        closed:
          "border-transparent bg-muted text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
