import * as fs from 'fs';
import * as path from 'path';

import { STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';
import { describe, expect, it } from 'vitest';

import enrichedCompaniesView from 'src/views/enriched-companies.view';
import enrichedPeopleView from 'src/views/enriched-people.view';

const loadAppFieldIdentifiers = async (objectName: 'person' | 'company') =>
  Promise.all(
    fs
      .readdirSync(path.join(process.cwd(), 'src/fields', objectName))
      .filter((file) => file.endsWith('.field.ts'))
      .map(async (file) => {
        const imported = await import(
          `src/fields/${objectName}/${file.replace(/\.ts$/, '')}`
        );

        return imported.default.config.universalIdentifier;
      }),
  );

describe.each([
  { objectName: 'person' as const, view: enrichedPeopleView },
  { objectName: 'company' as const, view: enrichedCompaniesView },
])('$objectName enriched view', ({ objectName, view }) => {
  const viewFields = view.config.fields ?? [];

  it('should show every FullEnrich field', async () => {
    const shownFieldIdentifiers = viewFields
      .filter((viewField) => viewField.isVisible)
      .map((viewField) => viewField.fieldMetadataUniversalIdentifier);

    expect(shownFieldIdentifiers).toEqual(
      expect.arrayContaining(await loadAppFieldIdentifiers(objectName)),
    );
  });

  it('should start with the record name', () => {
    const [firstViewField] = [...viewFields].sort(
      (viewFieldA, viewFieldB) => viewFieldA.position - viewFieldB.position,
    );

    expect(firstViewField.fieldMetadataUniversalIdentifier).toBe(
      STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS[objectName].fields.name
        .universalIdentifier,
    );
  });

  it('should not repeat an identifier, field or position', () => {
    for (const key of [
      'universalIdentifier',
      'fieldMetadataUniversalIdentifier',
      'position',
    ] as const) {
      expect(new Set(viewFields.map((viewField) => viewField[key])).size).toBe(
        viewFields.length,
      );
    }
  });
});
