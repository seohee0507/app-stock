'use client';

import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({ children, className, hover = false }: GlassCardProps) {
  return (
    <div
      className={cn(
        'bg-card relative rounded-lg border border-gray-300 backdrop-blur-xs',
        hover &&
          'hover:bg-card/80 hover:border-primary/30 transition-all duration-300 hover:shadow-md hover:backdrop-blur-sm',
        className,
      )}
    >
      {children}
    </div>
  );
}
