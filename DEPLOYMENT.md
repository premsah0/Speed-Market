# SPEEDMARKET Deployment Guide

This project is a modern, bilingual Next.js 15 e-commerce application designed to run on Vercel with Supabase as the backend.

## 1. Supabase Setup

1. Go to [Supabase](https://supabase.com) and create a new project.
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Open the `supabase_schema.sql` file provided in this repository and copy its contents.
4. Paste the SQL into the editor and run it to create your tables and Row Level Security (RLS) policies.
5. Go to **Authentication > Users** in Supabase and create a new user:
   - Email: `admin@speedmarket.com`
   - Password: `Admin@123` (or anything you prefer).
6. Go to the **Table Editor**, open the `profiles` table, and change the `role` for this newly created user from `user` to `admin`.

## 2. Environment Variables

In your Vercel project (or locally in `.env.local`), add the following environment variables. You can find them in Supabase under **Project Settings > API**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-id>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

## 3. Vercel Deployment

1. Push this repository to GitHub.
2. Go to [Vercel](https://vercel.com) and click **Add New > Project**.
3. Import your GitHub repository.
4. Vercel will automatically detect that it is a Next.js project.
5. In the **Environment Variables** section, paste the variables you gathered in Step 2.
6. Click **Deploy**.

## 4. Maintenance

- To add products, log in to `/admin` using your admin credentials.
- The shopping cart state is saved in the user's browser `localStorage` using Zustand.
- Orders are redirected to the business WhatsApp number directly from the frontend checkout page.
