'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export function Header() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  // Don't render header on login and register pages
  if (pathname === '/login' || pathname === '/register') {
    return null;
  }

  return (
    <header className="bg-white shadow-sm">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Top">
        <div className="flex w-full items-center justify-between border-b border-indigo-500 py-6 lg:border-none">
          <div className="flex items-center
          ">
            <Link href="/" className="flex items-center">
              <img 
                src="/82a78e0996a66aeb4d079ebaeb5cee43da6f1f88.png" 
                alt="Highway Delight Logo" 
                className="h-20 w-auto"
              />
            </Link>
            <div className="ml-10 hidden space-x-8 lg:block">
              <Link href="/" className="text-base font-medium text-gray-500 hover:text-indigo-600">
                Home
              </Link>
              <Link href="/experience" className="ml-8 text-base font-medium text-gray-500 hover:text-indigo-600">
                Experience
              </Link>
              <Link href="/bookings" className="ml-8 text-base font-medium text-gray-500 hover:text-indigo-600">
                My Bookings
              </Link>
            </div>
          </div>
          <div className="ml-10 flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-700">Hi, </span>
                  <span className="ml-1 text-sm font-semibold text-indigo-700">{user.name}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    console.log('Signing out...');
                    logout();
                  }}
                  className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center rounded-md bg-white px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
