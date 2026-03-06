'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'

interface TradeDetail {
  id: string
  ticker: string
  strikePrice: string
  optionType: string
  entryPrice: string
  quantity: number
  entryStrategy: string
  mode: string
  status: string
  createdAt: string
  exit?: {
    id: string
    exitPrice: string
    exitStrategy: string
    exitResult: string
    pnl: string
    pnlPercent: string
    createdAt: string
  }
}

export default function TradeDetailPage() {
  const params = useParams()
  const [trade, setTrade] = useState<TradeDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadTrade()
  }, [params.id])

  const loadTrade = async () => {
    try {
      const token = localStorage.getItem('signalpro_access_token')
      if (!token) return

      const response = await fetch(`/api/trades/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        throw new Error('Failed to load trade')
      }

      const data = await response.json()
      setTrade(data.data)
    } catch (err) {
      setError('Failed to load trade details')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-gray-600">Loading...</div>
  }

  if (error || !trade) {
    return (
      <div className="text-red-600">
        {error || 'Trade not found'}
      </div>
    )
  }

  const entryValue = parseFloat(trade.entryPrice) * trade.quantity
  const isWinner = trade.exit && parseFloat(trade.exit.pnl) > 0

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">
          Trade Details: {trade.ticker}
        </h1>
        <Link
          href="/dashboard/trades"
          className="text-blue-600 hover:underline"
        >
          Back to Trades
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Entry Details */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Entry</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Ticker:</span>
              <span className="font-semibold">{trade.ticker}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Strike:</span>
              <span className="font-semibold">${trade.strikePrice}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Type:</span>
              <span className="font-semibold">{trade.optionType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Entry Price:</span>
              <span className="font-semibold">${trade.entryPrice}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Quantity:</span>
              <span className="font-semibold">{trade.quantity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Entry Value:</span>
              <span className="font-semibold">${entryValue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Strategy:</span>
              <span className="font-semibold">{trade.entryStrategy}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Mode:</span>
              <span className={`font-semibold ${trade.mode === 'PAPER' ? 'text-blue-600' : 'text-red-600'}`}>
                {trade.mode}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Date:</span>
              <span className="font-semibold">
                {new Date(trade.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Exit Details */}
        {trade.exit ? (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Exit</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Exit Price:</span>
                <span className="font-semibold">${trade.exit.exitPrice}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Strategy:</span>
                <span className="font-semibold">{trade.exit.exitStrategy}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Result:</span>
                <span className="font-semibold">{trade.exit.exitResult}</span>
              </div>
              <div className={`flex justify-between p-3 rounded ${
                isWinner ? 'bg-green-50' : 'bg-red-50'
              }`}>
                <span className="text-gray-600">P&L:</span>
                <span className={`font-bold text-lg ${
                  isWinner ? 'text-green-600' : 'text-red-600'
                }`}>
                  ${trade.exit.pnl}
                </span>
              </div>
              <div className={`flex justify-between p-3 rounded ${
                isWinner ? 'bg-green-50' : 'bg-red-50'
              }`}>
                <span className="text-gray-600">Return %:</span>
                <span className={`font-bold text-lg ${
                  isWinner ? 'text-green-600' : 'text-red-600'
                }`}>
                  {trade.exit.pnlPercent}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Exit Date:</span>
                <span className="font-semibold">
                  {new Date(trade.exit.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-blue-50 rounded-lg shadow p-6 border border-blue-200">
            <h2 className="text-xl font-semibold mb-4 text-blue-900">No Exit Yet</h2>
            <p className="text-blue-700">This trade is still open. Waiting for exit signal...</p>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Summary</h2>
        <p className="text-gray-700">
          {trade.status === 'EXITED'
            ? `This trade was closed with a ${trade.exit ? (parseFloat(trade.exit.pnl) > 0 ? 'profit' : 'loss') : 'no result'}.`
            : 'This trade is currently open.'}
        </p>
      </div>
    </div>
  )
}
