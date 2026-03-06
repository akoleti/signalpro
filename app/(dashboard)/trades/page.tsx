'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Trade {
  id: string
  ticker: string
  strikePrice: string
  optionType: string
  entryPrice: string
  quantity: number
  entryStrategy: string
  mode: string
  status: string
  exit?: {
    exitPrice: string
    pnl: string
    pnlPercent: string
  }
  createdAt: string
}

export default function TradesPage() {
  const [trades, setTrades] = useState<Trade[]>([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState<'PAPER' | 'LIVE'>('PAPER')
  const [status, setStatus] = useState<'all' | 'ENTRY' | 'EXITED'>('all')

  useEffect(() => {
    loadTrades()
  }, [mode, status])

  const loadTrades = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('signalpro_access_token')
      if (!token) return

      const params = new URLSearchParams({ mode })
      if (status !== 'all') {
        params.append('status', status)
      }

      const response = await fetch(`/api/trades?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setTrades(data.data || [])
      }
    } catch (error) {
      console.error('Load trades error:', error)
    } finally {
      setLoading(false)
    }
  }

  const openTrades = trades.filter((t) => t.status === 'ENTRY')
  const closedTrades = trades.filter((t) => t.status === 'EXITED')

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Trades</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setMode('PAPER')}
            className={`px-4 py-2 rounded-lg ${
              mode === 'PAPER'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-900'
            }`}
          >
            Paper
          </button>
          <button
            onClick={() => setMode('LIVE')}
            className={`px-4 py-2 rounded-lg ${
              mode === 'LIVE'
                ? 'bg-red-600 text-white'
                : 'bg-gray-200 text-gray-900'
            }`}
          >
            Live
          </button>
        </div>
      </div>

      {/* Open Trades */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Open Trades ({openTrades.length})</h2>
        </div>
        <div className="overflow-x-auto">
          {openTrades.length === 0 ? (
            <p className="p-6 text-gray-600">No open trades</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Ticker</th>
                  <th className="px-6 py-3 text-left font-semibold">Strike</th>
                  <th className="px-6 py-3 text-left font-semibold">Type</th>
                  <th className="px-6 py-3 text-left font-semibold">Entry</th>
                  <th className="px-6 py-3 text-left font-semibold">Qty</th>
                  <th className="px-6 py-3 text-left font-semibold">Strategy</th>
                  <th className="px-6 py-3 text-left font-semibold">Date</th>
                  <th className="px-6 py-3 text-left font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {openTrades.map((trade) => (
                  <tr key={trade.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-3 font-semibold">{trade.ticker}</td>
                    <td className="px-6 py-3">${trade.strikePrice}</td>
                    <td className="px-6 py-3">{trade.optionType}</td>
                    <td className="px-6 py-3">${trade.entryPrice}</td>
                    <td className="px-6 py-3">{trade.quantity}</td>
                    <td className="px-6 py-3 text-gray-600">{trade.entryStrategy}</td>
                    <td className="px-6 py-3 text-gray-600">
                      {new Date(trade.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3">
                      <Link href={`/dashboard/trades/${trade.id}`} className="text-blue-600 hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Closed Trades */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Closed Trades ({closedTrades.length})</h2>
        </div>
        <div className="overflow-x-auto">
          {closedTrades.length === 0 ? (
            <p className="p-6 text-gray-600">No closed trades</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Ticker</th>
                  <th className="px-6 py-3 text-left font-semibold">Entry</th>
                  <th className="px-6 py-3 text-left font-semibold">Exit</th>
                  <th className="px-6 py-3 text-left font-semibold">P&L</th>
                  <th className="px-6 py-3 text-left font-semibold">%</th>
                  <th className="px-6 py-3 text-left font-semibold">Date</th>
                  <th className="px-6 py-3 text-left font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {closedTrades.map((trade) => (
                  <tr key={trade.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-3 font-semibold">{trade.ticker}</td>
                    <td className="px-6 py-3">${trade.entryPrice}</td>
                    <td className="px-6 py-3">${trade.exit?.exitPrice}</td>
                    <td className={`px-6 py-3 font-semibold ${
                      parseFloat(trade.exit?.pnl || '0') > 0
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}>
                      ${trade.exit?.pnl}
                    </td>
                    <td className={`px-6 py-3 ${
                      parseFloat(trade.exit?.pnlPercent || '0') > 0
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}>
                      {trade.exit?.pnlPercent}%
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {new Date(trade.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3">
                      <Link href={`/dashboard/trades/${trade.id}`} className="text-blue-600 hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
