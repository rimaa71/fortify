import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-[background-color,color,border-color,transform,box-shadow,opacity] duration-200 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:brightness-110 active:brightness-95',
        accent:
          'bg-[linear-gradient(120deg,hsl(var(--glow)),hsl(var(--glow)/0.72))] text-primary-foreground shadow-[0_10px_30px_-12px_hsl(var(--glow)/0.45)] hover:brightness-110',
        secondary:
          'border border-border/70 bg-secondary/70 text-secondary-foreground hover:border-foreground/20 hover:bg-secondary',
        outline:
          'border border-border/70 bg-transparent text-foreground hover:border-foreground/25 hover:bg-secondary/50',
        ghost: 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground',
        subtle: 'text-foreground/70 hover:bg-secondary/60 hover:text-foreground',
        destructive:
          'bg-destructive text-destructive-foreground hover:brightness-110 active:brightness-95',
      },
      size: {
        default: 'h-10 px-5 py-2',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-12 px-7 text-[0.95rem]',
        xl: 'h-14 px-9 text-lg',
        icon: 'h-10 w-10',
        'icon-sm': 'h-8 w-8',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = 'Button';

export { buttonVariants };
