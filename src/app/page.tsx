'use client'

import Link from 'next/link'
import { Wallet, BarChart3, CreditCard, TrendingUp, Shield, FileDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ThemeToggle'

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
  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Header */}
      <header className="border-b border-border sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="h-6 w-6 text-blue-600" />
            <span className="font-bold text-lg">FinançasPro</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" size="sm">Entrar</Button>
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
        <div className="inline-flex items-center gap-2 bg-blue-600/10 text-blue-600 dark:text-blue-400 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          <Shield className="h-3.5 w-3.5" />
          100% seguro — seus dados, só seus
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
          Pare de se perguntar<br />
          <span className="text-blue-600">onde foi o seu dinheiro</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
          Centralize receitas e despesas em um só lugar. Veja quanto tem, quanto gastou e quanto vai gastar nos próximos meses — tudo em tempo real.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link href="/register">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8">
              Começar gratuitamente
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="px-8">
              Já tenho conta
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted/40 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Tudo que você precisa para ter controle financeiro
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-card border border-border rounded-xl p-6 shadow-sm">
                <div className="p-3 bg-blue-600/10 rounded-lg w-fit mb-4">
                  <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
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
      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Wallet className="h-4 w-4 text-blue-600" />
          <span className="font-semibold text-foreground">FinançasPro</span>
        </div>
        <p>© {new Date().getFullYear()} FinançasPro. Todos os direitos reservados.</p>
      </footer>

    </div>
  )
}
