drop policy if exists "Users can delete own drafts" on public.documents;
drop policy if exists "Users can delete own drafts and unlinked issued documents" on public.documents;
create policy "Users can delete own documents"
  on public.documents for delete to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.guard_document_archive()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    return old;
  end if;

  if tg_op = 'INSERT' and new.status <> 'Draft' then
    raise exception 'New documents must be saved as drafts before issuance.';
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

create or replace function public.delete_document_with_relations(document_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.documents d
    where d.id = document_id
      and d.user_id = auth.uid()
  ) then
    raise exception 'Document not found or access denied.';
  end if;

  delete from public.document_cancellations
  where document_id = delete_document_with_relations.document_id
    and user_id = auth.uid();

  delete from public.documents
  where correction_of_id = delete_document_with_relations.document_id
    and user_id = auth.uid();

  delete from public.documents
  where id = delete_document_with_relations.document_id
    and user_id = auth.uid();
end;
$$;

revoke all on function public.delete_document_with_relations(uuid)
  from public, anon, authenticated;
  grant execute on function public.delete_document_with_relations(uuid)
  to authenticated;
