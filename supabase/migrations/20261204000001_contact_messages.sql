create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now(),
  constraint contact_messages_name_length
    check (char_length(btrim(name)) between 1 and 100),
  constraint contact_messages_email_normalized
    check (email = lower(btrim(email))),
  constraint contact_messages_email_length
    check (char_length(email) between 3 and 254),
  constraint contact_messages_email_valid
    check (email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  constraint contact_messages_subject_length
    check (char_length(btrim(subject)) between 1 and 120),
  constraint contact_messages_message_length
    check (char_length(btrim(message)) between 10 and 5000)
);

alter table public.contact_messages enable row level security;

revoke all on public.contact_messages from anon, authenticated;
grant insert (name, email, subject, message)
  on public.contact_messages to anon, authenticated;

drop policy if exists "Anyone can submit a contact message"
  on public.contact_messages;
create policy "Anyone can submit a contact message"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (
    char_length(btrim(name)) between 1 and 100
    and email = lower(btrim(email))
    and char_length(email) between 3 and 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    and char_length(btrim(subject)) between 1 and 120
    and char_length(btrim(message)) between 10 and 5000
  );
