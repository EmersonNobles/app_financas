# FinançasPro

App de gestão financeira pessoal construído com Next.js 16, Supabase e shadcn/ui.

## Como configurar e rodar

### 1. Criar projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) e crie uma conta gratuita
2. Crie um novo projeto
3. Vá em **SQL Editor** e cole todo o conteúdo do arquivo `supabase/schema.sql`
4. Execute o script — ele cria as tabelas, categorias e regras de segurança (RLS)

### 2. Configurar variáveis de ambiente

No arquivo `.env.local`, substitua os valores:

```
NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_ANON
```

Esses valores estão em: **Supabase → Settings → API**

### 3. Instalar e rodar

```bash
npm install
npm run dev
```

Acesse: http://localhost:3000

## Funcionalidades

- **Landing Page** pública com apresentação do produto
- **Autenticação** com email e senha via Supabase Auth
- **Dashboard** com resumo mensal, gráfico de pizza e navegação por período
- **Transações** — cadastro de receitas e despesas (fixas, recorrentes, parceladas, únicas)
- **Cartões & Faturas** — gestão de cartões de crédito e débito com visualização de faturas
- **Projeções** — estimativas futuras baseadas em transações fixas, recorrentes e parceladas
- **Exportação CSV** com filtros aplicados

## Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Recharts (gráficos)
- Supabase (PostgreSQL + Auth + RLS)

## Deploy na Vercel

1. Faça push do código para o GitHub
2. Importe o repositório na Vercel
3. Configure as variáveis de ambiente no painel da Vercel
4. Deploy automático a cada push na branch principal
