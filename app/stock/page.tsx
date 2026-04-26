'use client';

import { Suspense, useEffect, useState } from 'react';
import { Header } from '@/components/header';
import { Category, GetItemsParams, InventoryItem, InventoryItemInput } from '@/lib/types';
import { inventoryApi } from '@/lib/api/inventory';
import { InventoryTable } from '@/components/inventory-table';
import { GlassCard } from '@/components/GlassCard';
import Tabs from '@/components/Tabs';
import TabButton from '@/components/TabButton';
import { Button } from '@/components/ui/button';
import CategoryIcon from '@/components/CategoryIcon';
import { AddItemModalRadix } from '@/components/add-item-modal-radix';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Plus, Loader2, ChevronDown } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

function InventoryContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || undefined;
  const initialStatus = searchParams.get('status') || undefined;

  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isItemLoading, setIsItemLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const INITIAL_FILTER = {
    category: initialCategory,
    status: initialStatus,
    search: '',
  };
  const [filters, setFilters] = useState<GetItemsParams>(INITIAL_FILTER);

  useEffect(() => {
    const initPage = async () => {
      try {
        const dataCategories = await inventoryApi.getCategories();
        setCategories(dataCategories);
      } catch (error) {
        console.error('Fetch Categories Error', error);
      } finally {
        setIsLoading(false);
      }
    };

    initPage();
  }, []);
  const selectedCategory = categories.find((e) => e.id === filters.category);

  const fetchItems = async () => {
    setIsItemLoading(true);
    try {
      const dataItems = await inventoryApi.getItems(filters);
      setItems(dataItems);
    } catch (error) {
      console.error('Fetch Items Error', error);
    } finally {
      setIsItemLoading(false);
    }
  };
  useEffect(() => {
    fetchItems();
  }, [filters]);

  const handleFilterChange = (key: keyof GetItemsParams, value: string | undefined) => {
    if (filters[key] === value) return;
    setFilters((prev) => ({ ...prev, [key]: value }));
  };
  const handleFilterStatusAll = () => {
    if (filters.status === undefined) return;
    setFilters((prev) => ({ ...prev, status: undefined }));
  };

  // Add item : Modal - Supabase
  const handleAddItem = async (newItem: InventoryItemInput) => {
    try {
      const addedItem = await inventoryApi.addItem(newItem);
      setItems((prev) => [addedItem, ...prev]);
      setIsAddModalOpen(false);
      setFilters(INITIAL_FILTER);
    } catch (error) {
      console.error('added Error', error);
    }
  };

  // Edit items : Callback (Lifting State Up) - Supabase
  const handleSaveAllItems = async (
    updatedItems: InventoryItem[],
    idsToDelete: string[],
  ) => {
    try {
      await inventoryApi.syncInventoryItems(updatedItems, idsToDelete);
      setItems(updatedItems);
    } catch (error) {
      console.error('update failed', error);
    }
  };

  return (
    <div className="bg-background relative min-h-screen">
      {/* Background gradient */}
      <div className="pointer-events-none fixed inset-0">
        <div className="bg-primary/20 absolute -top-40 -right-40 h-80 w-80 rounded-full blur-[100px]" />
        <div className="bg-accent/15 absolute top-1/2 -left-40 h-96 w-96 rounded-full blur-[120px]" />
        <div className="bg-chart-4/20 absolute right-1/4 bottom-0 h-72 w-72 rounded-full blur-[100px]" />
      </div>

      <div className="relative">
        <Header />

        <main className="container mx-auto px-4 py-6">
          {/* Page Header */}
          <div className="mb-3 flex items-center">
            <h1 className="text-foreground text-xl font-bold">재고 품목 현황</h1>

            <Button
              variant="primary"
              onClick={() => setIsAddModalOpen(true)}
              disabled={isItemLoading || isEditMode}
              className="ml-auto"
            >
              {isItemLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              품목 추가
            </Button>
          </div>

          {/* Inventory Table */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="text-primary h-8 w-8 animate-spin" />
              <span className="text-muted-foreground ml-3 font-medium">
                불러오는 중...
              </span>
            </div>
          ) : (
            <GlassCard>
              <div className="border-border overflow-x-auto border-b px-2 py-1">
                {/* Inventory Table Filter */}
                <div className="grid-cols-max grid min-w-md grid-flow-col justify-start gap-2">
                  <Tabs variant="glass">
                    <TabButton
                      isActive={filters.status === undefined}
                      onClick={handleFilterStatusAll}
                    >
                      전체
                    </TabButton>
                    <TabButton
                      isActive={filters.status === 'in-stock'}
                      onClick={() => handleFilterChange('status', 'in-stock')}
                    >
                      재고 있음
                    </TabButton>
                    <TabButton
                      isActive={filters.status === 'low-stock'}
                      onClick={() => handleFilterChange('status', 'low-stock')}
                    >
                      재고 부족
                    </TabButton>
                    <TabButton
                      isActive={filters.status === 'out-of-stock'}
                      onClick={() => handleFilterChange('status', 'out-of-stock')}
                    >
                      품절
                    </TabButton>
                  </Tabs>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <div className="border-border text-foreground inline-flex cursor-pointer items-center gap-1 rounded-sm border pr-1 pl-2 text-xs inset-shadow-sm">
                        {!selectedCategory ? (
                          '카테고리 전체'
                        ) : (
                          <>
                            <CategoryIcon
                              name={selectedCategory.icon}
                              color={selectedCategory.color}
                              size="sm"
                            />
                            {selectedCategory.name}
                          </>
                        )}
                        <ChevronDown className="h-4 w-4"></ChevronDown>
                      </div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="start"
                      className="bg-popover border-border backdrop-blur-xs"
                    >
                      <DropdownMenuItem
                        onSelect={() => {
                          handleFilterChange('category', undefined);
                        }}
                        className="cursor-pointer"
                      >
                        <div className="inline-flex items-center">
                          <span className="text-xs">카테고리 전체</span>
                        </div>
                      </DropdownMenuItem>
                      {categories.map((category) => (
                        <DropdownMenuItem
                          key={category.id}
                          onSelect={() => {
                            handleFilterChange('category', category.id);
                          }}
                          className="cursor-pointer gap-1.5"
                        >
                          <CategoryIcon
                            name={category.icon}
                            color={category.color}
                            size="sm"
                          />
                          <span className="text-xs">{category.name}</span>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {isItemLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="text-primary h-8 w-8 animate-spin" />
                  <span className="text-muted-foreground ml-3 font-medium">
                    불러오는 중...
                  </span>
                </div>
              ) : (
                <InventoryTable
                  items={items}
                  onSyncInventory={handleSaveAllItems}
                  categories={categories}
                  isEditMode={isEditMode}
                  setIsEditMode={setIsEditMode}
                />
              )}
            </GlassCard>
          )}
        </main>
      </div>

      {/* Add Item Modal */}
      <AddItemModalRadix
        isOpen={isAddModalOpen}
        onOpenChange={(open) => setIsAddModalOpen(open)}
        categories={categories}
        onAdd={handleAddItem}
      />
    </div>
  );
}

export default function InventoryStock() {
  return (
    <Suspense
      fallback={
        <div className="bg-background flex min-h-screen items-center justify-center">
          <Loader2 className="text-primary h-8 w-8 animate-spin" />
        </div>
      }
    >
      <InventoryContent />
    </Suspense>
  );
}
