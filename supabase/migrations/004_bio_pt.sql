-- Maestro — Adiciona biografia em Português
alter table composers add column if not exists bio_pt text;
