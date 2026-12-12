import { isDefined } from 'twenty-sdk/utils';
import { buildWhatsAppApiUrl } from 'src/logic-functions/data/build-whatsapp-api-url.util';
import {
  type WhatsAppApiEndpoints,
  type WhatsAppApiErrorResponse,
} from 'src/logic-functions/types/whatsapp-api.type';

type WhatsAppApiRequestParams<TEndpoint extends keyof WhatsAppApiEndpoints> = {
  accessToken: string;
  endpoint: TEndpoint;
  pathParams?: Record<string, string>;
  query?: WhatsAppApiEndpoints[TEndpoint]['query'];
  data?: WhatsAppApiEndpoints[TEndpoint]['request'];
};

export const whatsAppApiRequest = async <TEndpoint extends keyof WhatsAppApiEndpoints>({
  accessToken,
  endpoint,
  pathParams = {},
  query,
  data,
}: WhatsAppApiRequestParams<TEndpoint>): Promise<WhatsAppApiEndpoints[TEndpoint]['response']> => {
  const separatorIndex = endpoint.indexOf(' ');
  const method = endpoint.slice(0, separatorIndex);

  const path = endpoint
    .slice(separatorIndex + 2)
    .replace(/\{(\w+)\}/g, (_, name: string) => {
      const value = pathParams[name];

      if (!isDefined(value)) {
        throw new Error(`Missing path parameter "${name}" for ${endpoint}`);
      }

      return encodeURIComponent(value);
    });

  const url = new URL(buildWhatsAppApiUrl(path));

  for (const [key, value] of Object.entries(query ?? {})) {
    if (isDefined(value)) {
      url.searchParams.set(key, Array.isArray(value) ? JSON.stringify(value) : String(value));
    }
  }

  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(isDefined(data) && { 'Content-Type': 'application/json' }),
    },
    body: isDefined(data) ? JSON.stringify(data) : undefined,
  });

  if (response.ok) {
    return response.json();
  }

  const errorBody: WhatsAppApiErrorResponse | undefined = await response.json().catch(() => undefined);
  const metaError = errorBody?.error;

  if (!isDefined(metaError)) {
    throw new Error(`WhatsApp API request failed with status ${response.status} on ${endpoint}`);
  }

  throw new Error(
    `WhatsApp API error ${metaError.code} on ${endpoint}: ${metaError.error_user_msg ?? metaError.message}`,
  );
};
