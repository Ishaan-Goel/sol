'use client';

import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/Navbar';

export function NavWrapper() {
  const pathname = usePathname();
  if (pathname === '/visualize') return null;
  return <Navbar />;
}
