'use client';

import {
  useState,
  useRef,
  useEffect,
  DragEvent,
  Dispatch,
  SetStateAction,
  FormEvent,
} from 'react';
import { Category, InventoryItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Package, GripVertical, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CategoryIcon from './CategoryIcon';
import InputTable from './InputTable';
import { EditItemModalRadix } from './edit-item-modal-radix';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import BadgeStatus from './BadgeStatus';

interface Props {
  items: InventoryItem[];
  onSyncInventory: (
    updateItems: InventoryItem[],
    deleteItemIds: string[],
  ) => Promise<void>;
  categories: Category[];
  isEditMode: boolean;
  setIsEditMode: Dispatch<SetStateAction<boolean>>;
}

export function InventoryTable({
  items,
  onSyncInventory,
  categories,
  isEditMode,
  setIsEditMode,
}: Props) {
  const originalItems = useRef<InventoryItem[]>([]);
  const [editBuffer, setEditBuffer] = useState<InventoryItem[]>([]);
  const dragNode = useRef<HTMLTableRowElement | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const deleteItemIds = useRef<string[]>([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editDetail, setEditDetail] = useState<InventoryItem | null>(null);

  const handleEditStart = () => {
    originalItems.current = [...items];
    setEditBuffer([...items]);
    setIsEditMode(true);
  };
  const handleInputChange = (id: string, field: keyof InventoryItem, value: any) => {
    let nextValue = value;

    switch (field) {
      case 'name':
        nextValue = value.trimStart();
        break;

      case 'quantity':
      case 'price':
        nextValue = value.replace(/\D/g, '');
        break;

      default:
        nextValue = value;
    }

    setEditBuffer((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: nextValue } : item)),
    );
  };
  const handleEditCancel = () => {
    setEditBuffer([]);
    deleteItemIds.current = [];
    setIsEditMode(false);
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isEditMode) {
        e.preventDefault();
        e.returnValue = ''; // 브라우저 표준 경고창 표시
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isEditMode]);

  // Edit items : Drag Sort Order
  const handleDragStart = (e: DragEvent<HTMLTableRowElement>, index: number) => {
    setDraggedIndex(index);
    dragNode.current = e.currentTarget;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.currentTarget.outerHTML);

    setTimeout(() => {
      if (dragNode.current) {
        dragNode.current.style.opacity = '0.5';
      }
    }, 0);
  };
  const handleDragEnd = () => {
    if (dragNode.current) {
      dragNode.current.style.opacity = '1';
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
    dragNode.current = null;
  };
  const handleDragOver = (e: DragEvent<HTMLTableRowElement>, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };
  const handleDrop = (e: DragEvent<HTMLTableRowElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const newItems = [...editBuffer];
    const [draggedItem] = newItems.splice(draggedIndex, 1);
    newItems.splice(dropIndex, 0, draggedItem);

    const reorderedItems = newItems.map((item, index) => ({
      ...item,
      sort_order: index,
    }));
    setEditBuffer(reorderedItems);

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Edit item : Modal
  const openEditModal = (item: InventoryItem) => {
    setEditDetail(item);
    setIsEditModalOpen(true);
  };
  const handleUpdatedDetail = (updatedItem: InventoryItem) => {
    const targetCategory = categories.find((cat) => cat.id === updatedItem.category_id);

    const updatedItemRow: InventoryItem = {
      ...updatedItem,
      categories: targetCategory || null,
    };

    setEditBuffer((prev) =>
      prev.map((item) => (item.id === updatedItemRow.id ? updatedItemRow : item)),
    );
    setIsEditModalOpen(false);
    setEditDetail(null);
  };

  // Edit item : Delete
  const handleDeleteItem = (id: string) => {
    if (confirm('정말 삭제하시겠습니까?')) {
      setEditBuffer((prev) => prev.filter((item) => item.id !== id));
      deleteItemIds.current.push(id);
      if (isEditModalOpen) setIsEditModalOpen(false);
    }
  };

  // Edit items : Lifting State Up
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const isDirty = JSON.stringify(originalItems.current) !== JSON.stringify(editBuffer);
    if (isDirty) {
      await onSyncInventory(editBuffer, deleteItemIds.current);
      deleteItemIds.current = [];
    }
    setIsEditMode(false);
  };

  // formatter
  const formatNumber = (value: string | number) => {
    const num = Number(value);
    if (isNaN(num) || value === '') return '';

    return new Intl.NumberFormat('ko-KR', {
      style: 'decimal',
    }).format(num);
  };
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  };

  /* Inventory Items*/
  return items.length === 0 ? (
    <div className="p-12 text-center">
      <Package className="text-muted-foreground mx-auto mb-4 h-8 w-8" />
      <h3 className="text-foreground mb-2 font-medium">등록된 품목이 없습니다</h3>
      <p className="text-muted-foreground text-sm">새 품목을 추가해보세요</p>
    </div>
  ) : (
    <>
      <form onSubmit={handleSubmit}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-md">
            <thead>
              <tr className="bg-muted/30 border-border/40 border-b">
                {isEditMode && <th className="w-6 px-2 py-2"></th>}
                <th className="text-muted-foreground px-2 py-2 text-left text-xs font-medium">
                  카테고리
                </th>
                <th className="text-muted-foreground px-2 py-2 text-left text-xs font-medium">
                  품목
                </th>
                <th className="text-muted-foreground px-2 py-2 text-right text-xs font-medium">
                  수량
                </th>
                <th className="text-muted-foreground px-2 py-2 text-right text-xs font-medium">
                  가격
                </th>
                {isEditMode && (
                  <th className="text-muted-foreground px-2 py-2 text-right text-xs font-medium"></th>
                )}
                {!isEditMode && (
                  <th className="text-muted-foreground px-2 py-2 text-left text-xs font-medium">
                    최근 업데이트
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {!isEditMode
                ? items.map((item) => (
                    <tr
                      key={item.id}
                      className="border-border/50 hover:bg-muted/20 border-b last:border-b-0"
                    >
                      <td className="p-2">
                        <div className="inline-flex items-center gap-1.5">
                          <CategoryIcon
                            name={item.categories?.icon || 'IconBox'}
                            color={item.categories?.color || 'chart-1'}
                            size="sm"
                          />
                          <span className="text-xs leading-4">
                            {item.categories?.name}
                          </span>
                        </div>
                      </td>
                      <td className="p-2">
                        <span className="text-foreground text-sm font-medium">
                          {item.name}
                        </span>
                      </td>
                      <td className="p-2 text-right">
                        <BadgeStatus
                          status={item.status}
                          min_stock={item.min_stock}
                          quantity={item.quantity}
                          formatNumber={formatNumber}
                        />
                      </td>
                      <td className="p-2 text-right whitespace-nowrap">
                        <span className="text-xs">{formatNumber(item.price)}</span>
                        <span className="ml-1 inline-block text-xs">원</span>
                      </td>
                      <td className="p-2">
                        <span className="text-muted-foreground text-xs whitespace-nowrap">
                          {formatDate(item.updated_at)}
                        </span>
                      </td>
                    </tr>
                  ))
                : editBuffer.map((item, index) => (
                    <tr
                      key={item.id}
                      draggable={isEditMode}
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDrop={(e) => handleDrop(e, index)}
                      onDragEnd={handleDragEnd}
                      className={cn(
                        'border-border/50 hover:bg-muted/20 cursor-grab border-b transition-all last:border-b-0 active:cursor-grabbing',
                        draggedIndex === index && 'opacity-50',
                        dragOverIndex === index && 'bg-primary/10 border-primary/30',
                      )}
                    >
                      <td className="px-2 py-1">
                        <GripVertical className="text-muted-foreground h-4 w-4" />
                      </td>
                      <td className="py-1 pr-2 pl-1">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <div className="inline-flex items-center gap-1.5">
                              <CategoryIcon
                                name={item.categories?.icon || 'IconBox'}
                                color={item.categories?.color || 'chart-1'}
                                size="sm"
                              />
                              <span className="text-xs leading-4">
                                {item.categories?.name}
                              </span>
                            </div>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="start"
                            className="bg-popover border-border backdrop-blur-xs"
                          >
                            <div className="grid gap-1">
                              {categories.map((category) => (
                                <DropdownMenuItem
                                  key={category.id}
                                  asChild
                                  onSelect={() => {
                                    handleInputChange(
                                      item.id,
                                      'category_id',
                                      category.id,
                                    );
                                    handleInputChange(item.id, 'categories', category);
                                  }}
                                >
                                  <div className="inline-flex items-center">
                                    <CategoryIcon
                                      name={category.icon}
                                      color={category.color}
                                      size="sm"
                                    />
                                    <span className="text-xs">{category.name}</span>
                                  </div>
                                </DropdownMenuItem>
                              ))}
                            </div>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                      <td className="px-2 py-1">
                        <InputTable
                          type="text"
                          value={item.name}
                          onChange={(e) =>
                            handleInputChange(item.id, 'name', e.target.value)
                          }
                          required
                        />
                      </td>
                      <td className="px-2 py-1">
                        <InputTable
                          type="text"
                          value={formatNumber(item.quantity)}
                          onChange={(e) =>
                            handleInputChange(item.id, 'quantity', e.target.value)
                          }
                          className="text-right"
                        />
                      </td>
                      <td className="px-2 py-1 text-right">
                        <div className="flex items-center">
                          <InputTable
                            type="text"
                            value={formatNumber(item.price)}
                            onChange={(e) =>
                              handleInputChange(item.id, 'price', e.target.value)
                            }
                            className="text-right"
                          />
                          <span className="ml-1 inline-block text-xs">원</span>
                        </div>
                      </td>
                      <td className="w-22 px-2 py-1 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(item)}
                          className="mr-2"
                        >
                          <Pencil className="h-4 w-4" />
                          <span className="sr-only">수정</span>
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">삭제</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        <div className="border-border border-t p-2 text-right">
          {!isEditMode ? (
            <Button type="button" size="sm" onClick={handleEditStart}>
              수정
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="gray"
                size="sm"
                onClick={handleEditCancel}
                className="mr-2"
              >
                변경 취소
              </Button>
              <Button type="submit" size="sm">
                변경 저장
              </Button>
            </>
          )}
        </div>
      </form>

      {/* Edit Item Modal */}
      <EditItemModalRadix
        isOpen={isEditModalOpen}
        onOpenChange={(open) => {
          setIsEditModalOpen(open);
          if (!open) {
            setEditDetail(null);
          }
        }}
        item={editDetail}
        categories={categories}
        onUpdatedDetail={handleUpdatedDetail}
        onDelete={handleDeleteItem}
      />
    </>
  );
}
