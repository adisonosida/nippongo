import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-all select-none disabled:pointer-events-none disabled:opacity-50 active:translate-y-[2px] active:shadow-none",
  {
    variants: {
      variant: {
        primary: "bg-brand text-white shadow-[0_3px_0_#2f855a] hover:bg-brand-dark",
        danger: "bg-sakura text-white shadow-[0_3px_0_#c24747] hover:brightness-95",
        outline: "border-2 border-line bg-white text-navy shadow-[0_3px_0_#e5e7eb] hover:bg-slate-50",
        soft: "bg-brand-soft text-brand-dark hover:bg-emerald-100",
        ghost: "text-navy hover:bg-slate-100 active:translate-y-0",
        link: "text-brand-dark underline-offset-4 hover:underline active:translate-y-0 p-0 h-auto",
      },
      size: {
        sm: "h-9 px-3 text-sm",
        md: "h-11 px-5 text-sm sm:text-base",
        lg: "h-13 px-6 text-base",
        icon: "h-10 w-10",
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
  ({ className, variant, size, asChild, loading, children, disabled, type, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        type={asChild ? undefined : (type ?? "button")}
        {...props}
      >
        {asChild ? children : (<>{loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}{children}</>)}
      </Comp>
    );
  },
);
Button.displayName = "Button";
