'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Wallet, BarChart3, CreditCard, TrendingUp, Shield, FileDown, Sun, Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'

const features = [
  { icon: BarChart3, title: 'Dashboard Visual', desc: 'Veja receitas, despesas e saldo de forma clara e intuitiva.' },
  { icon: ArrowLeftRight, title: 'Controle de Transações', desc: 'Cadastre despesas fixas, parceladas, recorrentes e únicas.' },
  { icon: CreditCard, title: 'Gestão de Faturas', desc: 'Acompanhe faturas dos seus cartões de crédito automaticamente.' },
  { icon: TrendingUp, title: 'Projeções Financeiras', desc: 'Antecipe gastos futuros e planeje seu orçamento com dados reais.' },
  { icon: Shield, title: 'Dados Seguros', desc: 'Cada usuário acessa apenas seus próprios dados com total privacidade.' },
  { icon: FileDown, title: 'Exportação CSV', desc: 'Exporte suas transações para planilhas e análise externa.' },
]

function ArrowLeftRight({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
    </svg>
  )
}

export default function LandingPage() {
  const [dark, setDark] = useState(false)

  const d = {
    page: dark ? 'bg-gray-950 text-gray-100' : 'bg-white text-gray-900',
    header: dark ? 'bg-gray-950/95 border-gray-800' : 'bg-white/95 border-gray-200',
    logo: dark ? 'text-gray-100' : 'text-gray-900',
    heroBadge: dark ? 'bg-blue-900/40 text-blue-300' : 'bg-blue-50 text-blue-700',
    heroTitle: dark ? 'text-gray-100' : 'text-gray-900',
    heroSub: dark ? 'text-gray-400' : 'text-gray-500',
    outlineBtn: dark ? 'border-gray-600 text-gray-200 hover:bg-gray-800' : '',
    featuresSection: dark ? 'bg-gray-900' : 'bg-gray-50',
    featureCard: dark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100',
    featureTitle: dark ? 'text-gray-100' : 'text-gray-900',
    featureDesc: dark ? 'text-gray-400' : 'text-gray-500',
    featureIcon: dark ? 'bg-blue-900/40' : 'bg-blue-50',
    footer: dark ? 'border-gray-800 text-gray-500' : 'border-gray-200 text-gray-400',
    footerLogo: dark ? 'text-gray-300' : 'text-gray-600',
    toggleBtn: dark ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-gray-200 text-gray-600 hover:bg-gray-100',
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${d.page}`}>

      {/* Header */}
      <header className={`border-b sticky top-0 backdrop-blur z-10 ${d.header}`}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="h-6 w-6 text-blue-600" />
            <span className={`font-bold text-lg ${d.logo}`}>FinançasPro</span>
          </div>
          <div className="flex items-center gap-2">
            {/* Botão modo escuro/claro */}
            <button
              onClick={() => setDark(!dark)}
              className={`p-2 rounded-lg border transition-colors ${d.toggleBtn}`}
              title={dark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link href="/login">
              <Button variant="ghost" size="sm" className={dark ? 'text-gray-300 hover:bg-gray-800' : ''}>
                Entrar
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                Criar conta grátis
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className={`inline-flex items-center gap-2 text-sm font-medium px-4 py-1.5 rounded-full mb-6 ${d.heroBadge}`}>
          <Shield className="h-3.5 w-3.5" />
          100% seguro — seus dados, só seus
        </div>
        <h1 className={`text-4xl md:text-5xl font-bold mb-6 leading-tight ${d.heroTitle}`}>
          Pare de se perguntar<br />
          <span className="text-blue-600">onde foi o seu dinheiro</span>
        </h1>
        <p className={`text-xl mb-10 max-w-2xl mx-auto ${d.heroSub}`}>
          Centralize receitas e despesas em um só lugar. Veja quanto tem, quanto gastou e quanto vai gastar nos próximos meses — tudo em tempo real.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link href="/register">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8">
              Começar gratuitamente
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className={`px-8 ${d.outlineBtn}`}>
              Já tenho conta
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className={`py-20 ${d.featuresSection}`}>
        <div className="max-w-6xl mx-auto px-4">
          <h2 className={`text-3xl font-bold text-center mb-12 ${d.heroTitle}`}>
            Tudo que você precisa para ter controle financeiro
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className={`rounded-xl p-6 border shadow-sm ${d.featureCard}`}>
                <div className={`p-3 rounded-lg w-fit mb-4 ${d.featureIcon}`}>
                  <Icon className="h-5 w-5 text-blue-500" />
                </div>
                <h3 className={`font-semibold mb-2 ${d.featureTitle}`}>{title}</h3>
                <p className={`text-sm leading-relaxed ${d.featureDesc}`}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Pronto para ter controle real?</h2>
          <p className="text-blue-100 mb-8">Cadastro gratuito. Sem cartão de crédito.</p>
          <Link href="/register">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 px-10 font-semibold">
              Criar conta gratuita
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className={`border-t py-8 text-center text-sm ${d.footer}`}>
        <div className="flex items-center justify-center gap-2 mb-2">
          <Wallet className="h-4 w-4 text-blue-600" />
          <span className={`font-semibold ${d.footerLogo}`}>FinançasPro</span>
        </div>
        <p>© {new Date().getFullYear()} FinançasPro. Todos os direitos reservados.</p>
      </footer>

    </div>
  )
}
