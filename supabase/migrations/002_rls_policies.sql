-- Maestro — Row Level Security

-- Leitura pública do catálogo
alter table periods    enable row level security;
alter table composers  enable row level security;
alter table works      enable row level security;
alter table influences enable row level security;

drop policy if exists "Public read periods"    on periods;
drop policy if exists "Public read composers"  on composers;
drop policy if exists "Public read works"      on works;
drop policy if exists "Public read influences" on influences;

create policy "Public read periods"    on periods    for select using (true);
create policy "Public read composers"  on composers  for select using (true);
create policy "Public read works"      on works      for select using (true);
create policy "Public read influences" on influences for select using (true);

-- Escrita apenas com service_role (scripts de seed)
drop policy if exists "Service write composers"  on composers;
drop policy if exists "Service write works"      on works;
drop policy if exists "Service write influences" on influences;

create policy "Service write composers"  on composers  for all using (auth.role() = 'service_role');
create policy "Service write works"      on works      for all using (auth.role() = 'service_role');
create policy "Service write influences" on influences for all using (auth.role() = 'service_role');

-- Tabelas de usuário: apenas o próprio usuário
alter table listening_history enable row level security;
alter table user_favorites    enable row level security;

drop policy if exists "Users own history"   on listening_history;
drop policy if exists "Users own favorites" on user_favorites;

create policy "Users own history"    on listening_history for all using (auth.uid() = user_id);
create policy "Users own favorites"  on user_favorites    for all using (auth.uid() = user_id);
