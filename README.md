# FinançasPro

App de gestão financeira pessoal — Next.js 16, Supabase, shadcn/ui.

---

## Rodar localmente

### 1. Banco de dados (Supabase)

1. Crie uma conta gratuita em [supabase.com](https://supabase.com)
2. Crie um novo projeto
3. Vá em **SQL Editor → New query**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**

### 2. Variáveis de ambiente

```bash
cp .env.example .env.local
```

Abra `.env.local` e preencha com suas chaves (**Supabase → Settings → API**):

```
NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_ANON
```

> **Segurança:** `.env.local` está no `.gitignore` e nunca é enviado ao repositório.

### 3. Instalar e rodar

```bash
npm install
npm run dev
```

Acesse: `http://localhost:3000`

---

## Deploy na Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login com sua conta GitHub
2. Clique em **Add New → Project**
3. Selecione o repositório `appfinanceiro`
4. Na seção **Environment Variables**, adicione as duas variáveis abaixo:

| Nome | Valor |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://SEU_PROJETO.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `SUA_CHAVE_ANON` |

5. Clique em **Deploy**

A partir daí, cada push na branch `master` dispara um novo deploy automaticamente.

---

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Framework | Next.js 16 (App Router) |
| Linguagem | TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| Gráficos | Recharts |
| Backend | Supabase (PostgreSQL + Auth + RLS) |
| Deploy | Vercel |

## Funcionalidades

- Landing page pública com modo escuro/claro
- Autenticação via Supabase Auth (login, cadastro, confirmação por e-mail)
- Dashboard financeiro com gráfico de pizza e navegação por período
- CRUD de transações (fixas, recorrentes, parceladas, únicas)
- Gestão de cartões de crédito/débito e faturas
- Projeções financeiras futuras
- Exportação CSV com filtros aplicados
- Layout responsivo mobile-first
- Modo escuro/claro persistente em todas as páginas
