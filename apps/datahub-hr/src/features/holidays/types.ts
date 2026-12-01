import type { Localized } from '@datahub/shared-types';

export interface PublicHoliday {
  /** `YYYY-MM-DD`. */
  date: string;
  name: Localized<string>;
}
