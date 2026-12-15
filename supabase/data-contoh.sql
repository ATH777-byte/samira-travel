-- OPSIONAL. Data contoh agar web tidak kosong saat pertama dicoba.
-- Semua nilai di sini hanya contoh: ganti harga, tanggal, hotel, dan maskapai dari panel admin
-- (atau lewati file ini dan isi sendiri dari panel admin).

insert into public.packages (slug, name, tagline, price, duration_days, departure_date, departure_city, airline, hotel_makkah, hotel_madinah, quota, seats_left, facilities, itinerary, is_featured) values
('umrah-reguler-9-hari', 'Umrah Reguler 9 Hari', 'Jadwal padat ibadah dengan hotel dekat masjid.', 31500000, 9, current_date + 60, 'Jakarta', 'Contoh maskapai',
 'Hotel bintang 4, sekitar 300 m dari Masjidil Haram', 'Hotel bintang 4, sekitar 200 m dari Masjid Nabawi', 45, 45,
 array['Tiket pesawat pulang-pergi','Visa umrah','Hotel sesuai paket','Makan tiga kali sehari','Bus ber-AC selama di Arab Saudi','Pembimbing ibadah dari Indonesia','Perlengkapan umrah','Air zamzam 5 liter'],
 array['Hari 1: Berkumpul di bandara, penerbangan ke Madinah.','Hari 2 sampai 4: Ibadah di Masjid Nabawi dan ziarah kota Madinah.','Hari 5: Perjalanan ke Makkah, miqat, lalu umrah.','Hari 6 sampai 8: Ibadah mandiri dan ziarah kota Makkah.','Hari 9: Tawaf wada, penerbangan pulang.'],
 true)
on conflict (slug) do nothing;

insert into public.products (slug, name, variety, description, price_per_kg, stock_kg, sort_order) values
('kurma-majol',  'Kurma Majol',  'Medjool', 'Buahnya besar dengan daging tebal dan lembut, manis seperti karamel.', 295000, 100, 1),
('kurma-sukari', 'Kurma Sukari', 'Sukari',  'Lembut dan sedikit renyah, manisnya ringan. Cocok untuk dimakan sehari-hari.', 185000, 100, 2),
('kurma-safari', 'Kurma Safari', 'Safari',  'Cokelat gelap, agak kenyal, dan manisnya tidak berlebihan. Enak untuk berbuka.', 120000, 100, 3),
('kurma-safawa', 'Kurma Safawa', 'Safawi',  'Hitam pekat dengan tekstur padat dan rasa manis yang dalam. Dikenal dari Madinah.', 140000, 100, 4)
on conflict (slug) do nothing;
