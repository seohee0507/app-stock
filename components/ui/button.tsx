import { ComponentProps } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export interface ButtonProps
  extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}
const buttonVariants = cva(
  'inline-flex border items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive enabled:cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-accent text-primary-foreground hover:bg-accent/90',
        primary: 'bg-primary border-primary text-primary-foreground hover:bg-primary/90',
        secondary:
          'bg-secondary text-secondary-foreground border-primary/50 hover:bg-secondary/80',
        gray: 'bg-muted text-secondary-foreground border-border',
        destructive:
          'bg-destructive/5 border-destructive/30 text-destructive hover:bg-destructive/15 focus-visible:ring-destructive/20',
        outline:
          'border bg-background border-border hover:bg-muted text-accent-foreground',
        ghost: 'hover:bg-muted hover:text-accent-foreground dark:hover:bg-accent/50',
        link: 'text-primary underline-offset-4 hover:underline',
        popover:
          'relative border-border text-secondary-foreground after:content-[""] after:absolute after:right-0.5 after:bottom-0.5 after:inline-block after:width-0 after:height-0 after:border-b-7 after:border-l-7 after:border-t-transparent after:border-r-transparent after:border-b-primary after:border-l-transparent',
        transparent: 'bg-white border-transparent',
        tab: 'bg-muted text-muted-foreground border-muted font-medium transition-all',
        tabGlass: 'text-muted-foreground border-transparent font-medium transition-all',
      },
      isActive: { true: '', false: '' },
      size: {
        xs: 'h-6 rounded-sm gap-1 px-2.5 text-xs has-[>svg]:px-1.5 leading-4',
        sm: 'h-8 rounded-sm gap-1 px-4 text-sm has-[>svg]:px-1.5',
        default: 'h-8 rounded-sm px-4 has-[>svg]:px-3',
        lg: 'h-10 rounded-md px-6 has-[>svg]:px-4',
        icon: 'size-9',
        'icon-sm': 'size-8',
        'icon-lg': 'size-10',
      },
    },
    compoundVariants: [
      {
        variant: 'tab',
        isActive: true,
        class: 'text-primary border-primary bg-secondary drop-shadow-sm',
      },
      {
        variant: 'tabGlass',
        isActive: true,
        class: 'text-foreground bg-white border-white inset-shadow-accent drop-shadow-sm',
      },
    ],
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Button({
  variant,
  size,
  isActive,
  asChild = false,
  className,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, isActive, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
