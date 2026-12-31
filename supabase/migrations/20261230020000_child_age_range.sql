alter table public.children
  drop constraint children_age_check,
  add constraint children_age_check check (age between 8 and 16) not valid;
