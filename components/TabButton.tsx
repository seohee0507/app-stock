import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { ReactNode, useContext } from 'react';
import { TabsContext } from './Tabs';

interface TabButtonProps {
  isActive: boolean;
  onClick: () => void;
  className?: string;
  children: ReactNode;
}

function TabButton({ isActive, onClick, className, children }: TabButtonProps) {
  const { variant } = useContext(TabsContext);

  return (
    <Button
      type="button"
      size="xs"
      role="tab"
      aria-selected={isActive}
      isActive={isActive}
      variant={variant === 'glass' ? 'tabGlass' : 'tab'}
      onClick={onClick}
      className={cn(className)}
    >
      {children}
    </Button>
  );
}

export default TabButton;
