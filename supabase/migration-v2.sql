-- Migration: Add tags column and index
-- Run this if you already have the initial schema set up

alter table public.receipts
  add column if not exists tags text[] default '{}';

create index if not exists idx_receipts_tags on public.receipts using gin(tags);
