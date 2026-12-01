import type { EmployeeDocument, ExpiryStatus, VerificationStatus } from '@/features/documents/types';
import type { MyProfile } from '@/features/profile/types';
import { ApiError } from '@/services/api/types';
import { addDays, parseLocal, todayIso } from '@/utils/date';

/*
 * SIMULATED, FICTIONAL documents. Metadata only — no file exists. Expiry rules are the Admin Portal's: "expiring soon"
 * within 30 days; `expired` overrides the review decision. Only the owner's documents of employee-visible categories.
 */

const EXPIRING_SOON_DAYS = 30;

type Seed = [
  code: string, categoryEn: string, categoryAr: string, nameEn: string, nameAr: string,
  /** Days from today; `null` = no expiry. */
  expiresIn: number | null,
  verification: VerificationStatus, replacement?: boolean,
];

const SEEDS: Seed[] = [
  ['EMP-CONTRACT', 'Employment Contract', 'عقد العمل', 'Employment contract (example)', 'عقد العمل (مثال)', null, 'verified'],
  ['NATIONAL-ID', 'National ID', 'الهوية الوطنية', 'Identity card (example)', 'بطاقة الهوية (مثال)', 20, 'verified', true],
  ['PASSPORT', 'Passport', 'جواز السفر', 'Passport (example)', 'جواز السفر (مثال)', 800, 'verified'],
  ['CERTIFICATE', 'Professional Certificate', 'شهادة مهنية', 'Course certificate (example)', 'شهادة دورة (مثال)', null, 'pending-review'],
  ['TRAINING', 'Training Certificate', 'شهادة تدريب', 'Safety training (example)', 'تدريب السلامة (مثال)', -15, 'verified'],
];

export function documentsOf(employee: MyProfile, now: number): EmployeeDocument[] {
  const today = todayIso(now);
  const number = employee.id.slice(4);
  return SEEDS.map(([code, categoryEn, categoryAr, en, ar, expiresIn, verification, replacement], i) => {
    const expiryDate = expiresIn === null ? null : addDays(today, expiresIn);
    const daysRemaining =
      expiryDate === null ? null : Math.round((parseLocal(expiryDate).getTime() - parseLocal(today).getTime()) / 86_400_000);
    const expiryStatus: ExpiryStatus =
      daysRemaining === null ? 'no-expiry' : daysRemaining < 0 ? 'expired' : daysRemaining <= EXPIRING_SOON_DAYS ? 'expiring-soon' : 'valid';
    return {
      id: `doc-${employee.id}-${i + 1}`,
      reference: `DOC-${number}${String(i + 1).padStart(2, '0')}`,
      name: { en, ar },
      documentNumber: code === 'PASSPORT' || code === 'NATIONAL-ID' ? `EXAMPLE-${number}` : null,
      category: { id: `cat-${code.toLowerCase()}`, code, name: { en: categoryEn, ar: categoryAr } },
      issueDate: addDays(today, -400),
      expiryDate,
      status: expiryStatus === 'expired' ? 'expired' : verification,
      expiryStatus,
      daysRemaining,
      replacementRequested: !!replacement,
      files: [{ name: `${code.toLowerCase()}-example.pdf`, sizeBytes: 120_000 + i * 1000, downloadAvailable: false }],
    };
  });
}

/** Anything not visible to the caller is `NOT_FOUND`. */
export function documentOf(employee: MyProfile, id: string, now: number): EmployeeDocument {
  const found = documentsOf(employee, now).find((d) => d.id === id);
  if (!found) throw new ApiError('NOT_FOUND', 'Unknown document');
  return found;
}
