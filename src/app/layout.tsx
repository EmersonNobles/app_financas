import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FinançasPro — Controle Financeiro Pessoal',
  description: 'Gerencie suas finanças pessoais com clareza e controle real do seu dinheiro.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full">
      <body className={`${inter.className} bg-gray-50 text-gray-900 h-full`}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
