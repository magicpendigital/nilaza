-- Eval budget: 1 USD -> 5 USD per calendar month (Owner request 15/12/2026).
-- Only the cap changes. 20261114090100 is applied and not edited; the one function below is redefined with
-- create or replace. Everything else stays as it is: the month window (Asia/Ho_Chi_Minh, resets on the 1st), the
-- reservation before any model call (0.02 USD per model call), the advisory lock, the 15-minute stale-run expiry and
-- the refusal (NZE03) of a run whose estimate is larger than what is left. Both budget readers
-- (nilaza_private.ai_eval_budget() and start_ai_eval_run) read the cap through this function, so no other function is
-- touched. No table, row, policy or grant changes; no data is written.
--
-- Effect: 5 000 000 micro-USD per month = about 250 model calls at the 0.02 USD estimate. A run reserves
-- (normal cases x 2 calls x 0.02 USD): the 5-case Astrology set is 0.20 USD, so about 25 such runs a month.
-- Money already counted this month stays counted; the remaining amount simply grows by 4 USD.
--
-- Rollback (manual, only if the Owner asks): the same statement with 1000000::bigint.

create or replace function nilaza_private.ai_eval_budget_cap_micro() returns bigint
language sql immutable set search_path = '' as $$ select 5000000::bigint $$;

-- Table and function comments mentioned the old amount; refresh them so the catalog does not lie.
comment on table public.ai_eval_runs is 'One eval run of a draft (feature config or prompt version) against the active version; cost in micro-USD; eval budget 5 USD per calendar month (Asia/Ho_Chi_Minh).';
comment on function nilaza_private.ai_eval_budget_cap_micro() is 'Monthly eval budget cap in micro-USD (5 USD since 20261215090000).';

-- create or replace keeps grants; repeated so the file stands on its own.
revoke all on function nilaza_private.ai_eval_budget_cap_micro() from public, anon, authenticated;
