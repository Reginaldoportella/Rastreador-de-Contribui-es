# Clean Architecture - Contribution Tracker

## Estrutura de Pastas

```
src/
├── domain/                    # Camada de Domínio (núcleo)
│   ├── entities/              # Entidades de domínio
│   │   ├── Transaction.ts     # Entidade Transaction
│   │   ├── Settings.ts        # Entidade Settings
│   │   └── index.ts
│   ├── repositories/          # Interfaces de repositórios
│   │   ├── ITransactionRepository.ts
│   │   ├── ISettingsRepository.ts
│   │   └── index.ts
│   ├── usecases/              # Casos de uso
│   │   ├── transactions/
│   │   │   ├── GetTransactions.ts
│   │   │   ├── CreateTransaction.ts
│   │   │   ├── UpdateTransaction.ts
│   │   │   ├── DeleteTransaction.ts
│   │   │   ├── FilterTransactions.ts
│   │   │   ├── CalculateStatistics.ts
│   │   │   ├── ExportTransactions.ts
│   │   │   └── index.ts
│   │   ├── settings/
│   │   │   ├── GetSettings.ts
│   │   │   ├── UpdateSettings.ts
│   │   │   ├── ResetSettings.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   └── index.ts
│
├── data/                      # Camada de Dados
│   ├── datasources/           # Fontes de dados
│   │   ├── SupabaseDataSource.ts
│   │   ├── LocalStorageDataSource.ts
│   │   └── index.ts
│   ├── repositories/          # Implementações de repositórios
│   │   ├── TransactionRepositoryImpl.ts
│   │   ├── SettingsRepositoryImpl.ts
│   │   └── index.ts
│   └── index.ts
│
├── di/                        # Injeção de Dependências
│   ├── Container.tsx          # Container de DI e Provider
│   └── index.ts
│
├── presentation/              # Camada de Apresentação
│   ├── hooks/                 # Hooks customizados
│   │   ├── useTransactionsClean.ts
│   │   ├── useSettingsClean.ts
│   │   └── index.ts
│   └── index.ts
│
├── context/                   # Contextos React (legado compatível)
├── components/                # Componentes UI
├── pages/                     # Páginas da aplicação
├── lib/                       # Bibliotecas e utilitários
├── utils/                     # Funções utilitárias
├── types/                     # Tipos TypeScript (legado)
└── styles/                    # Estilos CSS
```

## Camadas

### 1. Domain Layer (Domínio)

A camada mais interna, contém a lógica de negócio pura.

**Entidades** (`domain/entities/`):
- `Transaction`: Representa uma transação/contribuição
- `Settings`: Representa as configurações do usuário

**Interfaces de Repositórios** (`domain/repositories/`):
- `ITransactionRepository`: Contrato para operações de transações
- `ISettingsRepository`: Contrato para operações de configurações

**Use Cases** (`domain/usecases/`):
- `GetTransactionsUseCase`: Busca todas as transações
- `CreateTransactionUseCase`: Cria nova transação
- `UpdateTransactionUseCase`: Atualiza transação
- `DeleteTransactionUseCase`: Remove transação
- `FilterTransactionsUseCase`: Filtra transações
- `CalculateStatisticsUseCase`: Calcula estatísticas
- `ExportTransactionsUseCase`: Exporta dados
- `GetSettingsUseCase`: Busca configurações
- `UpdateSettingsUseCase`: Atualiza configurações
- `ResetSettingsUseCase`: Reseta configurações

### 2. Data Layer (Dados)

Implementa os repositórios e acessa fontes de dados externas.

**Data Sources** (`data/datasources/`):
- `SupabaseDataSource`: Acesso ao Supabase (PostgreSQL)
- `LocalStorageDataSource`: Acesso ao localStorage (fallback)

**Repository Implementations** (`data/repositories/`):
- `TransactionRepositoryImpl`: Implementa `ITransactionRepository`
- `SettingsRepositoryImpl`: Implementa `ISettingsRepository`

### 3. Presentation Layer (Apresentação)

Conecta a UI com a lógica de negócio.

**Hooks** (`presentation/hooks/`):
- `useTransactionsClean`: Hook para gerenciar transações
- `useSettingsClean`: Hook para gerenciar configurações

### 4. DI Container (Injeção de Dependências)

**Container** (`di/Container.tsx`):
- Gerencia instâncias de repositórios e use cases
- Fornece `DIProvider` para React Context
- Expõe `useDI()` hook para acessar o container

## Fluxo de Dados

```
UI (Components/Pages)
        ↓
Presentation Hooks (useTransactionsClean, useSettingsClean)
        ↓
DI Container (getContainer, useDI)
        ↓
Use Cases (CreateTransaction, GetSettings, etc.)
        ↓
Repository Interfaces (ITransactionRepository)
        ↓
Repository Implementations (TransactionRepositoryImpl)
        ↓
Data Sources (SupabaseDataSource / LocalStorageDataSource)
        ↓
External Services (Supabase / localStorage)
```

## Como Usar

### 1. Com os Novos Hooks (Recomendado)

```tsx
import { useTransactionsClean } from '@/presentation/hooks'

function MyComponent() {
  const { 
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    filteredTransactions,
    statistics 
  } = useTransactionsClean()

  // ...
}
```

### 2. Acessando o DI Container Diretamente

```tsx
import { useDI } from '@/di'

function MyComponent() {
  const di = useDI()
  
  const handleCreate = async () => {
    const result = await di.createTransaction.execute(userId, data)
    // ...
  }
}
```

### 3. Mantendo Compatibilidade com Código Legado

Os contextos existentes (`TransactionContext`, `SettingsContext`) continuam funcionando normalmente. A migração pode ser feita gradualmente.

## Vantagens

1. **Testabilidade**: Use cases e repositórios podem ser testados isoladamente
2. **Manutenibilidade**: Separação clara de responsabilidades
3. **Flexibilidade**: Fácil trocar implementações (ex: Supabase → Firebase)
4. **Escalabilidade**: Adicionar novos use cases sem afetar código existente
5. **Framework Agnostic**: Lógica de domínio independente do React

## Migração Gradual

Para migrar componentes existentes para a nova arquitetura:

1. Importe o novo hook em vez do contexto antigo
2. Ajuste os nomes das propriedades/métodos se necessário
3. Teste o componente
4. Repita para outros componentes

```tsx
// Antes
import { useTransactions } from '@/context/TransactionContext'

// Depois
import { useTransactionsClean } from '@/presentation/hooks'
```
