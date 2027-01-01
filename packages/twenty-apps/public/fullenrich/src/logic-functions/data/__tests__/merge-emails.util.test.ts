import { describe, expect, it } from 'vitest';

import { mergeEmails } from 'src/logic-functions/data/merge-emails.util';

describe('mergeEmails', () => {
  it('should keep the existing primary and append only new emails', () => {
    expect(
      mergeEmails({
        existingEmails: {
          primaryEmail: 'john@crm.com',
          additionalEmails: ['old@crm.com'],
        },
        foundEmails: {
          primaryEmail: 'new@example.com',
          additionalEmails: ['OLD@crm.com', 'John@crm.com'],
        },
      }),
    ).toEqual({
      primaryEmail: 'john@crm.com',
      additionalEmails: ['old@crm.com', 'new@example.com'],
    });
  });

  it('should fill an empty primary without dropping additional emails', () => {
    expect(
      mergeEmails({
        existingEmails: { primaryEmail: '', additionalEmails: ['old@crm.com'] },
        foundEmails: {
          primaryEmail: 'new@example.com',
          additionalEmails: ['other@example.com'],
        },
      }),
    ).toEqual({
      primaryEmail: 'new@example.com',
      additionalEmails: ['old@crm.com', 'other@example.com'],
    });
  });

  it('should write nothing when every found email is already known', () => {
    expect(
      mergeEmails({
        existingEmails: {
          primaryEmail: 'john@crm.com',
          additionalEmails: null,
        },
        foundEmails: { primaryEmail: 'JOHN@crm.com', additionalEmails: null },
      }),
    ).toBeUndefined();
  });
});
