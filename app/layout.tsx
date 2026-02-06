import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ECE Stipend Application',
  description: 'Early Childhood Education Stipend Application System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}

