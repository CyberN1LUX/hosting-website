import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-display font-extrabold uppercase tracking-[0.03em] leading-none cursor-pointer transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-55 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_10px_24px_-14px_var(--primary)] hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-14px_var(--primary)]",
        outline:
          "text-primary shadow-[inset_0_0_0_2px_var(--primary)] hover:bg-primary hover:text-primary-foreground",
        ink: "bg-foreground text-background hover:-translate-y-0.5",
        secondary:
          "bg-card text-foreground shadow-[inset_0_0_0_1.5px_var(--line-strong)] hover:shadow-[inset_0_0_0_1.5px_var(--primary)] hover:text-primary",
        destructive:
          "text-destructive shadow-[inset_0_0_0_2px_var(--destructive)] hover:bg-destructive hover:text-destructive-foreground",
        ghost: "text-soft hover:bg-accent hover:text-primary",
        link: "text-primary underline-offset-4 hover:underline normal-case tracking-normal font-semibold",
      },
      size: {
        default: "h-11 px-5 text-[13px]",
        xs: "h-7 px-3 text-[10.5px] [&_svg]:size-3",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-6 text-[13px]",
        icon: "h-9 w-9",
        "icon-xs": "h-6 w-6 [&_svg]:size-3",
        "icon-sm": "h-8 w-8",
        "icon-lg": "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
