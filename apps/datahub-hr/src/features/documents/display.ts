import type { Tone } from '@/components/StatusChip';
import type { DocumentStatus, EmployeeDocument } from '@/features/documents/types';
import type { I18n } from '@/i18n/I18nProvider';

export const DOCUMENT_TONE: Record<DocumentStatus, Tone> = {
  'pending-review': 'warning',
  verified: 'success',
  rejected: 'error',
  expired: 'error',
};

/** "Expires …" / "Expired …" / "No expiry date", with a warning while it is close. */
export function expiryText({ expiryDate, expiryStatus, daysRemaining }: EmployeeDocument, { t, format }: Pick<I18n, 't' | 'format'>) {
  if (!expiryDate || daysRemaining === null) return t.documents.noExpiry;
  const date = format.date(expiryDate);
  if (expiryStatus === 'expired') return t.documents.expiredOn(date);
  if (expiryStatus === 'expiring-soon') return t.documents.expiresSoon(date, format.number(daysRemaining));
  return t.documents.expiresOn(date);
}
