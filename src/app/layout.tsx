import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'RetentionBot AI',
  description: 'AI-powered customer retention platform that analyzes e-commerce customer behavior and automatically generates personalized email sequences, SMS campaigns, and product recommendations to reduce churn. Combines micro-SaaS simplicity with creator economy personalization tools to help small online stores compete with enterprise-level retention strategies.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
