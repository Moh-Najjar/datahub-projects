import type { Messages } from '@/i18n/messages';
import { isApiError } from '@/services/api/types';

/** The reason the backend gave for one field of a refused request, translated. */
export function fieldError(error: unknown, field: string, t: Messages): string | undefined {
  const reason = isApiError(error) ? error.fieldErrors?.[field]?.[0] : undefined;
  return reason ? (t.reasons[reason] ?? t.errors.invalid) : undefined;
}

/** A message for a failed action: its first field reason, otherwise the error category. */
export function errorText(error: unknown, t: Messages): string {
  if (isApiError(error)) {
    const field = Object.keys(error.fieldErrors ?? {})[0];
    if (field) return fieldError(error, field, t)!;
    if (error.code === 'NETWORK') return t.errors.network;
    if (error.code === 'FORBIDDEN') return t.errors.forbidden;
    if (error.code === 'NOT_FOUND') return t.errors.notFound;
    if (error.code === 'CONFLICT') return t.errors.conflict;
  }
  return t.errors.action;
}
