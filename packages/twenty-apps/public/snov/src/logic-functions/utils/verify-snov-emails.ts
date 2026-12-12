import { isArray, isString } from '@sniptt/guards';

import { runSnovTask } from 'src/logic-functions/utils/run-snov-task';
import { type SnovEmailCheck } from 'src/types/snov-email-check';
import { isRecord } from 'src/utils/is-record';

type VerifySnovEmailsResult =
  | { ok: true; emailCheckByEmail: Map<string, SnovEmailCheck> }
  | { ok: false; httpStatus: number; message: string };

export const verifySnovEmails = async ({
  emails,
  deadline,
}: {
  emails: string[];
  deadline: number;
}): Promise<VerifySnovEmailsResult> => {
  const uniqueEmails = [...new Set(emails)];

  if (uniqueEmails.length === 0) {
    return { ok: true, emailCheckByEmail: new Map() };
  }

  const form = new URLSearchParams();
  uniqueEmails.forEach((email) => form.append('emails[]', email));

  const task = await runSnovTask({
    startPath: '/v2/email-verification/start',
    startBody: { form },
    toResultPath: (taskHash) =>
      `/v2/email-verification/result?task_hash=${encodeURIComponent(taskHash)}`,
    deadline,
  });

  if (task.status === 'in_progress') {
    return {
      ok: false,
      httpStatus: 0,
      message: 'Snov.io is still verifying emails. Run the enrichment again.',
    };
  }

  if (task.status === 'error') {
    return { ok: false, httpStatus: task.httpStatus, message: task.message };
  }

  const emailCheckByEmail = new Map<string, SnovEmailCheck>();

  for (const item of isArray(task.json.data) ? task.json.data : []) {
    if (isRecord(item) && isString(item.email) && isRecord(item.result)) {
      emailCheckByEmail.set(item.email.toLowerCase(), {
        ...(item.result as SnovEmailCheck),
        email: item.email,
      });
    }
  }

  return { ok: true, emailCheckByEmail };
};
