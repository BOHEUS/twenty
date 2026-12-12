import { isNonEmptyString, isNumber, isObject } from '@sniptt/guards';

import {
  COGNISM_TOKEN_AUDIENCE,
  COGNISM_TOKEN_URL,
} from 'src/constants/cognism-auth';
import { CognismConfigError } from 'src/logic-functions/errors/cognism-config-error';
import { CognismOperationError } from 'src/logic-functions/errors/cognism-operation-error';

// tokens are refreshed this long before Cognism says they expire
const EXPIRY_MARGIN_MS = 60_000;

let cachedToken: { accessToken: string; expiresAt: number } | undefined;

export const resetCognismAccessToken = (): void => {
  cachedToken = undefined;
};

const getCredentials = (): { clientId: string; clientSecret: string } => {
  const clientId = process.env.COGNISM_CLIENT_ID?.trim();
  const clientSecret = process.env.COGNISM_CLIENT_SECRET?.trim();

  if (!isNonEmptyString(clientId) || !isNonEmptyString(clientSecret)) {
    throw new CognismConfigError(
      'COGNISM_CLIENT_ID and COGNISM_CLIENT_SECRET must be set. A server admin creates them in Cognism under Settings > M2M Connect, then sets them on the Cognism app.',
    );
  }

  return { clientId, clientSecret };
};

export const getCognismAccessToken = async (): Promise<string> => {
  if (isNonEmptyString(cachedToken?.accessToken) && Date.now() < cachedToken.expiresAt) {
    return cachedToken.accessToken;
  }

  const { clientId, clientSecret } = getCredentials();

  const response = await fetch(COGNISM_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
      audience: COGNISM_TOKEN_AUDIENCE,
    }),
  });

  const json: unknown = await response.json().catch(() => undefined);
  const body = isObject(json) ? (json as Record<string, unknown>) : {};

  if (!response.ok || !isNonEmptyString(body.access_token)) {
    throw new CognismConfigError(
      `Cognism rejected the M2M Connect credentials (HTTP ${response.status}). Check COGNISM_CLIENT_ID and COGNISM_CLIENT_SECRET.`,
    );
  }

  if (!isNumber(body.expires_in)) {
    throw new CognismOperationError(
      'Cognism returned an access token without an expiry.',
    );
  }

  cachedToken = {
    accessToken: body.access_token,
    expiresAt: Date.now() + body.expires_in * 1000 - EXPIRY_MARGIN_MS,
  };

  return cachedToken.accessToken;
};
