'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Search, Bell, User } from 'lucide-react';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/inbox': 'Inbox',
  '/labels': 'Labels',
  '/filters': 'Filters',
  '/rules': 'Rules',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

function getPageTitle(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname];
  // Try matching the first segment for nested routes
  const segment = '/' + pathname.split('/').filter(Boolean)[0];
  return pageTitles[segment] || 'Email Manager';
}

interface HeaderProps {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
}

export default function Header({ user }: HeaderProps) {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-6 shadow-sm">
      {/* Page Title */}
      <h1 className="text-xl font-semibold text-gray-900">{title}</h1>

      {/* Right section */}
      <div className="flex items-center gap-4">
        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search emails..."
            className="h-9 w-64 rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-4 text-sm text-gray-700 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Notifications */}
        <button className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            3
          </span>
        </button>

        {/* User avatar/info */}
        <div className="flex items-center gap-3 border-l pl-4">
          {user?.image ? (
            <img
              src={user.image}
              alt={user.name || 'User'}
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
              <User className="h-4 w-4" />
            </div>
          )}
          <div className="hidden md:block">
            <p className="text-sm font-medium text-gray-700">
              {user?.name || 'Guest User'}
            </p>
            <p className="text-xs text-gray-400">
              {user?.email || 'Not signed in'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
