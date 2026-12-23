alter table public.documents
  add column if not exists correction_of_id uuid
    references public.documents(id) on delete restrict,
  add column if not exists correction_reason text;

create unique index if not exists documents_single_live_correction_idx
  on public.documents (correction_of_id)
  where correction_of_id is not null and status in ('Draft', 'Tercetak');

create table if not exists public.document_cancellations (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null unique
    references public.documents(id) on delete restrict,
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete restrict,
  reason text not null check (char_length(btrim(reason)) >= 10),
  created_at timestamptz not null default now()
);

alter table public.document_cancellations enable row level security;

revoke all on table public.document_cancellations from anon, authenticated, service_role;
grant select, insert on table public.document_cancellations to authenticated;

drop policy if exists "Users can view own document cancellations"
  on public.document_cancellations;
create policy "Users can view own document cancellations"
  on public.document_cancellations for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can record own document cancellations"
  on public.document_cancellations;
create policy "Users can record own document cancellations"
  on public.document_cancellations for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.documents d
      where d.id = document_id
        and d.user_id = (select auth.uid())
        and d.status = 'Tercetak'
        and not exists (
          select 1
          from public.documents correction
          where correction.correction_of_id = d.id
            and correction.status in ('Draft', 'Tercetak')
        )
    )
  );

drop policy if exists "Users can delete own documents" on public.documents;
drop policy if exists "Users can delete own drafts" on public.documents;
create policy "Users can delete own drafts"
  on public.documents for delete to authenticated
  using ((select auth.uid()) = user_id and status = 'Draft');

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
    if old.status <> 'Draft' then
      raise exception 'Issued documents are immutable and cannot be deleted.';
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

drop trigger if exists documents_guard_archive on public.documents;
create trigger documents_guard_archive
  before insert or update or delete on public.documents
  for each row execute function public.guard_document_archive();
revoke all on function public.guard_document_archive() from public, anon, authenticated, service_role;

create or replace function public.guard_document_cancellation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op <> 'INSERT' then
    raise exception 'Cancellation records are append-only.';
  end if;

  if char_length(btrim(new.reason)) < 10
    or not exists (
      select 1
      from public.documents d
      where d.id = new.document_id
        and d.user_id = new.user_id
        and d.status = 'Tercetak'
        and not exists (
          select 1 from public.documents correction
          where correction.correction_of_id = d.id
            and correction.status in ('Draft', 'Tercetak')
        )
    )
  then
    raise exception 'Only an active issued document can be cancelled, and a reason is required.';
  end if;

  return new;
end;
$$;

drop trigger if exists document_cancellations_guard on public.document_cancellations;
create trigger document_cancellations_guard
  before insert or update or delete on public.document_cancellations
  for each row execute function public.guard_document_cancellation();
revoke all on function public.guard_document_cancellation() from public, anon, authenticated, service_role;
