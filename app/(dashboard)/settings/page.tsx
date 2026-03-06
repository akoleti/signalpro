'use client'

import { useEffect, useState } from 'react'

interface DiscordAccount {
  id: string
  discordUsername: string
  createdAt: string
}

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [discordAccount, setDiscordAccount] = useState<DiscordAccount | null>(null)
  const [alpacaApiKey, setAlpacaApiKey] = useState('')
  const [alpacaApiSecret, setAlpacaApiSecret] = useState('')
  const [alpacaMode, setAlpacaMode] = useState('paper')
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const token = localStorage.getItem('signalpro_access_token')
      if (!token) return

      const response = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.data.discordAccount) {
          setDiscordAccount(data.data.discordAccount)
        }
      }
    } catch (error) {
      console.error('Load settings error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleConnectDiscord = async () => {
    try {
      const token = localStorage.getItem('signalpro_access_token')
      if (!token) return

      const response = await fetch('/api/auth/discord', {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        window.location.href = data.data.authUrl
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to initiate Discord connection' })
    }
  }

  const handleDisconnectDiscord = async () => {
    try {
      const token = localStorage.getItem('signalpro_access_token')
      if (!token) return

      const response = await fetch('/api/auth/discord/disconnect', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        setDiscordAccount(null)
        setMessage({ type: 'success', text: 'Discord account disconnected' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to disconnect Discord' })
    }
  }

  const handleAlpacaUpdate = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const token = localStorage.getItem('signalpro_access_token')
      if (!token) return

      const response = await fetch('/api/alpaca/credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          apiKey: alpacaApiKey,
          apiSecret: alpacaApiSecret,
          mode: alpacaMode,
        }),
      })

      if (response.ok) {
        setMessage({ type: 'success', text: 'Alpaca credentials saved' })
      } else {
        setMessage({ type: 'error', text: 'Failed to save Alpaca credentials' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error saving Alpaca credentials' })
    }
  }

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-900">Settings</h1>

      {message && (
        <div
          className={`p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Discord Integration */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Discord Integration</h2>

        {discordAccount ? (
          <div className="space-y-4">
            <p className="text-gray-700">
              Connected as: <strong>{discordAccount.discordUsername}</strong>
            </p>
            <button
              onClick={handleDisconnectDiscord}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
            >
              Disconnect Discord
            </button>
          </div>
        ) : (
          <button
            onClick={handleConnectDiscord}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Connect Discord Account
          </button>
        )}
      </div>

      {/* Alpaca Integration */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Alpaca Trading Account</h2>

        <form onSubmit={handleAlpacaUpdate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              API Key
            </label>
            <input
              type="password"
              value={alpacaApiKey}
              onChange={(e) => setAlpacaApiKey(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter Alpaca API key"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              API Secret
            </label>
            <input
              type="password"
              value={alpacaApiSecret}
              onChange={(e) => setAlpacaApiSecret(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter Alpaca API secret"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mode
            </label>
            <select
              value={alpacaMode}
              onChange={(e) => setAlpacaMode(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="paper">Paper Trading</option>
              <option value="live">Live Trading</option>
            </select>
          </div>

          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Save Alpaca Credentials
          </button>
        </form>
      </div>
    </div>
  )
}
