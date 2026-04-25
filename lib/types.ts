import { CategoryColor, CategoryIconName } from '@/components/categories';

// Database (from Supabase)
export interface Category {
  id: string;
  name: string;
  icon: CategoryIconName;
  color: CategoryColor;
  created_at: string;
  updated_at: string;
  itemCount: number;
}
export interface InventoryItem {
  id: string;
  category_id: string;
  categories: {
    id: string;
    name: string;
    icon: CategoryIconName;
    color: CategoryColor;
  } | null;
  name: string;
  quantity: number;
  min_stock: number;
  price: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock';
}

export interface InventoryItemInput {
  category_id: string;
  name: string;
  quantity: number;
  min_stock: number;
  price: number;
}
export type CategoryInput = Omit<Category, 'id' | 'created_at' | 'itemCount' | 'updated_at'>;

export interface StockStats {
  totalItems: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
}
export interface GetItemsParams {
  category?: string;
  status?: string;
  search?: string;
}
