# Task Manager

A modern task management web app built with React and Supabase. Sign in, manage your tasks, and update your profile picture—all backed by Supabase Auth, Database, Storage, and real-time subscriptions.

---

## Features

### 1. Authentication (Login & Sign up)

- **Login** and **Sign up** with email and password via Supabase Auth.
- Toggle between "Login" and "Sign up" on the same screen.
- After sign up, users can be prompted to verify their email before signing in.
- Session is persisted; returning users stay logged in.

![Login and Sign up screen](images/login.png)

### 2. Task management

- **Add** tasks with a title and description.
- **View** all your tasks in a list, ordered by creation date (newest first).
- **Edit** tasks inline via a modal.
- **Delete** tasks with one click.
- **Real-time updates**: when tasks change (from any tab or device), the list refreshes automatically using Supabase Realtime.

![Tasks screen with add form and task list](images/tasks.png)

### 3. Profile picture

- **Profile menu** in the header: click your name/avatar to see email, “Update profile picture”, and “Logout”.
- **Update profile picture**: choose an image, crop it (square), then save. The image is uploaded to Supabase Storage and the profile is updated.
- Avatar is shown in the header; fallback is the first letter of your name.

![Update profile picture dialog with crop](images/update-profile.png)

---

## Tech stack

- **React 19** + **TypeScript**
- **Vite 7** (dev server and build)
- **Supabase** (Auth, PostgreSQL, Storage, Realtime)
- **react-image-crop** (profile picture cropping)

---

## Prerequisites

- **Node.js** 18+ (recommended: 20+)
- **npm** or **yarn**
- A **Supabase** project ([create one](https://supabase.com/dashboard) if needed)

---

## Supabase setup

Create a project in the [Supabase Dashboard](https://supabase.com/dashboard), then set up the following.

### 1. Database tables

#### Table: `profiles`

Stores user profile data (e.g. display name and avatar). You can create it via SQL in the Supabase **SQL Editor**:

```sql
-- Optional: enable Row Level Security (RLS)
ALTER TABLE IF EXISTS auth.users ENABLE ROW LEVEL SECURITY;

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  avatar_url TEXT
);

-- Allow users to read/update their own profile
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
```

| Column      | Type | Description                          |
|------------|------|--------------------------------------|
| `id`       | UUID | Primary key, references `auth.users` |
| `avatar_url` | TEXT | Public URL of the profile picture  |

#### Table: `tasks`

Stores tasks per user (linked by email in this app).

```sql
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  email TEXT NOT NULL
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Users can only see their own tasks
CREATE POLICY "Users can view own tasks"
  ON public.tasks FOR SELECT
  USING (auth.jwt() ->> 'email' = email);

-- Users can insert tasks for themselves
CREATE POLICY "Users can insert own tasks"
  ON public.tasks FOR INSERT
  WITH CHECK (auth.jwt() ->> 'email' = email);

-- Users can update only their own tasks
CREATE POLICY "Users can update own tasks"
  ON public.tasks FOR UPDATE
  USING (auth.jwt() ->> 'email' = email);

-- Users can delete only their own tasks
CREATE POLICY "Users can delete own tasks"
  ON public.tasks FOR DELETE
  USING (auth.jwt() ->> 'email' = email);
```

| Column        | Type        | Description                    |
|---------------|-------------|--------------------------------|
| `id`          | UUID        | Primary key, auto-generated    |
| `title`       | TEXT        | Task title                    |
| `description` | TEXT        | Optional task description     |
| `created_at`  | TIMESTAMPTZ | Set automatically on insert   |
| `email`       | TEXT        | Owner’s email (from auth)      |

### 2. Storage bucket: `avatars`

Used for profile pictures. Files are stored under `{user_id}/avatar-{timestamp}.jpg`.

1. In Supabase Dashboard go to **Storage** and click **New bucket**.
2. **Name**: `avatars`
3. **Public bucket**: turn **on** (so the app can display avatars via public URLs).
4. Create policies (Storage → `avatars` → **Policies**):

| Policy name     | Allowed operation | Target        | Rule (example) |
|-----------------|-------------------|---------------|----------------|
| Allow uploads   | INSERT            | Authenticated | `bucket_id = 'avatars'` and `(storage.foldername(name))[1] = auth.uid()::text` |
| Allow public read | SELECT         | Public        | `bucket_id = 'avatars'` (for public buckets, read is often allowed by default) |

With a **public** bucket, objects are readable via the public URL; the upload policy ensures users can only write into their own folder (`user_id/...`).

---

## How to build and run

### Step 1: Clone and install dependencies

```bash
cd supabase-playground
npm install
```

### Step 2: Environment variables

Create a `.env` file in the project root with your Supabase project URL and anon key (from **Project Settings → API** in the Supabase Dashboard):

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

Do not commit `.env` or expose the anon key in public repos beyond what’s needed for the client (the anon key is designed for client-side use with RLS).

### Step 3: Run the app (development)

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. You should see the login/sign up screen.

### Step 4: Build for production

```bash
npm run build
```

Output is in the `dist` folder. Preview the production build locally with:

```bash
npm run preview
```

---

## Project structure (overview)

| Path | Purpose |
|------|--------|
| `src/main.tsx` | App entry, React root |
| `src/App.tsx` | Auth check, routing between login and main app |
| `src/supabase-client.ts` | Supabase client (uses `VITE_SUPABASE_*` env) |
| `src/contexts/AuthContext.tsx` | Auth state, login/signup/logout, profile/avatar |
| `src/contexts/useAuth.ts` | Hook to consume auth context |
| `src/pages/LoginPage.tsx` | Login / Sign up UI |
| `src/pages/TasksScreen.tsx` | Task list, add/edit/delete, real-time subscription |
| `src/components/AppHeader.tsx` | Header with logo, user name, avatar, profile menu |
| `src/components/ProfilePictureDialog.tsx` | Crop and upload profile picture to `avatars` |
| `src/components/AppLogo.tsx` | Task Manager logo |

---

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server (default port 5173) |
| `npm run build` | TypeScript check + production build |
| `npm run preview` | Serve the `dist` build locally |
| `npm run lint` | Run ESLint |

---

## License

Private / unlicensed unless stated otherwise.
