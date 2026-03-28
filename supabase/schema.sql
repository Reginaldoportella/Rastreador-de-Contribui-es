-- =====================================================
-- SCHEMA DO BANCO DE DADOS - RASTREADOR DE CONTRIBUIÇÕES
-- Execute este script no SQL Editor do Supabase
-- IDEMPOTENTE: pode ser executado várias vezes sem erro
-- =====================================================

-- Habilitar extensão para UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABELA: transactions
-- Armazena todas as contribuições/doações
-- =====================================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  beneficiary TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
  memo TEXT DEFAULT '',
  category TEXT DEFAULT 'other',
  tags TEXT[] DEFAULT '{}',
  notes TEXT DEFAULT '',
  is_recurring BOOLEAN DEFAULT FALSE,
  recurring_day INTEGER CHECK (recurring_day IS NULL OR (recurring_day >= 1 AND recurring_day <= 31)),
  receipt_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_beneficiary ON public.transactions(beneficiary);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON public.transactions(category);

-- =====================================================
-- TABELA: user_settings
-- Configurações do usuário (metas, categorias, tags, etc.)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  goals JSONB DEFAULT '{"monthly": 0, "yearly": 0, "notifications": true}'::jsonb,
  categories JSONB DEFAULT '[
    {"id": "humanitarian", "name": "Humanitário", "icon": "🏥", "color": "#EF4444"},
    {"id": "education", "name": "Educação", "icon": "📚", "color": "#3B82F6"},
    {"id": "environment", "name": "Meio Ambiente", "icon": "🌿", "color": "#22C55E"},
    {"id": "animals", "name": "Animais", "icon": "🐾", "color": "#F59E0B"},
    {"id": "health", "name": "Saúde", "icon": "💊", "color": "#EC4899"},
    {"id": "social", "name": "Social", "icon": "🤝", "color": "#8B5CF6"},
    {"id": "religious", "name": "Religioso", "icon": "⛪", "color": "#6366F1"},
    {"id": "other", "name": "Outros", "icon": "📦", "color": "#6B7280"}
  ]'::jsonb,
  tags JSONB DEFAULT '[
    {"id": "mensal", "name": "Mensal", "color": "#3B82F6"},
    {"id": "anual", "name": "Anual", "color": "#22C55E"},
    {"id": "emergencial", "name": "Emergencial", "color": "#EF4444"},
    {"id": "especial", "name": "Especial", "color": "#F59E0B"}
  ]'::jsonb,
  favorites TEXT[] DEFAULT '{}',
  reminders JSONB DEFAULT '[]'::jsonb,
  notifications JSONB DEFAULT '{"goalReached": true, "reminderAlerts": true, "weeklyReport": false}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TRIGGER: Atualizar updated_at automaticamente (IDEMPOTENTE)
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop triggers se existirem antes de recriar
DROP TRIGGER IF EXISTS update_transactions_updated_at ON public.transactions;
CREATE TRIGGER update_transactions_updated_at
  BEFORE UPDATE ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_settings_updated_at ON public.user_settings;
CREATE TRIGGER update_user_settings_updated_at
  BEFORE UPDATE ON public.user_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- POLÍTICAS DE SEGURANÇA (Row Level Security) - IDEMPOTENTE
-- Garante que usuários só acessem seus próprios dados
-- =====================================================

-- Habilitar RLS nas tabelas
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

-- Drop policies se existirem antes de recriar (transactions)
DROP POLICY IF EXISTS "Users can view their own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can insert their own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can update their own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can delete their own transactions" ON public.transactions;

-- Políticas para transactions
CREATE POLICY "Users can view their own transactions"
  ON public.transactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transactions"
  ON public.transactions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own transactions"
  ON public.transactions FOR DELETE
  USING (auth.uid() = user_id);

-- Drop policies se existirem antes de recriar (user_settings)
DROP POLICY IF EXISTS "Users can view their own settings" ON public.user_settings;
DROP POLICY IF EXISTS "Users can insert their own settings" ON public.user_settings;
DROP POLICY IF EXISTS "Users can update their own settings" ON public.user_settings;

-- Políticas para user_settings
CREATE POLICY "Users can view their own settings"
  ON public.user_settings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own settings"
  ON public.user_settings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own settings"
  ON public.user_settings FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =====================================================
-- FUNÇÕES ÚTEIS
-- =====================================================

-- Função para obter totais do usuário
CREATE OR REPLACE FUNCTION get_user_totals(p_user_id UUID)
RETURNS TABLE (
  total_amount DECIMAL,
  transaction_count BIGINT,
  monthly_total DECIMAL,
  yearly_total DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(SUM(amount), 0) as total_amount,
    COUNT(*) as transaction_count,
    COALESCE(SUM(CASE 
      WHEN date >= date_trunc('month', CURRENT_DATE) 
      THEN amount ELSE 0 
    END), 0) as monthly_total,
    COALESCE(SUM(CASE 
      WHEN date >= date_trunc('year', CURRENT_DATE) 
      THEN amount ELSE 0 
    END), 0) as yearly_total
  FROM public.transactions
  WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para obter totais por categoria
CREATE OR REPLACE FUNCTION get_totals_by_category(p_user_id UUID)
RETURNS TABLE (
  category TEXT,
  total DECIMAL,
  count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    t.category,
    SUM(t.amount) as total,
    COUNT(*) as count
  FROM public.transactions t
  WHERE t.user_id = p_user_id
  GROUP BY t.category
  ORDER BY total DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- COMENTÁRIOS
-- =====================================================
COMMENT ON TABLE public.transactions IS 'Armazena todas as contribuições/doações dos usuários';
COMMENT ON TABLE public.user_settings IS 'Configurações personalizadas de cada usuário';
COMMENT ON COLUMN public.transactions.tags IS 'Array de tags associadas à transação';
COMMENT ON COLUMN public.transactions.is_recurring IS 'Indica se é uma contribuição recorrente';
COMMENT ON COLUMN public.transactions.recurring_day IS 'Dia do mês para transações recorrentes (1-31)';
