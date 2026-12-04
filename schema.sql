-- =========================================================================
-- FREE SOFTWARE MARKETPLACE - SUPABASE DATABASE SCHEMA
-- =========================================================================

-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- 1. APPS TABLE
create table if not exists public.apps (
    id uuid default uuid_generate_v4() primary key,
    title text not null,
    slug text not null unique,
    short_description text not null,
    full_description text not null,
    version text not null default '1.0.0',
    file_size text not null default '0 MB',
    exe_download_url text not null,
    youtube_embed_url text,
    thumbnail_url text,
    download_count integer not null default 0,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. REVIEWS TABLE
create table if not exists public.reviews (
    id uuid default uuid_generate_v4() primary key,
    app_id uuid references public.apps(id) on delete cascade not null,
    author_name text not null,
    rating integer not null check (rating >= 1 and rating <= 5),
    comment text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create indexes for faster queries
create index if not exists idx_apps_slug on public.apps(slug);
create index if not exists idx_reviews_app_id on public.reviews(app_id);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

alter table public.apps enable row level security;
alter table public.reviews enable row level security;

-- Apps Policies: Public read access
create policy "Allow public read access on apps"
    on public.apps for select
    using (true);

-- Apps Policies: Authenticated users (admin) full access
create policy "Allow authenticated insert on apps"
    on public.apps for insert
    to authenticated
    with check (true);

create policy "Allow authenticated update on apps"
    on public.apps for update
    to authenticated
    using (true);

create policy "Allow authenticated delete on apps"
    on public.apps for delete
    to authenticated
    using (true);

-- Reviews Policies: Public read access
create policy "Allow public read access on reviews"
    on public.reviews for select
    using (true);

-- Reviews Policies: Public insert access (visitors can review)
create policy "Allow public insert access on reviews"
    on public.reviews for insert
    with check (true);

-- =========================================================================
-- SECURE RPC FUNCTION: INCREMENT DOWNLOAD COUNT
-- =========================================================================

create or replace function public.increment_download(app_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update public.apps
  set download_count = download_count + 1
  where id = app_id;
end;
$$;

-- =========================================================================
-- SUPABASE STORAGE BUCKETS SETUP (Run via dashboard or sql if supported)
-- =========================================================================
-- Ensure you create two public buckets in your Supabase Storage dashboard:
-- 1. 'app-thumbnails' (Public)
-- 2. 'app-files' (Public)