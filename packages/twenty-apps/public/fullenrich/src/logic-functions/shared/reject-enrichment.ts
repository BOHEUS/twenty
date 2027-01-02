import { logger } from 'src/logic-functions/utils/logger.util';

export const rejectEnrichment = (error: string): { error: string } => {
  logger.error('Enrichment rejected', error);

  return { error };
};
