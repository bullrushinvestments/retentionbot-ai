import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'RetentionBot AI',
  description: 'AI-powered customer retention platform that analyzes e-commerce customer behavior and automatically generates personalized email sequences, SMS campaigns, and product recommendations to reduce churn. Combines micro-SaaS simplicity with creator economy personalization tools to help small online stores compete with enterprise-level retention strategies.',
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold">RetentionBot AI</h1>
      <p className="mt-4 text-lg">AI-powered customer retention platform that analyzes e-commerce customer behavior and automatically generates personalized email sequences, SMS campaigns, and product recommendations to reduce churn. Combines micro-SaaS simplicity with creator economy personalization tools to help small online stores compete with enterprise-level retention strategies.</p>
    </main>
  )
}
