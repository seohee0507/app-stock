import { FC, SVGProps } from 'react';
import Box from './box.svg';
import Fruit from './fruit.svg';
import Coffee from './coffee.svg';
import Syrup from './syrup.svg';
import Milk from './milk.svg';
import Powder from './powder.svg';

export const Icons = {
  IconBox: Box as FC<SVGProps<SVGSVGElement>>,
  IconFruit: Fruit as FC<SVGProps<SVGSVGElement>>,
  IconCoffee: Coffee as FC<SVGProps<SVGSVGElement>>,
  IconSyrup: Syrup as FC<SVGProps<SVGSVGElement>>,
  IconMilk: Milk as FC<SVGProps<SVGSVGElement>>,
  IconPowder: Powder as FC<SVGProps<SVGSVGElement>>,
} as const;
export type IconName = keyof typeof Icons;
