import { isArray, isNonEmptyString, isString } from '@sniptt/guards';

import { normalizeDomain } from 'src/logic-functions/utils/normalize-domain';
import { runSnovTask } from 'src/logic-functions/utils/run-snov-task';
import { isRecord } from 'src/utils/is-record';

export const toCompanyNameKey = (name: string) => name.trim().toLowerCase();

type FindSnovDomainsByNameResult =
  | { ok: true; domainByName: Map<string, string> }
  | { ok: false; httpStatus: number; message: string };

// Keyed by lowercased name, since results name the company they belong to
export const findSnovDomainsByName = async ({
  names,
  deadline,
}: {
  names: string[];
  deadline: number;
}): Promise<FindSnovDomainsByNameResult> => {
  const uniqueNames = [...new Set(names)];

  if (uniqueNames.length === 0) {
    return { ok: true, domainByName: new Map() };
  }

  const form = new URLSearchParams();
  uniqueNames.forEach((name) => form.append('names[]', name));

  const task = await runSnovTask({
    startPath: '/v2/company-domain-by-name/start',
    startBody: { form },
    toResultPath: (taskHash) =>
      `/v2/company-domain-by-name/result?task_hash=${encodeURIComponent(taskHash)}`,
    deadline,
  });

  if (task.status === 'in_progress') {
    return {
      ok: false,
      httpStatus: 0,
      message:
        'Snov.io is still finding company domains. Run the enrichment again.',
    };
  }

  if (task.status === 'error') {
    return { ok: false, httpStatus: task.httpStatus, message: task.message };
  }

  const domainByName = new Map<string, string>();

  for (const item of isArray(task.json.data) ? task.json.data : []) {
    if (!isRecord(item) || !isString(item.name) || !isRecord(item.result)) {
      continue;
    }

    const domain = isNonEmptyString(item.result.domain)
      ? normalizeDomain(item.result.domain)
      : undefined;

    if (domain !== undefined) {
      domainByName.set(toCompanyNameKey(item.name), domain);
    }
  }

  return { ok: true, domainByName };
};
