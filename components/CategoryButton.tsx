import CategoryIcon from './CategoryIcon';
import { CategoryColor, CategoryIconName } from './categories';
import TabButton from './TabButton';
import { cn } from '@/lib/utils';

interface CategoryButtonProps {
  category: {
    id: string;
    name: string;
    icon?: CategoryIconName;
    color?: CategoryColor;
  };
  isActive: boolean;
  onClick: (categoriId: string) => void;
  className?: string;
}

function CategoryButton({ category, isActive, onClick, className }: CategoryButtonProps) {
  return (
    <TabButton
      onClick={() => onClick(category.id)}
      isActive={isActive}
      className={cn('h-7', className)}
    >
      {category.icon && category.color && (
        <CategoryIcon name={category.icon} color={category.color} size="sm" />
      )}
      <span>{category.name}</span>
    </TabButton>
  );
}

export default CategoryButton;
