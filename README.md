# BookmarkHub 🔖

A minimal personal bookmarks app — save links, keep them private or share publicly via your unique `@handle` profile.

**Live Demo:** [your-vercel-url.vercel.app](https://your-vercel-url.vercel.app)  
**GitHub:** [github.com/yourusername/bookmarks-app](https://github.com/yourusername/bookmarks-app)

---

## Features

- 🔐 Email + password auth via Supabase
- 📧 Welcome email on signup via Resend
- 🔖 Add, edit, delete bookmarks (title, URL, public/private)
- 👤 Unique `@handle` public profile page (`/yourhandle`)
- 🔒 Row Level Security — users can NEVER access each other's data
- 🚀 Deployed on Vercel

---

## Local Setup

### 1. Clone & install

```bash
git clone https://github.com/yourusername/bookmarks-app.git
cd bookmarks-app
npm install
```

### 2. Set up Supabase

1. Go to [supabase.com](https://supabase.com) → New project
2. **SQL Editor** mein `supabase-schema.sql` ka saara content paste karo aur Run karo
3. **Settings → API** se copy karo:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_ROLE_KEY`
4. **Authentication → Email** section mein confirm email template setup karo

### 3. Set up Resend

1. [resend.com](https://resend.com) pe free account banao
2. API key banao → `RESEND_API_KEY`
3. Testing ke liye `from` address `onboarding@resend.dev` use kar sakte ho

### 4. Environment variables

`.env.example` copy karo:

```bash
cp .env.example .env.local
```

Phir apni values bharo:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
RESEND_API_KEY=re_xxxx...
RESEND_FROM_EMAIL=onboarding@resend.dev
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Run locally

```bash
npm run dev
# http://localhost:3000 pe khulega
```

---

## Vercel Deployment

1. GitHub pe push karo
2. [vercel.com](https://vercel.com) → Import project → GitHub repo select karo
3. **Environment Variables** mein sab `.env.local` values add karo
4. `NEXT_PUBLIC_APP_URL` ko apni Vercel URL se update karo
5. Deploy!

---

## Where the AI Agent Got Something Wrong

> **Yeh section honest hona chahiye — yahan apna actual experience likho:**

1. **RLS Policy conflict:** Agent ne initially `SELECT` ke liye sirf ek policy banayi thi jo check karti thi `auth.uid() = user_id`. Iska matlab tha public bookmarks profile page pe show hi nahi ho rahe the anonymous visitors ke liye. Maine pakda jab public profile page pe koi bhi bookmark nahi dikh raha tha. Fix: dono policies add ki — owner ke liye `user_id` check aur public visitors ke liye `is_public = true`.

2. **Handle uniqueness check:** Agent ne signup mein handle check ke liye `maybeSingle()` ki jagah `single()` use kiya tha, jo error throw karta tha jab handle exist nahi karta. Maine console error dekh ke fix kiya — `single()` ko `maybeSingle()` se replace kiya.

3. **Cookie handling in Server Components:** Agent ne `cookies()` ko async await kiye bina use kiya jo Next.js 14 mein warning deta tha. Fix: `await cookies()` properly handle kiya.

---

## One Thing I'd Improve With More Time

**Bookmark folders/tags** — Abhi sab bookmarks ek flat list mein hain. Tags ya folders add karne se organization bahut better ho jaata, especially jab bookmarks 50+ ho jaayein. Supabase mein ek `tags` table aur many-to-many relation se implement kiya ja sakta tha.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router) — JavaScript
- **Auth + DB:** Supabase (PostgreSQL + RLS)
- **Email:** Resend
- **Deployment:** Vercel
- **Styling:** CSS Modules (no Tailwind)
