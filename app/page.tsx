'use client';

import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Header } from '@/components/header';
import { StatsCard } from '@/components/StatsCard';
import { CategoryCard } from '@/components/CategoryCard';
import { GlassCard } from '@/components/GlassCard';
import { Category, InventoryItem } from '@/lib/types';
import { inventoryApi } from '@/lib/api/inventory';
import {
  Package,
  AlertTriangle,
  XCircle,
  ArrowRight,
  CircleDollarSign,
} from 'lucide-react';

export default function InventoryDashboard() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const dataCategories = await inventoryApi.getCategoriesWithCount();
      setCategories(dataCategories);

      const dataItems = await inventoryApi.getItems({});
      setItems(dataItems);
    } catch (error) {
      console.error('Dashboard Error', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (value: number) => {
    return (
      new Intl.NumberFormat('ko-KR', {
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format(value) + '원'
    );
  };

  const currentStats = {
    totalItems: items.length,
    totalValue: items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    outOfStockItems: items.filter((item) => item.status === 'out-of-stock'),
    lowStockItems: items.filter((item) => item.status === 'low-stock'),
  };

  const criticalStockList = [
    currentStats.outOfStockItems,
    currentStats.lowStockItems,
  ].flat();

  const criticalItemsMap = useMemo(() => {
    return criticalStockList.reduce<Record<string, InventoryItem[]>>((acc, item) => {
      if (!acc[item.category_id]) {
        acc[item.category_id] = [];
      }
      acc[item.category_id].push(item);

      return acc;
    }, {});
  }, [criticalStockList]);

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
          <div className="mb-5">
            <h1 className="text-foreground text-xl font-bold">대시보드</h1>
            <p className="text-muted-foreground mt-2">재고 현황을 한눈에 확인하세요</p>
          </div>

          <div className="space-y-6 lg:col-span-2">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatsCard
                title="품절 품목"
                variant="danger"
                value={currentStats.outOfStockItems.length}
                icon={XCircle}
                trend={{ value: 1, positive: false }}
                isLoading={isLoading}
                href={`/stock?status=out-of-stock`}
              />
              <StatsCard
                title="재고 부족"
                variant="warning"
                value={currentStats.lowStockItems.length}
                icon={AlertTriangle}
                trend={{ value: 2, positive: false }}
                isLoading={isLoading}
                href={`/stock?status=low-stock`}
              />
              <StatsCard
                title="총 품목 수"
                variant="info"
                value={currentStats.totalItems.toLocaleString()}
                icon={Package}
                trend={{ value: 12, positive: true }}
                isLoading={isLoading}
              />
              <StatsCard
                title="총 재고 가치"
                variant="info"
                value={formatCurrency(currentStats.totalValue)}
                icon={CircleDollarSign}
                trend={{ value: 8, positive: true }}
                isLoading={isLoading}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Categories */}
              <GlassCard className="px-3 pt-3.5 pb-2.5">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-foreground font-semibold">카테고리</h2>
                  {!isLoading && categories.length > 0 && (
                    <Link
                      href="/stock"
                      className="bg-background border-border/80 hover:bg-muted text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 inline-flex h-7 items-center border px-2 text-sm shadow-xs"
                    >
                      전체 보기
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  )}
                </div>

                <Swiper
                  slidesPerView="auto"
                  spaceBetween={10}
                  observer={true}
                  observeParents={true}
                  className="pb-0.5 [&:not(.swiper-initialized)_.swiper-wrapper]:gap-2.5"
                >
                  {isLoading ? (
                    Array.from({ length: 4 }).map((_, idx) => (
                      <SwiperSlide key={`skeleton-${idx}`} className="w-25!">
                        <CategoryCard isLoading />
                      </SwiperSlide>
                    ))
                  ) : categories.length === 0 ? (
                    <p className="text-muted-foreground text-sm">
                      등록된 카테고리가 없습니다.{' '}
                      <Link href="/settings" className="text-accent-foreground underline">
                        카테고리 설정
                      </Link>
                      에서 추가하세요.
                    </p>
                  ) : (
                    categories.map((category) => (
                      <SwiperSlide key={category.id} className="w-25!">
                        <CategoryCard
                          href={`/stock?category=${category.id}`}
                          category={category}
                          isLoading={isLoading}
                        />
                      </SwiperSlide>
                    ))
                  )}
                </Swiper>
              </GlassCard>

              {/* Stock Overview Mini Chart */}
              <GlassCard className="p-4">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-foreground font-semibold">재고 현황</h2>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1.5">
                      <div className="bg-accent h-2 w-2 rounded-full" />
                      <span className="text-muted-foreground text-sm">정상</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="bg-chart-3 h-2 w-2 rounded-full" />
                      <span className="text-muted-foreground text-sm">부족</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="bg-destructive h-2 w-2 rounded-full" />
                      <span className="text-muted-foreground text-sm">품절</span>
                    </div>
                  </div>
                </div>
                <div className="flex h-32 items-end gap-2">
                  {[65, 45, 80, 30, 90, 55, 70, 40, 85, 25, 60, 75].map((height, i) => (
                    <div
                      key={i}
                      className="bg-primary/60 hover:bg-primary flex-1 cursor-pointer rounded-t-md transition-all"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
                <div className="text-muted-foreground mt-4 flex justify-between text-xs">
                  <span>1월</span>
                  <span>2월</span>
                  <span>3월</span>
                  <span>4월</span>
                  <span>5월</span>
                  <span>6월</span>
                  <span>7월</span>
                  <span>8월</span>
                  <span>9월</span>
                  <span>10월</span>
                  <span>11월</span>
                  <span>12월</span>
                </div>
              </GlassCard>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
