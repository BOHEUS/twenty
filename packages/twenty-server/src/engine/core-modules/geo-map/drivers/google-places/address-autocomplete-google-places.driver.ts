import { Logger } from '@nestjs/common';

import { type AxiosInstance, isAxiosError } from 'axios';
import { isNonEmptyString } from '@sniptt/guards';

import {
  type AddressAutocompleteDetailsInput,
  type AddressAutocompleteDriver,
  type AddressAutocompleteSuggestionsInput,
} from 'src/engine/core-modules/geo-map/drivers/types/address-autocomplete-driver.type';
import { type AddressAutocompleteGooglePlacesAddressComponent } from 'src/engine/core-modules/geo-map/drivers/google-places/types/address-autocomplete-google-places-address-component.type';
import { type AddressAutocompleteGooglePlacesLocation } from 'src/engine/core-modules/geo-map/drivers/google-places/types/address-autocomplete-google-places-location.type';
import { type AddressAutocompleteGooglePlacesSuggestion } from 'src/engine/core-modules/geo-map/drivers/google-places/types/address-autocomplete-google-places-suggestion.type';
import { sanitizeAddressAutocompleteGooglePlacesAddressDetails } from 'src/engine/core-modules/geo-map/drivers/google-places/utils/sanitize-address-autocomplete-google-places-address-details.util';
import { sanitizeAddressAutocompleteGooglePlacesSuggestions } from 'src/engine/core-modules/geo-map/drivers/google-places/utils/sanitize-address-autocomplete-google-places-suggestions.util';
import { type GeoMapAddressFields } from 'src/engine/core-modules/geo-map/types/geo-map-address-fields.type';
import { type GeoMapAutocompleteSanitizedResult } from 'src/engine/core-modules/geo-map/types/geo-map-autocomplete-sanitized-result.type';

const ADDRESS_AUTOCOMPLETE_GOOGLE_PLACES_API_URL =
  'https://places.googleapis.com/v1';

export class AddressAutocompleteGooglePlacesDriver implements AddressAutocompleteDriver {
  private readonly logger = new Logger(
    AddressAutocompleteGooglePlacesDriver.name,
  );

  constructor(
    private readonly apiKey: string,
    private readonly httpClient: AxiosInstance,
  ) {}

  async getSuggestions({
    query,
    sessionToken,
    country,
    isCityOnly,
  }: AddressAutocompleteSuggestionsInput): Promise<
    GeoMapAutocompleteSanitizedResult[]
  > {
    try {
      const result = await this.httpClient.post<{
        suggestions?: AddressAutocompleteGooglePlacesSuggestion[];
      }>(
        `${ADDRESS_AUTOCOMPLETE_GOOGLE_PLACES_API_URL}/places:autocomplete`,
        {
          input: query,
          ...(isNonEmptyString(sessionToken) && { sessionToken }),
          ...(isNonEmptyString(country) && { includedRegionCodes: [country] }),
          ...(isCityOnly && { includedPrimaryTypes: ['(cities)'] }),
        },
        {
          headers: {
            'X-Goog-Api-Key': this.apiKey,
            'X-Goog-FieldMask':
              'suggestions.placePrediction.placeId,suggestions.placePrediction.text.text',
          },
        },
      );

      return sanitizeAddressAutocompleteGooglePlacesSuggestions(
        result.data.suggestions,
      );
    } catch (error) {
      this.logRequestError('autocomplete', error);

      return [];
    }
  }

  async getAddressDetails({
    placeId,
    sessionToken,
  }: AddressAutocompleteDetailsInput): Promise<GeoMapAddressFields> {
    try {
      const result = await this.httpClient.get<{
        addressComponents?: AddressAutocompleteGooglePlacesAddressComponent[];
        location?: AddressAutocompleteGooglePlacesLocation;
      }>(
        `${ADDRESS_AUTOCOMPLETE_GOOGLE_PLACES_API_URL}/places/${encodeURIComponent(placeId)}`,
        {
          params: isNonEmptyString(sessionToken) ? { sessionToken } : {},
          headers: {
            'X-Goog-Api-Key': this.apiKey,
            'X-Goog-FieldMask': 'addressComponents,location',
          },
        },
      );

      return sanitizeAddressAutocompleteGooglePlacesAddressDetails(result.data);
    } catch (error) {
      this.logRequestError('place details', error);

      return {};
    }
  }

  private logRequestError(request: string, error: unknown): void {
    const googleErrorMessage = isAxiosError(error)
      ? error.response?.data?.error?.message
      : undefined;

    this.logger.warn(
      `Google Places ${request} request failed: ${googleErrorMessage ?? String(error)}`,
    );
  }
}
