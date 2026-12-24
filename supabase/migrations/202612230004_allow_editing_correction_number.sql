drop trigger if exists documents_correction_number_guard on public.documents;
drop function if exists public.guard_correction_document_number();

drop index if exists public.documents_user_correction_number_unique_idx;
drop index if exists public.documents_user_issued_number_unique_idx;

create unique index documents_user_issued_number_unique_idx
  on public.documents (user_id, lower(btrim(nomor)))
  where status = 'Tercetak'
    and correction_of_id is null
    and nullif(btrim(nomor), '') is not null;

create or replace function public.guard_correction_document_number()
returns trigger
language plpgsql
set search_path = ''
  as $$
declare
  original_number text;
begin
  if tg_op = 'UPDATE' and old.status = 'Tercetak' then
    return new;
  end if;

  if new.status <> 'Tercetak' or new.correction_of_id is null then
    return new;
  end if;

  select btrim(d.nomor)
    into original_number
    from public.documents d
    where d.id = new.correction_of_id
      and d.user_id = new.user_id;

  if original_number is not null
    and lower(btrim(new.nomor)) = lower(original_number) then
    return new;
  end if;

  if exists (
    select 1
    from public.documents d
    where d.user_id = new.user_id
      and d.status = 'Tercetak'
      and d.id <> new.id
      and d.id <> new.correction_of_id
      and lower(btrim(d.nomor)) = lower(btrim(new.nomor))
  ) then
    raise exception 'Correction document number is already used by another issued document.';
  end if;

  return new;
end;
$$;

drop trigger if exists documents_correction_number_guard on public.documents;
create trigger documents_correction_number_guard
  before insert or update on public.documents
  for each row execute function public.guard_correction_document_number();

revoke all on function public.guard_correction_document_number()
  from public, anon, authenticated, service_role;
