-- Wallo : archiver un budget ou une operation qui revient (A venir)
-- A executer dans Supabase > SQL Editor apres 20261031000000_recurring_group.sql.
-- (Les portefeuilles et objectifs avaient deja leur colonne archived.) Sans effet sur les lignes existantes.

alter table public.budgets add column if not exists archived boolean not null default false;
alter table public.recurrings add column if not exists archived boolean not null default false;
