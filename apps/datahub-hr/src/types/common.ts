import type { Localized } from '@datahub/shared-types';

/* Shapes used by several features; they match the Admin Portal's contracts (drafts of the future HR backend). */

export interface NamedRef {
  id: string;
  name: Localized<string>;
}

export interface PersonName {
  first: Localized<string>;
  last: Localized<string>;
}
