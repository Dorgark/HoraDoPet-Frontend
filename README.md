# 🐾 Hora do Pet — Front-end

Interface web da clínica veterinária e pet shop **Hora do Pet**, desenvolvida em **React.js**, **Vite** e **Tailwind CSS v4**, integrada à API RESTful em **Node.js**, **Express** e **MongoDB**.

O sistema permite que tutores consultem serviços, gerenciem seus animais de estimação e agendem atendimentos sem filas dentro do horário comercial (08:00 às 19:00), além de oferecer um painel administrativo para a equipe da clínica.

---

## 🛠️ Stack Tecnológica
- **Core:** React.js + Vite
- **Estilização:** Tailwind CSS v4
- **Roteamento:** React Router DOM
- **Comunicação HTTP:** Axios (com interceptors JWT)
- **Back-end Integrado:** [HoraDoPet-Backend (Render)](https://horadopet-backend.onrender.com)

---

## ✨ Funcionalidades Principais

### 🌐 Área Pública
- **Landing Page (`/`):** Apresentação da clínica em Piedade (Jaboatão dos Guararapes - PE), catálogo de serviços com valores e durações informativas (*Consultas & Exames*, *Estética, Banho & Tosa*, *Cirurgias & Especialidades*) e auto-fill direto para agendamento.
- **Fale Conosco:** Envio público de dúvidas e mensagens diretamente para o painel da clínica (`POST /api/contact`).
- **Autenticação (`/login`):** Alternância entre Login e Cadastro com validação de senha forte e redirecionamento automático por perfil (`user` ou `admin`).

### 🐶 Área do Tutor (`role: "user"`)
- **Meus Pets (`/meus-pets`):** Cadastro, edição e remoção de pets vinculados ao tutor, com cancelamento automático de agendamentos futuros caso o pet seja removido.
- **Agendamento (`/agendar`):** Seleção de serviço (com auto-fill via URL), escolha do pet, consulta dinâmica de horários livres na data desejada (`GET /api/appointments/available`) e suporte a remarcação.
- **Dashboard (`/dashboard`):** Histórico completo de agendamentos com status em tempo real (*Agendado*, *Concluído*, *Cancelado*), remarcação e cancelamento.

### 🛡️ Painel Administrativo (`role: "admin"`)
- **Agenda Geral (`/admin`):** Listagem de todos os agendamentos da clínica com dados do tutor e do pet, permitindo marcar atendimentos como *Concluído* ou *Cancelado*.
- **Gestão de Mensagens:** Leitura, marcação como lida e exclusão de mensagens enviadas pelo formulário *Fale Conosco*.

---

## 📁 Estrutura de Pastas

```text
HoraDoPet-Frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ConfirmModal.jsx   # Modal de confirmação padronizado
│   │   ├── CustomSelect.jsx   # Dropdown customizado no design system
│   │   ├── Navbar.jsx         # Barra de navegação dinâmica por sessão
│   │   └── PrivateRoute.jsx   # Proteção de rotas autenticadas
│   ├── pages/
│   │   ├── Home.jsx           # Landing Page + Serviços + Fale Conosco
│   │   ├── Login.jsx          # Autenticação e Cadastro
│   │   ├── Dashboard.jsx      # Histórico, cancelamento e remarcação
│   │   ├── MeusPets.jsx       # CRUD de pets do tutor
│   │   ├── Agendar.jsx        # Formulário de agendamento e remarcação
│   │   └── AdminDashboard.jsx # Painel administrativo da clínica
│   ├── services/
│   │   └── api.js             # Instância Axios + interceptors JWT
│   ├── App.jsx                # Configuração de rotas
│   └── main.jsx               # Ponto de entrada React
├── .env.example
└── package.json
