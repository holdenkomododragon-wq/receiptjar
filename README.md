# ReceiptJar

A receipt and invoice tracking system for freelancers, contractors, and small businesses. Upload receipts, organize expenses, and export reports — with zero external API dependencies.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20DB%20%2B%20Storage-3ecf8e)

## Features

- **Authentication** — Email login/signup via Supabase Auth
- **Receipt Upload** — Upload JPG, PNG, or PDF files (10MB limit) stored in Supabase Storage
- **Manual Expense Entry** — Enter amount, date, category, vendor, and description
- **Dashboard** — Overview with spending charts, category breakdown, and recent receipts
- **Filtering** — Filter receipts by category and date
- **Receipt Detail** — View uploaded files, edit or delete entries
- **Export** — Download data as CSV or generate PDF reports
- **Dark Mode** — Toggle between light and dark themes
- **Mobile Responsive** — Fully responsive sidebar navigation

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router, TypeScript)
- [Supabase](https://supabase.com/) (Auth, PostgreSQL, Storage)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Recharts](https://recharts.org/) (charts)
- [jsPDF](https://github.com/parallax/jsPDF) (PDF export)
- [Lucide React](https://lucide.dev/) (icons)

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd receiptjar
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project (free tier)
2. Copy your **Project URL** and **anon public key** from Settings → API

### 3. Set up environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Set up the database

1. Go to your Supabase project → SQL Editor
2. Copy and paste the contents of `supabase/schema.sql`
3. Run the query

This creates:
- `receipts` table with Row Level Security
- Storage bucket for receipt files
- Indexes for performance

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment on Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repository
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL` (set to your Vercel deployment URL)
4. Deploy

### Supabase Auth Redirect

In your Supabase project → Authentication → URL Configuration, add your Vercel deployment URL to **Redirect URLs**:

```
https://your-app.vercel.app/auth/callback
```

## Project Structure

```
src/
├── app/
│   ├── auth/
│   │   ├── callback/     # OAuth callback handler
│   │   ├── login/        # Login page
│   │   └── signup/       # Signup page
│   ├── dashboard/
│   │   ├── receipts/     # Receipts list & detail pages
│   │   ├── reports/      # Reports & export page
│   │   ├── settings/     # User settings
│   │   ├── upload/       # Receipt upload form
│   │   ├── layout.tsx    # Dashboard layout with sidebar
│   │   └── page.tsx      # Dashboard overview
│   ├── globals.css
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Landing page
├── components/
│   ├── Sidebar.tsx       # Navigation sidebar
│   ├── SpendingChart.tsx  # Recharts components
│   └── ThemeProvider.tsx  # Dark mode context
├── lib/
│   ├── supabase/
│   │   ├── client.ts     # Browser Supabase client
│   │   ├── middleware.ts  # Auth middleware helper
│   │   └── server.ts     # Server Supabase client
│   ├── export.ts         # CSV & PDF export functions
│   ├── types.ts          # TypeScript types
│   └── utils.ts          # Utility functions
├── middleware.ts          # Next.js middleware for auth
supabase/
└── schema.sql            # Database migration
```

## Security

- **Row Level Security (RLS)** — Users can only access their own data
- **File validation** — Only JPG, PNG, PDF allowed; 10MB max size
- **Storage policies** — Users can only upload to their own folder
- **Auth middleware** — Dashboard routes protected; unauthenticated users redirected to login

## License

MIT
