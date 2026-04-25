'use client';

import { FormEvent, useEffect, useState } from 'react';
import { X, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GlassCard } from './GlassCard';
import { Category, InventoryItemInput } from '@/lib/types';
import * as Dialog from '@radix-ui/react-dialog';
import Link from 'next/link';
import CategoryButton from './CategoryButton';

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  onAdd: (item: InventoryItemInput) => Promise<void>;
}

export const AddItemModalRadix = ({ isOpen, onOpenChange, categories, onAdd }: Props) => {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [minStock, setMinStock] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const resetForm = () => {
    setName('');
    setCategoryId(categories[0]?.id || '');
    setQuantity('');
    setMinStock('');
    setPrice('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const newItem: InventoryItemInput = {
      name,
      category_id: categoryId,
      quantity: parseInt(quantity) || 0,
      min_stock: parseInt(minStock) || 0,
      price: parseInt(price) || 0,
    };
    await onAdd(newItem);
    resetForm();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="bg-background/30 fixed inset-0 z-200 backdrop-blur-sm" />
        <Dialog.Content className="fixed inset-0 z-201 flex items-center justify-center">
          <GlassCard className="relative mx-4 w-full max-w-md p-6">
            <div className="mb-6 flex items-center justify-between">
              <Dialog.Title className="text-foreground text-xl font-semibold">
                새 품목 추가
              </Dialog.Title>
              <Dialog.Close asChild>
                <button className="text-muted-foreground hover:text-foreground">
                  <X className="h-5 w-5" />
                </button>
              </Dialog.Close>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-foreground block text-sm font-medium">
                  카테고리
                </label>
                {categories.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    등록된 카테고리가 없습니다.{' '}
                    <Link href="/settings" className="text-accent-foreground underline">
                      카테고리 설정
                    </Link>
                    에서 추가하세요.
                  </p>
                ) : (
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
                )}
              </div>
              <div className="space-y-2">
                <label className="text-foreground block text-sm font-medium">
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
                  <label className="text-foreground block text-sm font-medium">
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
                  <label className="text-foreground block text-sm font-medium">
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
                <label className="text-foreground block text-sm font-medium">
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
              <div className="flex justify-end gap-3 pt-4">
                <Dialog.Close asChild>
                  <Button type="button" variant="outline">
                    취소
                  </Button>
                </Dialog.Close>
                <Button type="submit" disabled={categories.length === 0}>
                  <Plus className="h-4 w-4" />
                  추가하기
                </Button>
              </div>
            </form>
          </GlassCard>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
