import { InventoryItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { cva, VariantProps } from 'class-variance-authority';

interface BadgeStatusProps
  extends
    Pick<InventoryItem, 'status' | 'quantity' | 'min_stock'>,
    VariantProps<typeof badgeVariants> {
  className?: string;
  formatNumber: (value: string | number) => string;
}

const badgeVariants = cva(
  'inline-flex items-center justify-center rounded-sm px-1.5 text-sm font-medium',
  {
    variants: {
      variant: {
        default: '',
        'in-stock': 'bg-info/15 text-info',
        'low-stock': 'bg-warning/15 text-warning',
        'out-of-stock': 'bg-destructive/15 text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function BadgeStatus({ quantity, min_stock, formatNumber, className }: BadgeStatusProps) {
  const currentStatus = (() => {
    if (quantity <= 0) return 'out-of-stock';
    if (quantity < min_stock) return 'low-stock';
    return 'in-stock';
  })();

  const statusLabel = {
    'in-stock': '재고 여유',
    'low-stock': '재고 부족',
    'out-of-stock': '품절',
  }[currentStatus];

  return (
    <span
      title={statusLabel}
      aria-label={statusLabel}
      className={cn(badgeVariants({ variant: currentStatus, className }))}
    >
      {formatNumber(quantity)}
    </span>
  );
}

export default BadgeStatus;
