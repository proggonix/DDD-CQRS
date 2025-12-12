create table if not exists wallets (
  id uuid primary key,
  balance bigint not null,
  version int not null default 0,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists wallet_transactions (
  id uuid primary key,
  wallet_id uuid not null references wallets(id),
  amount bigint not null,
  reason text not null,
  resulting_balance bigint not null,
  occurred_at timestamptz not null,
  idempotency_key text null,
  direction text not null check (direction in ('credit', 'debit'))
);

create unique index if not exists wallet_transactions_idempotent on wallet_transactions(wallet_id, idempotency_key) where idempotency_key is not null;
create index if not exists wallet_transactions_wallet_idx on wallet_transactions(wallet_id, occurred_at desc, id desc);

create table if not exists domain_events_outbox (
  id uuid primary key,
  wallet_id uuid not null,
  type text not null,
  payload jsonb not null,
  occurred_at timestamptz not null,
  processed_at timestamptz null
);
