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
  if new.correction_of_id is null then
    return new;
  end if;

  select d.nomor
    into original_number
    from public.documents d
    where d.id = new.correction_of_id
      and d.user_id = new.user_id;

  if not found then
    raise exception 'The source document for this correction was not found.';
  end if;

  if lower(btrim(coalesce(new.nomor, ''))) <> lower(btrim(coalesce(original_number, ''))) then
    raise exception 'A correction must keep the original document number.';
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
