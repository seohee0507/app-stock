import { SVGProps } from 'react';
import { Icons, IconName } from './icons';
import { cn } from '@/lib/utils';

type IconSize = 'sm' | 'md' | 'lg';

export interface IconProps extends SVGProps<SVGSVGElement> {
  name?: IconName;
  size?: IconSize;
  className?: string;
}
export function Icon({ name, size = 'md', className = '', ...props }: IconProps) {
  if (!name || !Icons[name]) return null;
  const SVGIcon = Icons[name];

  const sizeStyle: Record<IconSize, string> = {
    sm: 'size-4',
    md: 'size-6',
    lg: 'size-8',
  };

  if (typeof SVGIcon !== 'function') {
    return <span>SVG Error</span>;
  }
  return (
    <SVGIcon
      className={cn('inline-flex shrink-0 items-center', sizeStyle[size], className)}
      {...props}
    />
  );
}

//export IconName: 지정된 name 이므로 name 제외
export const IconBox = (props: Omit<IconProps, 'name'>) => <Icon name="IconBox" {...props} />;
export const IconFruit = (props: Omit<IconProps, 'name'>) => <Icon name="IconFruit" {...props} />;
export const IconCoffee = (props: Omit<IconProps, 'name'>) => <Icon name="IconCoffee" {...props} />;
export const IconSyrup = (props: Omit<IconProps, 'name'>) => <Icon name="IconSyrup" {...props} />;
export const IconMilk = (props: Omit<IconProps, 'name'>) => <Icon name="IconMilk" {...props} />;
export const IconPowder = (props: Omit<IconProps, 'name'>) => <Icon name="IconPowder" {...props} />;
