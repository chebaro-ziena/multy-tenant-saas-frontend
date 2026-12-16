# CompanyHub — Frontend

A multi-tenant SaaS where companies show their products and talk to customers in real-time chat. This repo is the **Next.js frontend**. The NestJS backend lives in a separate project.

![Next.js](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?logo=socket.io)

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Real-time chat](#real-time-chat)
- [Roles and access](#roles-and-access)
- [Security](#security)
- [Contributing](#contributing)

---

## Features

**Customers**
- Browse companies and their products
- Start a conversation with a company about a product (an existing open conversation is reused, never duplicated)
- Chat in real time, with typing indicators and a sound for incoming messages

**Company admins and team members**
- Company dashboard: overview, products, team, chat, subscription
- Manage the product catalog
- Invite and manage team members
- Answer customer conversations live from a shared inbox

**Platform**
- Register, sign in and sign out with HTTP-only cookie sessions
- PAID plan ($20/month) required to create a company and use the dashboard
- Loading skeletons, empty states, and clear errors for failures and rate limits (HTTP 429)

## Tech stack

| Layer      | Choice                                  |
| ---------- | --------------------------------------- |
| Framework  | Next.js 16 (App Router)                 |
| UI         | React 19, Tailwind CSS 4                |
| Language   | TypeScript (strict)                     |
| Real-time  | Socket.IO client                        |
| Auth       | JWT in secure HTTP-only cookies (set by the backend) |
| Package manager | pnpm                               |

## Getting started

### Prerequisites

- Node.js 20+
- pnpm 11+ (`corepack enable` sets it up)
- The CompanyHub backend running locally (default `http://localhost:3000`)

### Install and run

```bash
git clone <repo-url> company-chat-frontend
cd company-chat-frontend
pnpm install
cp .env.example .env   # or create .env by hand, see below
pnpm dev
```

The backend uses port 3000 by default, so when both run on the same machine start the frontend on another port:

```bash
pnpm dev -- -p 3001
```

Then open <http://localhost:3001>. The backend's CORS settings must allow this origin with credentials, or cookies won't be sent.

## Environment variables

| Name                  | Required | Default                 | Description                              |
| --------------------- | -------- | ----------------------- | ---------------------------------------- |
| `NEXT_PUBLIC_API_URL` | Yes      | `http://localhost:3000` | Base URL of the backend REST API and Socket.IO server |

`NEXT_PUBLIC_*` variables are bundled into the browser build. Put no secrets in this project.

## Scripts

| Command      | Description                     |
| ------------ | ------------------------------- |
| `pnpm dev`   | Start the dev server            |
| `pnpm build` | Build for production            |
| `pnpm start` | Serve the production build      |
| `pnpm lint`  | Run ESLint                      |

## Project structure

```
app/
├── page.tsx                     # Home: hero, products, plans
├── chat/                        # Customer chat
├── companies/[slug]/            # Public company page
├── products/                    # Product catalog
├── subscription/success/        # Post-checkout page
├── dashboard/[companyId]/       # Company dashboard (PAID plan only)
│   ├── chat/                    #   Inbox: conversations, messages, useChat hook
│   ├── products/                #   Product management
│   ├── team/                    #   Team members
│   └── subscription/            #   Plan and billing
├── components/                  # Shared UI (Navbar, forms, skeletons)
└── lib/
    ├── api.ts                   # apiRequest<T>(): fetch wrapper with credentials
    ├── auth.ts                  # /auth/me types and helpers
    ├── socket.ts                # getChatSocket(), emitWithAck()
    ├── rateLimit.ts             # 429 handling and messages
    └── useMessageSound.ts       # Incoming-message sound
public/sounds/message.mp3        # Notification sound
```

Feature folders keep their own `components/`, `hooks/` and `types/`. A route's `page.tsx` stays thin and renders a `*Content` component, with `loading.tsx` providing skeletons.

## Architecture

```
┌──────────────────────┐   HTTPS + cookies    ┌──────────────────────┐
│  Next.js frontend    │ ───────────────────▶ │  NestJS backend      │
│  (this repo)         │   REST (fetch)       │  Drizzle + PostgreSQL│
│                      │ ◀──────────────────▶ │  Socket.IO gateway   │
└──────────────────────┘   WebSocket          └──────────────────────┘
```

- All REST calls go through `apiRequest()` in [app/lib/api.ts](app/lib/api.ts), which sends `credentials: 'include'` so the auth cookie goes with every request.
- One Socket.IO connection is shared app-wide via `getChatSocket()` in [app/lib/socket.ts](app/lib/socket.ts) (`withCredentials: true`, WebSocket transport).
- The backend owns all business rules and permissions. The frontend uses roles and memberships only to shape the UI.

## Real-time chat

| Event                | Direction        | Purpose                                     |
| -------------------- | ---------------- | ------------------------------------------- |
| `join_conversation`  | client → server  | Join room `conversation:${conversationId}`  |
| `leave_conversation` | client → server  | Leave the room                              |
| `send_message`       | client → server  | Send a message (acknowledged)               |
| `new_message`        | server → client  | Broadcast a new message to the room         |
| `typing`             | both             | Typing indicator; the server identifies the sender |

Behavior:
- Customers and company users join the same `conversation:${id}` room. The server checks access before every join and send.
- Messages are de-duplicated by id in client state.
- The notification sound plays only for incoming messages, not your own and not the initial history.
- `emitWithAck()` also listens for NestJS `exception` events, so backend errors such as message rate limits show at once instead of after a timeout.

## Roles and access

| Role          | Can do                                                        |
| ------------- | ------------------------------------------------------------- |
| `CUSTOMER`    | Default for new users. Browse products, start and use conversations |
| `TEAM_MEMBER` | Access their company's dashboard and conversations            |
| `ADMIN`       | Everything a team member can, plus manage products, team, subscription |

Creating a company and opening the dashboard require an active **PAID** subscription. Payments are development-only for now; the backend never activates a subscription without verified payment.

## Security

- Auth tokens live only in HTTP-only cookies. Nothing goes into `localStorage` or `sessionStorage`.
- User and sender IDs come from the JWT on the backend, never from the client.
- The backend validates every company, product, conversation and membership permission. Frontend checks are for UX only.
- Rate-limited responses (429) get a readable message instead of a raw error.

## Contributing

1. Branch from `main`: `git checkout -b feat/short-description`
2. Keep TypeScript strict; avoid `any`.
3. Prefer small components and hooks, and follow the existing folder pattern.
4. Clean up socket listeners, timers and AbortControllers in effects.
5. Run `pnpm lint` and `pnpm build` before opening a PR.
6. Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `refactor:`, …).

> **Note:** This project runs Next.js 16, whose APIs differ from older versions. Check the docs in `node_modules/next/dist/docs/` before changing routing or data fetching.
