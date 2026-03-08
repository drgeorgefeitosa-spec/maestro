-- Maestro — Coordenadas de nascimento e relações de influência
-- Execute no SQL Editor do Supabase Dashboard

-- ── 1. Coordenadas e cidade natal dos compositores ─────────────────────────

update composers set birth_city = 'Salzburg',          birth_lat = 47.809490, birth_lng = 13.055010 where name = 'Wolfgang Amadeus Mozart';
update composers set birth_city = 'Bonn',              birth_lat = 50.733965, birth_lng = 7.099620  where name = 'Ludwig van Beethoven';
update composers set birth_city = 'Vienna',            birth_lat = 48.208176, birth_lng = 16.373819 where name = 'Franz Schubert';
update composers set birth_city = 'Eisenach',          birth_lat = 50.974670, birth_lng = 10.318810 where name = 'Johann Sebastian Bach';
update composers set birth_city = 'Zelazowa Wola',     birth_lat = 52.234340, birth_lng = 20.290970 where name = 'Frédéric Chopin';
update composers set birth_city = 'Rohrau',            birth_lat = 48.025590, birth_lng = 16.844440 where name = 'Franz Joseph Haydn';
update composers set birth_city = 'Venice',            birth_lat = 45.434904, birth_lng = 12.338452 where name = 'Antonio Vivaldi';
update composers set birth_city = 'Halle',             birth_lat = 51.482460, birth_lng = 11.969760 where name = 'George Frideric Handel';
update composers set birth_city = 'Hamburg',           birth_lat = 53.550341, birth_lng = 10.000654 where name = 'Johannes Brahms';
update composers set birth_city = 'Leipzig',           birth_lat = 51.339695, birth_lng = 12.373075 where name = 'Richard Wagner';
update composers set birth_city = 'Votkinsk',          birth_lat = 57.049530, birth_lng = 53.987000 where name = 'Pyotr Ilyich Tchaikovsky';
update composers set birth_city = 'Saint-Germain-en-Laye', birth_lat = 48.899170, birth_lng = 2.093370 where name = 'Claude Debussy';
update composers set birth_city = 'Nelahozeves',       birth_lat = 50.260360, birth_lng = 14.307940 where name = 'Antonín Dvořák';
update composers set birth_city = 'Zwickau',           birth_lat = 50.718350, birth_lng = 12.493890 where name = 'Robert Schumann';
update composers set birth_city = 'Raiding',           birth_lat = 47.600000, birth_lng = 16.550000 where name = 'Franz Liszt';
update composers set birth_city = 'La Côte-Saint-André', birth_lat = 45.393580, birth_lng = 5.254560 where name = 'Hector Berlioz';
update composers set birth_city = 'Le Roncole',        birth_lat = 44.969390, birth_lng = 10.133330 where name = 'Giuseppe Verdi';
update composers set birth_city = 'Westminster',       birth_lat = 51.499260, birth_lng = -0.127800 where name = 'Henry Purcell';
update composers set birth_city = 'Cremona',           birth_lat = 45.133040, birth_lng = 10.022610 where name = 'Claudio Monteverdi';
update composers set birth_city = 'Erasbach',          birth_lat = 49.073280, birth_lng = 11.619920 where name = 'Christoph Willibald Gluck';

-- ── 2. Relações de influência históricas ────────────────────────────────────
-- Formato: (quem foi influenciado, por quem, força 1-5)

insert into influences (composer_id, influenced_by_id, strength, source_note)
select
  c.id as composer_id,
  inf.id as influenced_by_id,
  rel.strength,
  rel.note
