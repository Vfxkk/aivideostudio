# AI Video Studio — Setup Guide

## Step 1: Database Setup (Supabase)
1. Go to your Supabase project
2. Click **SQL Editor**
3. Paste contents of `/backend/database/schema.sql`
4. Click **Run**
5. Paste contents of `/backend/database/seed.sql`  
6. Click **Run**

## Step 2: Deploy Frontend (Vercel)
1. Push code to GitHub: `git init`, `git add .`, `git commit -m "first commit"`, `git push`
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your GitHub repo
4. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL` = *(from supabase settings)*
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = *(from supabase settings)*
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID` = *(from razorpay dashboard)*
   - `NEXT_PUBLIC_API_URL` = *(will add after Colab runs)*
   - `NEXT_PUBLIC_APP_URL` = *(your vercel URL after deploy)*
5. Click **Deploy**
6. Copy your Vercel URL (e.g. `https://aivideos.vercel.app`)

## Step 3: Enable Supabase Auth
1. **Supabase Dashboard** → **Authentication** → **URL Configuration**
2. **Site URL:** your Vercel URL
3. **Redirect URLs:** your Vercel URL + `/auth/callback`
4. **Enable Google provider (optional):**
   - Get Google OAuth credentials from [console.cloud.google.com](https://console.cloud.google.com)
   - Add to **Supabase Auth** → **Providers** → **Google**

## Step 4: Run AI Backend (Google Colab)
1. Go to [colab.research.google.com](https://colab.research.google.com)
2. Upload `/colab/AI_Video_Studio_Backend.ipynb`
3. **Runtime** → **Change runtime type** → **GPU**
4. Fill your API keys in Cell 3
5. Run All Cells (Runtime → Run all)
6. Copy the *ngrok URL* that appears
7. In Vercel: Add `NEXT_PUBLIC_API_URL` = *ngrok URL*
8. Redeploy Vercel

## That's it! Your app is live!
