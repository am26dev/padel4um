CREATE TABLE IF NOT EXISTS vendus_category (
  id          TEXT PRIMARY KEY,
  label       TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  active      BOOLEAN NOT NULL DEFAULT TRUE
);

-- RLS: leitura pública, escrita só pelo service_role
ALTER TABLE vendus_category ENABLE ROW LEVEL SECURITY;
CREATE POLICY "vendus_category_public_read" ON vendus_category
  FOR SELECT USING (true);

-- Seed: categorias reais do Vendus (sincronizadas em 2026-06-25)
INSERT INTO vendus_category (id, label, sort_order, active) VALUES
  ('139510380', 'Chapéus & Viseiras',              1,  true),
  ('139368235', 'Acessórios',                       2,  true),
  ('171270054', 'Aluguer de Campos',                3,  true),
  ('175355397', 'Aluguer de Material',              4,  true),
  ('258782902', 'Aula João Roque',                  5,  true),
  ('173313565', 'Aulas de Padel',                   6,  true),
  ('171541125', 'Auscultadores',                    7,  true),
  ('171222887', 'Bebidas',                          8,  true),
  ('133308855', 'Bolas Padel',                      9,  true),
  ('154811055', 'Calçado',                         10,  true),
  ('171078408', 'Calçado Feminino',                11,  true),
  ('120914770', 'Campo Padel Completo',            12,  true),
  ('122500445', 'Campo Ténis - Piso',              13,  true),
  ('117729055', 'Campos Padel - Iluminação',       14,  true),
  ('117730635', 'Campos Padel - Piso',             15,  true),
  ('117725901', 'Campos Padel - Vidros 10mm',      16,  true),
  ('222214647', 'Computador',                      17,  true),
  ('150590385', 'Expositores',                     18,  true),
  ('315129952', 'Fitas Cabeça',                    19,  true),
  ('236001214', 'Formação',                        20,  true),
  ('164801718', 'Gel & Spray',                     21,  true),
  ('315847342', 'Grips & Overgrips',               22,  true),
  ('282406571', 'Iluminação',                      23,  true),
  ('234033411', 'Jogos',                           24,  true),
  ('273973853', 'Máquina Bolas',                   25,  true),
  ('151980190', 'Máquinas',                        26,  true),
  ('138348987', 'Material p/ Aulas',               27,  true),
  ('162885430', 'Merchandising',                   28,  true),
  ('327246817', 'Mochila',                         29,  true),
  ('222215867', 'Monitor',                         30,  true),
  ('161167833', 'Órteses Desporto',                31,  true),
  ('139497689', 'Pack Completo Homem',             32,  true),
  ('139497709', 'Pack Completo Mulher',            33,  true),
  ('139499968', 'Packs Bullpadel',                 34,  true),
  ('139500609', 'Pastas',                          35,  true),
  ('133437142', 'Piso p/ Campo Futebol',           36,  true),
  ('283815428', 'Presente',                        37,  true),
  ('312301483', 'Punhos',                          38,  true),
  ('273975017', 'Raquete Ténis',                   39,  true),
  ('139361345', 'Raquetes Padel',                  40,  true),
  ('296182211', 'Relva',                           41,  true),
  ('117139218', 'Revistas',                        42,  true),
  ('154723593', 'Roupa Feminina',                  43,  true),
  ('139406290', 'Roupa Masculina',                 44,  true),
  ('153272429', 'Serviço',                         45,  true),
  ('350107453', 'Suplementos',                     46,  true),
  ('222217136', 'Teclado',                         47,  true),
  ('138705042', 'Ténis de Campo',                  48,  true),
  ('154810764', 'Ténis de Praia',                  49,  true),
  ('175355711', 'Textil',                          50,  true),
  ('312287046', 'Toalhas',                         51,  true),
  ('260342910', 'Torneio',                         52,  true),
  ('337128357', 'Vidros Padel 12mm',               53,  true),
  ('163808327', 'Voleibol de Praia',               54,  true)
ON CONFLICT (id) DO UPDATE SET
  label      = EXCLUDED.label,
  sort_order = EXCLUDED.sort_order;
