'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function Sidebar() {
  const pathname = usePathname()

  const isActive = (path: string) => pathname.startsWith(path)

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col">
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-xl font-bold">SignalPro</h1>
        <p className="text-sm text-gray-400">Trading Signal Tracker</p>
      </div>

      <nav className="flex-1 p-6 space-y-2">
        <Link
          href="/dashboard"
          className={`block px-4 py-2 rounded-lg transition ${
            isActive('/dashboard') && !isActive('/dashboard/trades') && !isActive('/dashboard/settings')
              ? 'bg-blue-600'
              : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }`}
        >
          Dashboard
        </Link>

        <Link
          href="/dashboard/trades"
          className={`block px-4 py-2 rounded-lg transition ${
            isActive('/dashboard/trades')
              ? 'bg-blue-600'
              : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }`}
        >
          Trades
        </Link>

        <Link
          href="/dashboard/settings"
          className={`block px-4 py-2 rounded-lg transition ${
            isActive('/dashboard/settings')
              ? 'bg-blue-600'
              : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }`}
        >
          Settings
        </Link>
      </nav>
    </aside>
  )
}
