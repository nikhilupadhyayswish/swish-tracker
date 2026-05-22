'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Upload, MessageSquare, ChefHat } from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { href: '/',        label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/upload',  label: 'Upload Data', icon: Upload },
  { href: '/whatsapp',label: 'WhatsApp',   icon: MessageSquare },
]

export default function Navbar() {
  const path = usePathname()
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 flex items-center h-14 gap-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-violet-700 text-lg mr-4">
          <ChefHat className="w-6 h-6" />
          <span>Swish Tracker</span>
        </Link>
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              'flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-md transition-colors',
              path === href
                ? 'bg-violet-50 text-violet-700'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        ))}
        <div className="ml-auto flex items-center gap-2 text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
          Live
        </div>
      </div>
    </nav>
  )
}
