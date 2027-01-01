export const rejectEnrichment = (error: string): { error: string } => {
  console.error(`FullEnrich enrichment rejected: ${error}`);

  return { error };
};
