'use client';

import { Category, InventoryItem } from '@/lib/types';
import Link from 'next/link';
import { GlassCard } from './GlassCard';
import CategoryIcon from './CategoryIcon';
import { Skeleton } from './ui/skeleton';

interface Props {
  category?: Category;
  href?: string;
  isLoading?: boolean;
  categoryCriticalItems?: InventoryItem[] | undefined;
}

export function CategoryCard({
  href,
  category,
  categoryCriticalItems,
  isLoading,
}: Props) {
  if (isLoading) {
    return (
      <GlassCard hover className="px-4 py-2">
        <div className="flex items-center gap-4">
          <Skeleton className="size-6" />
          <div className="flex-1">
            <Skeleton className="h-6" />
            <Skeleton className="mt-1 h-4" />
          </div>

          <div className="bg-muted h-1.5 w-18 overflow-hidden rounded-full">
            <Skeleton className="h-full rounded-full" />
          </div>
        </div>
      </GlassCard>
    );
  }

  if (!category) return null;
  return (
    <Link href={href ?? '/'} className="block">
      <GlassCard hover className="px-4 py-2">
        <div className="flex items-center gap-4">
          <CategoryIcon name={category.icon} color={category.color} />
          <div className="flex-1">
            <h3 className="text-foreground font-medium">{category.name}</h3>
            <p className="text-muted-foreground text-sm">
              전체 {category.itemCount} 품목
            </p>
          </div>
          {categoryCriticalItems === undefined ? (
            '안정'
          ) : (
            <div>
              <div className="bg-muted h-1.5 w-18 overflow-hidden rounded-full">
                <div
                  className="bg-primary h-full rounded-full"
                  style={{
                    width: `${Math.min((categoryCriticalItems.length / category.itemCount) * 100, 100)}%`,
                  }}
                />
              </div>
              <p className="text-muted-foreground mt-1 text-right text-xs">
                {categoryCriticalItems.length} / {category.itemCount}
              </p>
            </div>
          )}
        </div>
      </GlassCard>
    </Link>
  );
}
