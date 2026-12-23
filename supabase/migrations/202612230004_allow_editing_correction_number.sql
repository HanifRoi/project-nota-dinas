drop trigger if exists documents_correction_number_guard on public.documents;
drop function if exists public.guard_correction_document_number();

drop index if exists public.documents_user_issued_number_unique_idx;

create unique index documents_user_issued_number_unique_idx
  on public.documents (
    user_id,
    lower(btrim(nomor)),
    (coalesce(correction_of_id, id))
  )
  where status = 'Tercetak'
    and nullif(btrim(nomor), '') is not null;
