import type { Localized } from '@datahub/shared-types';
import type { NamedRef } from '@/types/common';

/* The employee's own documents, in the Admin Portal's shapes. Internal HR notes are never part of them. */

export type VerificationStatus = 'pending-review' | 'verified' | 'rejected';
/** The review decision, or `expired` once the expiry date has passed. */
export type DocumentStatus = VerificationStatus | 'expired';
export type ExpiryStatus = 'valid' | 'expiring-soon' | 'expired' | 'no-expiry';

/** Files are SIMULATED: only metadata exists, so there is nothing to download. */
export interface FileRef {
  name: string;
  sizeBytes: number;
  downloadAvailable: false;
}

export interface EmployeeDocument {
  id: string;
  /** System reference, e.g. DOC-000101. */
  reference: string;
  name: Localized<string>;
  /** Number printed on the document, if any. */
  documentNumber: string | null;
  category: NamedRef & { code: string };
  issueDate: string | null;
  expiryDate: string | null;
  status: DocumentStatus;
  expiryStatus: ExpiryStatus;
  /** Days until expiry (negative = days since); `null` without an expiry date. */
  daysRemaining: number | null;
  /** HR asked for a newer version. */
  replacementRequested: boolean;
  files: FileRef[];
}
