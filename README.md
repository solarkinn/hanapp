# Hanapp

**Know if it's in stock before you go.** Customers ask a store's AI assistant "May stock ba kayo?" and get an answer from the store's live inventory. Owners keep stock updated from their phone and get a Daily Sales Report PDF.

The full spec is in `docs/Hanapp PRD.pdf`.

Stack: Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4, Supabase (Postgres + Auth + RLS), Groq (`openai/gpt-oss-120b`, falling back to `gpt-oss-20b`), `@react-pdf/renderer`, Zod.

## Setup

1. **Install:** `npm install`
2. **Environment:** copy `.env.example` to `.env.local` and fill in your Supabase URL, publishable (anon) key and secret (service role) key, plus your `GROQ_API_KEY`.
3. **Database:** in the Supabase dashboard, open **SQL Editor**, paste all of `supabase/migrations/0001_init.sql`, and run it.
4. **Auth settings:** in Supabase go to **Authentication → URL Configuration**:
   - Set **Site URL** to `http://localhost:3000`. Use your Vercel URL when you deploy.
   - Add `http://localhost:3000/auth/confirm` to **Redirect URLs**.
   - For a smoother demo, you can turn off **Confirm email** under **Authentication → Providers → Email**.
5. **Demo data (optional):** `npm run seed` creates 20 stores across Quezon City, Manila, Marikina, Pasig and Makati, with products and a week of sales.
   - Owner logins are `ben@hanapp.demo` and `owner02` through `owner20@hanapp.demo`.
   - The password is `hanapp-demo-2026`; set `SEED_PASSWORD` to change it.
   - Re-running the seed recreates only the `@hanapp.demo` accounts.
6. **Run:** `npm run dev`, then open http://localhost:3000

Checks: `npm run typecheck`, `npm run lint`, `npm run build`.

## Demo script

1. Go to **Find stores**, open **Mang Ben Hardware**, then tap **Chat**.
2. Try these questions:
   - "May 2-inch PVC pipe kayo?" The item is in stock; the reply gives price and status.
   - "May 1/2 inch pipe pa ba?" The item is out of stock; the reply suggests in-stock plumbing items.
   - "teplon tape?" This is a misspelling; the reply shows the item as Few left.
   - "magkano semento?" This uses an alias; the reply gives the price.
   - "Anong oras kayo bukas?" The reply gives the store's hours.
   - "Who won the NBA finals?" The assistant politely declines.
3. Log in as `ben@hanapp.demo`:
   - Record a sale and watch stock drop.
   - Use **+/−** on Products to update stock.
   - Generate today's report under **Reports** and download the PDF.
4. **Fallback check:** blank out `GROQ_API_KEY` and restart. Chat switches to "Quick search mode", a keyword search that still answers from the database.

## How it works

- **Never guess stock:** the chat model can only see inventory through the `searchInventory` tool (`src/lib/ai/chat.ts`).
  - The server fixes the store id, so a chat can't read another store's data.
  - Stock status is computed in code (`src/lib/stock.ts`) as In stock, Few left (at or below the product's threshold) or Out of stock.
  - Results older than 24 hours are flagged so the AI can tell the customer to confirm with the store.
- **Fuzzy search:** the Postgres `search_inventory` function uses `pg_trgm` over the product name, aliases and category, so typos and Filipino nicknames still match.
- **Fallbacks:** the app tries `GROQ_MODEL` first, then `GROQ_FALLBACK_MODEL`, then a deterministic keyword answer (`src/lib/ai/fallback.ts`).
- **Reports:** all numbers come from SQL and TypeScript (`src/lib/reports.ts`). The AI only writes the summary and restock tips; its output is validated with Zod and retried once, and if it's still invalid a template summary is used.
  - End-of-day stock for past dates is rebuilt from `stock_movements`, which a trigger fills on every quantity change.
  - Reports are saved, and the PDF is re-rendered from the saved snapshot whenever it's downloaded.
- **Security:**
  - Row-level security on every table: owners see only their own sales and reports, while store profiles and product availability are public.
  - `record_sale` and `void_sale` change stock atomically and check ownership.
  - Users can't change their own role.
  - The Groq key stays on the server.
- **Privacy (RA 10173):** sign-up requires agreeing to the privacy notice (`/privacy`). Chat messages aren't stored, and **Account → Delete account** erases the user and all their store data.

## PRD coverage

| Area | Done |
| --- | --- |
| Accounts | FR-01 email/password, FR-02 role at sign-up, FR-03 guest browse/chat |
| Customer | FR-10 search by name/category, FR-11 store page with open/closed, FR-12 chat, FR-13 city filter + "Near me" distance |
| AI chat | FR-20 tool calling, FR-21 status/price/stock, FR-22 English/Filipino/Taglish + aliases + typos, FR-23 not found + alternatives, FR-24 on-topic only, FR-25 store FAQs, FR-26 contact the store |
| Owner | FR-30 store profile, FR-31 product CRUD, FR-32 one-tap stock +/−, FR-33 record sale (auto stock deduction, undo), FR-34 low-stock threshold, FR-35 CSV/Excel import, FR-36 today dashboard |
| Reports | FR-40 to FR-43 on-demand PDF with totals, per-product, top sellers, end-of-day stock, low/out of stock, AI summary; FR-44 saved past reports |

Not built (P2): staff accounts (FR-04), favorites (FR-14), restock notifications (FR-15), chat analytics (FR-27), automatic reports at closing (FR-45). Each owner has one store.
