<div align="center">

# 💝 Rastreador de Contribuições

**Um aplicativo web moderno para gerenciar e acompanhar suas doações e contribuições para organizações e causas sociais.**

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Clean Architecture](https://img.shields.io/badge/Clean-Architecture-blueviolet?style=for-the-badge)](docs/CLEAN_ARCHITECTURE.md)

[Funcionalidades](#-funcionalidades) •
[Instalação](#-instalação) •
[Arquitetura](#-arquitetura) •
[Tecnologias](#-tecnologias)

</div>

---

## 📖 Sobre

Este projeto nasceu da necessidade de organizar e visualizar contribuições para diferentes causas ao longo do tempo. É uma ferramenta completa para quem deseja ter controle sobre suas doações.

### ✨ Destaques

| Recurso | Descrição |
|---------|-----------|
| 📊 **Dashboard Completo** | Visualize estatísticas e gráficos de suas contribuições |
| 🎯 **Metas Personalizadas** | Defina metas mensais e anuais com acompanhamento visual |
| 🏷️ **Categorização** | Organize por tipo: humanitário, educação, saúde, etc. |
| 🔖 **Tags Flexíveis** | Adicione tags customizadas às transações |
| 📁 **Recibos** | Anexe comprovantes às suas doações |
| 🌙 **Tema Escuro** | Interface adaptável para conforto visual |
| ☁️ **Sincronização** | Dados seguros na nuvem com Supabase |
| 📱 **Responsivo** | Funciona em desktop, tablet e celular |

---

## 🚀 Funcionalidades

<details>
<summary><b>📊 Dashboard</b></summary>

- Cards com totais (contribuído, transações, média, ano atual)
- Gráficos de evolução mensal e anual
- Distribuição por categoria (gráfico de pizza)
- Barras de progresso das metas
- Projeção anual baseada na média

</details>

<details>
<summary><b>💰 Transações</b></summary>

- Cadastro completo de contribuições
- Edição e exclusão com confirmação
- Filtros avançados (data, categoria, valor, beneficiário)
- Ordenação por múltiplas colunas
- Upload de recibos (imagens)
- Transações recorrentes (débito automático)
- Exportação para Excel e JSON

</details>

<details>
<summary><b>⚙️ Configurações</b></summary>

- Metas financeiras mensais e anuais
- Categorias personalizáveis com ícones e cores
- Tags customizadas
- Beneficiários favoritos
- Lembretes de doações
- Configurações de notificações

</details>

<details>
<summary><b>🔐 Autenticação</b></summary>

- Login com email e senha
- OAuth com Google e GitHub
- Recuperação de senha
- Modo offline (localStorage)

</details>

---

## 🛠️ Instalação

### Pré-requisitos

- [Node.js](https://nodejs.org/) 18+
- [npm](https://www.npmjs.com/) ou [yarn](https://yarnpkg.com/)
- Conta no [Supabase](https://supabase.com/) (opcional)

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/Reginaldoportella/Rastreador-de-Contribui-es.git

# 2. Entre na pasta
cd Rastreador-de-Contribui-es

# 3. Instale as dependências
npm install

# 4. Configure as variáveis de ambiente
cp .env.example .env

# 5. Execute o projeto
npm run dev
```

### ⚙️ Configuração do Supabase (opcional)

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Execute o script SQL: `supabase/schema.sql`
3. Configure o `.env`:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon
```

> 💡 **Sem Supabase?** O app funciona 100% offline usando localStorage!

---

## 🏗️ Arquitetura

O projeto implementa **Clean Architecture** com 4 camadas bem definidas:

```
┌─────────────────────────────────────────────────────────┐
│                    PRESENTATION                         │
│  (Pages, Components, Hooks)                             │
├─────────────────────────────────────────────────────────┤
│                         DI                              │
│  (Container, Providers)                                 │
├─────────────────────────────────────────────────────────┤
│                       DOMAIN                            │
│  (Entities, Use Cases, Repository Interfaces)           │
├─────────────────────────────────────────────────────────┤
│                        DATA                             │
│  (Repositories, DataSources)                            │
└─────────────────────────────────────────────────────────┘
```

### 📂 Estrutura de Pastas

```
src/
├── domain/                 # 🎯 Regras de negócio
│   ├── entities/           #    Transaction, Settings
│   ├── repositories/       #    Interfaces (contratos)
│   └── usecases/           #    CreateTransaction, CalculateStatistics...
│
├── data/                   # 💾 Acesso a dados
│   ├── datasources/        #    Supabase, LocalStorage
│   └── repositories/       #    Implementações
│
├── di/                     # 🔌 Injeção de dependências
│   └── Container.tsx       #    Provider React
│
├── presentation/           # 🎨 Lógica de apresentação
│   └── hooks/              #    useTransactionsClean, useSettingsClean
│
├── components/             # 🧩 Componentes reutilizáveis
│   ├── ui/                 #    Button, Dialog, Sheet (shadcn/ui)
│   ├── Navbar.tsx
│   └── Footer.tsx
│
├── pages/                  # 📄 Páginas da aplicação
│   ├── Dashboard.tsx
│   ├── Transactions.tsx
│   ├── Settings.tsx
│   ├── Login.tsx
│   └── About.tsx
│
├── context/                # 🔄 Contextos React
├── lib/                    # 📚 Configurações (Supabase, utils)
├── utils/                  # 🔧 Funções utilitárias
├── types/                  # 📝 Interfaces TypeScript
└── styles/                 # 🎨 CSS e Tailwind
```

> 📚 Documentação completa: [docs/CLEAN_ARCHITECTURE.md](docs/CLEAN_ARCHITECTURE.md)

---

## 💻 Tecnologias

### Core

| Tecnologia | Versão | Descrição |
|------------|--------|-----------|
| **React** | 18.2 | Biblioteca UI |
| **TypeScript** | 5.x | Tipagem estática |
| **Vite** | 5.x | Build tool |

### Estilização

| Tecnologia | Descrição |
|------------|-----------|
| **Tailwind CSS v4** | Framework CSS utilitário |
| **shadcn/ui** | Componentes acessíveis (Radix UI) |
| **Lucide React** | Biblioteca de ícones |

### Backend & Dados

| Tecnologia | Descrição |
|------------|-----------|
| **Supabase** | Auth + PostgreSQL |
| **LocalStorage** | Fallback offline |

### Gráficos & Exportação

| Tecnologia | Descrição |
|------------|-----------|
| **Chart.js** | Gráficos interativos |
| **XLSX** | Exportação para Excel |

---

## 📦 Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento (porta 3000) |
| `npm run build` | Build de produção |
| `npm run preview` | Preview do build |

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para:

1. Fazer um **Fork** do projeto
2. Criar uma **Branch** (`git checkout -b feature/nova-funcionalidade`)
3. Fazer **Commit** (`git commit -m 'Adiciona nova funcionalidade'`)
4. Fazer **Push** (`git push origin feature/nova-funcionalidade`)
5. Abrir um **Pull Request**

---

## 👨‍💻 Autor

**Reginaldo Portella**

Desenvolvedor em formação, focado em React e sempre explorando novas tecnologias.

[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Reginaldoportella)

---

## 📝 Licença

Este projeto é de uso pessoal/educacional.

---

<div align="center">

**Feito com 💚 e muito ☕**

⭐ Se este projeto te ajudou, considere dar uma estrela!

</div>
