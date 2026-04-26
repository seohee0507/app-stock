'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export function Header() {
  const pathname = usePathname();

  const navItem = [
    { href: '/', label: '대시보드' },
    { href: '/stock', label: '재고' },
    { href: '/settings', label: '카테고리 설정' },
  ];

  return (
    <header className="border-border bg-background/60 sticky top-0 z-100 border-b backdrop-blur-xs">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-1">
            <div className="w-8">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="64"
                height="64"
                viewBox="0 0 64 64"
                fill="none"
                className="h-full w-full"
              >
                <g clipPath="url(#a)">
                  <path
                    fill="#375CAE"
                    d="M27.333 36a2 2 0 0 0-1.075-1.775L8.924 25.191C7.593 24.497 6 25.463 6 26.965V46a2 2 0 0 0 1.076 1.774L25.87 57.57a1 1 0 0 0 1.462-.887V36Z"
                  />
                  <path
                    fill="#243C72"
                    d="M25.9 7.386a8 8 0 0 1 7.718-.307l18.366 9.191c1.07.535 1.114 2.046.076 2.642l-21.673 12.45a1.5 1.5 0 0 1-1.441.03L8.364 20.647a1.5 1.5 0 0 1-.082-2.614L25.9 7.386Z"
                  />
                  <path
                    fill="#ABBADE"
                    d="M59.326 3.632c.507-.246 1.005.442.63.863-5.67 6.372-7.29 11.772-7.29 17.172v21.35a5.987 5.987 0 0 1-2.803 5.077 4712.657 4712.657 0 0 1-17.008 10.63.997.997 0 0 1-1.522-.85V31.116c0-6.71 2.788-14.29 7.321-17.442a.194.194 0 0 1 .026-.015L59.327 3.632Z"
                  />
                  <path
                    fill="#375CAE"
                    d="M51.984 16.27c1.07.535 1.114 2.047.076 2.642L31.337 30.815c.082-6.635 2.852-14.036 7.317-17.14a.199.199 0 0 1 .027-.016l4.103-1.994 9.2 4.605Z"
                  />
                </g>
                <defs>
                  <clipPath id="a">
                    <path fill="#fff" d="M0 0h64v64H0z" />
                  </clipPath>
                </defs>
              </svg>
            </div>
            <span className="text-foreground text-md hidden font-bold md:block">
              StockFlow
            </span>
          </Link>
          <nav className="flex items-center gap-2">
            {navItem.map((item, idx) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={idx}
                  href={item.href}
                  className={cn(
                    'hover:text-foreground px-0.5 py-1 text-sm font-medium transition-colors',
                    isActive
                      ? 'text-primary after:bg-primary relative font-bold after:absolute after:bottom-0 after:left-0 after:inline-block after:h-0.5 after:w-full after:content-[""]'
                      : 'text-muted-foreground',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
