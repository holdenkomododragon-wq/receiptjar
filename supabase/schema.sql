-- ReceiptJar Database Schema
-- Run this in the Supabase SQL Editor to set up your database

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Receipts table
create table if not exists public.receipts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  file_url text,
  file_name text,
  file_type text,
  amount decimal(10,2) not null,
  date date not null,
  category text not null default 'other',
  description text default '',
  vendor text,
  tags text[] default '{}',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable Row Level Security
alter table public.receipts enable row level security;

-- RLS Policies: users can only access their own receipts
create policy "Users can view own receipts"
  on public.receipts for select
  using (auth.uid() = user_id);

create policy "Users can insert own receipts"
  on public.receipts for insert
  with check (auth.uid() = user_id);

create policy "Users can update own receipts"
  on public.receipts for update
  using (auth.uid() = user_id);

create policy "Users can delete own receipts"
  on public.receipts for delete
  using (auth.uid() = user_id);

-- Create indexes for faster queries
create index if not exists idx_receipts_user_id on public.receipts(user_id);
create index if not exists idx_receipts_date on public.receipts(date);
create index if not exists idx_receipts_category on public.receipts(category);
create index if not exists idx_receipts_tags on public.receipts using gin(tags);

-- Storage bucket for receipt files
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', true)
on conflict (id) do nothing;

-- Storage policies
create policy "Users can upload receipt files"
  on storage.objects for insert
  with check (
    bucket_id = 'receipts' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can view receipt files"
  on storage.objects for select
  using (bucket_id = 'receipts');

create policy "Users can delete own receipt files"
  on storage.objects for delete
  using (
    bucket_id = 'receipts' and
    auth.uid()::text = (storage.foldername(name))[1]
  );
