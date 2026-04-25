import { cn } from '@/lib/utils';
import { CATEGORY_ICONS, CATEGORY_COLORS, CategoryIconName, CategoryColor } from './categories';
import { IconProps } from './ui/icon';

interface CategoryIconProps {
  name: CategoryIconName;
  color?: CategoryColor;
  className?: string;
}
const CategoryIcon = ({ name, color, className, ...props }: CategoryIconProps & IconProps) => {
  const { icon: IconComp } = CATEGORY_ICONS.find((i) => i.name === name) || CATEGORY_ICONS[0];
  const categoryColor = CATEGORY_COLORS.find((c) => c.color === color) || CATEGORY_COLORS[0];

  return <IconComp className={cn(categoryColor.text, className)} {...props} />;
};

export default CategoryIcon;
