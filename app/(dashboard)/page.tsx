'use client'

import { useEffect, useState } from 'react'

interface SummaryCard {
  title: string
  value: string
  subtext?: string
}

export default function DashboardPage() {
  const [mode, setMode] = useState<'PAPER' | 'LIVE'>('PAPER')
  const [cards, setCards] = useState<SummaryCard[]>([
    { title: 'Active Trades', value: '0', subtext: 'Open positions' },
    { title: 'Win Rate', value: '0%', subtext: 'Closed trades' },
    { title: 'Total P&L', value: '$0.00', subtext: 'All trades' },
    { title: 'Monthly P&L', value: '$0.00', subtext: 'This month' },
  ])

  const handleModeToggle = () => {
    setMode((prev) => (prev === 'PAPER' ? 'LIVE' : 'PAPER'))
  }

  return (
    <div className="space-y-6">
      {/* Header with mode toggle */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-600">Mode:</span>
          <button
            onClick={handleModeToggle}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              mode === 'PAPER'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-900'
            }`}
          >
            {mode === 'PAPER' ? '📄 Paper' : '💰 Live'}
          </button>
          <button
            onClick={handleModeToggle}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              mode === 'LIVE'
                ? 'bg-red-600 text-white'
                : 'bg-gray-200 text-gray-900'
            }`}
          >
            {mode === 'LIVE' ? '💰 Live' : '📄 Paper'}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">{card.title}</h3>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            {card.subtext && (
              <p className="text-sm text-gray-500 mt-2">{card.subtext}</p>
            )}
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="space-y-2">
          <a
            href="/dashboard/trades"
            className="block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-center font-semibold"
          >
            View All Trades
          </a>
          <a
            href="/dashboard/settings"
            className="block px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition text-center font-semibold"
          >
            Configure Settings
          </a>
        </div>
      </div>
    </div>
  )
}
