# 💝 Rastreador de Contribuições

Um aplicativo web para gerenciar e acompanhar suas doações e contribuições para organizações e causas sociais.

![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-06B6D4?logo=tailwindcss)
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
| **Vite** | Build tool rápido para desenvolvimento |
| **Tailwind CSS v4** | Framework CSS utilitário |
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

---

## 📁 Estrutura do Projeto

```
src/
├── components/     # Componentes reutilizáveis
├── context/        # Contextos React (Auth, Theme, Settings, Transactions)
├── lib/            # Configuração do Supabase
├── pages/          # Páginas da aplicação
└── styles/         # Estilos globais
```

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
