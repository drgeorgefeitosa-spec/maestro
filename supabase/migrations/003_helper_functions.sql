-- Maestro — Funções auxiliares

-- Grafo de influências completo em um único request
create or replace function get_influence_graph()
returns json language sql security definer as $$
  select json_build_object(
    'nodes', (
      select json_agg(json_build_object(
        'id',         c.id,
        'name',       c.name,
        'period',     p.name,
        'color',      coalesce(p.color_hex, '#4b5563'),
        'image_url',  c.image_url,
        'birth_year', c.birth_year
      ))
      from composers c
      left join periods p on c.period_id = p.id
    ),
    'edges', (
      select json_agg(json_build_object(
        'source',   composer_id,
        'target',   influenced_by_id,
        'strength', strength
      ))
      from influences
    )
  );
$$;

-- Compositores com coordenadas (para o mapa)
create or replace function get_map_composers()
returns table (
  id uuid, name text, birth_year integer, death_year integer,
  nationality text, image_url text, birth_city text,
  birth_lat numeric, birth_lng numeric, period_name text, period_color text
)
language sql security definer as $$
  select
    c.id, c.name, c.birth_year, c.death_year,
    c.nationality, c.image_url, c.birth_city,
    c.birth_lat, c.birth_lng,
    p.name as period_name, p.color_hex as period_color
  from composers c
  left join periods p on c.period_id = p.id
  where c.birth_lat is not null and c.birth_lng is not null;
$$;

-- Trigger: atualiza updated_at automaticamente
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger composers_updated_at
  before update on composers
  for each row execute function update_updated_at();

create trigger works_updated_at
  before update on works
  for each row execute function update_updated_at();
