-- =============================================
-- FinançasPro — Schema do Banco de Dados
-- Execute este script no SQL Editor do Supabase
-- =============================================

-- Tipos enumerados
CREATE TYPE transaction_type AS ENUM ('income', 'expense');
CREATE TYPE billing_type AS ENUM ('fixed', 'recurring', 'installment', 'one_time');
CREATE TYPE payment_method AS ENUM ('credit_card', 'debit_card', 'pix', 'cash', 'bank_transfer', 'boleto');
CREATE TYPE card_type AS ENUM ('credit', 'debit');
CREATE TYPE category_type AS ENUM ('income', 'expense');

-- Tabela de categorias
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type category_type NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inserir categorias padrão
INSERT INTO categories (name, type) VALUES
  ('Alimentação', 'expense'),
  ('Transporte', 'expense'),
  ('Moradia', 'expense'),
  ('Lazer', 'expense'),
  ('Saúde', 'expense'),
  ('Educação', 'expense'),
  ('Outros', 'expense'),
  ('Salário', 'income'),
  ('Freelance', 'income'),
  ('Outros', 'income')
ON CONFLICT DO NOTHING;

-- Tabela de cartões
CREATE TABLE IF NOT EXISTS cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  bank TEXT NOT NULL,
  card_type card_type NOT NULL,
  closing_day INTEGER CHECK (closing_day BETWEEN 1 AND 31),
  due_day INTEGER CHECK (due_day BETWEEN 1 AND 31),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de transações
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type transaction_type NOT NULL,
  amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
  date DATE NOT NULL,
  description TEXT NOT NULL,
  category_id UUID NOT NULL REFERENCES categories(id),
  billing_type billing_type NOT NULL,
  payment_method payment_method NOT NULL,
  card_id UUID REFERENCES cards(id) ON DELETE SET NULL,
  installment_total INTEGER CHECK (installment_total >= 2),
  installment_current INTEGER CHECK (installment_current >= 1),
  installment_group_id UUID,
  is_projection BOOLEAN DEFAULT FALSE,
  recurrence_group_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de faturas
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  reference_month INTEGER NOT NULL CHECK (reference_month BETWEEN 1 AND 12),
  reference_year INTEGER NOT NULL,
  due_date DATE,
  total_amount DECIMAL(12, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
CREATE INDEX IF NOT EXISTS idx_transactions_category_id ON transactions(category_id);
CREATE INDEX IF NOT EXISTS idx_transactions_billing_type ON transactions(billing_type);
CREATE INDEX IF NOT EXISTS idx_transactions_payment_method ON transactions(payment_method);
CREATE INDEX IF NOT EXISTS idx_transactions_is_projection ON transactions(is_projection);
CREATE INDEX IF NOT EXISTS idx_transactions_group ON transactions(installment_group_id, recurrence_group_id);
CREATE INDEX IF NOT EXISTS idx_cards_user_id ON cards(user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_user_id ON invoices(user_id);

-- =============================================
-- Row Level Security (RLS)
-- =============================================

-- Habilitar RLS
ALTER TABLE cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Políticas para categories (leitura pública, sem escrita)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "categories_read_all" ON categories FOR SELECT USING (true);

-- Políticas para cards
CREATE POLICY "cards_user_select" ON cards FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "cards_user_insert" ON cards FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "cards_user_update" ON cards FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "cards_user_delete" ON cards FOR DELETE USING (auth.uid() = user_id);

-- Políticas para transactions
CREATE POLICY "transactions_user_select" ON transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "transactions_user_insert" ON transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "transactions_user_update" ON transactions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "transactions_user_delete" ON transactions FOR DELETE USING (auth.uid() = user_id);

-- Políticas para invoices
CREATE POLICY "invoices_user_select" ON invoices FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "invoices_user_insert" ON invoices FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "invoices_user_update" ON invoices FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "invoices_user_delete" ON invoices FOR DELETE USING (auth.uid() = user_id);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_transactions_updated_at
  BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
