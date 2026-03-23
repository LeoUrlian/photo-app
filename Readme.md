# Photo Opp — NEX.lab

Sistema de ativação interativa para eventos. O participante tira uma foto, visualiza o resultado com a moldura do cliente e recebe um QR Code para download.

---

## 🔗 Links

|                 | URL                                              |
| --------------- | ------------------------------------------------ |
| **Frontend**    | https://photo-app-95cw.vercel.app                |
| **Backend**     | https://photo-app-production-3a56.up.railway.app |
| **Repositório** | https://github.com/LeoUrlian/photo-app           |

---

## 📱 Credenciais de teste

| Email                 | Senha    | Acesso                |
| --------------------- | -------- | --------------------- |
| `admin@nexlab.com`    | `123456` | Painel administrativo |
| `promotor@nexlab.com` | `123456` | Fluxo de ativação     |

---

## 🏗️ Estrutura do projeto

```
photo-app/
├── photo-app-frontend/   # React + TypeScript + Vite + Tailwind CSS
└── photo-app-backend/    # Node.js + Express + TypeScript + SQLite
```

---

## ⚡ Como rodar localmente

### Pré-requisitos

- Node.js 18+
- yarn ou npm

### 1. Clone o repositório

```bash
git clone https://github.com/LeoUrlian/photo-app.git
cd photo-app
```

### 2. Backend

```bash
cd photo-app-backend
yarn install
cp .env.example .env
yarn dev
# API rodando em http://localhost:3000
```

O banco SQLite é criado automaticamente em `data/photo-opp.db` com os usuários padrão já cadastrados.

### 3. Frontend

```bash
cd photo-app-frontend
yarn install
cp .env.example .env
# Edite o .env:
# VITE_API_URL=http://localhost:3000/api
# VITE_MOCK=false
yarn dev
# App rodando em http://localhost:5173
```

---

## 🔄 Fluxo da aplicação

```
Login → Tela Inicial → Pré-Captura → Contagem (3s) → Captura
      → Revisão (refazer/continuar) → Upload → QR Code → Tela Inicial
```

### Telas do promotor

| #   | Tela         | Descrição                                        |
| --- | ------------ | ------------------------------------------------ |
| 1   | Login        | Autenticação com email e senha                   |
| 2   | Tela Inicial | Touch para iniciar a ativação                    |
| 3   | Pré-Captura  | Câmera aberta, botão de captura                  |
| 4   | Contagem     | Regressiva 3→2→1                                 |
| 5   | Revisão      | Foto com moldura aplicada, refazer ou continuar  |
| 6   | Tela Final   | QR Code para download + retorno automático (30s) |

### Painel admin

- Macros: total de fotos e total com filtro
- Grid paginado de fotos (10/20/50 por página)
- Filtros por data e hora
- Modal com QR Code ao clicar na foto
- Tabela de logs de atividade
- Export de logs em CSV

---

## 🛠️ Tecnologias

### Frontend

| Tecnologia            | Uso                                       |
| --------------------- | ----------------------------------------- |
| React 18 + TypeScript | Framework principal                       |
| Vite                  | Build tool                                |
| Tailwind CSS          | Estilização                               |
| React Router v6       | Roteamento + RBAC                         |
| Axios                 | Requisições HTTP                          |
| Canvas API            | Composição foto + moldura (sem distorção) |
| qrcode                | Geração do QR Code client-side            |
| lucide-react          | Ícones                                    |

### Backend

| Tecnologia        | Uso                           |
| ----------------- | ----------------------------- |
| Node.js + Express | Framework HTTP                |
| TypeScript        | Tipagem estática              |
| better-sqlite3    | Banco de dados SQLite         |
| JWT + bcryptjs    | Autenticação e hash de senhas |
| Multer            | Upload de arquivos            |
| Sharp             | Geração de thumbnails 9:16    |
| qrcode            | QR Code da URL de download    |

---

## 🔐 Autenticação e RBAC

O sistema usa JWT com o campo `role` embutido no token:

- **promotor** — acesso ao fluxo de ativação (`/promotor/*`)
- **admin** — acesso ao painel administrativo (`/admin`)

O backend valida o role em cada rota protegida via middleware `requireRole`.

---

## 📸 Composição da imagem (Canvas API)

A foto capturada pela câmera é composta com a moldura do cliente 100% no browser via Canvas API:

1. A foto é desenhada com `object-fit: cover` (sem distorção, sem resize)
2. A moldura PNG transparente é sobreposta por cima
3. O resultado é exportado como `Blob` e enviado ao servidor

O servidor salva o arquivo original sem alterações e gera um thumbnail 400×711 via Sharp.

---

## 📋 Logs do sistema (bônus)

O middleware de logs registra automaticamente toda requisição com:

- **IP mascarado** — último octeto substituído por `xxx` (ex: `192.168.1.xxx`)
- **Rota e método** — ex: `POST /api/auth/login`
- **Body sanitizado** — campos de senha viram `[REDACTED]`
- **Status da resposta** — ex: `200`, `401`
- **Evento descritivo** — ex: `Login com sucesso (admin@nexlab.com)`

Logs exportáveis em CSV pelo painel admin.

---

## 🚀 Deploy

| Serviço  | Plataforma | Configuração                    |
| -------- | ---------- | ------------------------------- |
| Frontend | Vercel     | Build automático do GitHub      |
| Backend  | Railway    | Node.js + variáveis de ambiente |

### Variáveis de ambiente — Backend (Railway)

```env
PORT=3000
NODE_ENV=production
JWT_SECRET=string_longa_e_aleatoria
UPLOAD_DIR=uploads
MAX_FILE_SIZE_MB=10
BASE_URL=https://photo-app-production-3a56.up.railway.app/
FRONTEND_URL=https://photo-app-95cw.vercel.app
```

### Variáveis de ambiente — Frontend (Vercel)

```env
VITE_API_URL=https://photo-app-production-3a56.up.railway.app/api
VITE_MOCK=false
```
