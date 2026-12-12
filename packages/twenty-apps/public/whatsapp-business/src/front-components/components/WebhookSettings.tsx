import { isNonEmptyString } from '@sniptt/guards';
import { useEffect, useState } from 'react';
import { MetadataApiClient } from 'twenty-client-sdk/metadata';
import { enqueueSnackbar, useTranslate } from 'twenty-sdk/front-component';
import { isDefined } from 'twenty-sdk/utils';
import { Callout } from 'twenty-ui/components/feedback';
import { Section } from 'twenty-ui/components/layout';
import { Button, Field, Input } from 'twenty-ui/primitives/input';
import { themeCssVariables } from 'twenty-ui/theme';

import { APPLICATION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

type WebhookVariableKey = 'VERIFY_TOKEN' | 'WEBHOOK_VALIDATION_SECRET';

type StoredWebhookVariables = {
  applicationId: string;
  maskedValueByKey: Partial<Record<WebhookVariableKey, string>>;
};

const WEBHOOK_VARIABLE_KEYS: WebhookVariableKey[] = ['VERIFY_TOKEN', 'WEBHOOK_VALIDATION_SECRET'];

const fieldsStyle = { display: 'flex', flexDirection: 'column', gap: themeCssVariables.spacing[4] } as const;
const footerStyle = { display: 'flex', justifyContent: 'flex-end' } as const;
const loadingStyle = {
  color: themeCssVariables.font.color.tertiary,
  fontFamily: themeCssVariables.font.family,
  fontSize: themeCssVariables.font.size.sm,
} as const;

const fetchStoredWebhookVariables = async (): Promise<StoredWebhookVariables> => {
  const { findOneApplication } = await new MetadataApiClient().query({
    findOneApplication: {
      __args: { universalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER },
      id: true,
      applicationVariables: { key: true, value: true },
    },
  });

  if (!isDefined(findOneApplication)) {
    throw new Error('WhatsApp Business application not found');
  }

  return {
    applicationId: findOneApplication.id,
    maskedValueByKey: Object.fromEntries(
      findOneApplication.applicationVariables
        .filter(({ value }) => isNonEmptyString(value))
        .map(({ key, value }) => [key, value]),
    ),
  };
};

export const WebhookSettings = () => {
  const { t } = useTranslate();
  const [storedVariables, setStoredVariables] = useState<StoredWebhookVariables | undefined>(undefined);
  const [draftValueByKey, setDraftValueByKey] = useState<Partial<Record<WebhookVariableKey, string>>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | undefined>(undefined);

  const labelByKey: Record<WebhookVariableKey, string> = {
    VERIFY_TOKEN: t('Verify token'),
    WEBHOOK_VALIDATION_SECRET: t('App secret'),
  };

  // front components have no data hook, so the variables load once when the page opens
  useEffect(() => {
    fetchStoredWebhookVariables()
      .then(setStoredVariables)
      .catch(() => setLoadError(t('Could not load the webhook settings. Try again.')));
  }, []);

  const changedKeys = WEBHOOK_VARIABLE_KEYS.filter((key) => isNonEmptyString(draftValueByKey[key]));

  const handleSave = async () => {
    if (!isDefined(storedVariables)) {
      return;
    }

    setIsSaving(true);

    try {
      const client = new MetadataApiClient();

      for (const key of changedKeys) {
        await client.mutation({
          updateOneApplicationVariable: {
            __args: { key, value: draftValueByKey[key] ?? '', applicationId: storedVariables.applicationId },
          },
        });
      }

      setDraftValueByKey({});
      setStoredVariables(await fetchStoredWebhookVariables());
      await enqueueSnackbar({ message: t('Webhook settings saved.'), variant: 'success' });
    } catch {
      await enqueueSnackbar({
        message: t('Could not save the webhook settings. Only members who can manage applications can change them.'),
        variant: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const renderContent = () => {
    if (isNonEmptyString(loadError)) {
      return <Callout status="error" title={loadError} />;
    }

    if (!isDefined(storedVariables)) {
      return <span style={loadingStyle}>{t('Loading…')}</span>;
    }

    return (
      <>
        <div style={fieldsStyle}>
          {WEBHOOK_VARIABLE_KEYS.map((key) => (
            <Field.Root key={key}>
              <Field.Label>{labelByKey[key]}</Field.Label>
              <Input
                type="password"
                autoComplete="off"
                disabled={isSaving}
                placeholder={storedVariables.maskedValueByKey[key] ?? t('Not set')}
                value={draftValueByKey[key] ?? ''}
                onValueChange={(value) => setDraftValueByKey((previous) => ({ ...previous, [key]: value }))}
              />
            </Field.Root>
          ))}
        </div>
        <div style={footerStyle}>
          <Button type="button" size="sm" disabled={isSaving || changedKeys.length === 0} onClick={handleSave}>
            {isSaving ? t('Saving…') : t('Save')}
          </Button>
        </div>
      </>
    );
  };

  return (
    <Section.Root>
      <Section.Header
        title={t('Webhook')}
        description={t(
          'Enter the verify token you set on the webhook in your Meta app, and the app secret from its basic settings. Twenty uses them to accept webhooks from WhatsApp.',
        )}
      />
      {renderContent()}
    </Section.Root>
  );
};
