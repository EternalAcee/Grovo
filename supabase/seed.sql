begin;

insert into public.spaces (owner_email, owner_name, space_name)
values ('james@example.test', 'James', 'James & Eren')
on conflict (owner_email) do nothing;

insert into public.children
  (email, owner_email, display_name, age, practice_balance_cents, savings_label, savings_cents, savings_target_cents)
values ('eren@example.test', 'james@example.test', 'Eren', 12, 4200, 'New skateboard', 2400, 6000)
on conflict (owner_email, email) do nothing;

insert into public.keys (child_email, owner_email, per_trade_cents, monthly_cents, spent_cents, allowed_assets, rules_text)
values (
  'eren@example.test', 'james@example.test', 1000, 5000, 800,
  array['TrailWorks', 'SunnyGrid', 'Everyday Mix'],
  'Use practice money for the listed investments. Ask James before going over a limit.'
)
on conflict (owner_email, child_email) do nothing;

insert into public.transactions (id, owner_email, child_email, label, kind, amount_cents, occurred_at)
values
  ('demo_purchase', 'james@example.test', 'eren@example.test', 'TrailWorks purchase', 'purchase', 800, '2026-12-29T16:00Z'),
  ('demo_credit', 'james@example.test', 'eren@example.test', 'Practice money added', 'credit', 5000, '2026-12-28T14:00Z')
on conflict (id) do nothing;

insert into public.requests (id, owner_email, child_email, asset_name, amount_cents, reason, status, requested_at)
values ('demo_request', 'james@example.test', 'eren@example.test', 'SunnyGrid', 1500, 'Over the per-trade limit', 'pending', '2026-12-30T10:00Z')
on conflict (id) do nothing;

commit;
