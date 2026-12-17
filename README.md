# EVERSION

Website angkatan — Intus Solidi, Foris Invicti.

## Stack
- Next.js App Router + TypeScript
- Motion for React
- Supabase Auth / PostgreSQL / Storage
- Vercel deployment

## Local development
1. Install Node.js 20.9+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Fill in the Supabase project URL and publishable/anon key.
5. Run `npm run dev` and open http://localhost:3000.

The public landing page can be previewed without configuring Supabase. Auth and private data features are added in the next implementation stage.

## Security
Do not put a Supabase service-role key in browser code or any variable prefixed with `NEXT_PUBLIC_`. Enforce authorization with Supabase Row Level Security and Storage policies, not UI visibility alone.