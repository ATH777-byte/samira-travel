-- Jadikan sebuah akun sebagai admin.
-- Langkah: (1) Supabase > Authentication > Users > Add user (isi email dan kata sandi, centang Auto Confirm).
--          (2) Ganti email di bawah dengan email tersebut, lalu Run.
insert into public.admin_users (user_id)
select id from auth.users where email = 'ganti-dengan-email-admin@contoh.com'
on conflict do nothing;