from (values
  -- Beethoven foi influenciado por Haydn e Mozart (seus mestres directos)
  ('Ludwig van Beethoven',     'Franz Joseph Haydn',         5, 'Beethoven estudou com Haydn em Viena (1792-1794)'),
  ('Ludwig van Beethoven',     'Wolfgang Amadeus Mozart',    5, 'Mozart foi o ideal artístico de Beethoven desde jovem'),
  ('Ludwig van Beethoven',     'Johann Sebastian Bach',      4, 'Beethoven estudou o Cravo Bem Temperado desde criança'),
  -- Schubert influenciado por Beethoven e Mozart
  ('Franz Schubert',           'Ludwig van Beethoven',       5, 'Schubert venerava Beethoven e viveu em Viena ao mesmo tempo'),
  ('Franz Schubert',           'Wolfgang Amadeus Mozart',    4, 'Grande influência na escrita melódica de Schubert'),
  -- Mozart influenciado por Haydn (amizade e aprendizagem mútua)
  ('Wolfgang Amadeus Mozart',  'Franz Joseph Haydn',         4, 'Amizade profunda; quartetos dedicados a Haydn'),
  ('Wolfgang Amadeus Mozart',  'Johann Sebastian Bach',      3, 'Mozart estudou Bach durante sua visita a Leipzig'),
  -- Haydn influenciado por C.P.E. Bach e Handel
  ('Franz Joseph Haydn',       'George Frideric Handel',     3, 'O Messias de Handel influenciou As Estações de Haydn'),
  -- Brahms influenciado por Beethoven, Schubert e Bach
  ('Johannes Brahms',          'Ludwig van Beethoven',       5, 'Brahms via-se como herdeiro directo de Beethoven'),
  ('Johannes Brahms',          'Franz Schubert',             4, 'Grande admirador de Schubert; editou algumas obras póstumas'),
  ('Johannes Brahms',          'Johann Sebastian Bach',      5, 'Brahms estudou profundamente o contraponto de Bach'),
  ('Johannes Brahms',          'Robert Schumann',            4, 'Schumann foi mentor e amigo íntimo de Brahms'),
  -- Schumann influenciado por Schubert e Bach
  ('Robert Schumann',          'Franz Schubert',             5, 'Schumann descobriu a Grande Sinfonia em Dó de Schubert'),
  ('Robert Schumann',          'Johann Sebastian Bach',      4, 'Estudou contraponto através de Bach'),
  -- Chopin influenciado por Bach e Mozart
  ('Frédéric Chopin',          'Johann Sebastian Bach',      5, 'Chopin praticava o Cravo Bem Temperado diariamente'),
  ('Frédéric Chopin',          'Wolfgang Amadeus Mozart',    4, 'Mozart foi o ideal de equilíbrio e elegância para Chopin'),
  -- Liszt influenciado por Chopin, Beethoven e Berlioz
  ('Franz Liszt',              'Frédéric Chopin',            5, 'Liszt e Chopin eram rivais e admiradores mútuos em Paris'),
  ('Franz Liszt',              'Ludwig van Beethoven',       5, 'Liszt chegou a tocar para Beethoven em criança'),
  ('Franz Liszt',              'Hector Berlioz',             4, 'Berlioz influenciou o uso da orquestra como narrativa'),
  -- Wagner influenciado por Beethoven, Weber e Liszt
  ('Richard Wagner',           'Ludwig van Beethoven',       5, 'A 9ª Sinfonia foi o ponto de partida de Wagner'),
  ('Richard Wagner',           'Franz Liszt',                4, 'Amigos próximos; Wagner casou com a filha de Liszt'),
  -- Berlioz influenciado por Beethoven e Gluck
  ('Hector Berlioz',           'Ludwig van Beethoven',       5, 'As sinfonias de Beethoven transformaram Berlioz'),
  ('Hector Berlioz',           'Christoph Willibald Gluck',  4, 'Gluck foi o modelo de Berlioz para a ópera dramática'),
  -- Tchaikovsky influenciado por Mozart, Schumann e Glinka
  ('Pyotr Ilyich Tchaikovsky', 'Wolfgang Amadeus Mozart',    5, 'Tchaikovsky considerava Mozart o compositor mais perfeito'),
  ('Pyotr Ilyich Tchaikovsky', 'Robert Schumann',            4, 'Admirava profundamente a música de Schumann'),
  -- Dvořák influenciado por Brahms e Beethoven
  ('Antonín Dvořák',           'Johannes Brahms',            5, 'Brahms foi mentor de Dvořák e recomendou-o ao editor Simrock'),
  ('Antonín Dvořák',           'Ludwig van Beethoven',       4, 'A forma sinfónica de Beethoven moldou Dvořák'),
  -- Debussy influenciado por Wagner, Chopin e Mussorgsky
  ('Claude Debussy',           'Richard Wagner',             3, 'Debussy admirou e depois rejeitou activamente Wagner'),
  ('Claude Debussy',           'Frédéric Chopin',            5, 'A textura pianística de Chopin foi modelo para Debussy'),
  -- Verdi influenciado por Rossini e Donizetti
  ('Giuseppe Verdi',           'George Frideric Handel',     2, 'Handel moldou a tradição operática italiana'),
  -- Vivaldi influenciado por Corelli e Torelli
  ('Antonio Vivaldi',          'Claudio Monteverdi',         3, 'Monteverdi estabeleceu a tradição veneziana que Vivaldi herdou'),
  -- Handel influenciado por Purcell e compositores italianos
  ('George Frideric Handel',   'Henry Purcell',              3, 'Handel absorveu a tradição inglesa durante sua estadia em Londres'),
  ('George Frideric Handel',   'Claudio Monteverdi',         2, 'A ópera italiana de Monteverdi moldou o estilo de Handel'),
  -- Bach influenciado por Buxtehude e compositores de Hamburgo
  ('Johann Sebastian Bach',    'George Frideric Handel',     3, 'Bach copiou obras de Handel à mão para as estudar'),
  ('Johann Sebastian Bach',    'Claudio Monteverdi',         2, 'A polifonia renascentista influenciou Bach via Scheidt')
) as rel(composer_name, influence_name, strength, note)
join composers c   on c.name = rel.composer_name
join composers inf on inf.name = rel.influence_name
on conflict (composer_id, influenced_by_id) do update
  set strength = excluded.strength, source_note = excluded.source_note;
