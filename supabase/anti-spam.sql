-- Anti-spam pemesanan (lapis ke-2, di database). Jalankan SEKALI di Supabase > SQL Editor, setelah schema.sql.
alter table public.inquiries add column if not exists ip_hash text;

create or replace function public.inquiries_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  ip text := split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for', ''), ',', 1);
begin
  if coalesce(auth.role(), '') = 'authenticated' and public.is_admin() then return new; end if; -- admin bebas
  new.name  := left(regexp_replace(btrim(coalesce(new.name, '')), '[[:cntrl:]]', '', 'g'), 80);
  new.phone := regexp_replace(coalesce(new.phone, ''), '\D', '', 'g');
  if char_length(new.name) < 2 then raise exception 'Nama tidak valid'; end if;
  if new.phone !~ '^628[0-9]{8,12}$' then raise exception 'Nomor HP tidak valid'; end if;
  if new.quantity < 1 or new.quantity > 20 then raise exception 'Jumlah tidak valid'; end if;
  new.message := left(coalesce(new.message, ''), 2000);
  if (select count(*) from public.inquiries where phone = new.phone and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'Terlalu banyak pesanan dari nomor ini. Coba lagi nanti.'; end if;
  if ip <> '' then
    new.ip_hash := md5(ip || 'umroh');
    if (select count(*) from public.inquiries where ip_hash = new.ip_hash and created_at > now() - interval '1 hour') >= 10 then
      raise exception 'Terlalu banyak pesanan dari jaringan ini. Coba lagi nanti.'; end if;
  end if;
  return new;
end $$;

drop trigger if exists inquiries_guard on public.inquiries;
create trigger inquiries_guard before insert on public.inquiries for each row execute function public.inquiries_guard();
