'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CaliforniaLogo } from '@/components/CaliforniaLogo';

export function Navbar() {
  const pathname = usePathname();

  const links = [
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
        padding: '0 2rem',
        height: '56px',
        background: 'rgba(10, 10, 15, 0.88)',
        backdropFilter: 'blur(14px)',
        borderBottom: '1px solid rgba(255, 140, 0, 0.13)',
      }}
    >
      <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <CaliforniaLogo size={22} />
        <span
          style={{
            fontFamily: 'NeueHaasDisplay, sans-serif',
            fontSize: '18px',
            fontWeight: 700,
            background: 'linear-gradient(90deg, #FFD700 0%, #FF8C00 55%, #FF4500 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          CalSpots
        </span>
      </Link>

      <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
        {links.map(({ href, label }) => {
          const isActive = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              style={{
                textDecoration: 'none',
                padding: '6px 16px',
                borderRadius: '100px',
                fontSize: '13px',
                fontWeight: 600,
                color: isActive ? '#FF8C00' : '#94a3b8',
                background: isActive ? 'rgba(255, 140, 0, 0.1)' : 'transparent',
                border: `1px solid ${isActive ? 'rgba(255,140,0,0.3)' : 'transparent'}`,
                transition: 'all 0.15s',
              }}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
