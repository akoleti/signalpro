import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SignalPro - Trading Signal Tracker',
  description: 'Track Discord trading signals, paper trade, and measure performance',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
