'use client';

import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { Header } from '@/components/header';
import { GlassCard } from '@/components/GlassCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Pencil, Trash2, Save, X, Loader2, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { inventoryApi } from '@/lib/api/inventory';
import { Category, CategoryInput } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CATEGORY_ICONS, CATEGORY_COLORS } from '@/components/categories';
import CategoryIcon from '@/components/CategoryIcon';

interface CategoryFormInputProps {
  form: CategoryInput;
  setForm: Dispatch<SetStateAction<CategoryInput>>;
  onSave: () => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}
const CategoryFormInput = ({
  form,
  setForm,
  onSave,
  onCancel,
  saving,
}: CategoryFormInputProps) => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="popover" size="icon">
              <CategoryIcon name={form.icon} color={form.color} />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start">
            <div className="mb-3 flex flex-wrap gap-2">
              {CATEGORY_ICONS.map(({ name }) => {
                return (
                  <Button
                    variant="transparent"
                    size="icon-sm"
                    key={name}
                    onClick={() => setForm({ ...form, icon: name })}
                    className={cn(
                      'rounded-full border border-gray-300',
                      form.icon === name ? 'ring-primary ring-2 ring-offset-2' : '',
                    )}
                  >
                    <CategoryIcon name={name} className="text-gray-600" />
                  </Button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_COLORS.map(({ label, color, bg, outline }) => (
                <button
                  type="button"
                  key={color}
                  onClick={() => {
                    setForm({ ...form, color: color });
                    setOpen(false);
                  }}
                  className={cn(
                    'h-6 w-6 cursor-pointer rounded-full border-2 border-white outline-2 outline-transparent transition-all',
                    bg,
                    form.color === color ? `${outline}` : 'hover:scale-105',
                  )}
                  title={label}
                />
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Input
          placeholder="카테고리 이름"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="bg-secondary/50 border-border flex-1 text-sm"
          autoFocus
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel} size="sm">
          <X className="mr-1 h-4 w-4" />
          취소
        </Button>
        <Button
          variant="default"
          size="sm"
          onClick={onSave}
          disabled={!form.name.trim() || saving}
          className="bg-primary text-primary-foreground cursor-pointer"
        >
          {saving ? (
            <Loader2 className="mr-1 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-1 h-4 w-4" />
          )}
          저장
        </Button>
      </div>
    </div>
  );
};

export default function categorySettings() {
  const INITIAL_CATEGORY = {
    name: '',
    icon: CATEGORY_ICONS[0].name,
    color: CATEGORY_COLORS[0].color,
  };
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState<CategoryInput>(INITIAL_CATEGORY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    try {
      const categoriesData = await inventoryApi.getCategoriesWithCount();
      setCategories(categoriesData);
    } catch (error) {
      console.error('category item:', error);
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    fetchCategories();
  }, []);

  const onAddMode = () => {
    setEditingId(null);
    setCategoryForm(INITIAL_CATEGORY);
    setIsFormOpen(true);
  };

  const onEditMode = (category: Category) => {
    setEditingId(category.id);
    setCategoryForm({
      name: category.name.trim(),
      icon: category.icon,
      color: category.color,
    });
    setIsFormOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setCategoryForm(INITIAL_CATEGORY);
    setIsFormOpen(false);
  };

  const handleSaveCategory = async () => {
    if (!categoryForm.name.trim() || saving) return;
    setSaving(true);

    try {
      if (editingId) {
        const updated = await inventoryApi.updateCategory(editingId, categoryForm);
        setCategories((prev) =>
          prev.map((cat) =>
            cat.id === editingId ? { ...updated, itemCount: cat.itemCount } : cat,
          ),
        );
      } else {
        const added = await inventoryApi.addCategory(categoryForm);
        setCategories((prev) => [{ ...added, itemCount: 0 }, ...prev]);
      }

      resetForm(); // 성공시에만 닫기
    } catch (error) {
      console.error('save categories Error', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const category = categories.find((c) => c.id === id);
    if (!category) return;

    if ((category.itemCount ?? 0) > 0) {
      alert(
        `이 카테고리에 ${category.itemCount}개의 품목이 있습니다. 먼저 품목을 삭제하거나 다른 카테고리로 이동하세요.`,
      );
      return;
    }

    setSaving(true);

    try {
      await inventoryApi.deleteCategory(id);
      setCategories((prev) => prev.filter((cat) => cat.id !== id));
    } catch (error) {
      console.error('setting delete categories Error', error);
    } finally {
      setSaving(false);
    }
  };

  const formProps = {
    form: categoryForm,
    setForm: setCategoryForm,
    onSave: handleSaveCategory,
    onCancel: resetForm,
    saving,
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
            <h1 className="text-foreground text-xl font-bold">카테고리 설정</h1>
            <Button
              variant="primary"
              onClick={onAddMode}
              disabled={isLoading || isFormOpen}
              className="ml-auto"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              카테고리 추가
            </Button>
          </div>

          {/* Category Add Form */}
          {isFormOpen && !editingId && (
            <GlassCard className="border-primary/30 mb-4 border-2 px-2 py-4">
              <CategoryFormInput {...formProps} />
            </GlassCard>
          )}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="text-primary h-8 w-8 animate-spin" />
              <span className="text-muted-foreground ml-3 font-medium">
                불러오는 중...
              </span>
            </div>
          ) : (
            <div className="space-y-1">
              {/* Category List */}
              {categories.length === 0 ? (
                <div className="p-12 text-center">
                  <Tag className="text-muted-foreground mx-auto mb-4 h-8 w-8" />
                  <h3 className="text-foreground mb-2 font-medium">
                    등록된 카테고리가 없습니다.
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    새 카테고리를 추가하세요.
                  </p>
                </div>
              ) : (
                categories.map((category) => {
                  return (
                    <GlassCard key={category.id} className="px-2 py-2">
                      {/* Category Edit Form */}
                      {isFormOpen && editingId === category.id ? (
                        <CategoryFormInput {...formProps} />
                      ) : (
                        <div className="flex items-center gap-3">
                          <CategoryIcon name={category.icon} color={category.color} />
                          <div className="flex-1">
                            <h3 className="text-foreground font-semibold">
                              {category.name}
                            </h3>
                            <p className="text-muted-foreground text-sm">
                              {category.itemCount}개 품목
                            </p>
                          </div>
                          {!isFormOpen && (
                            <div className="pr-1">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => onEditMode(category)}
                                className="mr-2"
                              >
                                <Pencil className="h-4 w-4" />
                                <span className="sr-only">수정</span>
                              </Button>
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteCategory(category.id)}
                                disabled={saving}
                              >
                                <Trash2 className="h-4 w-4" />
                                <span className="sr-only">삭제</span>
                              </Button>
                            </div>
                          )}
                        </div>
                      )}
                    </GlassCard>
                  );
                })
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
