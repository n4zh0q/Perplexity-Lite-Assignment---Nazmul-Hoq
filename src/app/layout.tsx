import './globals.css'
import type { ReactNode } from 'react'

export const metadata = {
  title: 'Perplexity‑Lite',
  description: 'Search + AI with citations'
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-white/10">
          <div className="container py-6">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-semibold tracking-tight">Perplexity‑Lite</h1>
              <div className="text-sm opacity-70">Next.js • TypeScript</div>
            </div>
          </div>
        </header>
        <main className="container py-8">{children}</main>
      </body>
    </html>
  )
}
