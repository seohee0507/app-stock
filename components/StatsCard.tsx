'use client';

import { GlassCard } from './GlassCard';
import { cn } from '@/lib/utils';
import { ChevronRight, LucideIcon } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { cva, VariantProps } from 'class-variance-authority';
import Link from 'next/link';

interface StatsCardProps extends VariantProps<typeof statsVariants> {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    positive: boolean;
  };
  className?: string;
  isLoading?: boolean;
  href?: string;
}

const statsVariants = cva('px-3 py-3 sm:py-4 hover:shadow-lg group', {
  variants: {
    variant: {
      default: '',
      info: 'border-info/30 hover:border-info/40 [&_.stats-bg]:bg-info/30 [&_.stats-text]:text-info',
      warning:
        'border-warning/30 hover:border-warning/40 [&_.stats-bg]:bg-warning/15 [&_.stats-text]:text-warning [&_.stats-border]:border-warning/30',
      danger:
        'border-destructive/30 hover:border-destructive/40 [&_.stats-bg]:bg-destructive/15 [&_.stats-text]:text-destructive [&_.stats-border]:border-destructive/30',
    },
  },
});

export function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  className,
  isLoading,
  variant,
  href,
}: StatsCardProps) {
  const StatusWrapper = href ? Link : 'div';
  return (
    <StatusWrapper href={href ?? '/'}>
      <GlassCard hover className={cn(statsVariants({ variant, className }))}>
        <div className="relative flex flex-col items-start justify-between sm:flex-row">
          <div className="order-2 sm:order-1">
            <p className="text-foreground mb-1.5 text-xs">{title}</p>
            {isLoading ? (
              <Skeleton className="h-7" />
            ) : (
              <p className="text-foreground text-xl font-bold sm:text-2xl">{value}</p>
            )}
            {trend && (
              <p
                className={cn(
                  'absolute top-0 right-0 rounded-full border px-1 text-xs font-medium text-white sm:static sm:mt-1.5 sm:border-0 sm:text-xs',
                  trend.positive
                    ? 'text-accent border-accent'
                    : 'text-destructive border-destructive',
                )}
              >
                {trend.positive ? '+' : '-'}
                {trend.value}% <span className="hidden sm:inline">지난 주 대비</span>
              </p>
            )}
          </div>
          <div className="stats-bg order-1 mb-2 rounded-xl p-2 sm:order-2">
            <Icon className="stats-text h-4 w-4" />
          </div>
        </div>
        {variant === 'danger' &&
          (isLoading ? (
            <Skeleton className="mt-2 h-8" />
          ) : (
            <div className="stats-border stats-bg group-hover:bg-destructive/30 mt-2 flex items-center justify-between rounded-sm border px-2 py-1.5 transition-colors">
              <span className="stats-text group-hover:text-forground text-[12px]">
                즉시 확인이 필요합니다
              </span>
              <ChevronRight className="stats-text group-hover:text-forground h-3 w-3" />
            </div>
          ))}
        {variant === 'warning' &&
          (isLoading ? (
            <Skeleton className="mt-2 h-8" />
          ) : (
            <div className="stats-border stats-bg group-hover:bg-destructive/30 mt-2 flex items-center justify-between rounded-sm border px-2 py-1.5 transition-colors">
              <span className="stats-text group-hover:text-forground text-[12px]">
                조치가 필요합니다
              </span>
              <ChevronRight className="stats-text group-hover:text-forground h-3 w-3" />
            </div>
          ))}
      </GlassCard>
    </StatusWrapper>
  );
}
