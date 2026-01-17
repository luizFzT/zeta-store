-- Script para vincular imagens aos produtos no Supabase
-- Execute esse SQL no editor do Supabase: https://supabase.com/dashboard/project/uiddjaeourxqndfnsefv/sql/new
-- Cole uma query por vez para evitar timeout

-- iPhone 11 (já está vinculado)
-- UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/iphone_11_1768263636647.png' WHERE nome LIKE '%iPhone 11%';

-- iPhone 14 Pro
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/iphone_14_pro_1768263402527.png' WHERE nome LIKE '%iPhone 14 Pro 1%';

-- iPhone 14 Pro Max
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/iphone_15_pro_max_1768263389704.png' WHERE nome LIKE '%iPhone 14 Pro Max%';

-- iPhone 15 Pro
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/iphone_15_pro_max_1768263389704.png' WHERE nome LIKE '%iPhone 15 Pro%';

-- MacBook Air M3
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/macbook_air_m3_1768263414880.png' WHERE nome LIKE '%MacBook%';

-- Redmi Note 14 Pro
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/redmi_note_14_pro_1768263428885.png' WHERE nome LIKE '%Redmi Note 14%';

-- Poco X7 Pro
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/poco_x7_pro_1768263442026.png' WHERE nome LIKE '%Poco X7%';

-- AirPods Pro 2
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/airpods_pro_2_1768263470275.png' WHERE nome LIKE '%AirPods%' OR nome LIKE '%Apple Pro 2%';

-- JBL Flip 6
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/jbl_flip_6_1768263483421.png' WHERE nome LIKE '%Flip 6%';

-- JBL Tune 520
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/jbl_tune_520_1768263649863.png' WHERE nome LIKE '%Tune 520%';

-- Amazfit GTS 4 Mini
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/amazfit_gts_4_mini_1768263495249.png' WHERE nome LIKE '%GTS 4%';

-- PS5 Controller
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/ps5_controller_1768263507725.png' WHERE nome LIKE '%PS5%' OR nome LIKE '%Controle%';

-- Echo Dot / Alexa
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/alexa_echo_dot_5_1768263521204.png' WHERE nome LIKE '%Alexa%' OR nome LIKE '%Echo Dot%';

-- Realme C67
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/realme_c67_1768263553380.png' WHERE nome LIKE '%Realme C67%';

-- Xiaomi Mi Band 9
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/xiaomi_mi_band_9_1768263565579.png' WHERE nome LIKE '%Mi Band 9%';

-- Infinix Note 50 Pro
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/infinix_note_50_pro_1768263578284.png' WHERE nome LIKE '%Infinix Note 50%';

-- Samsung Tab S6 Lite
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/samsung_tab_s6_lite_1768263591720.png' WHERE nome LIKE '%Tab S6%';

-- Xiaomi TV Box S
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/xiaomi_tv_box_s_1768263605091.png' WHERE nome LIKE '%TV Box%';

-- Apple Pencil 2
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/apple_pencil_2_1768263662679.png' WHERE nome LIKE '%Apple Pencil%';

-- Garmin Fenix 8
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/garmin_fenix_8_1768263675812.png' WHERE nome LIKE '%Garmin%' OR nome LIKE '%Fenix%';

-- Honor Magic 7 Lite
UPDATE public.zeta_produtos SET url_imagem = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/honor_magic_7_lite_1768263689353.png' WHERE nome LIKE '%Honor Magic%';
