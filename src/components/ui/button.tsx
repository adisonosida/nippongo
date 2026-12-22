import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { haptic } from "@/lib/haptic";

const buttonVariants = cva(
  "press inline-flex min-w-0 items-center justify-center gap-2 rounded-xl text-center font-bold leading-tight select-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-brand text-white shadow-[0_3px_0_#2f855a] hover:bg-brand-dark",
        danger: "bg-sakura text-white shadow-[0_3px_0_#c24747] hover:brightness-95",
        outline: "border-2 border-line bg-white text-navy shadow-[0_3px_0_#e5e7eb] hover:bg-slate-50",
        soft: "bg-brand-soft text-brand-dark hover:bg-emerald-100",
        ghost: "text-navy hover:bg-slate-100 press-flat",
        link: "text-brand-dark underline-offset-4 hover:underline p-0 h-auto min-h-0 press-none",
      },
      size: {
        sm: "min-h-10 px-3.5 py-1.5 text-sm",
        md: "min-h-12 px-5 py-2 text-base",
        lg: "min-h-14 px-6 py-3 text-base sm:text-lg",
        icon: "h-11 w-11 shrink-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, loading, children, disabled, type, onClick, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        type={asChild ? undefined : (type ?? "button")}
        aria-busy={loading || undefined}
        onClick={(e: React.MouseEvent<HTMLButtonElement>) => { if (variant !== "ghost" && variant !== "link") haptic("tap"); onClick?.(e); }}
        {...props}
      >
        {asChild ? children : (<>{loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}{children}</>)}
      </Comp>
    );
  },
);
Button.displayName = "Button";
