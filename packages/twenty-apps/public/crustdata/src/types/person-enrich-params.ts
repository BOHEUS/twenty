// A profile URL reaches the full profile endpoint. An email reaches either
// identify, which resolves it to a Crustdata person for the profile endpoint,
// or contact enrichment alone when identify is off.
export type PersonEnrichParams =
  | { matchOn: 'profileUrl'; profileUrl: string; enrichContactData: boolean }
  | { matchOn: 'email'; email: string; enrichContactData: boolean }
  | { matchOn: 'businessEmail'; businessEmail: string };
