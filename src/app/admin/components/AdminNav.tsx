'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/admin', label: 'Inicio' },
  { href: '/admin/pictogramas', label: 'Pictogramas' },
  { href: '/admin/pictogramas/nuevo', label: 'Nuevo' },
  { href: '/admin/ra', label: 'Realidad aumentada' },
]

function isActive(href: string, pathname: string): boolean {
  if (href === '/admin') return pathname === '/admin'
  if (href === '/admin/pictogramas/nuevo') return pathname === href
  return (
    pathname === href ||
    (pathname.startsWith(`${href}/`) && pathname !== '/admin/pictogramas/nuevo')
  )
}

export function AdminNav() {
  const pathname = usePathname()
  return (
    <nav className="flex gap-1 text-sm">
      {LINKS.map((link) => {
        const active = isActive(link.href, pathname)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
              active
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
