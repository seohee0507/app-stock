'use client';

import { useState, useEffect, FormEvent } from 'react';
import { X, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GlassCard } from './GlassCard';
import { Category, InventoryItem, InventoryItemInput } from '@/lib/types';
import * as Dialog from '@radix-ui/react-dialog';
import CategoryButton from './CategoryButton';

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  item: InventoryItem | null;
  categories: Category[];
  onUpdatedDetail: (item: InventoryItem) => void;
  onDelete: (id: string) => void;
}

export function EditItemModalRadix({
  isOpen,
  onOpenChange,
  item,
  categories,
  onUpdatedDetail,
  onDelete,
}: Props) {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [minStock, setMinStock] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => {
    if (item) {
      setName(item.name);
      setCategoryId(item.category_id);
      setQuantity(String(item.quantity));
      setMinStock(String(item.min_stock));
      setPrice(String(item.price));
    }
  }, [item]);

  if (!isOpen || !item) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const updatedItem: InventoryItemInput = {
      name,
      category_id: categoryId,
      quantity: parseInt(quantity) || 0,
      min_stock: parseInt(minStock) || 0,
      price: parseInt(price) || 0,
    };
    onUpdatedDetail({ ...item, ...updatedItem });
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="bg-background/30 fixed inset-0 backdrop-blur-sm" />
        <Dialog.Content className="fixed inset-0 flex items-center justify-center">
          <GlassCard className="relative z-10 mx-4 w-full max-w-md p-4">
            <div className="mb-4 flex items-center justify-between">
              <Dialog.Title className="text-foreground text-lg font-semibold">
                품목 수정
              </Dialog.Title>
              <Dialog.Close asChild>
                <button className="text-muted-foreground hover:text-foreground">
                  <X className="h-5 w-5" />
                </button>
              </Dialog.Close>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <CategoryButton
                    key={category.id}
                    onClick={setCategoryId}
                    category={category}
                    isActive={
                      categoryId === (category.id === 'all' ? undefined : category.id)
                    }
                  />
                ))}
              </div>
              <div className="space-y-2">
                <label className="text-foreground inline-block text-sm font-medium">
                  품목명
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="품목명 입력"
                  className="bg-secondary/50 border-border"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-foreground inline-block text-sm font-medium">
                    수량
                  </label>
                  <Input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="0"
                    className="bg-secondary/50 border-border"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-foreground inline-block text-sm font-medium">
                    최소 재고
                  </label>
                  <Input
                    type="number"
                    value={minStock}
                    onChange={(e) => setMinStock(e.target.value)}
                    placeholder="0"
                    className="bg-secondary/50 border-border"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-foreground inline-block text-sm font-medium">
                  가격 (원)
                </label>
                <Input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0"
                  className="bg-secondary/50 border-border"
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => onDelete(item.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  삭제
                </Button>
                <Dialog.Close asChild>
                  <Button type="button" variant="outline" className="ml-auto">
                    취소
                  </Button>
                </Dialog.Close>
                <Button type="submit">수정</Button>
              </div>
            </form>
          </GlassCard>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
