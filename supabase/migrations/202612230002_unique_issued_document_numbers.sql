do $$
declare
  duplicate_numbers text;
begin
  select string_agg(
    format('%s: "%s" (%s records)', user_id, sample_number, duplicate_count),
    '; '
  )
  into duplicate_numbers
  from (
    select
      user_id,
      min(btrim(nomor)) as sample_number,
      count(*) as duplicate_count
    from public.documents
    where status = 'Tercetak'
      and nullif(btrim(nomor), '') is not null
    group by user_id, lower(btrim(nomor))
    having count(*) > 1
  ) duplicates;

  if duplicate_numbers is not null then
    raise exception
      'Cannot enforce unique issued document numbers until existing duplicates are resolved: %',
      duplicate_numbers;
  end if;
end;
$$;

create unique index if not exists documents_user_issued_number_unique_idx
  on public.documents (user_id, lower(btrim(nomor)))
  where status = 'Tercetak'
    and nullif(btrim(nomor), '') is not null;
