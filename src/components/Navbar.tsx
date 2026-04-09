'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CaliforniaLogo } from '@/components/CaliforniaLogo';

export function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/prd', label: 'PRD' },
    { href: '/visualize', label: 'Visualize →' },
  ];

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '32px 48px',
        background: 'transparent',
        pointerEvents: 'none',
      }}
    >
      <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', pointerEvents: 'auto' }}>
        <CaliforniaLogo size={22} />
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '14px',
            fontWeight: 700,
            letterSpacing: '5px',
            textTransform: 'uppercase',
            background: 'linear-gradient(90deg, #FFD700 0%, #FF8C00 55%, #FF4500 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          CalSpots
        </span>
      </Link>

      <ul style={{ display: 'flex', gap: 40, listStyle: 'none', margin: 0, padding: 0, pointerEvents: 'auto' }}>
        {links.map(({ href, label }) => {
          const isActive = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <li key={href}>
              <Link
                href={href}
                style={{
                  textDecoration: 'none',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: '12px',
                  letterSpacing: '3px',
                  textTransform: 'uppercase',
                  color: isActive ? '#FF8C00' : '#fff',
                  opacity: isActive ? 1 : 0.35,
                  transition: 'opacity 0.3s, color 0.3s',
                }}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
