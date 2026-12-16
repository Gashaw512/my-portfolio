alter table public.portfolio_entries
  drop constraint if exists portfolio_entries_kind_check;

alter table public.portfolio_entries
  add constraint portfolio_entries_kind_check
  check (kind in (
    'projects',
    'security_case_studies',
    'experience',
    'education',
    'skills',
    'certifications',
    'publications',
    'achievements'
  ));
