-- Wallo : A venir - qui paie (moi, une personne, un business, une entreprise)
-- A executer dans Supabase > SQL Editor apres 20261030000000_wallet_cards.sql.
-- Vide = c'est moi qui paie. Sans effet sur les lignes existantes.

alter table public.recurrings add column if not exists payer_kind text;
alter table public.recurrings add column if not exists payer_name text;

alter table public.recurrings drop constraint if exists recurrings_payer_kind_check;
alter table public.recurrings add constraint recurrings_payer_kind_check
  check (payer_kind is null or payer_kind in ('person', 'business', 'company'));
alter table public.recurrings drop constraint if exists recurrings_payer_name_check;
alter table public.recurrings add constraint recurrings_payer_name_check
  check (payer_name is null or char_length(payer_name) <= 80);
