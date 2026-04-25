import { createClient } from '@/lib/supabase/client';
import {
  Category,
  CategoryInput,
  GetItemsParams,
  InventoryItem,
  InventoryItemInput,
} from '@/lib/types';

const supabase = createClient();

export const inventoryApi = {
  async getCategories(): Promise<Category[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data as Category[];
  },

  async getCategoriesWithCount(): Promise<Category[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('*, inventory_items(count)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    return data.map((cat) => ({
      ...cat,
      itemCount: cat.inventory_items?.[0]?.count ?? 0,
    }));
  },

  async addCategory(newCategory: CategoryInput): Promise<Category> {
    const { data, error } = await supabase
      .from('categories')
      .insert([newCategory])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Category;
  },

  async updateCategory(id: string, update: CategoryInput): Promise<Category> {
    const { data, error } = await supabase
      .from('categories')
      .update(update)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Category;
  },

  async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase.from('categories').delete().eq('id', id);

    if (error) throw new Error(error.message);
  },

  async getItems({ category, status, search }: GetItemsParams): Promise<InventoryItem[]> {
    const categoryQuery = category ? '*, categories!inner(*)' : '*, categories(*)';
    let query = supabase.from('inventory_items').select(categoryQuery);

    if (category) query = query.eq('categories.id', category);
    if (status) query = query.eq('status', status);
    if (search) query = query.eq('status', status);

    const { data, error } = await query
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data as InventoryItem[];
  },

  async addItem(newItem: InventoryItemInput): Promise<InventoryItem> {
    const { data, error } = await supabase
      .from('inventory_items')
      .insert([newItem])
      .select('*, categories(*)')
      .single();

    if (error) throw new Error(error.message);
    return data as InventoryItem;
  },

  // in() : 다중 필터 - 반복문 사용하지말고 필터로 한번에 처리
  // upsert() : Update + Insert - id 있는지 확인 후 한번에 Update
  async syncInventoryItems(items: InventoryItem[], idsToDelete: string[]): Promise<void> {
    if (idsToDelete.length > 0) {
      const { error } = await supabase
        .from('inventory_items')
        .delete()
        .in('id', idsToDelete);

      if (error) throw new Error(error.message);
    }

    if (items.length > 0) {
      const upsertData = items.map((item, index) => ({
        id: item.id,
        category_id: item.category_id,
        name: item.name,
        quantity: item.quantity,
        min_stock: item.min_stock,
        price: item.price,
        sort_order: index,
      }));

      const { error } = await supabase
        .from('inventory_items')
        .upsert(upsertData, { onConflict: 'id' });

      if (error) throw new Error(error.message);
    }
  },
};
