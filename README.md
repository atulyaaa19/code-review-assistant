# Code Review Assistant

Automate code reviews with an API that accepts source files and returns a structured report (summary, scores, and improvement suggestions) generated via an LLM. Optional minimal React UI included.

---

## Features

- **Backend**: Node.js + Express + Prisma + SQLite
- **Upload** multiple source files (multipart/form-data)
- **LLM analysis**: readability, modularity, bugs, security, performance
- **Stores** reports in SQLite for later viewing
- **Optional Frontend**: simple React dashboard (no Tailwind)

---

## Tech Stack

- **API**: Express, Multer (file uploads)
- **DB**: Prisma ORM + SQLite
- **LLM**: OpenAI Node SDK (Responses API)
- **UI (optional)**: React + Vite + Axios

---

## Project Structure

code-review-assistant/
│
├─ backend/
│ ├─ src/
│ │ ├─ index.ts # Express server & routes
│ │ ├─ openai.ts # OpenAI client
│ │ └─ reviewService.ts # LLM integration
│ ├─ prisma/
│ │ └─ schema.prisma # Prisma schema (SQLite)
│ ├─ uploads/ # Uploaded files (gitignored)
│ ├─ .env # OPENAI_API_KEY, PORT
│ └─ package.json
│
└─ frontend/ (optional)
├─ src/App.tsx # Minimal UI (plain CSS/inline styles)
├─ vite.config.ts # proxies /api → http://localhost:3000
└─ package.json