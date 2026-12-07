create table reviews (
  id bigint generated always as identity primary key,
  employee_id text not null,
  employee_name text not null,
  month text not null,                -- format 2026-12
  output_quality int not null check (output_quality between 1 and 5),
  attendance int not null check (attendance between 1 and 5),
  teamwork int not null check (teamwork between 1 and 5),
  comment text not null,
  created_at timestamptz default now(),
  unique (employee_id, month)         -- one review per employee per month
);

-- Prototype only: open access (no real auth). Mention this in your note.
alter table reviews enable row level security;
create policy "open read"   on reviews for select using (true);
create policy "open insert" on reviews for insert with check (true);
create policy "open update" on reviews for update using (true);
