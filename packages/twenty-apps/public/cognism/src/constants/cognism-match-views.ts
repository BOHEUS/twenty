// contacts always come back on a person match, so it is not listed
export const COGNISM_PERSON_MATCH_VIEWS = [
  'demographics',
  'education',
  'pastCompanies',
  'skills',
  'job_join_events',
  'job_leave_events',
  'job_transition_events',
] as const;

export const COGNISM_COMPANY_MATCH_VIEWS = [
  'locations',
  'industries',
  'technologies',
  'funding_events',
  'acquisition_events',
  'ipo_events',
  'hiring_events',
] as const;
