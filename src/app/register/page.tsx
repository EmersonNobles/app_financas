'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Wallet, MailCheck, AlertTriangle } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password !== confirm) {
      setError('As senhas não coincidem.')
      return
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.')
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({ email, password })

    if (error) {
      setError('Erro ao criar conta. Tente novamente com outro email.')
      setLoading(false)
    } else {
      setEmailSent(true)
    }
  }

  // Tela de confirmação após o cadastro
  if (emailSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-center gap-2 mb-8">
            <Wallet className="h-7 w-7 text-blue-600" />
            <span className="font-bold text-xl">FinançasPro</span>
          </div>
          <Card>
            <CardContent className="pt-8 pb-6 text-center space-y-5">
              <div className="flex justify-center">
                <div className="p-4 bg-green-50 rounded-full">
                  <MailCheck className="h-10 w-10 text-green-600" />
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900">Confirme seu e-mail!</h2>
                <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                  Enviamos um link de confirmação para:
                </p>
                <p className="font-semibold text-blue-600 mt-1 text-sm break-all">{email}</p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-left space-y-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                  <span className="text-sm font-semibold text-amber-800">Atenção — leia antes de continuar</span>
                </div>
                <ul className="text-sm text-amber-700 space-y-1.5 pl-6 list-disc">
                  <li>Abra sua caixa de entrada do e-mail acima</li>
                  <li>
                    <strong>Verifique também a pasta de Spam</strong> — o e-mail pode ter caído lá
                  </li>
                  <li>Clique no link <strong>"Confirmar e-mail"</strong> dentro da mensagem</li>
                  <li>Depois volte aqui e faça o login normalmente</li>
                </ul>
              </div>

              <Link href="/login" className="block">
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  Já confirmei — ir para o login
                </Button>
              </Link>

              <p className="text-xs text-gray-400">
                Não recebeu nada?{' '}
                <button
                  onClick={() => { setEmailSent(false); setPassword(''); setConfirm('') }}
                  className="text-blue-500 hover:underline"
                >
                  Tentar novamente
                </button>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <Wallet className="h-7 w-7 text-blue-600" />
          <span className="font-bold text-xl">FinançasPro</span>
        </div>
        <Card>
          <CardHeader className="text-center">
            <CardTitle>Criar conta gratuita</CardTitle>
            <CardDescription>Comece a controlar suas finanças hoje</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="confirm">Confirmar senha</Label>
                <Input
                  id="confirm"
                  type="password"
                  placeholder="Repita a senha"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
              </div>
              {error && (
                <p className="text-red-500 text-sm bg-red-50 rounded-lg p-3">{error}</p>
              )}
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={loading}>
                {loading ? 'Criando conta...' : 'Criar conta'}
              </Button>
            </form>
            <p className="text-center text-sm text-gray-500 mt-4">
              Já tem conta?{' '}
              <Link href="/login" className="text-blue-600 font-medium hover:underline">
                Entrar
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
