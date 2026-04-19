# Resumify

An AI-powered resume optimization platform that helps job seekers tailor their resumes to specific job descriptions, check ATS compatibility, and track job applications — all in one place.

## What it does

Most applicants send the same resume to every job and wonder why they don't hear back. Resumify solves this by:

1. **ATS Checker** — Upload or paste your resume alongside a job description. The AI scores your resume (0–100), identifies matched and missing keywords, highlights weaknesses, and gives actionable suggestions.
2. **Resume Builder** — Takes your existing resume and a job description (with optional ATS analysis pre-loaded) and generates a fully optimised, ATS-friendly LaTeX resume using Jake's Resume template. Compiles to a live PDF preview in the browser.
3. **Application Tracker** — CRUD board to track every job application with status (To Apply → Applied → In Progress → Rejected → Selected), linked resume, and job description storage.
4. **Dashboard** — Overview of recent resumes and applications with quick access to view, download, or open any saved resume in Overleaf.

---

## Tech Stack

### Frontend
| Technology | Usage |
|---|---|
| **Next.js 16** (App Router) | Page routing, layouts, server components, streaming |
| **React 19** | UI components, hooks, client interactivity |
| **Tailwind CSS v4** | Utility-first styling |
| **shadcn/ui + Radix UI** | Accessible component primitives (Dialog, Select, Tabs, AlertDialog, etc.) |
| **Lucide React** | Icons |
| **next-themes** | Dark / light mode with system preference detection |
| **Zustand** | Cross-page client state (ATS results → Resume Builder flow) |
| **Sonner** | Toast notifications |

### Backend
| Technology | Usage |
|---|---|
| **Next.js Server Actions** | All mutations (create/update/delete) — no separate REST layer |
| **Next.js API Routes** | LaTeX → PDF compilation proxy (`/api/compile-latex`) |
| **NextAuth v5 (Auth.js)** | Authentication — JWT sessions, credentials + Google OAuth |
| **bcryptjs** | Password hashing for credentials auth |

### Database
| Technology | Usage |
|---|---|
| **PostgreSQL** (Neon serverless) | Primary database |
| **Prisma v7** | ORM with Neon adapter for serverless-compatible connection pooling |

### AI
| Technology | Usage |
|---|---|
| **Vercel AI SDK** | `generateText` with tool-calling for structured outputs |
| **Google Gemini** (`@ai-sdk/google`) | LLM powering both ATS checker and Resume Builder |
| **Zod** | Tool input schema validation guaranteeing typed AI responses |
| **latex.ytotech.com** | External LaTeX compilation service for PDF generation |

---

## Features

- **AI ATS Score** — Structured analysis with numeric score, keyword gap, pros/cons, and improvement suggestions
- **AI Resume Generation** — Full LaTeX source tailored to a job description, compiled to a live PDF in the browser
- **Jake's Resume Template** — Compact, ATS-parseable single-column layout baked into the AI system prompt for consistent output
- **PDF Preview** — Live in-browser PDF rendering via iframe with download support
- **Open in Overleaf** — One-click form POST to open the generated LaTeX directly in Overleaf
- **Copy LaTeX** — Copy raw LaTeX source to clipboard from any resume viewer
- **Resume Viewer Modal** — Reusable modal with PDF + LaTeX source tabs, accessible from both Dashboard and Application Tracker
- **Application Tracker** — Full CRUD with status pipeline and optional resume linking per application
- **Dark Mode** — System-aware theme with manual toggle in the navbar
- **Responsive Layout** — Sidebar on desktop, sheet drawer on mobile, hamburger auth menu on small screens
- **Streaming Skeletons** — Suspense boundaries with animated skeleton UIs on every data-heavy page
- **Google OAuth + Email/Password** — Both authentication methods supported simultaneously

---

## Project Structure

```
resumify/
├── app/
│   ├── (auth)/                  # Sign in / Sign up pages
│   ├── (dashboard)/             # Protected dashboard routes
│   │   ├── dashboard/
│   │   ├── ats-checker/
│   │   ├── resume-builder/
│   │   └── application-tracker/
│   ├── api/
│   │   └── compile-latex/       # LaTeX → PDF proxy route
│   └── layout.tsx
├── components/
│   ├── ui/                      # shadcn/ui primitives
│   ├── dashboard/               # Feature-specific components
│   │   ├── ats/
│   │   ├── resume/
│   │   └── application/
│   ├── PdfPreview.tsx           # Reusable PDF preview component
│   └── ResumeViewerModal.tsx    # Reusable resume viewer modal
├── lib/
│   ├── actions/                 # Server Actions (auth, resume, application, dashboard)
│   ├── ai/                      # AI logic (ATS checker, Resume Builder)
│   └── prisma.ts
├── store/
│   └── useAtsStore.ts           # Zustand store for cross-page state
├── prisma/
│   └── schema.prisma
└── types/
    └── index.ts                 # Shared domain types
```

---

## Database Schema

```
User          — id, name, email, password (bcrypt hashed), image
Resume        — id, userId, companyName, jobRole, content (LaTeX), jobDescription, summary, keyChanges[]
Application   — id, userId, companyName, jobRole, jobDescription, status (enum), resumeId? (FK → Resume)
Account       — OAuth provider accounts (NextAuth)
Session       — JWT sessions (NextAuth)
```

`ApplicationStatus` enum: `TO_APPLY | APPLIED | IN_PROGRESS | REJECTED | SELECTED`

---

## Getting Started

### Prerequisites

- Node.js 18+
- A PostgreSQL database ([Neon](https://neon.tech) recommended — free serverless tier)
- Google Gemini API key ([Google AI Studio](https://aistudio.google.com))
- Google OAuth credentials (optional, for Google sign-in)

### 1. Clone and install

```bash
git clone <repo-url>
cd resumify
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
# Database — Neon serverless PostgreSQL connection string
DATABASE_URL=postgres://...

# NextAuth — random secret for signing sessions
AUTH_SECRET=your_random_secret_string

# Google OAuth (optional — remove if not using Google sign-in)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Google Gemini — powers ATS checker and Resume Builder
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key
```

> Generate `AUTH_SECRET` with: `openssl rand -base64 32`

### 3. Push the database schema

```bash
npx prisma migrate dev --name init
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Import the project at [vercel.com/new](https://vercel.com/new).
3. Add all environment variables from `.env` in the Vercel project settings.
4. Deploy — Vercel auto-detects Next.js, no build config needed.

Every push to `main` triggers an automatic redeployment via Vercel's built-in CI/CD.

> Neon databases allow connections from Vercel's edge network by default on all tiers.

---

## Key Design Decisions

**Server Actions over REST** — All data mutations use Next.js Server Actions. This co-locates data logic with the components that use it, eliminates a separate API layer, and provides type-safe form handling via `useActionState`. Every action verifies the session and checks resource ownership before touching the database.

**Structured AI outputs via tool-calling** — Instead of prompting the model to return JSON, both AI features use Vercel AI SDK's tool-calling with a Zod schema as the `inputSchema`. This guarantees the response shape matches the TypeScript type at runtime.

**Zustand for cross-page state** — The ATS Checker and Resume Builder are separate pages but share job description, resume input, and ATS results. Zustand persists this state client-side so navigating between pages preserves context without URL params or a React Context provider.

**Streaming Suspense** — Data-fetching server components are wrapped in `Suspense` with matching skeleton UIs. Pages render immediately with skeletons while data loads, rather than blocking on the full server response.

**LaTeX template in system prompt** — Jake's Resume template is embedded verbatim in the AI system prompt. The model fills in candidate data without modifying formatting commands, producing consistent, compilable LaTeX every time.
