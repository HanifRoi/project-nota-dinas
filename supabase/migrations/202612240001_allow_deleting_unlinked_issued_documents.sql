drop policy if exists "Users can delete own drafts" on public.documents;
create policy "Users can delete own drafts and unlinked issued documents"
  on public.documents for delete to authenticated
  using (
    (select auth.uid()) = user_id
    and (
      status = 'Draft'
      or (
        status = 'Tercetak'
        and correction_of_id is null
        and not exists (
          select 1
          from public.documents correction
          where correction.correction_of_id = documents.id
        )
        and not exists (
          select 1
          from public.document_cancellations cancellation
          where cancellation.document_id = documents.id
        )
      )
    )
  );

create or replace function public.guard_document_archive()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' and new.status <> 'Draft' then
    raise exception 'New documents must be saved as drafts before issuance.';
  end if;

  if tg_op = 'DELETE' then
    if old.status = 'Draft' then
      return old;
    end if;

    if old.status <> 'Tercetak'
      or old.correction_of_id is not null
      or exists (
        select 1
        from public.documents correction
        where correction.correction_of_id = old.id
      )
      or exists (
        select 1
        from public.document_cancellations cancellation
        where cancellation.document_id = old.id
      )
    then
      raise exception 'Only unlinked issued documents can be deleted.';
    end if;
    return old;
  end if;

  if tg_op = 'UPDATE' and old.status <> 'Draft' then
    raise exception 'Issued documents are immutable. Create a correction instead.';
  end if;

  if new.correction_of_id is not null then
    if new.status not in ('Draft', 'Tercetak')
      or coalesce(char_length(btrim(new.correction_reason)), 0) < 10
      or not exists (
        select 1
        from public.documents original
        where original.id = new.correction_of_id
          and original.user_id = new.user_id
          and original.status = 'Tercetak'
          and not exists (
            select 1
            from public.document_cancellations cancellation
            where cancellation.document_id = original.id
          )
      )
    then
      raise exception 'A correction must be a draft linked to an active issued document with a reason.';
    end if;
  elsif new.correction_reason is not null then
    raise exception 'A correction reason requires a linked original document.';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_document_archive()
  from public, anon, authenticated, service_role;
