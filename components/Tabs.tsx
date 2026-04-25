import { cn } from '@/lib/utils';
import { cva, VariantProps } from 'class-variance-authority';
import { createContext, ReactNode } from 'react';

export const TabsContext = createContext<{
  variant?: VariantProps<typeof tabsVariants>['variant'];
}>({
  variant: 'default',
});

interface TabsProps {
  children: ReactNode;
  variant?: VariantProps<typeof tabsVariants>['variant'];
  className?: string;
}

const tabsVariants = cva('inline-flex items-center gap-1 ', {
  variants: {
    variant: {
      default: '',
      glass: 'bg-gray-100 inset-shadow-sm inset-shadow-gray/80 rounded-sm p-1',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

function Tabs({ children, variant = 'default', className }: TabsProps) {
  return (
    <TabsContext.Provider value={{ variant }}>
      <div className={cn(tabsVariants({ variant, className }))}>{children}</div>
    </TabsContext.Provider>
  );
}

export default Tabs;
