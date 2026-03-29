# 💝 Rastreador de Contribuições

Um aplicativo web moderno para gerenciar e acompanhar suas doações e contribuições para organizações e causas sociais.

![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-06B6D4?logo=tailwindcss)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Components-000000?logo=shadcnui)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3FCF8E?logo=supabase)

---

## 📖 Sobre o Projeto

Este projeto nasceu da necessidade de organizar e visualizar minhas contribuições para diferentes causas ao longo do tempo. Com ele, é possível:

- 📊 **Visualizar estatísticas** de doações por período
- 🎯 **Definir metas** mensais e anuais
- 🏷️ **Categorizar** contribuições por tipo (humanitário, educação, saúde, etc.)
- 🔖 **Adicionar tags** personalizadas
- 📁 **Anexar recibos** às transações
- 🌙 **Tema escuro** para conforto visual
- ☁️ **Sincronização na nuvem** com Supabase

---

## 🚀 Tecnologias Utilizadas

| Tecnologia | Descrição |
|------------|-----------|
| **React 18** | Biblioteca para interfaces de usuário |
| **TypeScript** | Tipagem estática para JavaScript |
| **Vite 5** | Build tool rápido para desenvolvimento |
| **Tailwind CSS v4** | Framework CSS utilitário |
| **shadcn/ui** | Componentes UI acessíveis (Radix UI) |
| **Lucide React** | Biblioteca de ícones |
| **Chart.js** | Gráficos interativos |
| **Supabase** | Backend (autenticação + banco de dados PostgreSQL) |
| **React Router** | Navegação SPA |

---

## 📸 Funcionalidades

### Dashboard
- Resumo de contribuições (total, mensal, anual)
- Gráficos de evolução e distribuição por categoria
- Progresso das metas definidas

### Transações
- Cadastro, edição e exclusão de contribuições
- Filtros avançados (data, categoria, valor, beneficiário)
- Upload de recibos
- Marcação de transações recorrentes

### Configurações
- Definição de metas financeiras
- Categorias e tags personalizáveis
- Lembretes de doações
- Exportação de dados (JSON/Excel)

---

## 🛠️ Como Executar

```bash
# Clone o repositório
git clone https://github.com/Reginaldoportella/Rastreador-de-Contribui-es.git

# Entre na pasta
cd Rastreador-de-Contribui-es

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais do Supabase

# Execute o projeto
npm run dev
```

---

## ⚙️ Configuração do Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Execute o script SQL em `supabase/schema.sql`
3. Configure as variáveis no `.env`:
   ```
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon
   ```

> **Nota:** O aplicativo funciona em modo offline se o Supabase não estiver configurado. Os dados são salvos localmente no navegador.

---

## 📁 Estrutura do Projeto

```
src/
├── components/         # Componentes reutilizáveis
│   ├── ui/             # Componentes shadcn/ui (Button, Dialog, Sheet, etc.)
│   ├── Navbar.tsx      # Barra de navegação
│   ├── Footer.tsx      # Rodapé
│   └── ConfirmModal.tsx
├── context/            # Contextos React
│   ├── AuthContext.tsx       # Autenticação
│   ├── ThemeContext.tsx      # Tema claro/escuro
│   ├── SettingsContext.tsx   # Configurações do usuário
│   └── TransactionContext.tsx # Gerenciamento de transações
├── lib/
│   ├── supabase.ts     # Configuração do Supabase
│   ├── icons.tsx       # Mapeamento de ícones Lucide
│   └── utils.ts        # Utilitários (cn, etc.)
├── pages/              # Páginas da aplicação
│   ├── Dashboard.tsx   # Painel principal
│   ├── Transactions.tsx # Gerenciar transações
│   ├── Settings.tsx    # Configurações
│   ├── Login.tsx       # Autenticação
│   └── About.tsx       # Sobre
├── styles/
│   └── index.css       # Estilos globais e Tailwind
├── types/
│   └── index.ts        # Interfaces TypeScript
├── utils/              # Funções utilitárias
│   ├── currency.ts     # Formatação de moeda
│   ├── date.ts         # Formatação de datas
│   └── validation.ts   # Validações
└── App.tsx             # Componente principal com rotas
```

---

## 🎨 Componentes UI

O projeto utiliza componentes do **shadcn/ui** baseados em Radix UI:

- `Button` - Botões com variantes
- `Dialog` - Modais acessíveis
- `Sheet` - Painéis laterais (menu mobile)
- `DropdownMenu` - Menus suspensos

---

## 📦 Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia servidor de desenvolvimento |
| `npm run build` | Gera build de produção |
| `npm run preview` | Preview do build de produção |

---

## 👨‍💻 Sobre o Desenvolvedor

Desenvolvedor em formação, focado em React e sempre explorando novas tecnologias.

Cada projeto é uma oportunidade de aprender algo novo e melhorar minhas habilidades. Feedbacks e sugestões são sempre bem-vindos!

---

## 📝 Licença

Este projeto é de uso pessoal/educacional.

---

## 🤝 Contribuições

Contribuições, issues e feature requests são bem-vindos!

---

<p align="center">
  Feito com 💚 e muito ☕
</p>
