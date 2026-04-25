'use client';

import { Category } from '@/lib/types';
import Link from 'next/link';
import { GlassCard } from './GlassCard';
import CategoryIcon from './CategoryIcon';
import { Skeleton } from './ui/skeleton';

interface Props {
  category?: Category;
  href?: string;
  isLoading?: boolean;
}

export function CategoryCard({ href, category, isLoading }: Props) {
  if (isLoading) {
    return (
      <GlassCard className="px-1.5 py-2">
        <Skeleton className="size-6" />
        <div className="flex-1">
          <Skeleton className="mt-1 h-5" />
          <Skeleton className="mt-0.5 h-4.5" />
        </div>
      </GlassCard>
    );
  }

  if (!category) return null;
  return (
    <Link href={href ?? '/'} className="block">
      <GlassCard hover className="px-1.5 py-2">
        <CategoryIcon name={category.icon} color={category.color} />
        <div className="flex-1">
          <h3 className="text-foreground mt-1 text-sm font-medium break-all">
            {category.name}
          </h3>
          <p className="text-muted-foreground mt-0.5 text-[12px] font-medium">
            전체 {category.itemCount} 품목
          </p>
        </div>
      </GlassCard>
    </Link>
  );
}
