-- Wallo : A venir - groupes (facultatif) : "Charges personnelles", "Charges du business"...
-- A executer dans Supabase > SQL Editor apres 20261030000000_wallet_cards.sql.
-- Les groupes eux-memes (noms) suivent le compte avec les reglages d'affichage ; ici, seulement le
-- groupe de chaque operation qui revient. Vide = le premier groupe. Sans effet sur les lignes existantes.

alter table public.recurrings add column if not exists group_id text;

alter table public.recurrings drop constraint if exists recurrings_group_id_check;
alter table public.recurrings add constraint recurrings_group_id_check
  check (group_id is null or char_length(group_id) <= 64);
