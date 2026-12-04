insert into public.portfolio_entries (kind, slug, title, payload, status, featured, sort_order)
values
  ('experience', 'graduate-trainee-it', 'Graduate Trainee IT',
    '{"organization":"Wegagen Bank","position":"Graduate Trainee IT","startDate":"","endDate":"","present":false,"responsibilities":[],"achievements":[],"technologies":[],"links":[]}',
    'draft', false, 1),
  ('experience', 'graduate-trainee-information-security', 'Graduate Trainee Information Security',
    '{"organization":"Wegagen Bank","position":"Graduate Trainee Information Security","startDate":"","endDate":"","present":false,"responsibilities":[],"achievements":[],"technologies":[],"links":[]}',
    'draft', false, 2),
  ('experience', 'junior-cyber-security-operation-officer', 'Junior Cyber Security Operation Officer',
    '{"organization":"Wegagen Bank","position":"Junior Cyber Security Operation Officer","startDate":"","endDate":"","present":false,"responsibilities":[],"achievements":[],"technologies":[],"links":[]}',
    'draft', false, 3),
  ('experience', 'cyber-data-analytics-system-administration-officer-ii', 'Cyber Data Analytics & System Administration Officer II',
    '{"organization":"Wegagen Bank","position":"Cyber Data Analytics & System Administration Officer II","startDate":"","endDate":"","present":false,"responsibilities":[],"achievements":[],"technologies":[],"links":[]}',
    'draft', false, 4)
on conflict (kind, slug) do nothing;
